import type { LodgeId } from './divinity.data';
import type { BookProgress } from './divinity.data';
import { dot, dots } from './night-scene';
import type { Drawing } from './picture';

/*
 * The small drawings of the lodge, on the same grid of 48 by 48 as those in pictures.data.ts. They
 * have a file of their own because that one is in the first download, and this one comes with the
 * lodge.
 */

/** Divinity itself: a small flame with everybody's light around it. */
export const DIVINITY: Drawing = {
  tint: '#f4bd58',
  parts: [
    [
      'dark line',
      'M24 2v5M24 41v5M2 24h5M41 24h5M8.500 8.500l3.500 3.500M36 36l3.500 3.500M39.500 8.500L36 12M12 36l-3.500 3.500',
    ],
    ['tint line', 'M24 38.500a14.500 14.500 0 1 0 0-29 14.500 14.500 0 0 0 0 29z'],
    [
      'tint',
      'M24 12c7 6 9 10 8 15-1 5-4 7.500-8 7.500S17 32 16 27c-.5-3 1-5 3-7 .5 2 1.500 3 2.500 3 1.500-3 2-7 2.500-11z',
    ],
    ['light', 'M24 21c4 4 5 6 4.500 8.500S26 33 24 33s-4-1.500-4.500-4 1.500-4 4.500-8.500z'],
  ],
};

/** A book that has been passed on, closed and with a ribbon. */
export const pastBook = (index: number): Drawing => ({
  tint: ['#c9574a', '#5f8fd0', '#6fae7a', '#d9a04a', '#a07ad0', '#4faea8', '#d97f9f'][index % 7],
  parts: [
    ['dark', 'M10 6h25c3 0 5 2 5 5v32H13c-4 0-6-2-6-5V10c0-3 1-4 3-4z'],
    ['paper', 'M12 35h26v6H13c-4 0-4-6-1-6z'],
    ['tint', 'M11 4h27v31H13c-3 0-5 1-6 3V9c0-3 1-5 4-5z'],
    ['dark', 'M11 4h2v31c-3 0-5 1-6 3V9c0-3 1-5 4-5z'],
    ['gold line', 'M25.500 26a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
    ['light', dot(25.5, 19, 2.6)],
    ['shine', 'M15 6h21v1.500H15z'],
    ['gold', 'M30 35h5v11l-2.500-2.500L30 46z'],
  ],
});

/** A closed seal of wax, with a ring for each circle that it holds back. */
export const WAX_SEAL: Drawing = {
  tint: '#8f7a66',
  parts: [
    [
      'dark',
      'M24 3c4 0 6 3 10 4s7 3 8 7-1 6 0 10 1 8-2 11-6 3-9 6-7 3-10 2-6-1-9-4-6-4-7-9 1-6 1-10-1-8 3-11 5-1 8-3 4-3 7-3z',
    ],
    [
      'tint',
      'M24 6c4 0 5 3 9 4s5 3 6 6-1 5 0 8 0 6-2 8-5 3-8 5-5 3-8 2-5-1-7-3-5-4-6-7 1-5 1-9-1-6 2-9 5-1 7-2 3-3 6-3z',
    ],
    ['dark line', 'M24 35a11 11 0 1 0 0-22 11 11 0 0 0 0 22zM24 18v12M19 21l10 6M29 21l-10 6'],
    ['shine', 'M14 14c2-3 5-4 8-5-2 2-5 4-8 5z'],
  ],
};

/** What gives divinity. */
export const SCORE_DRAWINGS: Record<keyof BookProgress, Drawing> = {
  woken: {
    tint: '#f4bd58',
    parts: [
      ['dark line', 'M4 33h40M9 40h30'],
      ['tint', 'M10 33a14 14 0 0 1 28 0z'],
      ['light', 'M16 33a8 8 0 0 1 16 0z'],
      ['tint line', 'M24 6v7M6.500 15l5 5M41.500 15l-5 5'],
    ],
  },
  dreams: {
    tint: '#8f86d8',
    parts: [
      ['dark', 'M8 44C6 22 10 5 24 5s18 17 16 39l-5-4-5 4-6-4-6 4-5-4z'],
      ['tint', 'M11 40C9 20 13 8 24 8s15 12 13 32l-3-2-4 3-6-4-6 4-4-3z'],
      ['paper', dots(4.2, [18, 22], [30, 22])],
      ['night', dots(2, [19, 23], [31, 23])],
      ['dark line', 'M20 32q4-3 8 0'],
    ],
  },
  feats: {
    tint: '#e08a5a',
    parts: [
      ['bark line', 'M11 45V4'],
      ['dark', 'M11 6c10-4 16 5 30 0v22c-14 5-20-4-30 0z'],
      ['tint', 'M11 6c8-3 13 2 21 2v21c-8-1-13-4-21-1z'],
      ['light', 'M24 11l2 5 5 .5-4 3.500 1.500 5L24 22l-4.500 3 1.500-5-4-3.500 5-.5z'],
    ],
  },
  paths: {
    tint: '#7fb08a',
    parts: [
      ['dark', 'M3 45C8 32 16 26 20 20L6 8l7-5 11 11L35 3l7 5-14 12c4 6 12 12 17 25z'],
      ['tint', 'M12 45c3-10 8-16 12-22 4 6 9 12 12 22z'],
      ['light', 'M23 27h2v4h-2zM22.500 35h3v6h-3z'],
      ['tint', 'M9 7.500l4-2.500 11 11 11-11 4 2.500L24 21z'],
    ],
  },
  ruins: {
    tint: '#c9b18a',
    parts: [
      ['dark', 'M3 40h42v5H3zM6 14L24 3l18 11v4H6z'],
      ['tint', 'M9 18h6v22H9zM21 18h6v22h-6zM33 24l6 3v13h-6z'],
      ['light', 'M9 18h2v22H9zM21 18h2v22h-2zM6 14L24 3l2 1.500L10 14z'],
      ['leaf', 'M30 40c0-8 4-12 10-13-1 6-3 11-10 13z'],
    ],
  },
  guilds: {
    tint: '#6f9fd8',
    parts: [
      ['dark', 'M24 3l18 5v15c0 11-7 18-18 23C13 41 6 34 6 23V8z'],
      ['tint', 'M24 7l14 4v12c0 9-5 14-14 18z'],
      ['light', 'M24 7L10 11v12c0 9 5 14 14 18z'],
      ['gold', 'M24 13l3 7h7l-5.500 5 2 7.500L24 28l-6.500 4.500 2-7.500L14 20h7z'],
    ],
  },
};

export const LODGE_DRAWINGS: Record<LodgeId, Drawing> = {
  hands: {
    tint: '#f0b84f',
    parts: [
      ['steel', 'M12 6h24c0 11-9 13-9 18s9 7 9 18H12c0-11 9-13 9-18s-9-7-9-18z'],
      [
        'tint',
        'M15.500 12h17c-1 5-6 8-7.500 11h-2c-1.500-3-6.500-6-7.500-11zM14 41c1-7 7-8 10-12 3 4 9 5 10 12z',
      ],
      ['light', 'M23.300 22h1.400v13h-1.400zM15.500 12h17l-.7 2H16.200z'],
      ['shine', 'M15 8h3c0 6 2 9 5 12-5-3-8-6-8-12z'],
      ['wood', 'M8 2h32v5H8zM8 41h32v5H8z'],
      ['bark', 'M8 5.500h32V7H8zM8 44.500h32V46H8zM10 7h2.500v34H10zM35.500 7H38v34h-2.500z'],
    ],
  },
  road: {
    tint: '#6fae7a',
    parts: [
      ['bark', 'M4 11l13-5 14 5 13-5v33l-13 5-14-5-13 5z'],
      ['paper', 'M4 9l13-5 14 5 13-5v32l-13 5-14-5-13 5z'],
      ['tint', 'M4 26c6-6 9 2 14-2s8 3 13-1 9-4 13-3v16l-13 5-14-5-13 5z'],
      ['dark', 'M17 4l1 .4v32l-1-.4zM31 9v32l-1-.3v-32z'],
      ['ink line', 'M9 32l4-4M17 25l4-5M25 18l4-2'],
      ['gold', dot(37, 14, 4.5)],
      ['night', dot(37, 14, 1.8)],
    ],
  },
  shelves: {
    tint: '#d98a4f',
    parts: [
      ['bark', 'M4 3h40v42H4z'],
      ['night', 'M8 7h32v34H8z'],
      ['dark', 'M15 13h18v22H15z'],
      ['tint', 'M20 17h8v14h-8z'],
      ['light', 'M22.500 19h3v10h-3z'],
      ['wood', 'M6 22h36v3.500H6zM6 38h36v4H6z'],
      ['steel', 'M10 12h4v10h-4z'],
      ['leaf', 'M15 10h3.500v12H15z'],
      ['gold', 'M34 11h4v11h-4z'],
      ['tint', 'M30 14h3.500v8H30zM10 29h7v9h-7z'],
      ['steel', 'M31 28h7v10h-7z'],
      ['shine', 'M6 22h36v1H6zM6 38h36v1H6z'],
    ],
  },
  pages: {
    tint: '#d9605a',
    parts: [
      ['bark', 'M2 12c8-4 16-3 22 1 6-4 14-5 22-1v30c-8-3-16-3-22 1-6-4-14-4-22-1z'],
      [
        'paper',
        'M4 9c7-3 14-3 20 1.500V40C18 36 11 36 4 38.500zM44 9c-7-3-14-3-20 1.500V40c6-4 13-4 20-1.500z',
      ],
      ['ink line', 'M9 17q5-1.500 10 .5M9 24q5-1.500 10 .5M29 24q5-2 10-.5M29 31q5-2 10-.5'],
      ['tint', 'M44 9v9l-9-10.500c3 0 6 .5 9 1.500zM4 38.500v-8l7 6.500c-2 .2-5 .8-7 1.500z'],
      ['dark', 'M35 7.500L44 18l-7-1.500z'],
      ['tint', 'M27 8.500l5-1.300V20l-2.500-2.500L27 20z'],
    ],
  },
  table: {
    tint: '#c98a52',
    parts: [
      ['bark', 'M7 26h4l-2 19H5zM37 26h4l2 19h-4zM21 26h6v17h-6z'],
      ['dark', 'M1 19h46v7H1z'],
      ['tint', 'M5 11h38l4 8H1z'],
      ['light', 'M5 11h19l-1 8H1z'],
      ['dark line', 'M31 11.500l2 7'],
      ['gold', 'M12 4h7v6c0 2-1.500 3-3.500 3S12 12 12 10zM19 5.500h3v4h-3z'],
      ['paper', 'M35 13.500h6l1 2.500h-6z'],
    ],
  },
  glyphs: {
    tint: '#86a8f4',
    parts: [
      ['wood', 'M16 2h16v7H16z'],
      ['steel', 'M13 8h22v4c5 3 7 7 7 12v14c0 5-3 7-7 7H13c-4 0-7-2-7-7V24c0-5 2-9 7-12z'],
      ['night', 'M14 14h20c3 2 5 6 5 10v13c0 3-2 5-5 5H14c-3 0-5-2-5-5V24c0-4 2-8 5-10z'],
      ['tint line', 'M16 37V26l6 3-6 3M31 38V25M31 30l5-4M31 34l-5-4M23 22l5-4M28 23l-4-6'],
      ['shine', 'M12 22c0-3 1-5 3-7h2c-3 3-3 8-3 14h-2z'],
    ],
  },
  habits: {
    tint: '#5fb39a',
    parts: [
      ['wood line', 'M5 3l20 27M43 3L23 30'],
      ['gold', dots(2.8, [5, 3], [43, 3])],
      ['dark', 'M9 20h28l3 19c-9 4-24 4-34 0z'],
      ['tint', 'M9 17h28l3 18c-9 4-24 4-34 0z'],
      [
        'light line',
        'M12 22l3 3 3-3 3 3 3-3 3 3 3-3 3 3 2-2M11 30l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3',
      ],
      ['gold line', 'M39 36c5 2 5 7 0 8s-10-2-15 1'],
    ],
  },
  helpers: {
    tint: '#d9864a',
    parts: [
      ['iron', 'M17 17L46 29l-2 9L14 28z'],
      ['steel', 'M17 15l29 12-1.500 6L15 24z'],
      [
        'iron',
        'M14 28l3-.5 1 3.500 3-2 1 3.500 3-2 1 3.500 3-2 1 3.500 3-2 1 3.500 3-2 1 3 3-1.500 2-5L15 23z',
      ],
      ['dark', 'M4 9c7-5 15-1 15 5l-3 14C8 30 1 27 2 20z'],
      ['tint', 'M5 8c6-4 13-1 13 5l-3 12C8 27 3 24 3 18z'],
      ['night', 'M8 13c3-2 6-1 6 2l-1 5c-3 1-6 0-6-3z'],
      ['shine', 'M6 9c3-2 6-2 8-1-3 0-6 1-9 4z'],
    ],
  },
  ways: {
    tint: '#e0a45f',
    parts: [
      ['leaf', 'M5 45c1-5 5-6 9-5 3-3 17-3 20 0 5-1 8 1 9 5z'],
      ['bark', 'M21 4h6v39h-6z'],
      ['tint', 'M19 7h20l6 5.500-6 5.500H19zM29 21H9l-6 5.500L9 32h20z'],
      ['light', 'M19 7h20l1.500 1.500H19zM29 21H9l-1.500 1.500H29z'],
      [
        'dark line',
        'M24 12.500h12M33 9.500l3.500 3-3.500 3M24 26.500H12M15 23.500l-3.500 3 3.500 3',
      ],
      ['wood', 'M20 2h8v3h-8z'],
    ],
  },
  lamps: {
    tint: '#ffcf70',
    parts: [
      ['bark', 'M4 25h2v21H4zM13.5 19h2v26h-2zM23 14h2v31h-2zM32.5 19h2v26h-2zM42 25h2v21h-2z'],
      [
        'iron',
        'M0.5 14l4.5-4 4.5 4zM1 23h8v2.5H1zM10 8l4.5-4L19 8zM10.5 17h8v2.5h-8zM19.5 4L24 0l4.5 4zM20 12.5h8V15h-8zM29 8l4.5-4L38 8zM29.5 17h8v2.5h-8zM38.5 14l4.5-4 4.5 4zM39 23h8v2.5h-8z',
      ],
      ['dark', 'M1.5 14h7v9h-7zM11 8h7v9h-7zM20.5 4h7v8.5h-7zM30 8h7v9h-7zM39.5 14h7v9h-7z'],
      ['tint', 'M2.5 14h5v9h-5zM12 8h5v9h-5zM21.5 4h5v8.5h-5zM31 8h5v9h-5zM40.5 14h5v9h-5z'],
      [
        'light',
        'M5 15.5c2 2.5 2 6 0 6s-2-3.5 0-6zM14.5 9.5c2 2.5 2 6 0 6s-2-3.5 0-6zM24 5c2 2.5 2 6 0 6s-2-3.5 0-6zM33.5 9.5c2 2.5 2 6 0 6s-2-3.5 0-6zM43 15.5c2 2.5 2 6 0 6s-2-3.5 0-6z',
      ],
      ['leaf', 'M0 45q24-5 48 0v3H0zM9 45l-1-6 3 4 1-5 1 6zM28 43l0-5 2 4 2-3 0 5zM18 43l1-4 2 4z'],
    ],
  },
  lamp: {
    tint: '#ffcf70',
    parts: [
      ['bark', 'M3 3h5v42H3zM8 6h20v3.500H8zM8 16L18 9.500h-4L8 13z'],
      ['iron line', 'M27 9v5M20 18c0-6 14-6 14 0'],
      ['iron', 'M18 18h18l3 5H15zM16 39h22v5H16z'],
      ['dark', 'M17 23h20v16H17z'],
      ['tint', 'M19 23h16v16H19z'],
      ['light', 'M27 25c4 4 5 6 4.500 8.500S29 37 27 37s-4-1-4.500-3.500S24 29 27 25z'],
      ['iron', 'M26.300 23h1.400v4h-1.400z'],
      ['light', 'M42 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1z'],
    ],
  },
};
