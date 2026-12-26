import { DREAM_MUSIC, Instrument, PIECES, Piece, WAKING_MUSIC } from './music.data';
import { HELD_RATE, HeldVoice } from './sound-maker';
import { SoundStudio, Way } from './sound-studio';
import { Material, pitchOf } from './sounds.data';
import { Tab } from './tab-icon';

/** Calm music with short breaks, music for a bad dream, for the end of the story, or none at all. */
export type Mood = 'calm' | 'dream' | 'waking' | 'none';

/** How often the player looks at what comes next, and how far ahead it plans, in seconds. */
const LOOK = 0.4;
const AHEAD = 1.6;
/** It has the sound of notes worked out this long before they come. */
const PREPARE = 14;
/** A piece doesn't start before the notes of its first seconds are there. */
const FIRST_SECONDS = 4;
/** The time from planning a piece to its first note. */
const LEAD = 0.3;
/** How long it's quiet after a bad dream or the end of the story, before a calm piece starts. */
const PAUSE_AFTER_SCENE = 4;
/** How long it's quiet between two pieces. Music that never stops at all gets tiring. */
const SHORTEST_PAUSE = 6;
const LONGEST_PAUSE = 14;
const FADE = 1.8;

interface Struck {
  of: Material;
  /** How long the A in the middle rings, in seconds. Lower notes ring for longer. */
  rings: number;
}
interface Held {
  holds: HeldVoice;
  rise: number;
  falls: number;
}
type Voice = (Struck | Held) & { loud: number; echo: number; side: number };

const VOICES: Record<Instrument, Voice> = {
  harp: { of: 'string', rings: 3, loud: 0.05, echo: 0.35, side: -0.18 },
  tine: { of: 'tine', rings: 2.2, loud: 0.042, echo: 0.45, side: 0.2 },
  bowl: { of: 'bowl', rings: 5.5, loud: 0.034, echo: 0.6, side: 0.05 },
  glass: { of: 'glass', rings: 2.6, loud: 0.034, echo: 0.6, side: 0.25 },
  strings: { holds: 'strings', rise: 1.1, falls: 1.7, loud: 0.02, echo: 0.4, side: 0 },
  choir: { holds: 'choir', rise: 1.4, falls: 2, loud: 0.022, echo: 0.6, side: 0 },
  deep: { holds: 'deep', rise: 0.09, falls: 0.7, loud: 0.02, echo: 0.2, side: 0 },
};

/** One note of a piece, with its time from the start of the piece in seconds. */
export interface Note {
  by: Instrument;
  name: string;
  at: number;
  lasts: number;
  loud: number;
}

/** Reads the notes of a piece, and picks its instruments. The first note comes first. */
export function notesOf(
  { parts, step, bar, loud: all, again = [1, 0] }: Piece,
  random = Math.random,
): Note[] {
  // The steps where the stretch that comes twice starts and ends.
  const from = (again[0] - 1) * bar;
  const to = again[1] * bar;
  return parts
    .filter(({ chance = 1 }) => random() < chance)
    .flatMap(({ by, notes, loud }) => {
      const instrument = by[Math.floor(random() * by.length)];
      let steps = 0;
      return notes
        .split(/[\s|]+/)
        .filter(Boolean)
        .flatMap((word): Note[] => {
          const [names, length = '1'] = word.split('*');
          const first = steps;
          // A note before the stretch comes once, one in it twice, and one after it later.
          const times = [
            ...(first < to ? [first] : []),
            ...(first >= from ? [first + to - from] : []),
          ];
          const isFirst = steps % bar === 0;
          steps += Number(length);
          if (names === '.') return [];
          const together = names.split('+');
          return times.flatMap((time) =>
            together.map((name) => ({
              by: instrument,
              name,
              at: time * step,
              lasts: Number(length) * step,
              loud: (all * loud * (isFirst ? 1.1 : 1)) / together.length ** 0.5,
            })),
          );
        });
    })
    .sort((a, b) => a.at - b.at);
}

/** How long a piece takes until its last note is over, in seconds. */
export const secondsOf = (notes: Note[]) => Math.max(...notes.map(({ at, lasts }) => at + lasts));

/** A piece that is playing. */
interface Run {
  mood: Mood;
  way: Way;
  /** Where each instrument is. All of its notes come from there. */
  places: Map<Instrument, AudioNode>;
  notes: Note[];
  next: number;
  start: number;
  sources: Set<AudioBufferSourceNode>;
}

/** Plays the pieces of music.data.ts. It works out every instrument, so there are no sound files. */
export class MusicPlayer {
  private mood: Mood = 'none';
  private run: Run | null = null;
  private pauseUntil = 0;
  /** The two pieces before the next one, newest first. */
  private last: Piece[] = [];
  private timer: ReturnType<typeof setInterval> | undefined;
  /** The notes that are worked out, or null for those that are on their way. */
  private readonly made = new Map<string, AudioBuffer | null>();

  constructor(
    private readonly studio: SoundStudio,
    private readonly tab: () => Tab,
  ) {}

  change(mood: Mood): void {
    if (mood === this.mood) return;
    // When the sound has just been turned on, the first piece comes at once.
    const pause = this.mood !== 'none' && mood === 'calm' ? PAUSE_AFTER_SCENE : 0;
    this.mood = mood;
    this.stop();
    clearInterval(this.timer);
    if (mood === 'none') return;
    this.pauseUntil = this.studio.context.currentTime + pause;
    this.timer = setInterval(() => this.look(), LOOK * 1_000);
  }

  close(): void {
    this.change('none');
  }

  private stop(): void {
    const { run, studio } = this;
    if (!run) return;
    this.run = null;
    studio.fadeOut(run.way, FADE);
    for (const source of run.sources) source.stop(studio.context.currentTime + FADE);
  }

  /** Plans the notes that come next. A plan is exact, and a timer in a browser isn't. */
  private look(): void {
    const { context } = this.studio;
    if (context.state !== 'running') return;
    const now = context.currentTime;
    if (!this.run) {
      if (now < this.pauseUntil) return;
      this.begin(now + LEAD);
    }
    const run = this.run!;
    const place = now - run.start;
    if (!this.prepare(run, place)) {
      run.start = now + LEAD;
      return;
    }
    while (run.next < run.notes.length && run.notes[run.next].at < place + AHEAD) {
      this.playNote(run, run.notes[run.next++]);
    }
    if (run.next < run.notes.length) return;

    const end = run.start + secondsOf(run.notes);
    if (run.mood === 'calm') {
      // The last notes still ring for a while after this.
      this.run = null;
      this.pauseUntil = end + SHORTEST_PAUSE + Math.random() * (LONGEST_PAUSE - SHORTEST_PAUSE);
    } else if (end < now + AHEAD + LOOK) {
      this.repeat(run, end);
    }
  }

  private begin(start: number): void {
    const { studio, mood } = this;
    const piece = mood === 'dream' ? DREAM_MUSIC : mood === 'waking' ? WAKING_MUSIC : this.pick();
    this.last = [piece, ...this.last].slice(0, 2);
    this.run = {
      mood,
      way: studio.wayInto(studio.music),
      places: new Map(),
      notes: notesOf(piece),
      next: 0,
      start,
      sources: new Set(),
    };
  }

  /** Plays the same piece again. Its notes are all there already. */
  private repeat(run: Run, start: number): void {
    run.notes = notesOf(this.last[0]);
    run.next = 0;
    run.start = start;
  }

  /** A piece that suits the tab, but never one of the last two. */
  private pick(): Piece {
    const others = PIECES.filter((piece) => !this.last.includes(piece));
    const suitable = others.filter(({ suits }) => suits.includes(this.tab()));
    const from = suitable.length > 0 && Math.random() < 0.75 ? suitable : others;
    return from[Math.floor(Math.random() * from.length)];
  }

  private playNote({ way, places, start, sources }: Run, note: Note): void {
    const { studio } = this;
    const voice = VOICES[note.by];
    const { key, rate } = sampleOf(note);
    const buffer = this.made.get(key);
    // Only a very slow phone isn't done by now. A missing note is better than a late one.
    if (!buffer) return;
    // Nobody plays exactly on time, or equally loud twice.
    const time = start + note.at + 0.025 * Math.random();
    const loud = note.loud * (0.85 + 0.3 * Math.random());
    let place = places.get(note.by);
    if (!place) {
      place = studio.placeIn(way, voice.side, voice.echo);
      places.set(note.by, place);
    }
    const held = 'holds' in voice ? { ...voice, lasts: note.lasts } : undefined;
    const source = studio.play(buffer, way, { loud, time, rate, place, held });
    sources.add(source);
    source.onended = () => sources.delete(source);
  }

  /** Has the next notes worked out. Returns false if the piece has to wait for its first ones. */
  private prepare({ notes, next }: Run, place: number): boolean {
    let isReady = true;
    for (let index = next; index < notes.length && notes[index].at < place + PREPARE; index++) {
      const { by, at } = notes[index];
      const { key, pitch } = sampleOf(notes[index]);
      if (!this.made.has(key)) {
        this.made.set(key, null);
        void this.make(VOICES[by], pitch).then((buffer) => this.made.set(key, buffer));
      }
      if (next === 0 && at < FIRST_SECONDS && !this.made.get(key)) isReady = false;
    }
    return isReady;
  }

  private make(voice: Voice, pitch: number): Promise<AudioBuffer> {
    const { loud } = voice;
    if ('holds' in voice) {
      return this.studio.make({ what: 'held', voice: voice.holds, pitch, loud }, HELD_RATE);
    }
    const lasts = voice.rings * (440 / pitch) ** 0.4;
    const layer = { kind: 'struck', of: voice.of, pitch, lasts, loud: 1 } as const;
    return this.studio.make({ what: 'sound', layers: [layer], loud });
  }
}

/**
 * Which note to work out for this one. Three or four neighbours share a note, which is then played a
 * little faster or slower. That's how samplers save memory, and nobody hears it.
 */
function sampleOf({ by, name }: Note): { key: string; pitch: number; rate: number } {
  const wanted = pitchOf(name);
  const shared = 'of' in VOICES[by] ? 3 : 4;
  const steps = Math.round((12 * Math.log2(wanted / 440)) / shared) * shared;
  const pitch = 440 * 2 ** (steps / 12);
  return { key: `${by}${steps}`, pitch, rate: wanted / pitch };
}
