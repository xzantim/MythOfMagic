import { Order, RATE } from './sound-maker';
import { SoundWorkshop } from './sound-workshop';

/** How long the echo lasts, in seconds. */
const ECHO_SECONDS = 2.6;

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
  /** A place from placeIn() to share with other sounds, instead of `side` and `echo`. */
  place?: AudioNode;
}

/**
 * Where the browser puts the sounds together. There are two ways in: short sounds and music, each
 * with a volume of its own. They share one echo, so they seem to be in one room.
 */
export class SoundStudio {
  readonly context = new AudioContext();
  private readonly all: Way = {
    direct: this.context.createGain(),
    echo: this.context.createGain(),
  };
  readonly sounds = this.wayInto(this.all);
  readonly music = this.wayInto(this.all);
  private readonly workshop = new SoundWorkshop();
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
    const echo = await this.make({ what: 'echo', rate, seconds: ECHO_SECONDS }, rate);
    if (!this.closing) hall.buffer = echo;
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

  /**
   * Makes a place in the room: how far to one side it is, and how much of it goes into the echo.
   * Sounds that come from the same place can share one, which is less work for the browser.
   */
  placeIn(way: Way, side: number, echo: number): AudioNode {
    const place = this.context.createStereoPanner();
    place.pan.value = side;
    place.connect(way.direct);
    if (echo > 0) {
      const send = this.context.createGain();
      send.gain.value = echo;
      place.connect(send).connect(way.echo);
    }
    return place;
  }

  /** The volume of everything. */
  setVolume(volume: number): void {
    this.slide(this.all, volume);
  }

  play(buffer: AudioBuffer, way: Way, playing: Playing = {}): AudioBufferSourceNode {
    const { context } = this;
    const { loud = 1, time = context.currentTime, rate = 1, side = 0, echo = 0, held } = playing;
    const { place = this.placeIn(way, side, echo) } = playing;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const volume = context.createGain();
    volume.gain.value = loud;
    source.connect(volume).connect(place);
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

  fadeOut({ direct, echo }: Way, seconds: number): void {
    const now = this.context.currentTime;
    for (const { gain } of [direct, echo]) {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
      gain.linearRampToValueAtTime(0, now + seconds);
    }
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
    this.workshop.close();
    // Gets quiet first, because a sound that stops all at once clicks.
    this.setVolume(0);
    setTimeout(() => this.context.close().catch(() => undefined), 300);
  }
}
