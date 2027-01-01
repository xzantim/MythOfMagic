import { SoundId } from './sound.service';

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
  /** A whistle that slides from one pitch to another. */
  | (Base & {
      kind: 'slide';
      from: number;
      to?: number;
      rise?: number;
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

/** A star in the chart: a glass tone with some breath around it. Together they are a scale of five notes. */
const star = (note: string): Recipe => ({
  layers: [
    ...notes('glass', note, 0, 1.5),
    { kind: 'struck', of: 'tine', pitch: pitchOf(note), lasts: 0.9, loud: 0.7 },
    { kind: 'air', from: 2600, to: 4200, narrow: 0.6, rise: 0.03, lasts: 0.22, loud: 0.12 },
  ],
  loud: 0.05,
  echo: 0.5,
});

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
  // Somebody lights a lamp a long way off, in the quiet before the story begins.
  lamp: {
    layers: [
      { kind: 'air', from: 300, to: 460, narrow: 1.2, rise: 1.6, lasts: 4.5, loud: 0.25 },
      { kind: 'air', from: 1800, to: 700, narrow: 1, at: 0.9, rise: 0.05, lasts: 0.5, loud: 0.3 },
      { kind: 'swell', pitch: pitchOf('D3'), at: 1, rise: 1.4, lasts: 5, loud: 0.7, bright: 0.5 },
      ...notes('bowl', 'D4 A4', 0.9, 4, 1.1, 0.5),
    ],
    loud: 0.04,
    echo: 0.7,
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
  star1: star('D4'),
  star2: star('E4'),
  star3: star('G4'),
  star4: star('A4'),
  star5: star('B4'),
  star6: star('D5'),
  star7: star('E5'),
  star8: star('G5'),
  star9: star('A5'),
  // The player has repeated the whole pattern.
  aligned: {
    layers: [
      ...notes('glass', 'G4 B4 D5 G5', 0.07, 1.8, 0.12),
      { kind: 'air', from: 900, to: 4200, narrow: 0.9, rise: 0.25, lasts: 0.8, loud: 0.3 },
    ],
    loud: 0.045,
    echo: 0.6,
  },
  // The light goes out.
  faded: {
    layers: [
      { kind: 'thump', from: 130, to: 55, lasts: 0.5, loud: 0.7 },
      ...notes('bowl', 'E4 C4', 0.18, 2.2, 0, 0.8),
      { kind: 'air', from: 1500, to: 240, narrow: 1.1, rise: 0.05, lasts: 1.1, loud: 0.5 },
    ],
    loud: 0.05,
    echo: 0.6,
  },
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
