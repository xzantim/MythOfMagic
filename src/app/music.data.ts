import { Tab } from './tab-icon';

/** What plays the music. The first four are struck or plucked, and the others hold a note. */
export type Instrument = 'harp' | 'tine' | 'bowl' | 'glass' | 'strings' | 'choir' | 'deep';

/** What one instrument plays in a piece. */
export interface Part {
  /** If there are several, the game picks one each time, so that a piece isn't always the same. */
  by: Instrument[];
  /**
   * The notes, one after the other. D4 is one step long and D4*3 three steps. D3+A3 are together, a
   * dot is a rest, and | is only there to read it more easily: it's the end of a bar.
   */
  notes: string;
  /** How loud it is, from 0 to 1. */
  loud: number;
  /** How likely it is to be there at all. Without it, it always is. */
  chance?: number;
}

export interface Piece {
  id: string;
  /** How many seconds a step lasts, and how many steps are in a bar. */
  step: number;
  bar: number;
  /** Makes up for a piece with few notes, so that all of them are about equally loud. */
  loud: number;
  parts: Part[];
  /**
   * The first and the last bar of a stretch that is played twice, counted from 1. It makes a piece
   * longer without anything new to work out. No note may be held into or out of it.
   */
  again?: [number, number];
  /** The tabs that it suits best. */
  suits: Tab[];
}

/**
 * The theme of the Waking, one note for each circle. When you draw a circle, you hear the notes of
 * all circles until then. So only the ninth one finishes it.
 */
export const THEME = ['D4', 'A4', 'G4', 'A4', 'C5', 'B4', 'G4', 'A4', 'D5'];

const repeat = (bars: string, times: number) => Array(times).fill(bars).join(' | ');

/** By the fire, with the theme. */
const HEARTH: Piece = {
  id: 'hearth',
  step: 0.44,
  bar: 6,
  loud: 1,
  again: [11, 18],
  suits: ['Story', 'Character', 'Log', 'Settings'],
  parts: [
    {
      by: ['harp'],
      loud: 0.6,
      notes: `
        D3 A3 D4 F4 D4 A3 | D3 A3 D4 E4 D4 A3 |
        D3 A3 D4 F4 D4 A3 | D3 A3 E4 G4 E4 A3 | C3 G3 C4 E4 C4 G3 | C3 G3 D4 E4 D4 G3 |
        F3 C4 F4 A4 F4 C4 | G3 D4 G4 B4 G4 D4 | A3 E4 A4 C5 A4 E4 | D3 A3 D4 A4 D4 A3 |
        F3 C4 F4 A4 F4 C4 | G3 D4 G4 B4 G4 D4 | A3 E4 A4 C5 A4 E4 | A3 E4 G4 C5 G4 E4 |
        F3 C4 F4 A4 F4 C4 | C3 G3 C4 E4 C4 G3 | G3 B3 D4 G4 D4 B3 | A3 C4 E4 A4 E4 C4 |
        D3 A3 D4 F4 D4 A3 | D3 A3 E4 G4 E4 A3 | C3 G3 C4 E4 C4 G3 | C3 G3 D4 E4 D4 G3 |
        F3 C4 F4 A4 F4 C4 | G3 D4 G4 B4 G4 D4 | D3 A3 D4 E4 D4 A3 | D3*2 A3*2 D4*2 | D4*6`,
    },
    {
      by: ['tine', 'glass', 'harp'],
      loud: 0.85,
      notes: `
        .*6 | .*6 |
        D5*3 A5*3 | G5*2 A5*4 | C6*3 B5*3 | G5*6 |
        A5*6 | D6*6 | .*6 | .*6 |
        A5*2 G5 F5*3 | B5*2 A5 G5*3 | E5*3 A5*3 | C6*2 B5 A5*3 |
        A5*2 G5 F5*3 | E5*3 G5*3 | D5*3 B4*3 | C5*2 D5 E5*3 |
        D5*3 A5*3 | G5*2 A5*4 | C6*3 B5*3 | G5*6 |
        A5*6 | D6*6 | .*6 | .*6 | D5*6`,
    },
    {
      by: ['strings'],
      loud: 0.42,
      notes: `
        .*6 | .*6 |
        D3+A3+F4*12 | C3+G3+E4*12 |
        F3+C4+A4*6 | G3+D4+B4*6 | A3+C4+E4*6 | D3+A3+F4*6 |
        F3+C4+A4*6 | G3+D4+B4*6 | A3+E4+C5*12 |
        F3+C4+A4*6 | C3+G3+E4*6 | G3+B3+D4*6 | A3+C4+E4*6 |
        D3+A3+F4*12 | C3+G3+E4*12 |
        F3+C4+A4*6 | G3+D4+B4*6 | D3+A3+D4*18`,
    },
  ],
};

/** Very old stones, and a lot of room between them. */
const STONES: Piece = {
  id: 'stones',
  step: 1.1,
  bar: 4,
  loud: 1.35,
  again: [9, 12],
  suits: ['Magic'],
  parts: [
    {
      by: ['strings', 'choir'],
      loud: 0.5,
      notes: `
        A3+E4*4 | A3+C4+E4*4 | F3+C4+A4*4 | G3+D4+G4*4 | A3+C4+E4*4 | E3+B3+G4*4 |
        F3+C4+A4*4 | C3+G3+E4*4 | D3+A3+F4*4 | A3+C4+E4*4 | F3+C4+A4*4 | G3+D4+B4*4 |
        A3+E4+C5*4 | A3+E4+A4*8`,
    },
    {
      by: ['bowl'],
      loud: 0.55,
      notes: `
        A3*4 | E4*4 | F3*4 | G3*4 | A3*4 | E3*4 |
        F3*4 | C4*4 | D3*4 | A3*4 | F3*4 | G3*4 | A3*4 | E4*4 | A3*4`,
    },
    {
      by: ['tine', 'glass'],
      loud: 0.7,
      notes: `
        .*4 | . E5 A5*2 | .*2 C6 A5 | . B5*3 | . E5 A5*2 | .*2 G5 B5 |
        . A5*3 | . G5 E5*2 | . A5 F5*2 | . E5*3 | .*2 C6 A5 | . B5 D6*2 |
        . C6 A5*2 | . E5*3 | .*4`,
    },
    {
      by: ['deep'],
      loud: 0.5,
      notes: `
        A2*8 | F2*4 | G2*4 | A2*4 | E2*4 | F2*4 | C3*4 | D3*4 | A2*4 | F2*4 | G2*4 | A2*12`,
    },
  ],
};

/** The garden before breakfast. */
const MORNING: Piece = {
  id: 'morning',
  step: 0.31,
  bar: 8,
  loud: 1.35,
  again: [9, 16],
  suits: ['Gather', 'Processing'],
  parts: [
    {
      by: ['tine', 'harp'],
      loud: 0.5,
      notes: `
        C4 G4 E5 G4 C5 G4 E5 G4 | F4 C5 A5 C5 F5 C5 A5 C5 |
        C4 G4 E5 G4 C5 G4 E5 G4 | F4 C5 A5 C5 F5 C5 A5 C5 |
        A3 E4 C5 E4 A4 E4 C5 E4 | G3 D4 B4 D4 G4 D4 B4 D4 |
        F3 C4 A4 C4 F4 C4 A4 C4 | G3 D4 B4 D4 G4 D4 B4 D4 |
        C4 G4 E5 G4 C5 G4 E5 G4 | E4 B4 G5 B4 E5 B4 G5 B4 |
        F4 C5 A5 C5 F5 C5 A5 C5 | C4 G4 E5 G4 C5 G4 E5 G4 |
        D4 A4 F5 A4 D5 A4 F5 A4 | A3 E4 C5 E4 A4 E4 C5 E4 |
        F3 C4 A4 C4 F4 C4 A4 C4 | G3 D4 B4 D4 G4 D4 B4 D4 |
        C4 G4 E5 G4 C5 G4 E5 G4 | F4 C5 A5 C5 F5 C5 A5 C5 |
        C4 G4 E5 G4 C5 G4 E5 G4 | F4 C5 A5 C5 F5 C5 A5 C5 |
        C4*2 G4*2 C5*2 E5*2 | C5*8`,
    },
    {
      by: ['harp', 'glass'],
      loud: 0.75,
      notes: `
        .*8 | .*8 | .*4 G5*2 E5*2 | A5*6 G5*2 |
        E5*4 C5*4 | D5*6 .*2 | C5*2 D5*2 F5*4 | D5*8 |
        .*4 G5*2 C6*2 | B5*6 G5*2 | A5*4 C6*4 | G5*8 |
        F5*4 A5*4 | E5*6 D5*2 | C5*4 A4*4 | B4*4 D5*4 |
        E5*8 | .*8 | .*4 G5*2 E5*2 | A5*4 F5*4 | E5*8 | .*8`,
    },
    {
      by: ['strings'],
      loud: 0.32,
      chance: 0.75,
      notes: `
        .*32 |
        A3+E4*8 | G3+D4*8 | F3+C4*8 | G3+D4*8 |
        C4+G4*8 | E3+B3+G4*8 | F3+C4+A4*8 | C3+G3+E4*8 |
        D3+A3+F4*8 | A3+C4+E4*8 | F3+C4+A4*8 | G3+B3+D4*8 |
        C3+G3+E4*8 | F3+C4+A4*8 | C3+G3+E4*8 | F3+C4+A4*8 | C3+G3+E4*16`,
    },
  ],
};

/** Three steps at a time, along a road that somebody else has made. */
const ROAD: Piece = {
  id: 'road',
  step: 0.5,
  bar: 3,
  loud: 1,
  again: [13, 28],
  suits: ['Explore', 'Buildings'],
  parts: [
    {
      by: ['harp'],
      loud: 0.55,
      notes: `
        G3 D4 G4 | F3 C4 F4 | G3 D4 G4 | F3 C4 F4 |
        G3 D4 G4 | G3 D4 B4 | F3 C4 A4 | F3 C4 F4 | C3 G3 E4 | C3 G3 C4 | D3 A3 F4 | D3 A3 D4 |
        G3 D4 G4 | G3 D4 B4 | F3 C4 A4 | F3 C4 F4 | C3 G3 E4 | D3 A3 F4 | G3 D4 G4 | G3 D4 G4 |
        E3 B3 G4 | E3 B3 E4 | C3 G3 E4 | C3 G3 G4 | A3 E4 C5 | A3 E4 A4 | D3 A3 F4 | D3 A3 A4 |
        G3 D4 G4 | F3 C4 A4 | C3 G3 E4 | D3 A3 F4 | G3 D4 G4 | F3 C4 F4 | G3 D4 G4 | G3*3`,
    },
    {
      by: ['harp', 'tine'],
      loud: 0.85,
      notes: `
        .*3 | .*3 | .*3 | .*3 |
        D5*2 G5 | B5*3 | A5*2 G5 | F5*3 | E5*2 G5 | C5*3 | D5*2 E5 | F5*2 E5 |
        D5*2 G5 | B5*3 | C6*2 B5 | A5*3 | G5*2 E5 | F5*2 D5 | G5*3 | .*3 |
        G5*2 B5 | E5*3 | G5*2 E5 | C5*3 | E5*2 A5 | C6*3 | A5*2 F5 | D5*3 |
        D5*2 G5 | A5*2 F5 | G5*2 E5 | F5*2 D5 | G5*3 | .*3 | .*3 | G4*3`,
    },
    {
      by: ['strings'],
      loud: 0.36,
      notes: `
        .*12 |
        G3+B3+D4*6 | F3+A3+C4*6 | C3+G3+E4*6 | D3+A3+F4*6 |
        G3+B3+D4*6 | F3+C4+A4*6 | C3+G3+E4*3 | D3+A3+F4*3 | G3+D4*6 |
        E3+B3+G4*6 | C3+G3+E4*6 | A3+C4+E4*6 | D3+A3+F4*6 |
        G3+B3+D4*3 | F3+C4+A4*3 | C3+G3+E4*3 | D3+A3+F4*3 | G3+D4+G4*12`,
    },
  ],
};

/** Rain on the window, and a book you've read before. */
const RAIN: Piece = {
  id: 'rain',
  step: 0.52,
  bar: 4,
  loud: 1.1,
  again: [8, 15],
  suits: ['Research', 'Buildings', 'Processing'],
  parts: [
    {
      by: ['glass', 'tine'],
      loud: 0.7,
      notes: `
        .*4 | B5 . G5 E5 | . D5 E5*2 | .*4 | A5 . G5 E5 | . D5 B4*2 | .*4 |
        . E5 G5 B5 | D6*2 B5*2 | . A5 G5 E5 | A5*4 | . C6 B5 G5 | E5*2 D5*2 | . B4 D5*2 | E5*4 |
        .*4 | B5 . G5 E5 | . D5 E5*2 | .*4 | A5 . G5 E5 | . D5 B4*2 | E5*4 | .*4`,
    },
    {
      by: ['harp'],
      loud: 0.55,
      notes: `
        E3 B3 G4*2 | E3 B3 G4*2 | C3 G3 E4*2 | C3 G3 E4*2 | A3 E4 C5*2 | G3 D4 B4*2 | E3 B3 G4*2 |
        E3 B3 G4*2 | G3 D4 B4*2 | C3 G3 E4*2 | A3 E4 C5*2 | C3 G3 E4*2 | A3 E4 C5*2 | G3 D4 B4*2 | E3 B3 G4*2 |
        E3 B3 G4*2 | E3 B3 G4*2 | C3 G3 E4*2 | C3 G3 E4*2 | A3 E4 C5*2 | G3 D4 B4*2 | E3 B3 E4*2 | E3*4`,
    },
    {
      by: ['strings', 'choir'],
      loud: 0.38,
      chance: 0.8,
      notes: `
        E3+B3+G4*8 | C3+G3+E4*8 | A3+E4*4 | G3+D4*4 | E3+B3+E4*4 |
        E3+B3+G4*4 | G3+D4+B4*4 | C4+E4+G4*4 | A3+E4+C5*4 | C4+E4+G4*4 | A3+C4+E4*4 | G3+B3+D4*4 | E3+B3+E4*4 |
        E3+B3+G4*8 | C3+G3+E4*8 | A3+E4*4 | G3+D4*4 | E3+B3+E4*8`,
    },
  ],
};

/** Under the hill, where the forge is. */
const FORGE: Piece = {
  id: 'forge',
  step: 0.42,
  bar: 8,
  loud: 0.95,
  again: [5, 12],
  suits: ['Equipment', 'Explore'],
  parts: [
    {
      by: ['harp'],
      loud: 0.7,
      notes: `
        D3*2 A3 D4 . A3 C4 A3 | D3*2 A3 D4 . A3 G3 A3 | D3*2 A3 D4 . A3 C4 A3 | C3*2 G3 C4 . G3 E4 G3 |
        D3*2 A3 D4 . A3 C4 A3 | F3*2 C4 F4 . C4 A3 C4 | G3*2 D4 G4 . D4 B3 D4 | D3*2 A3 D4 . A3 D4 A3 |
        A3*2 E4 A4 . E4 C4 E4 | G3*2 D4 G4 . D4 B3 D4 | F3*2 C4 F4 . C4 A3 C4 | C3*2 G3 C4 . G3 E4 G3 |
        D3*2 A3 D4 . A3 C4 A3 | C3*2 G3 C4 . G3 E4 G3 | D3*2 A3 D4 . A3 D4 A3 | D3*8`,
    },
    {
      by: ['bowl', 'tine'],
      loud: 0.6,
      notes: `
        .*8 | .*8 | A4*4 D5*4 | E5*6 C5*2 | D5*8 | F5*4 A5*4 | G5*6 B4*2 | D5*8 |
        E5*4 C5*4 | D5*4 G5*4 | A5*4 F5*4 | E5*8 | D5*4 A4*4 | G4*4 C5*4 | D5*8 | .*8`,
    },
    {
      by: ['deep', 'strings'],
      loud: 0.45,
      notes: `
        D3+A3*24 | C3+G3*8 | D3+A3*8 | F3+C4*8 | G3+D4*8 | D3+A3*8 |
        A3+E4*8 | G3+D4*8 | F3+C4*8 | C3+G3*8 | D3+A3*8 | C3+G3*8 | D3+A3+D4*16`,
    },
  ],
};

/** Whoever is asleep under all of it. The slowest one, for any time. */
const SLEEPER: Piece = {
  id: 'sleeper',
  step: 1.25,
  bar: 4,
  loud: 1.7,
  again: [9, 12],
  suits: ['Magic', 'Story', 'Research'],
  parts: [
    {
      by: ['choir'],
      loud: 0.6,
      notes: `
        D3+A3+F4*4 | C3+G3+E4*4 | F3+C4+A4*4 | C3+G3+G4*4 | D3+A3+F4*4 | G3+D4+B4*4 | A3+E4+C5*4 | A3+E4+A4*4 |
        F3+C4+A4*4 | G3+D4+B4*4 | C4+E4+G4*4 | D3+A3+F4*4 | G3+B3+D4*4 | D3+A3+D4*8`,
    },
    {
      by: ['harp', 'glass'],
      loud: 0.55,
      notes: `
        .*4 | .*2 G5 E5 | .*4 | .*2 E5 D5 | .*2 A5 F5 | . B5*3 | .*2 C6 A5 | . E5*3 |
        .*2 C6 A5 | . D6 B5*2 | . G5 E5*2 | . F5 D5*2 | . B4 D5*2 | . A4*3 | .*4`,
    },
  ],
};

/** The pieces that the game plays, with short breaks between them. */
export const PIECES: Piece[] = [HEARTH, STONES, MORNING, ROAD, RAIN, FORGE, SLEEPER];

/** For as long as a bad dream lasts. */
export const DREAM_MUSIC: Piece = {
  id: 'dream',
  step: 0.29,
  bar: 8,
  loud: 0.75,
  suits: [],
  parts: [
    {
      by: ['harp'],
      loud: 0.7,
      notes: `
        ${repeat('E3 B3 E4 B3 F4 B3 E4 B3', 3)} | E3 B3 E4 B3 G4 B3 F4 B3 |
        ${repeat('F3 C4 E4 C4 F4 C4 E4 C4', 2)} | D3 A3 D4 A3 F4 A3 E4 A3 | E3 B3 E4 B3 F4 B3 E4 B3`,
    },
    {
      by: ['deep'],
      loud: 0.7,
      notes: `
        E3*3 E3*3 E3*2 | E3*3 E3*5 | E3*3 E3*3 E3*2 | E3*3 E3*5 |
        F3*3 F3*3 F3*2 | F3*3 F3*5 | D3*3 D3*3 D3*2 | E3*3 E3*5`,
    },
    {
      by: ['choir'],
      loud: 0.4,
      notes: 'E3+B3*32 | F3+C4*16 | D3+A3*8 | E3+B3*8',
    },
  ],
};

/** The end of the story: the theme, this time all of it. */
export const WAKING_MUSIC: Piece = {
  id: 'waking',
  step: 0.5,
  bar: 8,
  loud: 1.15,
  suits: [],
  parts: [
    {
      by: ['choir'],
      loud: 0.7,
      notes: `
        D3+A3+D4*16 | D3+A3+F4*8 | C3+G3+E4*8 | F3+C4+A4*8 | G3+D4+B4*8 | C3+G3+E4*8 | A3+E4+C5*8 | G3+D4+B4*8 |
        D3+A3+F4*8 | C3+G3+E4*8 | F3+C4+A4*8 | G3+D4+B4*8 | A3+E4+C5*8 | F3+C4+A4*8 | G3+D4+B4*8 | D3+A3+D4*16`,
    },
    {
      by: ['harp'],
      loud: 0.55,
      notes: `
        .*8 | D3 A3 D4 A4 D5 A4 D4 A3 |
        D3 A3 D4 F4 A4 F4 D4 A3 | C3 G3 C4 E4 G4 E4 C4 G3 | F3 C4 F4 A4 C5 A4 F4 C4 | G3 D4 G4 B4 D5 B4 G4 D4 |
        C3 G3 C4 E4 G4 E4 C4 G3 | A3 E4 A4 C5 E5 C5 A4 E4 | G3 D4 G4 B4 D5 B4 G4 D4 |
        D3 A3 D4 F4 A4 F4 D4 A3 | C3 G3 C4 E4 G4 E4 C4 G3 | F3 C4 F4 A4 C5 A4 F4 C4 | G3 D4 G4 B4 D5 B4 G4 D4 |
        A3 E4 A4 C5 E5 C5 A4 E4 | F3 C4 F4 A4 C5 A4 F4 C4 | G3 D4 G4 B4 D5 B4 G4 D4 | D3 A3 D4 A4 D5 A4 D4 A3 | D4*8`,
    },
    {
      by: ['tine'],
      loud: 0.9,
      notes: `
        .*8 | .*8 | D5*4 A5*4 | G5*8 | A5*4 C6*4 | B5*8 | G5*8 | A5*8 | D6*8 |
        D5*4 A5*4 | G5*8 | A5*4 C6*4 | B5*4 G5*4 | A5*8 | C6*4 A5*4 | B5*4 G5*4 | D6*8 | .*8`,
    },
    { by: ['bowl'], loud: 0.5, notes: `D3*16 | ${repeat('D4*32 | G3*24', 2)} | D3*16` },
  ],
};
