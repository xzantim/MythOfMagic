import { SoundId } from './sound.service';
import { Tab } from './tab-icon';

/** What all layers of a sound have. Times are in seconds, and pitches in hertz. */
interface Base {
  /** When it starts. */
  at?: number;
  lasts: number;
  /** How loud it is, compared with the other layers of the same sound. */
  loud: number;
}

/** A sound is made of layers. sound-maker.ts works out what they sound like together. */
export type Layer =
  /** Something that rings when it's struck or plucked. */
  | (Base & { kind: 'struck'; of: Material; pitch: number; soft?: number })
  /** Hiss, cut down to what is near a pitch: a breath, cloth, a page. It slides from one to another. */
  | (Base & {
      kind: 'air';
      from: number;
      to?: number;
      narrow?: number;
      rise?: number;
      only?: 'low' | 'middle' | 'high';
    })
  /** A handful of tiny sounds, such as earth, gravel or bubbles. With `early`, most come at the start. */
  | (Base & {
      kind: 'grains';
      count: number;
      low: number;
      high: number;
      each: number;
      early?: number;
      bubble?: boolean;
    })
  /** A whistle that slides, for birds. */
  | (Base & {
      kind: 'slide';
      from: number;
      to?: number;
      rise?: number;
      wobble?: { often: number; deep: number };
    })
  /** A dull blow that you feel more than you hear. */
  | (Base & { kind: 'thump'; from: number; to: number })
  /** A few deep voices that come and go. */
  | (Base & { kind: 'swell'; pitch: number; rise: number; bright?: number });

export type Material = 'string' | 'tine' | 'bowl' | 'glass' | 'wood' | 'stone' | 'metal';

/** One of the tones that something rings with. */
interface Tone {
  /** How much higher it is than the lowest one. */
  ratio: number;
  share: number;
  /** How long it lasts, compared with the whole sound. */
  dies: number;
  /** How often in a second it swells, because two tones are nearly the same. */
  beat?: number;
}

const tone = (ratio: number, share: number, dies: number, beat = 0): Tone => ({
  ratio,
  share,
  dies,
  beat,
});

/** What each thing rings with. A bar, a bowl and a string of the same length sound nothing alike. */
export const MATERIALS: Record<Material, { tones: Tone[]; knock: number }> = {
  // A string has a tone at every whole number. Where you pluck it decides which ones are weak.
  string: {
    tones: Array.from({ length: 16 }, (_, index) => {
      const number = index + 1;
      const share = Math.abs(Math.sin(number * Math.PI * 0.29)) / number ** 1.25;
      const stiff = Math.sqrt(1 + 0.00012 * number * number);
      return tone(number * stiff, share, 1 / (1 + 0.24 * index), number < 4 ? 0.35 * number : 0);
    }),
    knock: 0.25,
  },
  // A small tongue of metal over a wooden box.
  tine: {
    tones: [tone(1, 1, 1, 0.5), tone(2.01, 0.12, 0.5), tone(5.4, 0.1, 0.12), tone(8.9, 0.03, 0.06)],
    knock: 0.35,
  },
  bowl: {
    tones: [
      tone(1, 1, 1, 0.7),
      tone(2.71, 0.5, 0.65, 1.1),
      tone(5.15, 0.2, 0.36, 1.7),
      tone(8.05, 0.07, 0.2, 2.3),
      tone(11.3, 0.025, 0.1),
    ],
    knock: 0.1,
  },
  glass: {
    tones: [
      tone(1, 1, 1, 0.9),
      tone(2.0, 0.22, 0.6),
      tone(2.76, 0.28, 0.45, 1.8),
      tone(5.4, 0.12, 0.2),
      tone(8.1, 0.04, 0.1),
    ],
    knock: 0.12,
  },
  wood: {
    tones: [tone(1, 1, 1), tone(2.57, 0.45, 0.6), tone(4.65, 0.2, 0.35), tone(6.9, 0.1, 0.2)],
    knock: 1.2,
  },
  stone: {
    tones: [
      tone(1, 1, 1),
      tone(1.47, 0.7, 0.8),
      tone(2.09, 0.6, 0.7),
      tone(2.96, 0.5, 0.5),
      tone(4.4, 0.35, 0.35),
    ],
    knock: 2.5,
  },
  metal: {
    tones: [
      tone(1, 0.6, 0.8, 1.5),
      tone(1.52, 0.5, 0.7),
      tone(2.41, 1, 1, 2.5),
      tone(3.87, 0.6, 0.6),
      tone(5.13, 0.4, 0.4),
      tone(7.6, 0.2, 0.2),
    ],
    knock: 1,
  },
};

const HALF_STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * The pitch of a note, such as A4 for 440 hertz. The game only uses the seven plain notes, and its
 * short sounds mostly D, E, G and A, so that nothing sounds wrong together.
 */
export const pitchOf = (note: string): number =>
  440 * 2 ** ((HALF_STEPS[note[0]] - 9) / 12 + Number(note[1]) - 4);

/** Several notes, one after the other. */
const notes = (
  of: Material,
  names: string,
  gap: number,
  lasts: number,
  at = 0,
  loud = 1,
): Layer[] =>
  names.split(' ').map((name, index) => ({
    kind: 'struck',
    of,
    pitch: pitchOf(name),
    at: at + index * gap,
    lasts,
    // The last one is what you remember, so it's a little louder.
    loud: loud * (index === names.split(' ').length - 1 ? 1 : 0.75),
  }));

const page = (at: number, loud: number): Layer[] => [
  { kind: 'air', from: 1300, to: 3800, narrow: 0.6, at, rise: 0.09, lasts: 0.24, loud },
  { kind: 'grains', count: 14, low: 2200, high: 6000, each: 0.006, at, lasts: 0.22, loud },
];

/** A short sound, and how it's played. */
export interface Recipe {
  layers: Layer[];
  /** How loud it is in the game, from 0 to 1. A chat is about 0.1. */
  loud: number;
  /** How much of the echo it gets, from 0 to 1. */
  echo: number;
  /** How many versions there are, for what you hear over and over. */
  versions?: number;
  /** How much higher or lower it can be each time. */
  varies?: number;
  /** The music makes room for it. */
  isBig?: boolean;
}

export const SOUNDS: Record<SoundId, Recipe> = {
  // A fingertip on wood. Every button that has no sound of its own has this one.
  tap: {
    layers: [
      { kind: 'struck', of: 'wood', pitch: 540, lasts: 0.07, loud: 1, soft: 0.002 },
      { kind: 'air', from: 900, only: 'low', rise: 0.002, lasts: 0.03, loud: 0.5 },
    ],
    loud: 0.022,
    echo: 0.05,
    versions: 3,
    varies: 0.08,
  },
  // A page of the book turns.
  tab: { layers: page(0, 1), loud: 0.026, echo: 0.1, versions: 3, varies: 0.1 },
  // The latch of a box, and a coin on a table.
  buy: {
    layers: [
      { kind: 'struck', of: 'wood', pitch: 310, lasts: 0.12, loud: 1 },
      { kind: 'struck', of: 'wood', pitch: 480, at: 0.06, lasts: 0.09, loud: 0.6 },
      { kind: 'struck', of: 'metal', pitch: 1450, at: 0.065, lasts: 0.22, loud: 0.12 },
    ],
    loud: 0.045,
    echo: 0.12,
    versions: 3,
    varies: 0.05,
  },
  wisp: {
    layers: [
      ...notes('glass', 'D6 A6 E6 D7', 0.085, 1.9),
      { kind: 'air', from: 3000, to: 6500, narrow: 1.5, rise: 0.12, lasts: 0.6, loud: 0.12 },
    ],
    loud: 0.05,
    echo: 0.6,
  },
  // A blade goes into dry earth, and the earth falls off it again.
  trowel: {
    layers: [
      { kind: 'air', from: 900, to: 2300, narrow: 0.8, rise: 0.05, lasts: 0.17, loud: 0.9 },
      {
        kind: 'grains',
        count: 90,
        low: 500,
        high: 3200,
        each: 0.012,
        early: 1.6,
        lasts: 0.3,
        loud: 0.5,
      },
      { kind: 'thump', from: 210, to: 120, at: 0.02, lasts: 0.1, loud: 0.35 },
      {
        kind: 'grains',
        count: 40,
        low: 700,
        high: 4200,
        each: 0.01,
        early: 1.4,
        at: 0.24,
        lasts: 0.3,
        loud: 0.3,
      },
    ],
    loud: 0.045,
    echo: 0.08,
    versions: 4,
    varies: 0.12,
  },
  pick: {
    layers: [
      { kind: 'struck', of: 'stone', pitch: 640, lasts: 0.11, loud: 0.8 },
      { kind: 'struck', of: 'metal', pitch: 1700, lasts: 0.35, loud: 0.1 },
      { kind: 'thump', from: 230, to: 85, lasts: 0.2, loud: 1 },
      {
        kind: 'grains',
        count: 26,
        low: 900,
        high: 4000,
        each: 0.018,
        early: 1.7,
        at: 0.09,
        lasts: 0.5,
        loud: 0.35,
      },
    ],
    loud: 0.07,
    echo: 0.2,
    versions: 4,
    varies: 0.1,
  },
  find: {
    layers: [...notes('tine', 'A5 D6', 0.11, 1.4), ...notes('glass', 'A6', 0, 1.2, 0.22, 0.25)],
    loud: 0.055,
    echo: 0.4,
  },
  good: { layers: notes('tine', 'G5 A5', 0.12, 1.1), loud: 0.04, echo: 0.35 },
  best: {
    layers: [
      ...notes('string', 'D4 A4 D5 E5 A5 D6', 0.075, 2.6),
      ...notes('bowl', 'D4', 0, 4, 0, 0.5),
      { kind: 'swell', pitch: pitchOf('A4'), at: 0.2, rise: 0.7, lasts: 3, loud: 0.16 },
    ],
    loud: 0.075,
    echo: 0.5,
    isBig: true,
  },
  level: { layers: notes('tine', 'D5 G5 A5', 0.1, 1.3), loud: 0.045, echo: 0.35 },
  // The book opens at a new page.
  chapter: {
    layers: [
      ...page(0, 0.5),
      ...page(0.2, 0.35),
      ...notes('string', 'D4 G4 A4 D5', 0.16, 2.8, 0.35),
      ...notes('bowl', 'D4', 0, 4.5, 0.35, 0.45),
    ],
    loud: 0.07,
    echo: 0.5,
    isBig: true,
  },
  quest: {
    layers: [
      { kind: 'struck', of: 'wood', pitch: 260, lasts: 0.14, loud: 0.6 },
      ...notes('string', 'A4 D5 E5', 0.13, 2, 0.08),
    ],
    loud: 0.055,
    echo: 0.35,
  },
  // Something old, and a cold breath of air.
  secret: {
    layers: [
      ...notes('bowl', 'E4', 0, 4.5, 0, 0.8),
      ...notes('glass', 'B5 E6', 0.4, 2.8, 0.3, 0.5),
      { kind: 'air', from: 500, to: 1500, narrow: 2, rise: 0.9, lasts: 2.6, loud: 0.16 },
    ],
    loud: 0.05,
    echo: 0.8,
  },
  // Two blows on the anvil, and the thing you made.
  craft: {
    layers: [
      { kind: 'struck', of: 'metal', pitch: 980, lasts: 0.9, loud: 0.7 },
      { kind: 'thump', from: 260, to: 120, lasts: 0.12, loud: 0.7 },
      { kind: 'struck', of: 'metal', pitch: 995, at: 0.26, lasts: 1.2, loud: 1 },
      { kind: 'thump', from: 260, to: 120, at: 0.26, lasts: 0.12, loud: 0.9 },
      ...notes('tine', 'A5 D6', 0.12, 1.4, 0.5, 0.7),
    ],
    loud: 0.055,
    echo: 0.35,
  },
  // The shell cracks, and somebody has something to say.
  egg: {
    layers: [
      { kind: 'grains', count: 9, low: 1500, high: 4200, each: 0.02, lasts: 0.14, loud: 0.9 },
      {
        kind: 'grains',
        count: 22,
        low: 1500,
        high: 5200,
        each: 0.016,
        at: 0.3,
        lasts: 0.3,
        loud: 1,
      },
      { kind: 'slide', from: 2100, to: 2900, at: 0.75, lasts: 0.09, loud: 0.4 },
      { kind: 'slide', from: 2300, to: 3200, at: 0.9, lasts: 0.1, loud: 0.45 },
      { kind: 'slide', from: 2700, to: 2200, at: 1.08, lasts: 0.15, loud: 0.4 },
      ...notes('tine', 'D5 A5', 0.12, 1.4, 0.8, 0.5),
    ],
    loud: 0.05,
    echo: 0.3,
  },
  plant: {
    layers: [
      {
        kind: 'grains',
        count: 60,
        low: 1800,
        high: 6500,
        each: 0.008,
        early: 1.3,
        lasts: 0.45,
        loud: 0.5,
      },
      ...notes('tine', 'G5 D6', 0.13, 1.2, 0.15, 0.8),
    ],
    loud: 0.04,
    echo: 0.25,
  },
  // Small bells on a ribbon.
  festival: {
    layers: [
      ...notes('glass', 'D6 A6 G6 D7 E6 A6', 0.09, 1.3),
      ...notes('string', 'D4 A4 D5', 0.09, 2.2, 0.1, 0.8),
      { kind: 'grains', count: 40, low: 4500, high: 9000, each: 0.03, lasts: 0.9, loud: 0.12 },
    ],
    loud: 0.06,
    echo: 0.45,
    isBig: true,
  },
  // Steps on gravel, and the way ahead.
  road: {
    layers: [
      {
        kind: 'grains',
        count: 24,
        low: 700,
        high: 3600,
        each: 0.012,
        early: 1.6,
        lasts: 0.16,
        loud: 0.35,
      },
      {
        kind: 'grains',
        count: 24,
        low: 600,
        high: 3200,
        each: 0.012,
        early: 1.6,
        at: 0.36,
        lasts: 0.16,
        loud: 0.35,
      },
      ...notes('string', 'G4 D5 G5', 0.15, 2.2, 0.45),
    ],
    loud: 0.055,
    echo: 0.35,
  },
  // A heavy door of stone.
  seal: {
    layers: [
      { kind: 'air', from: 160, to: 420, only: 'low', rise: 0.5, lasts: 1.8, loud: 1 },
      { kind: 'grains', count: 160, low: 250, high: 1600, each: 0.02, lasts: 1.6, loud: 0.35 },
      { kind: 'thump', from: 130, to: 55, at: 1.55, lasts: 0.5, loud: 1.2 },
      ...notes('bowl', 'D3 A4', 0.2, 5, 1.6, 0.7),
    ],
    loud: 0.075,
    echo: 0.7,
    isBig: true,
  },
  // A match, and a flame that takes.
  ritual: {
    layers: [
      { kind: 'air', from: 3800, to: 2200, narrow: 0.6, rise: 0.02, lasts: 0.3, loud: 0.6 },
      {
        kind: 'grains',
        count: 26,
        low: 1200,
        high: 5000,
        each: 0.005,
        early: 1.5,
        lasts: 0.5,
        loud: 0.4,
      },
      { kind: 'air', from: 280, to: 520, narrow: 0.7, at: 0.12, rise: 0.25, lasts: 1.1, loud: 0.7 },
      { kind: 'swell', pitch: pitchOf('D4'), at: 0.2, rise: 0.8, lasts: 2.6, loud: 0.3 },
    ],
    loud: 0.045,
    echo: 0.45,
  },
  // A cork, and then something that you shouldn't smell first.
  potion: {
    layers: [
      { kind: 'slide', from: 380, to: 900, rise: 0.004, lasts: 0.05, loud: 1 },
      { kind: 'air', from: 1500, rise: 0.002, lasts: 0.04, loud: 0.5 },
      {
        kind: 'grains',
        count: 16,
        low: 350,
        high: 1100,
        each: 0.05,
        bubble: true,
        at: 0.18,
        lasts: 0.75,
        loud: 0.5,
      },
    ],
    loud: 0.045,
    echo: 0.15,
    versions: 3,
    varies: 0.08,
  },
  // Somebody knocks.
  moment: {
    layers: [
      { kind: 'struck', of: 'wood', pitch: 235, lasts: 0.16, loud: 0.8 },
      { kind: 'struck', of: 'wood', pitch: 240, at: 0.19, lasts: 0.18, loud: 1 },
      ...notes('glass', 'A5', 0, 1.6, 0.36, 0.3),
    ],
    loud: 0.035,
    echo: 0.4,
  },
  // The notes of a circle come from the theme in music.data.ts. This is the ground closing.
  circle: {
    layers: [
      { kind: 'thump', from: 120, to: 60, lasts: 0.7, loud: 0.9 },
      { kind: 'air', from: 220, to: 700, narrow: 0.9, rise: 1.1, lasts: 3.2, loud: 0.4 },
      { kind: 'swell', pitch: pitchOf('D3'), rise: 0.7, lasts: 6, loud: 1, bright: 0.62 },
      { kind: 'swell', pitch: pitchOf('A3'), at: 0.3, rise: 0.9, lasts: 5.5, loud: 0.6 },
      ...notes('bowl', 'D3', 0, 6, 0, 0.8),
    ],
    loud: 0.055,
    echo: 0.7,
    isBig: true,
  },
  rewrite: {
    layers: [
      ...[0, 0.26, 0.48, 0.66, 0.81, 0.93, 1.03].flatMap((at) => page(at, 0.4)),
      { kind: 'thump', from: 150, to: 65, at: 1.35, lasts: 0.5, loud: 0.8 },
      { kind: 'swell', pitch: pitchOf('D3'), at: 0.9, rise: 1, lasts: 6, loud: 0.8, bright: 0.6 },
      { kind: 'swell', pitch: pitchOf('A3'), at: 1.1, rise: 1, lasts: 5.5, loud: 0.5 },
      ...notes('string', 'D3 A3 D4 G4 A4 D5', 0.14, 3.4, 1.4, 0.9),
      ...notes('bowl', 'D4', 0, 5.5, 1.4, 0.6),
    ],
    loud: 0.08,
    echo: 0.7,
    isBig: true,
  },
  // Something draws a breath.
  warning: {
    layers: [
      { kind: 'air', from: 260, to: 620, narrow: 1.6, rise: 0.55, lasts: 0.85, loud: 0.8 },
      { kind: 'swell', pitch: pitchOf('E3'), rise: 0.5, lasts: 0.95, loud: 0.8, bright: 0.8 },
      { kind: 'swell', pitch: pitchOf('F3'), rise: 0.55, lasts: 0.95, loud: 0.65, bright: 0.8 },
    ],
    loud: 0.075,
    echo: 0.3,
  },
  blow: {
    layers: [
      { kind: 'thump', from: 240, to: 55, lasts: 0.5, loud: 1 },
      { kind: 'air', from: 900, to: 200, only: 'low', rise: 0.004, lasts: 0.35, loud: 0.8 },
      {
        kind: 'grains',
        count: 30,
        low: 300,
        high: 1800,
        each: 0.02,
        early: 2,
        lasts: 0.4,
        loud: 0.35,
      },
    ],
    loud: 0.095,
    echo: 0.35,
    versions: 3,
    varies: 0.08,
  },
  // The blow lands on something that holds.
  block: {
    layers: [
      { kind: 'thump', from: 280, to: 130, lasts: 0.16, loud: 0.7 },
      ...notes('bowl', 'A4', 0, 1.6, 0, 0.9),
      ...notes('glass', 'E6', 0, 1.1, 0.01, 0.35),
    ],
    loud: 0.08,
    echo: 0.45,
    versions: 2,
    varies: 0.04,
  },
  cast: {
    layers: [
      { kind: 'air', from: 450, to: 3200, narrow: 1.4, rise: 0.16, lasts: 0.42, loud: 0.9 },
      {
        kind: 'grains',
        count: 30,
        low: 2500,
        high: 7500,
        each: 0.03,
        at: 0.1,
        lasts: 0.45,
        loud: 0.12,
      },
      ...notes('glass', 'A5', 0, 0.9, 0.16, 0.2),
    ],
    loud: 0.055,
    echo: 0.4,
    versions: 2,
    varies: 0.06,
  },
  // The dream is over, and it's still dark outside.
  won: {
    layers: [
      ...notes('string', 'E4 A4 B4 E5 A5', 0.12, 3),
      ...notes('bowl', 'A3', 0, 5, 0.5, 0.8),
      { kind: 'swell', pitch: pitchOf('E4'), at: 0.3, rise: 1.2, lasts: 4.5, loud: 0.3 },
    ],
    loud: 0.075,
    echo: 0.6,
    isBig: true,
  },
  lost: {
    layers: [
      ...notes('string', 'E4 C4 B3', 0.32, 2.8, 0, 0.8),
      { kind: 'swell', pitch: pitchOf('E3'), at: 0.3, rise: 0.7, lasts: 3.4, loud: 0.5 },
      { kind: 'air', from: 700, to: 260, narrow: 1.2, at: 0.2, rise: 0.6, lasts: 2.4, loud: 0.4 },
    ],
    loud: 0.06,
    echo: 0.6,
    isBig: true,
  },
};

/**
 * The sound of each kind of good news. A key such as 'level.mining' starts with its kind. Whatever
 * isn't here sounds good, or best if it's big.
 */
export const NEWS: Record<string, SoundId> = {
  level: 'level',
  familiar: 'level',
  mastery: 'level',
  archaeology: 'level',
  crafting: 'level',
  chapter: 'chapter',
  quest: 'quest',
  guild: 'quest',
  guilds: 'quest',
  lore: 'secret',
  secret: 'secret',
  omen: 'secret',
  blueprint: 'secret',
  craft: 'craft',
  egg: 'egg',
  seeds: 'plant',
  plant: 'plant',
  festival: 'festival',
  festivalFind: 'find',
  found: 'find',
  trip: 'road',
  wayfaring: 'road',
  ruin: 'road',
  trail: 'road',
  seal: 'seal',
  dream: 'won',
  circle: 'circle',
  rewrite: 'rewrite',
};

/** Hiss that never stops, and gets louder and softer with the wind. */
export interface Stream {
  only: 'lowpass' | 'highpass' | 'bandpass';
  at: number;
  narrow?: number;
  loud: number;
  /** How much of its loudness comes and goes, from 0 to 1. */
  gusts?: number;
  /** How fast it does. At 1 it takes about a second. */
  pace?: number;
  /** A strong gust also sounds higher, by up to this many hertz. */
  climbs?: number;
}

/** A small sound that comes now and then, from somewhere to the left or the right. */
export interface Visitor {
  layers: Layer[];
  loud: number;
  /** How many seconds there are between two of them, roughly. */
  every: number;
  /** How far away it is: with 1 you hear only its echo. */
  far: number;
  versions?: number;
}

/** Many small sounds that repeat without an end. They all last as long as the loop does. */
export interface Loop {
  seconds: number;
  layers: Layer[];
  loud: number;
}

/** What a place sounds like. */
export interface Place {
  streams: Stream[];
  /** Many small sounds, worked out once and then repeated. */
  loop?: Loop;
  visitors?: Visitor[];
}

const chirps = (all: [at: number, from: number, to: number, lasts: number][]): Layer[] =>
  all.map(([at, from, to, lasts]) => ({ kind: 'slide', at, from, to, lasts, loud: 1 }));

/** A phrase that starts slowly and ends in a trill. */
const WARBLER: Visitor = {
  layers: chirps([
    [0, 3100, 3500, 0.12],
    [0.2, 3100, 3500, 0.12],
    [0.4, 3900, 3200, 0.1],
    ...Array.from({ length: 9 }, (_, index): [number, number, number, number] => [
      0.56 + index * 0.055,
      4300 - index * 70,
      3300 - index * 40,
      0.045,
    ]),
    [1.1, 2700, 3700, 0.16],
  ]),
  loud: 0.022,
  every: 19,
  far: 0.6,
  versions: 1,
};
/** Two notes, the second one lower. */
const TITMOUSE: Visitor = {
  layers: chirps(
    [0, 0.42, 0.84].flatMap((at): [number, number, number, number][] => [
      [at, 3950, 3900, 0.13],
      [at + 0.18, 3180, 3120, 0.17],
    ]),
  ),
  loud: 0.018,
  every: 27,
  far: 0.7,
};
const OWL: Visitor = {
  layers: [
    { kind: 'slide', from: 370, to: 392, rise: 0.12, lasts: 0.5, loud: 1 },
    { kind: 'slide', from: 360, to: 385, at: 1.25, rise: 0.05, lasts: 0.16, loud: 0.6 },
    {
      kind: 'slide',
      from: 392,
      to: 352,
      at: 1.5,
      rise: 0.15,
      lasts: 1.1,
      loud: 1,
      wobble: { often: 7, deep: 0.012 },
    },
    { kind: 'air', from: 420, narrow: 3, rise: 0.4, lasts: 2.5, loud: 0.12 },
  ],
  loud: 0.02,
  every: 48,
  far: 0.85,
};
const POP: Visitor = {
  layers: [
    { kind: 'struck', of: 'wood', pitch: 1100, lasts: 0.03, loud: 1 },
    { kind: 'grains', count: 5, low: 1200, high: 5200, each: 0.006, lasts: 0.07, loud: 0.7 },
  ],
  loud: 0.02,
  every: 2.6,
  far: 0.1,
  versions: 5,
};
const PEBBLES: Visitor = {
  layers: [0, 0.21, 0.35, 0.44, 0.5].map((at, index) => ({
    kind: 'struck',
    of: 'stone',
    pitch: 1250 + index * 190,
    at,
    lasts: 0.05,
    loud: 1 - index * 0.17,
  })),
  loud: 0.018,
  every: 21,
  far: 0.5,
  versions: 3,
};
/** The wheel of the mill: a paddle, and the axle under it. */
const WHEEL: Visitor = {
  layers: [
    { kind: 'struck', of: 'wood', pitch: 175, lasts: 0.2, loud: 1 },
    { kind: 'struck', of: 'wood', pitch: 262, at: 0.14, lasts: 0.12, loud: 0.45 },
    {
      kind: 'grains',
      count: 18,
      low: 500,
      high: 1600,
      each: 0.04,
      bubble: true,
      at: 0.1,
      lasts: 0.4,
      loud: 0.14,
    },
  ],
  loud: 0.02,
  every: 3.1,
  far: 0.2,
  versions: 4,
};
/** Somebody hammers a peg in, two valleys away. */
const HAMMER: Visitor = {
  layers: [0, 0.46, 0.93, 1.38].map((at, index) => ({
    kind: 'struck',
    of: 'wood',
    pitch: 420 + index * 14,
    at,
    lasts: 0.1,
    loud: 0.8 + (index % 2) * 0.2,
  })),
  loud: 0.016,
  every: 24,
  far: 0.75,
  versions: 2,
};
const ANVIL: Visitor = {
  layers: [0, 0.5, 0.74].map((at, index) => ({
    kind: 'struck',
    of: 'metal',
    pitch: 940 + index * 8,
    at,
    lasts: 1,
    loud: index === 1 ? 1 : 0.6,
  })),
  loud: 0.013,
  every: 31,
  far: 0.7,
  versions: 2,
};
const PAGE: Visitor = { layers: page(0, 1), loud: 0.013, every: 23, far: 0.15, versions: 3 };
/** A pen on rough paper. */
const PEN: Visitor = {
  layers: [0, 0.17, 0.3, 0.52, 0.66, 0.78].map((at, index) => ({
    kind: 'air',
    from: 3200 + (index % 3) * 500,
    to: 4200 - (index % 2) * 700,
    narrow: 1.2,
    at,
    rise: 0.03,
    lasts: 0.1 + (index % 2) * 0.05,
    loud: 1,
  })),
  loud: 0.007,
  every: 14,
  far: 0.1,
  versions: 3,
};
/** Something says a word, but not quite. */
const WHISPER: Visitor = {
  layers: [0, 0.22, 0.4, 0.75].map((at, index) => ({
    kind: 'air',
    from: 1500 + index * 420,
    to: 2700 - index * 300,
    narrow: 2.4,
    at,
    rise: 0.06,
    lasts: 0.2,
    loud: 1,
  })),
  loud: 0.016,
  every: 7,
  far: 0.8,
  versions: 4,
};

/** Embers. The bigger cracks come by themselves. */
const EMBERS: Layer = {
  kind: 'grains',
  count: 150,
  low: 900,
  high: 5500,
  each: 0.004,
  lasts: 0,
  loud: 1,
};
const rain = (count: number, low: number, high: number): Layer => ({
  kind: 'grains',
  count,
  low,
  high,
  each: 0.007,
  lasts: 0,
  loud: 1,
});
const QUIET_WIND: Place = {
  streams: [
    { only: 'bandpass', at: 330, narrow: 0.8, loud: 0.08, gusts: 0.7, pace: 0.3, climbs: 160 },
  ],
};

/** The quiet place behind each tab. */
export const PLACES: Record<Tab | 'dream', Place> = {
  // The hearth.
  Story: {
    streams: [
      { only: 'lowpass', at: 240, loud: 0.12, gusts: 0.4, pace: 1.6 },
      { only: 'bandpass', at: 620, narrow: 0.6, loud: 0.022, gusts: 0.6, pace: 2.4, climbs: 200 },
    ],
    loop: { seconds: 11, layers: [EMBERS], loud: 0.012 },
    visitors: [POP],
  },
  // Wind around the standing stones, and an owl.
  Magic: {
    streams: [
      { only: 'bandpass', at: 300, narrow: 1.1, loud: 0.11, gusts: 0.8, pace: 0.35, climbs: 190 },
      { only: 'bandpass', at: 780, narrow: 5, loud: 0.02, gusts: 0.95, pace: 0.45, climbs: 260 },
    ],
    visitors: [OWL],
  },
  // Leaves and birds.
  Gather: {
    streams: [
      { only: 'bandpass', at: 2600, narrow: 0.7, loud: 0.01, gusts: 0.9, pace: 0.6, climbs: 900 },
      { only: 'bandpass', at: 420, narrow: 0.6, loud: 0.03, gusts: 0.7, pace: 0.35, climbs: 160 },
    ],
    visitors: [WARBLER, TITMOUSE],
  },
  // The stream under the mill.
  Processing: {
    streams: [
      { only: 'bandpass', at: 700, narrow: 0.5, loud: 0.022, gusts: 0.25, pace: 1.2, climbs: 120 },
      { only: 'highpass', at: 3200, loud: 0.004, gusts: 0.3, pace: 0.9 },
    ],
    loop: {
      seconds: 9,
      layers: [
        {
          kind: 'grains',
          count: 520,
          low: 380,
          high: 1700,
          each: 0.05,
          bubble: true,
          lasts: 0,
          loud: 1,
        },
      ],
      loud: 0.02,
    },
    visitors: [WHEEL],
  },
  // Wind over open ground.
  Explore: {
    streams: [
      { only: 'bandpass', at: 460, narrow: 1.3, loud: 0.06, gusts: 0.85, pace: 0.4, climbs: 340 },
      { only: 'lowpass', at: 230, loud: 0.07, gusts: 0.6, pace: 0.3 },
      { only: 'highpass', at: 4200, loud: 0.0018, gusts: 0.95, pace: 0.4 },
    ],
    visitors: [PEBBLES],
  },
  // Rain on the scaffolding.
  Buildings: {
    streams: [
      { only: 'highpass', at: 2200, loud: 0.009, gusts: 0.4, pace: 0.4 },
      { only: 'bandpass', at: 520, narrow: 0.5, loud: 0.018, gusts: 0.4, pace: 0.3, climbs: 80 },
    ],
    loop: { seconds: 8, layers: [rain(1100, 900, 6000), rain(160, 350, 900)], loud: 0.018 },
    visitors: [HAMMER],
  },
  // The fire in the forge.
  Equipment: {
    streams: [
      { only: 'lowpass', at: 330, loud: 0.13, gusts: 0.5, pace: 2 },
      { only: 'bandpass', at: 900, narrow: 0.6, loud: 0.016, gusts: 0.6, pace: 2.8, climbs: 300 },
    ],
    loop: { seconds: 11, layers: [EMBERS], loud: 0.009 },
    visitors: [ANVIL, { ...POP, every: 5 }],
  },
  // Rain on the roof, heard from the desk.
  Research: {
    streams: [
      { only: 'bandpass', at: 700, narrow: 0.5, loud: 0.018, gusts: 0.4, pace: 0.3, climbs: 90 },
      { only: 'lowpass', at: 260, loud: 0.05, gusts: 0.5, pace: 0.3 },
    ],
    loop: { seconds: 8, layers: [rain(520, 450, 1900)], loud: 0.012 },
    visitors: [PAGE, PEN],
  },
  Character: QUIET_WIND,
  Log: { ...QUIET_WIND, visitors: [PAGE] },
  Settings: QUIET_WIND,
  // There's no weather in a bad dream.
  dream: {
    streams: [
      { only: 'bandpass', at: 165, narrow: 5, loud: 0.2, gusts: 0.6, pace: 0.8, climbs: 30 },
      { only: 'bandpass', at: 466, narrow: 7, loud: 0.05, gusts: 0.9, pace: 0.6, climbs: 60 },
    ],
    visitors: [WHISPER],
  },
};
