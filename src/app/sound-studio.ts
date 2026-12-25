import { GUST_RATE, Order, RATE } from './sound-maker';
import { SoundWorkshop } from './sound-workshop';
import { Place } from './sounds.data';

/** How long the echo lasts, and how long the hiss and the gusts take to repeat, in seconds. */
const ECHO_SECONDS = 2.6;
const HISS_SECONDS = 6;
const GUST_SECONDS = 37;
/** How long one place takes to fade into the next. */
const FADE = 2;
/** This many places stay in memory. Each one is about 2 MB. */
const LOOPS_KEPT = 3;

/**
 * A way in: one part goes straight to the speakers, and the other into the echo. Both get louder and
 * softer together.
 */
export interface Way {
  direct: GainNode;
  echo: GainNode;
}

/** How to play something that is worked out already. */
export interface Playing {
  loud?: number;
  /** When it starts, on the clock of the browser's sound. Without it, now. */
  time?: number;
  /** 2 is twice as fast, and so twice as high. */
  rate?: number;
  /** From -1, which is all the way to the left, to 1. */
  side?: number;
  /** How much of it goes into the echo. */
  echo?: number;
  /** For a note that goes on until it has to stop. It takes `rise` to get loud and `falls` to go. */
  held?: { lasts: number; rise: number; falls: number };
}

/**
 * Where the browser puts the sounds together. There are three ways in: short sounds, places and
 * music, each with a volume of its own. They all share one echo, so they seem to be in one room.
 */
export class SoundStudio {
  readonly context = new AudioContext();
  private readonly all: Way = {
    direct: this.context.createGain(),
    echo: this.context.createGain(),
  };
  readonly sounds = this.wayInto(this.all);
  readonly places = this.wayInto(this.all);
  readonly music = this.wayInto(this.all);
  private readonly workshop = new SoundWorkshop();
  /** What every place is made of. They're there shortly after the start. */
  private wind: { hiss: AudioBuffer; gusts: AudioBuffer } | null = null;
  private place: Place | null = null;
  private readonly loops = new Map<Place, AudioBuffer>();
  private leavePlace: (() => void) | null = null;
  private closing = false;

  constructor() {
    const { context, all } = this;
    all.direct.gain.value = 0;
    all.echo.gain.value = 0;
    // Holds back what would be too loud, when a lot happens at once.
    const limit = context.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.knee.value = 6;
    limit.ratio.value = 12;
    limit.attack.value = 0.004;
    limit.release.value = 0.2;
    all.direct.connect(limit).connect(context.destination);

    const hall = context.createConvolver();
    all.echo.connect(hall).connect(limit);
    void this.setUp(hall);
  }

  private async setUp(hall: ConvolverNode): Promise<void> {
    const rate = this.context.sampleRate;
    const [hiss, gusts, echo] = await Promise.all([
      this.make({ what: 'hiss', seconds: HISS_SECONDS }),
      this.make({ what: 'gusts', seconds: GUST_SECONDS }, GUST_RATE),
      this.make({ what: 'echo', rate, seconds: ECHO_SECONDS }, rate),
    ]);
    if (this.closing) return;
    hall.buffer = echo;
    this.wind = { hiss, gusts };
    this.goTo(this.place);
  }

  /** Has a sound worked out, and puts it into a form that the browser can play. */
  async make(order: Order, rate = RATE): Promise<AudioBuffer> {
    const sides = await this.workshop.make(order);
    const buffer = this.context.createBuffer(sides.length, sides[0].length, rate);
    sides.forEach((side, index) => buffer.getChannelData(index).set(side));
    return buffer;
  }

  /** Makes a way that leads into another one, with a volume of its own. */
  wayInto(next: Way): Way {
    const direct = this.context.createGain();
    const echo = this.context.createGain();
    direct.connect(next.direct);
    echo.connect(next.echo);
    return { direct, echo };
  }

  /** Changes a volume in a short slide, because a jump would click. */
  slide({ direct, echo }: Way, volume: number, seconds = 0.15): void {
    for (const { gain } of [direct, echo]) {
      gain.setTargetAtTime(volume, this.context.currentTime, seconds / 3);
    }
  }

  /** The volume of everything. */
  setVolume(volume: number): void {
    this.slide(this.all, volume);
  }

  play(buffer: AudioBuffer, way: Way, playing: Playing = {}): AudioBufferSourceNode {
    const { context } = this;
    const { loud = 1, time = context.currentTime, rate = 1, side = 0, echo = 0, held } = playing;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const volume = context.createGain();
    volume.gain.value = loud;
    const place = context.createStereoPanner();
    place.pan.value = side;
    source.connect(volume).connect(place).connect(way.direct);
    if (echo > 0) {
      const send = context.createGain();
      send.gain.value = echo;
      place.connect(send).connect(way.echo);
    }
    const start = Math.max(time, context.currentTime);
    if (held) {
      source.loop = true;
      const { gain } = volume;
      const end = start + held.lasts;
      gain.setValueAtTime(0, start);
      gain.linearRampToValueAtTime(loud, start + Math.min(held.rise, held.lasts * 0.6));
      // The next note comes in while this one goes.
      gain.setValueAtTime(loud, end);
      gain.linearRampToValueAtTime(0, end + held.falls);
      source.start(start, Math.random() * buffer.duration);
      source.stop(end + held.falls);
    } else {
      source.start(start);
    }
    return source;
  }

  /** Fades from the place that you hear now into another one, or into silence. */
  goTo(place: Place | null): void {
    this.place = place;
    if (!this.wind) return;
    this.leavePlace?.();
    this.leavePlace = place && this.enter(place, this.wind);
  }

  private enter(
    place: Place,
    { hiss, gusts: gustLine }: NonNullable<typeof this.wind>,
  ): () => void {
    const { context } = this;
    const start = context.currentTime;
    const way = this.wayInto(this.places);
    for (const { gain } of [way.direct, way.echo]) {
      gain.setValueAtTime(0, start);
      gain.linearRampToValueAtTime(1, start + FADE);
    }
    const sources: AudioScheduledSourceNode[] = [];

    const repeat = (buffer: AudioBuffer, rate = 1) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.playbackRate.value = rate;
      source.start(start, Math.random() * buffer.duration);
      sources.push(source);
      return source;
    };

    for (const stream of place.streams) {
      const { only, at, narrow = 0.7, loud, gusts = 0, pace = 1, climbs = 0 } = stream;
      const filter = context.createBiquadFilter();
      filter.type = only;
      filter.frequency.value = at;
      filter.Q.value = narrow;
      const volume = context.createGain();
      volume.gain.value = loud;
      repeat(hiss).connect(filter).connect(volume).connect(way.direct);
      if (gusts === 0) continue;
      // The gusts turn the volume and the filter, as a hand would.
      const wind = repeat(gustLine, pace);
      const turn = (by: number, what: AudioParam) => {
        const depth = context.createGain();
        depth.gain.value = by;
        wind.connect(depth).connect(what);
      };
      turn(loud * gusts, volume.gain);
      if (climbs > 0) turn(climbs, filter.frequency);
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    let hasLeft = false;
    if (place.loop) {
      void this.loopOf(place).then((loop) => {
        if (!hasLeft) repeat(loop).connect(way.direct);
      });
    }
    place.visitors?.forEach(async ({ every, loud, far, versions = 1, layers }, index) => {
      const order: Order = { what: 'sound', layers, loud };
      const made = await Promise.all(Array.from({ length: versions }, () => this.make(order)));
      if (hasLeft) return;
      const wait = () => every * (0.4 + Math.random() * 1.2) * 1_000;
      const come = () => {
        // While the page is hidden, the sound stands still. Then these would pile up.
        if (context.state === 'running') {
          this.play(made[Math.floor(Math.random() * versions)], way, {
            loud: (0.6 + 0.6 * Math.random()) * (1 - 0.6 * far),
            rate: 0.92 + 0.16 * Math.random(),
            side: 1.6 * Math.random() - 0.8,
            echo: 0.15 + 0.85 * far,
          });
        }
        timers[index] = setTimeout(come, wait());
      };
      timers[index] = setTimeout(come, wait());
    });

    return () => {
      hasLeft = true;
      timers.forEach(clearTimeout);
      const end = context.currentTime;
      this.fadeOut(way, FADE);
      for (const source of sources) source.stop(end + FADE);
    };
  }

  fadeOut({ direct, echo }: Way, seconds: number): void {
    const now = this.context.currentTime;
    for (const { gain } of [direct, echo]) {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
      gain.linearRampToValueAtTime(0, now + seconds);
    }
  }

  private async loopOf(place: Place): Promise<AudioBuffer> {
    const made = this.loops.get(place) ?? (await this.make({ what: 'loop', loop: place.loop! }));
    // Puts it at the end, so that the first one is the one that nobody has heard for the longest time.
    this.loops.delete(place);
    this.loops.set(place, made);
    if (this.loops.size > LOOPS_KEPT) this.loops.delete(this.loops.keys().next().value!);
    return made;
  }

  /** Stands still while nobody should hear the game. */
  pause(): void {
    if (!this.closing) this.context.suspend().catch(() => undefined);
  }

  /** Gets the sound going again. The browser only allows it while it deals with a tap. */
  wake(): void {
    if (!this.closing && this.context.state !== 'running') {
      this.context.resume().catch(() => undefined);
    }
  }

  close(): void {
    this.closing = true;
    this.goTo(null);
    this.workshop.close();
    // Gets quiet first, because a sound that stops all at once clicks.
    this.setVolume(0);
    setTimeout(() => this.context.close().catch(() => undefined), 300);
  }
}
