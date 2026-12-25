import { SoundId } from './sound.service';
import { Tab } from './tab-icon';

/**
 * One part of a short sound: a tone, or noise that goes through a filter. Noise sounds like wind,
 * earth or paper, depending on what the filter lets through.
 */
export interface Part {
  kind: 'tone' | 'lowpass' | 'highpass' | 'bandpass';
  /** The pitch of a tone, or where the filter is, in hertz. It slides to `to` if there is one. */
  from: number;
  to?: number;
  /** How narrow the filter is. */
  narrow?: number;
  /** When it starts, how long it takes to get loud and how long it lasts, in seconds. */
  at?: number;
  rise?: number;
  lasts: number;
  /** How loud it gets, from 0 to 1. */
  loud: number;
}

/** Noise that never stops, and slowly gets louder and softer. */
export interface Stream {
  kind: 'lowpass' | 'highpass' | 'bandpass';
  at: number;
  narrow?: number;
  loud: number;
  /** How often in a second it swells, and how much: 0.5 goes from half as loud to half louder. */
  sway?: number;
  swing?: number;
}

/** What a place sounds like: the streams, and small sounds that come at random times. */
export interface Background {
  streams: Stream[];
  now?: { parts: Part[]; every: number }[];
}

/** Several tones that ring out together, such as glass or a bell. */
const ring = (loud: number, lasts: number, ...pitches: number[]): Part[] =>
  pitches.map((from, index) => ({
    kind: 'tone',
    from,
    at: index * 0.07,
    rise: 0.006,
    lasts: lasts - index * 0.1,
    loud: loud / (index + 1),
  }));

export const SOUNDS: Record<SoundId, Part[]> = {
  // Glass, very light.
  wisp: [
    ...ring(0.2, 1.5, 1318, 1976, 2640),
    { kind: 'tone', from: 5280, rise: 0.004, lasts: 0.3, loud: 0.03 },
  ],
  // Two strokes through dry earth.
  trowel: [
    { kind: 'bandpass', from: 1500, to: 2600, narrow: 0.9, rise: 0.05, lasts: 0.17, loud: 0.95 },
    {
      kind: 'bandpass',
      from: 2300,
      to: 1100,
      narrow: 0.9,
      at: 0.15,
      rise: 0.03,
      lasts: 0.18,
      loud: 0.7,
    },
  ],
  // A knock, a click of metal, and what rolls away.
  pick: [
    { kind: 'tone', from: 190, to: 70, rise: 0.003, lasts: 0.2, loud: 0.6 },
    { kind: 'bandpass', from: 1300, narrow: 0.7, rise: 0.002, lasts: 0.07, loud: 0.8 },
    { kind: 'tone', from: 2350, rise: 0.002, lasts: 0.16, loud: 0.05 },
    { kind: 'highpass', from: 2500, at: 0.12, rise: 0.02, lasts: 0.14, loud: 0.1 },
    { kind: 'highpass', from: 2800, at: 0.27, rise: 0.02, lasts: 0.1, loud: 0.06 },
  ],
  find: ring(0.18, 1.1, 880, 1320),
  // A low note. The higher parts are for phones, whose speakers can't play the lowest one.
  circle: [
    { kind: 'tone', from: 65.4, rise: 0.5, lasts: 5, loud: 0.26 },
    { kind: 'tone', from: 130.8, rise: 0.4, lasts: 4.6, loud: 0.3 },
    { kind: 'tone', from: 196.4, rise: 0.6, lasts: 4.2, loud: 0.16 },
    { kind: 'tone', from: 262.3, rise: 0.8, lasts: 3.6, loud: 0.09 },
    { kind: 'bandpass', from: 300, to: 900, narrow: 1, rise: 1.2, lasts: 3.5, loud: 0.08 },
  ],
  good: ring(0.12, 0.7, 659),
  best: ring(0.2, 2, 523, 784, 1046),
  // The latch of a box.
  buy: [
    { kind: 'bandpass', from: 2600, narrow: 1.2, rise: 0.002, lasts: 0.04, loud: 0.5 },
    { kind: 'tone', from: 430, to: 360, rise: 0.003, lasts: 0.1, loud: 0.2 },
  ],
  // Pages that turn, over a low note.
  rewrite: [
    ...[0, 0.28, 0.5, 0.68, 0.84].map((at): Part => ({
      kind: 'bandpass',
      from: 1400,
      to: 3600,
      narrow: 0.6,
      at,
      rise: 0.09,
      lasts: 0.22,
      loud: 0.3,
    })),
    { kind: 'tone', from: 98, at: 0.6, rise: 0.8, lasts: 4, loud: 0.3 },
    { kind: 'tone', from: 196, at: 0.7, rise: 0.8, lasts: 3.6, loud: 0.2 },
    { kind: 'tone', from: 294, at: 0.9, rise: 0.8, lasts: 3, loud: 0.1 },
  ],
  // A growl that rises.
  warning: [
    { kind: 'tone', from: 150, to: 260, rise: 0.25, lasts: 0.8, loud: 0.3 },
    { kind: 'tone', from: 157, to: 273, rise: 0.25, lasts: 0.8, loud: 0.25 },
    { kind: 'bandpass', from: 350, to: 700, narrow: 1.5, rise: 0.3, lasts: 0.8, loud: 0.25 },
  ],
  blow: [
    { kind: 'tone', from: 170, to: 50, rise: 0.004, lasts: 0.45, loud: 0.7 },
    { kind: 'lowpass', from: 700, to: 200, rise: 0.004, lasts: 0.3, loud: 0.7 },
  ],
  block: [
    ...ring(0.2, 0.8, 587, 1370),
    { kind: 'tone', from: 190, to: 110, rise: 0.003, lasts: 0.15, loud: 0.4 },
  ],
  cast: [
    { kind: 'bandpass', from: 500, to: 2800, narrow: 1.5, rise: 0.12, lasts: 0.35, loud: 0.35 },
    { kind: 'tone', from: 420, to: 760, rise: 0.08, lasts: 0.35, loud: 0.1 },
  ],
};

const CRACKLE: Part[] = [
  { kind: 'highpass', from: 1800, rise: 0.001, lasts: 0.025, loud: 0.35 },
  { kind: 'bandpass', from: 700, narrow: 1, at: 0.01, rise: 0.001, lasts: 0.05, loud: 0.2 },
];
const DROP: Part[] = [
  { kind: 'tone', from: 1500, to: 900, rise: 0.002, lasts: 0.05, loud: 0.05 },
  { kind: 'highpass', from: 3500, rise: 0.001, lasts: 0.02, loud: 0.08 },
];
const BIRD: Part[] = [0, 0.16, 0.3, 0.62].map((at, index) => ({
  kind: 'tone',
  from: 2500 + index * 120,
  to: 3100 - index * 90,
  at,
  rise: 0.02,
  lasts: 0.12,
  loud: 0.035,
}));
const PEBBLE: Part[] = [0, 0.19, 0.31, 0.38].map((at, index) => ({
  kind: 'bandpass',
  from: 1700 + index * 250,
  narrow: 5,
  at,
  rise: 0.001,
  lasts: 0.05,
  loud: 0.35 - index * 0.07,
}));
/** The wheel of the mill turns over. */
const KNOCK: Part[] = [
  { kind: 'tone', from: 210, to: 150, rise: 0.004, lasts: 0.12, loud: 0.12 },
  { kind: 'bandpass', from: 500, narrow: 2, rise: 0.003, lasts: 0.08, loud: 0.2 },
];

const QUIET_WIND: Background = {
  streams: [{ kind: 'bandpass', at: 380, narrow: 0.9, loud: 0.3, sway: 0.07, swing: 0.6 }],
};

export const BACKGROUNDS: Record<Tab | 'dream', Background> = {
  // The hearth.
  Story: {
    streams: [
      { kind: 'lowpass', at: 260, loud: 0.4, sway: 0.31, swing: 0.3 },
      { kind: 'bandpass', at: 800, narrow: 0.6, loud: 0.06, sway: 0.7, swing: 0.5 },
    ],
    now: [{ parts: CRACKLE, every: 0.55 }],
  },
  // Wind around the standing stones.
  Magic: {
    streams: [
      { kind: 'bandpass', at: 320, narrow: 1.4, loud: 0.45, sway: 0.08, swing: 0.7 },
      { kind: 'bandpass', at: 860, narrow: 5, loud: 0.12, sway: 0.13, swing: 0.9 },
    ],
  },
  // Leaves, and sometimes a bird.
  Gather: {
    streams: [
      { kind: 'bandpass', at: 2400, narrow: 0.5, loud: 0.07, sway: 0.11, swing: 0.8 },
      { kind: 'bandpass', at: 420, narrow: 0.7, loud: 0.2, sway: 0.07, swing: 0.6 },
    ],
    now: [{ parts: BIRD, every: 13 }],
  },
  // The stream under the mill.
  Processing: {
    streams: [
      { kind: 'bandpass', at: 620, narrow: 0.6, loud: 0.17, sway: 0.4, swing: 0.2 },
      { kind: 'bandpass', at: 1900, narrow: 0.8, loud: 0.06, sway: 1.3, swing: 0.4 },
    ],
    now: [{ parts: KNOCK, every: 2.8 }],
  },
  // Wind over open ground.
  Explore: {
    streams: [
      { kind: 'bandpass', at: 520, narrow: 1.8, loud: 0.38, sway: 0.09, swing: 0.8 },
      { kind: 'lowpass', at: 240, loud: 0.25, sway: 0.05, swing: 0.5 },
    ],
    now: [{ parts: PEBBLE, every: 17 }],
  },
  // Steady rain on the scaffolding.
  Buildings: {
    streams: [
      { kind: 'highpass', at: 1500, loud: 0.045, sway: 0.06, swing: 0.4 },
      { kind: 'bandpass', at: 500, narrow: 0.5, loud: 0.1, sway: 0.05, swing: 0.3 },
    ],
    now: [{ parts: DROP, every: 0.3 }],
  },
  // The fire in the forge.
  Equipment: {
    streams: [
      { kind: 'lowpass', at: 330, loud: 0.5, sway: 0.45, swing: 0.4 },
      { kind: 'bandpass', at: 1200, narrow: 0.6, loud: 0.04, sway: 0.9, swing: 0.5 },
    ],
    now: [{ parts: CRACKLE, every: 1.1 }],
  },
  // Rain, heard from inside.
  Research: {
    streams: [
      { kind: 'bandpass', at: 900, narrow: 0.5, loud: 0.1, sway: 0.07, swing: 0.4 },
      { kind: 'lowpass', at: 300, loud: 0.2, sway: 0.05, swing: 0.4 },
    ],
    now: [{ parts: DROP, every: 0.9 }],
  },
  Character: QUIET_WIND,
  Log: QUIET_WIND,
  Settings: QUIET_WIND,
  // A bad dream hums.
  dream: {
    streams: [
      { kind: 'bandpass', at: 180, narrow: 9, loud: 1, sway: 0.23, swing: 0.5 },
      { kind: 'bandpass', at: 271, narrow: 12, loud: 0.7, sway: 0.17, swing: 0.8 },
    ],
  },
};
