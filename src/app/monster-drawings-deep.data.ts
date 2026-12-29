import type { MonsterId } from './delve-fight.data';
import type { Drawing } from './picture-paint';
import { disc, eyes, hairs, shag } from './picture-shapes';

/** A straight pole between two points, as a closed shape. */
const pole = (x1: number, y1: number, x2: number, y2: number): string => `M${x1} ${y1}L${x2} ${y2}`;
/** The same shape on the left and on the right of the middle. */
const both = (make: (side: 1 | -1) => string): string => make(-1) + make(1);
/** A row of pointed teeth along a line that goes to the right. */
const teeth = (x: number, y: number, count: number, wide: number, high: number): string =>
  Array.from(
    { length: count },
    (_, n) => `M${x + n * wide} ${y}l${wide / 2} ${high} ${wide / 2}-${high}z`,
  ).join('');
/** Bristles that hang down from a point. */
const bristles = (x: number, y: number, count: number, wide: number, high: number): string =>
  Array.from({ length: count }, (_, n) => {
    const at = n / (count - 1) - 0.5;
    return `M${(x + at * wide * 0.5).toFixed(1)} ${y}l${(at * wide * 0.6).toFixed(1)} ${high}`;
  }).join('');
/** Tally marks: four lines, and a fifth across them. */
const tally = (x: number, y: number, high: number): string =>
  `M${x} ${y}v${high}M${x + 1.6} ${y}v${high}M${x + 3.2} ${y}v${high}M${x + 4.8} ${y}v${high}M${x - 1} ${y + high * 0.8}l7-${high * 0.6}`;

type DeepId = Exclude<MonsterId, 'crab' | 'drip' | 'eel' | 'hound' | 'echo' | 'chain'>;

/** The monsters below the first ten floors. The others are in monster-drawings.data.ts. */
export const DEEP_DRAWINGS: Record<DeepId, Drawing> = {
  // --- The Practice Yard ---
  knight: {
    tint: '#d9b45a',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['bark', pole(24, 20, 24, 46), 2.6],
      ['bark', pole(8, 25, 40, 25), 2.4],
      ['dark', shag(24, 40, 8, 5, 26, 2.4, 3)],
      ['tint', shag(24, 30, 9, 10.5, 40, 1.6, 5)],
      ['dark hair', 'M19 22l-1 16M22 21l0 19M26 21l0 19M29 22l1 16M20 24l2 14M28 24l-2 14'],
      ['bark', 'M15 32.5q9 3 18 0l-.3 2.5q-8.7 3-17.4 0z'],
      ['tint', shag(9, 25.5, 3.6, 3, 18, 1.6, 8) + shag(39, 25.5, 3.6, 3, 18, 1.6, 9)],
      // A barrel lid for a shield, and a wooden sword.
      ['wood', disc(9, 31, 7.5, 8.5)],
      ['wood-dark', 'M5.5 24v14M9 22.8v16.5M12.5 24v14', 0.7],
      ['iron', disc(9, 31, 2.2)],
      ['wood', 'M38.5 25l1.5-19 2.2-2.5 1.6 2.7L42 25z'],
      ['wood-dark', 'M36 24.5l8.5.8', 2.2],
      // A bucket for a helmet.
      ['iron', 'M15.5 20l1.8-14.5q6.7-3 13.4 0L32.5 20q-8.5 3.5-17 0z'],
      ['night', 'M18 11.5h12l.4 3.5H17.6z'],
      ['gold', disc(21, 13.3, 1.3) + disc(27, 13.3, 1.3)],
      ['steel', 'M23.2 5.5h1.6V21h-1.6z'],
      ['weave', 'M24 5q-1-4 4-4.5 5 .5 7 4-4-1.5-6 0-3 2-5 .5z'],
    ],
  },
  boar: {
    tint: '#e6e2d4',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['stone-light', disc(25, 44.5, 20, 2.5)],
      ['dark', 'M28 34l1 10h4l1-10zM38 33l1.5 11h4L43 31z'],
      ['tint', 'M16 34l.5 10.5h4.5L22 34zM34 34l1 10.5h4.5L40 33z'],
      ['tint', 'M8 28Q8 14 24 12q17-1 20 10 2 10-4 14-12 4-24 1Q9 36 8 28z'],
      [
        'light',
        'M20 13.5l1-4 2.5 3 1-4.5 2.7 4 1.6-4 2.2 4.3 2.3-3 1 4.2 2.5-1.5.5 3.5q-8-4-17.3-2z',
      ],
      ['dark', 'M12 17l-1-7 6.5 4.5z'],
      ['tint', 'M3 28q-1-5 4-6l6 1 2 8-4 5-5-.5Q3.5 34 3 28z'],
      ['dark', disc(4.8, 29, 2.9, 4)],
      ['night', disc(4.2, 27.6, 0.7, 1) + disc(4.8, 30.6, 0.7, 1)],
      ['paper', 'M8 34q-3 0-4.5-5-1.5 6 2 8.5 3 1 4.5-1zM12.5 34q-1 1-1-5 3 2 3.5 6z'],
      ...eyes(11, 16.5, 22.5, 1.8, 'bark', 0.6),
      // Someone has rubbed part of it out.
      ['dark fine', 'M26 20q6-3 11 0M25 24q8-3 14 0M27 28q6-2 11 0'],
      ['dark hair', 'M44 20q4-1 2.5-4-2.5-1.5-2 1.5'],
    ],
  },
  brooms: {
    tint: '#d8ac5a',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dark', disc(24, 45, 20, 2)],
      ['wood', pole(24, 1, 24, 24), 2.4],
      ['tint', 'M19 22h10l5.5 20q-10.5 4-21 0z'],
      ['dark hair', bristles(24, 23, 9, 16, 20)],
      ['weave', 'M18.6 22h10.8l1 4H17.6z'],
      ['wood', pole(3, 7, 11, 27), 2.2],
      ['tint', 'M7 27l8-3.5 9 17.5q-8 5.5-15 4z'],
      ['dark hair', 'M9 28l4 16M11 27l6 17M13 26l8 16'],
      ['dye', 'M6.7 27.3l8-3.6 1.7 3.3-8.3 4z'],
      ['wood', pole(45, 7, 37, 27), 2.2],
      ['tint', 'M41 27l-8-3.5L24 41q8 5.5 15 4z'],
      ['dark hair', 'M39 28l-4 16M37 27l-6 17M35 26l-8 16'],
      ['dye', 'M41.3 27.3l-8-3.6-1.7 3.3 8.3 4z'],
      ...eyes(21, 27, 31, 2.3, 'gold', 0.5),
      ...eyes(12, 16.5, 34, 1.7, 'gold', 0.5),
      ...eyes(31.5, 36, 34, 1.7, 'gold', 0.5),
      [
        'night',
        'M21 36q3-1.5 6 0-1 3-3 3t-3-3zM12.5 38q2-1 4 0-.5 2-2 2t-2-2zM31.5 38q2-1 4 0-.5 2-2 2t-2-2z',
      ],
    ],
  },
  target: {
    tint: '#c9463d',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['bark', 'M17 36l-3 9h-5M31 36l3 9h5', 2.8],
      ['bark', 'M6 25l-4 7M42 25l4 7', 2.4],
      ['linen-dark', disc(24, 21, 19.5)],
      ['tint', disc(24, 20.5, 18.5)],
      ['paper', disc(24, 20.5, 14.5)],
      ['tint', disc(24, 20.5, 10.5)],
      ['paper', disc(24, 20.5, 6.8)],
      ['tint', disc(24, 20.5, 3)],
      ...eyes(16.5, 31.5, 16, 3.2, 'light', 0.5),
      ['dark', 'M12 11l9 2.5-.4 1.5L12 13zM36 11l-9 2.5.4 1.5L36 13z'],
      ['night', 'M16 28.5q8-3.5 16 0-2 5.5-8 5.5t-8-5.5z'],
      ['paper', teeth(18.5, 28, 4, 2.7, 2)],
      // Nobody ever hit the middle.
      ['wood', 'M39 3L33 11M44 9l-7 5M5 38l6-6', 1.3],
      ['light', 'M39 3l1-3 3 1-1 3zM44 9l3-1.5 1 3-3 1zM5 38l-3 .5-.5 3 3.5-.5z'],
    ],
  },
  ogre: {
    tint: '#b59a6a',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dark', 'M13 38q-1 8 1 8h7l1-8zM35 38q1 8-1 8h-7l-1-8z'],
      ['dark', 'M9 18Q1 20 2 34q1 5 5 5 4-1 4-5zM39 18q8 2 7 16-1 5-5 5-4-1-4-5z'],
      ['tint', 'M8 26q0-9 16-9t16 9q2 14-3 15-13 3-26 0-5-1-3-15z'],
      ['dark fine', 'M8.5 29q15.5 4 31 0M24 30v11.5'],
      ['tint', 'M2 31q-1.5 9 4 9.5 6 0 5.5-7zM46 31q1.5 9-4 9.5-6 0-5.5-7z'],
      ['tint', 'M13 14Q12 3 24 3t11 11q0 7-11 7t-11-7z'],
      ['weave', 'M21 4.5l-3-4h12l-3 4z'],
      ['linen-dark', 'M20.5 3.5h7l.5 2h-8z'],
      ...eyes(19, 29, 11, 2.2, 'gold', 0.5),
      ['dark', 'M15 7.5l7.5 2-.4 1.4-7.1-1.5zM33 7.5l-7.5 2 .4 1.4 7.1-1.5z'],
      ['ink fine', 'M18 17q6 2.5 12 0M20 16.5v2M22.5 17v2M25.5 17v2M28 16.5v2'],
      // The seams are going, and the sand runs out.
      ['ink fine', 'M31 33l5 5M31.5 36l3-3M33.5 38l3-3M12 23l4 4M12.5 26l3-3'],
      ['gold', 'M34 38q1 4 .5 8h3q-1-4-2-8zM32 46.5q4-3 8 0z'],
    ],
  },
  sergeant: {
    tint: '#9a6a42',
    finish: 'wood',
    isLarge: true,
    parts: [
      ['bark', 'M12 46l12-5 12 5M24 36v8', 3],
      ['wood', pole(4, 27, 44, 21), 3.6],
      ['weave', disc(4, 27, 3.6) + disc(44, 21, 3.6)],
      ['dark', 'M14 19h20l2 20q-12 4-24 0z'],
      ['tint', 'M14 18.5h20l1.5 19q-11.5 4-23 0z'],
      ['weave', 'M14 19l5-1 16 17-.5 3.5q-1.5.5-3 .7L13.7 22z'],
      ['gold', disc(18, 32, 1.2) + disc(18, 36, 1.2) + disc(29.5, 23.5, 1.7)],
      ['steel', 'M27.5 26.5l2-1.5 2 1.5-1 4-1 .8-1-.8z'],
      ['tint', disc(24, 12.5, 8.5, 8.3)],
      ...eyes(20.5, 27.5, 12, 1.9, 'light', 0.45),
      ['dark', 'M16.5 8.5l6.5 1.8-.3 1.2-6.5-1.2zM31.5 8.5L25 10.3l.3 1.2 6.5-1.2z'],
      [
        'ink',
        'M24 15.5q-5-2-9.5 2.5 1 .5 2-.2 4 2 7.5-.8 3.5 2.8 7.5.8 1 .7 2 .2Q29 13.5 24 15.5z',
      ],
      ['night', disc(24, 19, 2.2, 1.2)],
      ['weave-dark', 'M14 7.5Q15 0 24 0t10 7.5q-10-3-20 0z'],
      ['ink', 'M13 8q11-4 22 0l1.5 2q-12.5-4-25 0z'],
      ['gold', 'M24 1.2l1 2 2 .2-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L21 3.4l2-.2z'],
      ['gold fine', 'M20 18.5q-1 6 7 8'],
      ['steel', 'M25.5 25.5h4.5v2.6a2.3 2.3 0 1 1-3-1h-1.5z'],
    ],
  },
  // --- The Cold Larder ---
  ghost: {
    tint: '#dfe9ef',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['haze', disc(24, 24, 22)],
      ['dark', 'M9 45q3-20 3-26Q13 4 25 4t13 15q0 8 3 26l-5-3-4 4-4.5-4-4 4-4.5-4-4.5 3z'],
      ['tint', 'M10 43q3-18 2.5-25Q13 4 24 4t12 14q0 8 2.5 25l-4.5-3-4 4-4-4.5-4 4.5-4-4.5-4 3z'],
      ['light', 'M17 8q-3 5-2.5 13l-2 12q5-9 5-14 0-6 2.5-11z'],
      [
        'dark',
        'M8 27q-5 1-6 7 3-2 4-.5 1 2 3-.5 1.5-2 3-2zM40 27q5 1 6 7-3-2-4-.5-1 2-3-.5-1.5-2-3-2z',
      ],
      ['night', disc(19.5, 18, 2.6, 3.6) + disc(28.5, 18, 2.6, 3.6)],
      ['shard', disc(19.8, 18.8, 1, 1.4) + disc(28.8, 18.8, 1, 1.4)],
      ['night', disc(24, 27.5, 3, 3.8)],
      [
        'shine',
        'M13 40l1-2 1 2-1 2zM30 34l1-2 1 2-1 2zM21 35l.8-1.6.8 1.6-.8 1.6zM33 12l.8-1.6.8 1.6-.8 1.6zM16 29l.7-1.4.7 1.4-.7 1.4z',
      ],
      ['light', 'M5 46l2-2 2 2zM14 46.5l1.5-1.5 1.5 1.5zM31 46.5l1.5-1.5 1.5 1.5zM40 46l2-2 2 2z'],
    ],
  },
  bat: {
    tint: '#77608a',
    finish: 'fur',
    isLarge: true,
    parts: [
      // It hangs from a hook that nobody has used for a ham since.
      ['steel', 'M24 0v5q0 4 4 4t4-4', 2],
      [
        'dark',
        'M20 24Q10 10 1 17q3 3 2 8 4-1 5 3 4-2 6 3 3-3 6 1zM28 24Q38 10 47 17q-3 3-2 8-4-1-5 3-4-2-6 3-3-3-6 1z',
      ],
      [
        'dark fine',
        'M20 25Q10 15 3 18M20 27q-8-4-12 1M20 29q-4-1-6 2M28 25q10-10 17-7M28 27q8-4 12 1M28 29q4-1 6 2',
      ],
      ['light fine', 'M19 22Q10 11 2 17M29 22q9-11 17-5'],
      ['bark', 'M22 14l-1-5M26 14l1.5-5', 1.8],
      ['tint', shag(24, 23, 7.5, 10, 34, 1.3, 3)],
      ['light', shag(24, 24, 4.5, 6, 22, 0.9, 4)],
      ['dark', 'M17 38l-3 8 7-4zM31 38l3 8-7-4z'],
      ['tint', shag(24, 35, 8.5, 7.5, 36, 1.2, 6)],
      ['light hair', hairs(24, 35, 7, 6, 3, 1.3, 4)],
      // It is upside down, so its eyes are below its teeth.
      ...eyes(20, 28, 36.5, 2.5, 'gold', 0.45),
      ['night', 'M19.5 31q4.5 2.5 9 0-1-3-4.5-3t-4.5 3z'],
      ['paper', 'M21 31.3l1-3 1 3.3zM25 31.6l1-3.3 1 3z'],
    ],
  },
  jar: {
    tint: '#8fc9bd',
    finish: 'glass',
    isLarge: true,
    parts: [
      ['dark', disc(24, 44, 15, 2.5)],
      ['dark', 'M11 16q13-4 26 0 3 2 3 6v17q0 5-5 5.5-11 1.5-22 0-5-.5-5-5.5V22q0-4 3-6z'],
      [
        'paper',
        disc(15, 38, 3, 3.4) +
          disc(21, 40, 3.2, 3) +
          disc(28, 39.5, 3.2, 3.2) +
          disc(34, 38, 3, 3.4) +
          disc(18, 34, 2.8, 3) +
          disc(31, 34.5, 2.9, 3) +
          disc(25, 35, 3, 3),
      ],
      [
        'paper-dark',
        'M13.5 40l1 2.5 1-2.5zM19.5 42l1 2 1.5-2zM27 41.5l1 2.5 1.5-2.5zM33 40.5l1 2 1-2z',
      ],
      ['haze', 'M11 17q13-4 26 0 2 2 2 5v16q0 5-4 5.5-11 1.5-22 0-4-.5-4-5.5V22q0-3 2-5z'],
      ...eyes(18, 30, 23.5, 3.2, 'gold', 0.5),
      ['night', 'M14 29.5q10 3.5 20 0-1 5-10 5t-10-5z'],
      ['paper', teeth(15, 29.8, 6, 3, 2.6)],
      ['shine', 'M12 20q-1 9 0 17l1.5 1q-1.2-9-.2-18zM35.5 21q.7 4 .4 7l-1-.3q.2-3-.2-6.3z'],
      [
        'weave',
        'M11 8q13-3 26 0l2 9q-3-2-4 .5-2-2-4 .5-2-2-4 .5-3-1.5-5 0-2-2-4.5-.5-2-2.5-4-.5-1-2.5-4.5-.5z',
      ],
      ['weave-dark', 'M11 13q13-3.5 26 0', 1.3],
      ['paper', 'M36 12l5 1.5 1 4-4 1.5-2.5-3.5z'],
      ['ink hair', 'M37.5 15l3 .8M38 16.8l2.5.5'],
    ],
  },
  cheese: {
    tint: '#eebc45',
    finish: 'soft',
    isLarge: true,
    parts: [
      ['dark', 'M13 36h9v9.5h-10zM26 36h9l1 9.5H26z'],
      ['dark', 'M9 21Q0 24 2 35l5 2 5-9zM39 21q9 3 7 14l-5 2-5-9z'],
      ['tint', disc(5.5, 36, 4.5, 4.3) + disc(42.5, 36, 4.5, 4.3)],
      ['tint', 'M8 22q16-6 32 0l-1.5 16q-14.5 5-29 0z'],
      ['weave', 'M8.4 26q15.6 5 31.2 0l-.4 4q-15.2 5-30.4 0z'],
      ['tint', 'M9 17L26 2q12 3 14 11l-1 8q-15 4-29 0z'],
      ['light', 'M9 17L26 2q12 3 14 11-16-2-31 4z'],
      [
        'dark',
        disc(28, 7.5, 2.6, 1.7) +
          disc(33.5, 11, 1.7, 1.2) +
          disc(16, 36, 2.2) +
          disc(31, 35, 2.8, 2.4) +
          disc(24, 38, 1.3) +
          disc(5, 35, 1.4) +
          disc(43, 37, 1.2),
      ],
      ...eyes(18, 29.5, 16.5, 2.4, 'bark', 0.6),
      ['night', 'M19 20.5q5 1.5 9.5-.3-.8 2.8-4.7 2.8t-4.8-2.5z'],
      ['leaf', disc(37, 18.5, 1.5, 1) + disc(12, 24, 1.3, 0.9) + disc(38, 33, 1.3)],
      // A mouse has moved in.
      ['night', disc(35, 41, 1.8, 2)],
      ['shine', disc(34.5, 40.6, 0.4) + disc(35.6, 40.6, 0.4)],
    ],
  },
  butler: {
    tint: '#a3958f',
    finish: 'fur',
    isLarge: true,
    parts: [
      [
        'dark',
        'M22 20Q8 4 2 10q-1 10 6 14-6 4-3 13 8 4 17-9zM26 20Q40 4 46 10q1 10-6 14 6 4 3 13-8 4-17-9z',
      ],
      ['tint', 'M21.5 21Q9 7 4 11q-.5 8 6 11.5L21 25zM26.5 21Q39 7 44 11q.5 8-6 11.5L27 25z'],
      ['gold', disc(10.5, 15.5, 2.6) + disc(37.5, 15.5, 2.6)],
      ['night', disc(10.5, 15.5, 1.3) + disc(37.5, 15.5, 1.3)],
      ['dark fine', 'M20 24L6 24M20 26L7 35M28 24l14 0M28 26l13 9'],
      ['ink', 'M18 23q6-2 12 0l2 14-3 9-3-7h-4l-3 7-3-9z'],
      ['paper', 'M21.5 22.5h5L25.5 34h-3z'],
      ['dye', 'M24 24l-4-2v4zM24 24l4-2v4z'],
      ['ink', disc(24, 27.5, 0.5) + disc(24, 30.5, 0.5)],
      ['light', shag(24, 20.5, 6.5, 3, 26, 1.3, 3)],
      ['tint', shag(24, 14, 6.8, 6.5, 32, 1, 5)],
      ...eyes(20.5, 27.5, 14, 2.6, 'bark', 0.75),
      [
        'dark',
        'M21.5 9Q19 2 13 1.5q1 1.5 0 2 1.5 0 1.5 1.5 1.5-.5 2 1.5 2-.5 3.5 3zM26.5 9Q29 2 35 1.5q-1 1.5 0 2-1.5 0-1.5 1.5-1.5-.5-2 1.5-2-.5-3.5 3z',
      ],
      ['ink fine', 'M22.5 18.5q1.5 1 3 0'],
      // Dinner has been served for some time.
      ['ink', 'M30 27l7 2.5', 2.4],
      ['steel', 'M33 29.5h13l-1.5 1.7h-10z'],
      ['steel', 'M34.5 29.2q0-5 5-5t5 5z'],
      ['steel', disc(39.5, 23.5, 0.9)],
    ],
  },
  cupboard: {
    tint: '#84583a',
    finish: 'wood',
    isLarge: true,
    parts: [
      ['wood-dark', 'M8 42l-2 5h5l1-5zM40 42l2 5h-5l-1-5z'],
      ['dark', 'M5 6h38v37H5z'],
      ['wood-dark', 'M3 3q21-6 42 0v4H3z'],
      ['night', 'M8 9h32v31H8z'],
      ['tint', 'M7 8.5h15v32H7z'],
      ['tint', 'M41 8.5l-13 2.5v30.5L41 40.5z'],
      [
        'dark',
        'M9.5 12h10v11h-10zM9.5 26h10v11.5h-10zM38.5 12.5l-8 1.6v9.5l8-1zM38.5 26l-8 1v11.5l8-1z',
      ],
      ['tint', 'M11 13.5h7v8h-7zM11 27.5h7V36h-7z'],
      // Something in there would like to know who you are.
      ['haze', disc(25, 19, 5)],
      ['gold', disc(25, 17.5, 2.2, 2.6)],
      ['night', disc(25.2, 17.5, 0.7, 2)],
      [
        'paper',
        'M22.3 27l3 1.5-3 1.5zM22.3 31l3 1.5-3 1.5zM22.3 35l3 1.5-3 1.5zM28 25.5l-3 1.5 3 1.5zM28 29.5L25 31l3 1.5zM28 33.5L25 35l3 1.5z',
      ],
      ['iron', 'M4 14h16v2.5H4zM4 33h16v2.5H4zM44 13l-15 2.5V18l15-2zM44 33l-15 1.5V37l15-1.5z'],
      ['steel', 'M15 24.5v-3a4 4 0 0 1 8 0v3', 1.7],
      ['gold', 'M13 24h12v8.5H13z'],
      ['night', disc(19, 27, 1.2) + 'M18.5 27.5h1l.6 3h-2.2z'],
      ['steel', 'M32 38v-2a2.5 2.5 0 0 1 5 0v2', 1.2],
      ['steel', 'M31 37.5h7V43h-7z'],
      ['night', disc(34.5, 40, 0.9)],
      ['gold', 'M20 2l1.5-2 2.5 1.5L26.5 0 28 2l-.5 2.5h-7z'],
    ],
  },
  // --- The Unlit Gallery ---
  frames: {
    tint: '#d0a040',
    finish: 'metal',
    isLarge: true,
    parts: [
      [
        'dark',
        'M14 20L6 10 2 16M13 24L3 21 1 30M13 29L4 32 3 41M15 33L9 39 10 46M34 20l8-10 4 6M35 24l10-3 2 9M35 29l9 3 1 9M33 33l6 6-1 7',
        2,
      ],
      ['dark', 'M11 11h26v28H11z'],
      ['tint', 'M11 10.5h26v28H11z'],
      ['light fine', 'M12.5 12h23v25h-23zM15 14.5h18v20H15z'],
      ['night', 'M16 15.5h16v18H16z'],
      ['dusk', 'M16 33.5q4-6 8-2 5-7 8-2v4z'],
      ...eyes(20, 28, 21.5, 2.3, 'gold', 0.45),
      ...eyes(18.5, 29.5, 26.5, 1.2, 'gold', 0.45),
      ...eyes(22.5, 25.5, 17.5, 1, 'gold', 0.45),
      ['paper', 'M21 29.5l1.5 4 1-4zM27 29.5l-1.5 4-1-4z'],
      [
        'gold',
        disc(11.5, 11, 2.6) +
          disc(36.5, 11, 2.6) +
          disc(11.5, 38, 2.6) +
          disc(36.5, 38, 2.6) +
          disc(24, 10, 2.2),
      ],
      ['shine', disc(11, 10.3, 0.6) + disc(36, 10.3, 0.6) + disc(23.5, 9.3, 0.5)],
      ['light hair', 'M24 8V0'],
    ],
  },
  portrait: {
    tint: '#8a4a5a',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['gold-dark', 'M6 1h36v45H6z'],
      ['gold', 'M7 2h34v43H7z'],
      ['gold-dark', 'M10.5 5.5h27v36h-27z'],
      ['dusk', 'M12 7h24v33H12z'],
      ['dusk-light', disc(24, 20, 10.5, 12.5)],
      ['dark', 'M12 40q0-11 9-12h6q9 1 9 12z'],
      ['tint', 'M13 40q0-10 8-11.5l3 3 3-3q8 1.5 8 11.5z'],
      ['paper', 'M19 29q1-1.5 5-1.5t5 1.5l1 3-3.5-1L24 33l-2.5-2-3.5 1z'],
      ['linen', disc(24, 19, 7, 8.5)],
      ['bark', 'M16.5 20q-2-13 7.5-13t7.5 13q-1-7-4-8-5 1.5-8 0-2.5 2-3 8z'],
      ...eyes(21, 27.2, 19, 1.7, 'light', 0.5),
      ['bark', 'M18 15.5l5 1.5-.3 1.1-5-1.2zM30 15.5L25.2 17l.3 1.1 4.8-1.2z'],
      ['ink fine', 'M24 20l-.8 2.8 1.3.2M21 25.5q3-1.7 6 0'],
      // One hand has come out of the picture.
      ['tint', 'M30 34q6 0 11 5l-2.5 4q-6-4-10-4z'],
      ['linen', 'M39 37.5q5-1.5 7 1l-2 .5 2 1.5-2 .6 1 1.7-2.5 0q-2.5 1.5-5-.8z'],
      ['paper', 'M17 41.8h14v2.4H17z'],
      ['ink hair', 'M19 43h10'],
    ],
  },
  thief: {
    tint: '#5b5470',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['haze', disc(24, 14, 14)],
      ['bark', 'M18 40l-1 6h-4M30 40l1 6h4', 2.6],
      ['dark', 'M24 8Q11 12 9 42q15 5 30 0Q37 12 24 8z'],
      ['tint', 'M24 9Q13 13 11 40q13 4.5 26 0Q35 13 24 9z'],
      ['dark fine', 'M18 24q-3 8-3 17M30 24q3 8 3 17M24 32v10'],
      ['night', disc(24, 22, 7.5, 7)],
      ...eyes(20.5, 27.5, 22, 2, 'gold', 0.5),
      ['paper fine', 'M21.5 26q2.5 1.5 5 0'],
      // Stolen candles, still burning.
      ['paper', 'M21.5 4h5v7h-5zM12.5 9h4v7h-4zM31.5 9h4v7h-4z'],
      [
        'paper',
        'M20.5 10q3.5 3 7 0l1 2.5q-4.5 2-9 0zM11.5 15q3 2 6 0v2.5q-3 1.5-6 0zM30.5 15q3 2 6 0v2.5q-3 1.5-6 0z',
      ],
      [
        'amber',
        'M24-1.5q3 3 0 5.5-3-2.5 0-5.5zM14.5 4q2.5 2.7 0 5-2.5-2.3 0-5zM33.5 4q2.5 2.7 0 5-2.5-2.3 0-5z',
      ],
      ['light', disc(24, 2.3, 0.7, 1.1) + disc(14.5, 7.3, 0.6, 1) + disc(33.5, 7.3, 0.6, 1)],
      ['tint', 'M12 30q-7 1-8 6l4 2.5 7-3zM36 30q7 1 8 6l-4 2.5-7-3z'],
      ['paper', 'M3 29h3.5v9H3zM41.5 29H45v9h-3.5z'],
      ['amber', 'M4.7 24q2.3 2.5 0 4.8-2.3-2.3 0-4.8zM43.2 24q2.3 2.5 0 4.8-2.3-2.3 0-4.8z'],
      ['linen', disc(5, 36.5, 2.3) + disc(43, 36.5, 2.3)],
    ],
  },
  velvet: {
    tint: '#a02f58',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dark', disc(24, 44, 19, 3)],
      // The rope that keeps visitors away from the pictures.
      ['gold', 'M6 45V20M42 45V20', 2.6],
      ['gold', disc(6, 18, 3) + disc(42, 18, 3) + 'M2 47h8l-1.5-3h-5zM38 47h8l-1.5-3h-5z'],
      ['tint', 'M6 22q3 18 15 17t11-9-9-10-6-13', 6],
      [
        'light hair',
        'M9 30l3-3M13 36l2-4M20 39l0-4M27 37l-2-4M31 31l-4 0M28 24l-2 4M21 21l1-4M16 14l4 0',
      ],
      ['gold', 'M28 37l2.5 2.5-2 3.5-3.5-3.5zM19 22.5l4-3.5 2 2.5-3.5 3.5z'],
      ['tint', 'M9 8Q8 1 17 1t14 6q2 3-3 5-8 3-15 1-4-2-4-5z'],
      ['dark', 'M14 10.5q8 1.5 16-2-1 3-4 4-7 2-12-2z'],
      ...eyes(15.5, 23, 6, 2.1, 'gold', 0.3),
      ['paper', 'M17 11.3l.8 3 1-2.8zM24 11l1 2.8.8-3.3z'],
      ['light fine', 'M30 10q4 0 5 2.5l2-.5M35 12.5l.5 2'],
      ['gold', 'M42 21l-2 5h5z'],
      ['gold hair', 'M41 26l-.5 5M42.5 26v5M44 26l.5 5'],
    ],
  },
  marble: {
    tint: '#d3d7df',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['stone-dark', 'M7 40h34v7H7z'],
      ['stone', 'M9 38.5h30v4H9z'],
      ['dark', 'M34 38q9-2 8-12-1-3-3-1 1 6-5 8z'],
      ['dark', 'M19 22q15-2 18 10 1 7-2 7H18z'],
      ['tint', 'M12 21h15q8 5 8 18h-8l-2-7-1 7h-6l-1-7-1 7h-6q1-10 2-18z'],
      ['dark fine', 'M29 39q-1-7 3-9M17 32v-7M24 32q1-4 0-7'],
      ['tint', 'M8 8q3-6 11-6t11 6q2 7-1 12-4 5-10 5T9 20Q6 15 8 8z'],
      ['dark', 'M9 5Q3 6 3 15q1 5 4 4 2-6 4-11zM29 5q6 1 6 10-1 5-4 4-2-6-4-11z'],
      ['light', 'M13 16q1-4 6-4t6 4q0 7-6 7t-6-7z'],
      ...eyes(14.5, 23.5, 10.5, 2.2, 'light', 0.35),
      ['night', 'M16.5 14q2.5-1.5 5 0-.5 2.3-2.5 2.5-2-.2-2.5-2.5z'],
      ['ink fine', 'M19 16.5v2q-2 2-4 .5M19 18.5q2 2 4 .5'],
      ['paper', 'M15.5 19.5l.8 2.5 1-2zM22.5 19.5l-.8 2.5-1-2z'],
      ['weave', 'M10 22q9 5 18 0l.5 2.5q-9.5 5-19 0z'],
      ['gold', disc(19, 27, 1.8)],
      ['dark hair', 'M12 5l3 3-1 3M31 30l-3 3 2 3-2 2M21 33l1 3'],
      ['ink hair', 'M15 40.5h18'],
    ],
  },
  lady: {
    tint: '#4f6a9e',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['haze', disc(24, 22, 22)],
      ['dark', 'M18 24q-4 8-13 22h38Q34 32 30 24z'],
      ['tint', 'M18.5 24q-3 9-10 21.5h31Q32 33 29.5 24z'],
      ['dark fine', 'M21 28q-2 9-6 17M24 28v17.5M27 28q2 9 6 17'],
      ['light', 'M8 43q4 2 7 0 4 2 9 0 5 2 9 0 3 2 7 0l1.5 3.5h-34z'],
      ['dark', 'M18 24q-7 2-9 11l3.5 1.5Q15 30 20 28zM30 24q7 2 9 11l-3.5 1.5Q33 30 28 28z'],
      ['linen', disc(11, 36.5, 2.2) + disc(37, 36.5, 2.2)],
      ['weave', 'M17 24q7-4 14 0l-2 5q-5 2-10 0z'],
      ['linen', 'M22 19h4v5q-2 1.5-4 0z'],
      ['dusk', 'M13 18Q10 2 24 2t11 16q-1 5-4 5H17q-3 0-4-5z'],
      // Nobody painted the face.
      ['paper', disc(24, 14, 7, 8.5)],
      ['paper-dark', 'M19 18q5 5 10 0-1 4.5-5 4.5T19 18z'],
      ['ink hair', 'M24 6v16M17.5 13.5h13'],
      ['dusk', 'M16 13q0-9 8-9t8 9q-2-6-8-6t-8 6z'],
      ['ruby', disc(24, 25.5, 1.5)],
      ['gold hair', 'M19 23.5q5 3 10 0'],
      // She holds a frame in front of the player, to see if they would fit.
      ['gold', 'M37 24h10v14H37zM39 26v10h6V26z'],
      ['gold', disc(18, 4, 1) + disc(24, 2.5, 1.2) + disc(30, 4, 1)],
    ],
  },
  // --- The Unfinished ---
  horse: {
    tint: '#b07a4a',
    finish: 'fur',
    isLarge: true,
    parts: [
      ['dark', 'M24 34l1 12h4.5l1-12z'],
      ['tint', 'M14 34l-1 12h5l2.5-12z'],
      ['dark', 'M12 47h7v-2.5h-6.5zM24.5 47h6v-2.5h-5.5z'],
      ['tint', 'M13 22q6-4 18-3l1 17q-10 2-18 0-3-6-1-14z'],
      ['tint', 'M10 25Q9 14 15 8l9 3q0 7 5 12l-6 8z'],
      ['tint', 'M17 4Q10 5 7 11L1.5 18q-.5 4 3 5 3 .5 5-3l7-2 5-7z'],
      ['dark', 'M15 5l0-5 4 4zM19 6l3-4.5 1 5z'],
      ['dusk', 'M19 3q9 2 11 16l-4 1q-1-9-9-13z'],
      ['dusk', 'M15 5q-3 1-4 6 3-1 5-4z'],
      ['night', disc(4, 18.5, 0.9, 0.7)],
      ['ink fine', 'M3.5 21.5q2 .5 4-1'],
      ...eyes(11, 15, 11.5, 1.7, 'light', 0.6),
      // The other half is still a drawing.
      [
        'paper fine',
        'M31 19.5h3M36 20h3M40.5 22l2 2.5M43.5 27v3M43 33l-.5 3M42 38.5v3M41.5 44v2.5h-3.5M37.5 44l-.5-3M36.5 38l-1.5-2.5M32 36.5h1.5M43 23.5l2 2M46 28v4M46 35l-.5 3',
      ],
      ['paper hair', 'M30 16L47 16M44 14v4M33 48h12'],
    ],
  },
  scaffold: {
    tint: '#b88f52',
    finish: 'wood',
    isLarge: true,
    parts: [
      ['dark', 'M15 27L11 46M20 27l1 19M28 27l-1 19M33 27l4 19', 2],
      ['tint', 'M12 41h11M26 41h11M14 34h7.5M27 34h8M12 41l9-7M36 41l-8-7', 1.6],
      ['dark', 'M13 14h22v14H13z'],
      ['night', 'M15 16h18v10H15z'],
      ['tint', 'M13 14.5h22M13 27.5h22M14 14v14M34 14v14M24 14v14M14 27l10-12 10 12', 1.9],
      ['tint', 'M13 16L4 23 3 35M35 16l9 7 1 12', 2.2],
      ['tint', 'M8 20l1 5-5 3M40 20l-1 5 5 3', 1.3],
      ['linen', disc(4, 23, 1.7) + disc(44, 23, 1.7) + disc(14, 14.5, 1.7) + disc(34, 14.5, 1.7)],
      ['stone', 'M0 34h7v5H0zM41 34h7v5h-7z'],
      ['stone-light', 'M1 35h2.5v3H1zM42 35h2.5v3H42z'],
      ['tint', 'M16 2h16v11H16z'],
      ['dark fine', 'M16 5.5h16M16 9.5h16'],
      ...eyes(20.5, 27.5, 6.5, 2, 'gold', 0.5),
      ['night', 'M19.5 10.5h9v1.5h-9z'],
      // A bucket of mortar for a hat, and a warning.
      ['iron', 'M19 3L18 0h12l-1 3z'],
      ['paper', 'M19.5 19h9v5h-9z'],
      ['dye', 'M21 20.5h6v.8h-6zM21 22.2h4v.8h-4z'],
    ],
  },
  hare: {
    tint: '#3c4a86',
    finish: 'glass',
    isLarge: true,
    parts: [
      ['ink', 'M3 44q5-4 10-3 5-4 12-2 8-3 13 2 6 0 7 3-8 3.5-21 3.5T3 44z'],
      ['dark', 'M20 14Q14 7 15-1q5 3 7.5 13zM29 14q6-7 5-15-5 3-7.5 13z'],
      ['tint', 'M21 14Q16 7 16.5 1q4 4 6 12zM28 14q5-7 4.5-13-4 4-6 12z'],
      ['dark', 'M13 42q-3-14 8-17h8q9 4 7 17z'],
      ['tint', 'M14 41q-2-12 8-15h5q8 4 6 15z'],
      ['tint', 'M15 20q0-9 9.5-9T34 20q0 8-9.5 8T15 20z'],
      ['dark', 'M34 33q6-1 7 3 0 4-6 4z'],
      ...eyes(20.5, 28.5, 18.5, 2.5, 'light', 0.55),
      ['light', 'M23 22.5q1.5-.8 3 0-.3 1.4-1.5 1.5-1.2-.1-1.5-1.5z'],
      ['light fine', 'M24.5 24v1.5M24.5 25.5q-1.5 1.2-3 .3M24.5 25.5q1.5 1.2 3 .3'],
      ['light hair', 'M20 23l-7-1M20 24l-6 1.5M29 23l7-1M29 24l6 1.5'],
      [
        'ink',
        disc(8, 36, 1.6, 2.2) + disc(6, 30, 1, 1.4) + disc(42, 29, 1.3, 1.7) + disc(39, 24, 0.8),
      ],
      ['tint', 'M17 41v4q-1 1.5-4 1.5M31 41v4q1 1.5 4 1.5', 3],
      ['shine', 'M17.5 15q2-2.5 5-2.7-3 1.3-4 3.7zM17 32q.5-3 3-4.5-1.5 2.5-1.7 5z'],
      // The pen that it got out of.
      ['light', 'M38 14q5-9 9-11-1 6-7 12z'],
      ['ink fine', 'M37 17l4-5'],
    ],
  },
  stitch: {
    tint: '#cc5574',
    finish: 'cloth',
    isLarge: true,
    parts: [
      ['dark', disc(24, 45, 14, 2)],
      [
        'tint fine',
        'M12 32Q2 34 4 42q4 4 8 0t6 2M36 32q10-2 9 8-4 5-8 1t-7 3M30 14q10-8 13-1-2 6-8 3',
      ],
      ['tint', disc(24, 28, 14, 13.5)],
      [
        'dark',
        'M11 25q12-7 26 2M10.5 30q12-8 27 2M12 35q11-6 24 2M15 19q9-3 19 2M16 39q8-3 16 1',
        1.1,
      ],
      ['light', 'M14 22q9 9 9 19M20 16q9 9 9 25M27 15q7 9 7 20', 1],
      ...eyes(19, 29, 25.5, 3.2, 'light', 0.5),
      ['dark', 'M14.5 20.5l8 2.3-.4 1.4-8-2zM33.5 20.5l-8 2.3.4 1.4 8-2z'],
      ['ink fine', 'M17 34q7 3 14 0M19 33l1 3M22.5 33.5l.3 3M26 33.5l-.3 3M29.5 33l-1 3'],
      // It has a needle, and it means to finish you.
      ['steel', 'M37 34L46.5 3l1 .5-6.5 31.5-3 3z'],
      ['night', 'M45 6l1 .3-1 4-.8-.3z'],
      ['tint fine', 'M45 8Q34 2 33 12q0 4 3 6'],
      ['steel', 'M9 21L3 5l2.5-1L11 20z'],
      ['gold', disc(4, 4, 2.2)],
    ],
  },
  notyet: {
    tint: '#93a2cc',
    finish: 'glow',
    isLarge: true,
    parts: [
      ['haze', disc(24, 25, 22)],
      // She had only got as far as the outline.
      ['paper fine', 'M12 44Q8 34 12 22 14 7 25 6q11 1 12 15 4 12 0 23'],
      [
        'paper hair',
        'M13 45Q10 34 13.5 23 15 9 25 7.5M36 22q3 11 .5 22M14 44l3-3 3.5 3 3.5-3 3.5 3 3.5-3 4 3',
      ],
      ['tint fine', 'M9 28q-6 2-6 9M39 28q6 2 6 9'],
      ['paper hair', 'M3 37l-1.5 3M3 37l1 3.5M3 37l3 2M45 37l1.5 3M45 37l-1 3.5M45 37l-3 2'],
      ['night', disc(19.5, 21, 4, 4.5) + disc(30, 21, 4, 4.5)],
      ['light', disc(19.5, 21, 2.6, 3) + disc(30, 21, 2.6, 3)],
      ['night', disc(20, 21.5, 1.1, 1.5) + disc(30.5, 21.5, 1.1, 1.5)],
      ['paper fine', 'M20 31q5-3 10 0'],
      ['paper hair', 'M24.5 3V47M7 21h35M10 8l4 4M38 8l-4 4'],
      ['gold', 'M37 38l6-9 2.2 1.5-6 9-3 1.5z'],
      ['ink', 'M36.2 41l.8-3 2.2 1.5z'],
    ],
  },
  onemore: {
    tint: '#e9e3d2',
    finish: 'stone',
    isLarge: true,
    parts: [
      ['haze', disc(24, 22, 23)],
      [
        'paper hair',
        tally(3, 6, 6) + tally(37, 5, 6) + tally(2, 17, 6) + tally(39, 17, 6) + tally(1, 28, 6),
      ],
      // Somebody drew herself on a wall, over and over.
      ['dark', 'M24 5Q13 8 13 20 9 32 8 46h32q-1-14-5-26Q35 8 24 5z'],
      ['tint', 'M24 6q-10 3-10 14Q10 32 9.5 45h29Q38 32 34 20 34 9 24 6z'],
      ['dark fine', 'M18 27q-3 9-3 18M30 27q3 9 3 18M24 31v14'],
      ['night', disc(24, 18, 7, 8.5)],
      ['light', disc(21, 17.5, 1.7, 2.2) + disc(27, 17.5, 1.7, 2.2)],
      ['light fine', 'M21.5 22.5q2.5 1.3 5 0'],
      ['paper hair', 'M17 19q0-9 7-10M31 19q0-9-7-10'],
      ['weave', 'M16 27q8 4 16 0l.5 2.5q-8.5 4-17 0z'],
      ['tint', 'M31 28q8-2 11-8l3 2q-3 9-12 12z'],
      ['dark', disc(43.5, 20, 2.3)],
      ['paper', 'M42.5 11.5h3.2l.3 8h-3.5z'],
      ['tint', 'M16 29q-7 4-6 10l4 1q1-4 4-6z'],
      ['light hair', 'M12 44l2-3 2 3 2-3M30 44l2-3 2 3 2-3'],
      ['shine', disc(20.5, 16.7, 0.5) + disc(26.5, 16.7, 0.5)],
      ['gold', 'M20 5.5l1-3.5 1.7 2L24 .5 25.3 4 27 2l1 3.5q-4 1.5-8 0z'],
    ],
  },
};
