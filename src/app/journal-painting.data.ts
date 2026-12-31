import { dot } from './night-scene';
import { Painting } from './painting';
import {
  Strokes,
  dabs,
  fade,
  fill,
  flat,
  glow,
  lantern,
  line,
  oval,
  put,
  tilt,
} from './painting-props';

/** The marks on the sheet: how far the dark came, each time that somebody measured it. */
const THUMB: [number, number][] = [
  [52, 40],
  [56, 38.6],
  [59, 37.9],
  [63, 37.2],
  [66, 37],
  [70, 37.1],
  [73, 37.5],
  [77, 38.3],
];
/** What people from all the other worlds add to it: the same edge, a little longer. */
const HAND: [number, number][] = [
  [80, 39.2],
  [84, 40.8],
  [88, 43],
  [91, 45.2],
  [95, 48],
  [99, 50.6],
  [103, 52.6],
  [107, 53.8],
  [112, 54.4],
  [117, 54],
  [121, 52.8],
];

/** The lamp that Linnet has drawn in all the empty space, with rays. */
const DRAWN_LAMP =
  'M-5-9h10M-4-9v12h8v-12M-6 3h12M-3-9q3-6 6 0M0-5q-2.500 3 0 5 2.500-2 0-5M-9-3h-4M9-3h4M-8-9l-3-2.500M8-9l3-2.500M-8 3l-3 2.500M8 3l3 2.500';

/**
 * The large sheet of paper from the last page of the research journal, on the workshop table. Nobody can tell from
 * it what they're looking at a piece of. `isLonger` is for the best ending.
 */
export function journalSheet(isLonger = false): Painting {
  const marks = isLonger ? [...THUMB, ...HAND] : THUMB;
  const things: Strokes[] = [
    fade('#5b3c2a', '#2b1a14', 'M0 0H320V160H0z'),
    [34, 71, 109, 146].map((y) => line('#1c100c', 0.8, `M0 ${y}q80 2 160 0t160 1`, 0.55)),
    dabs('#000', 0.09, 26, 5, (a, b) => [a * 320, b * 160, 50 + a * 60, 1.5]),
    glow('#ffd08a', 262, 60, 190, 0.5, 110),
    tilt(
      -2,
      fill('#000', 'M30 27H252V152H30z', 0.35),
      fade('#f4e6c4', '#d5bd8e', 'M26 22H248V147H26z'),
      // Where it was folded.
      line('#a98d5f', 0.5, 'M100 22V147M174 22V147M26 84H248', 0.45),
      dabs('#8a6a3c', 0.06, 22, 9, (a, b) => [40 + a * 190, 30 + b * 108, 26, 2]),
      fill('#2a2430', marks.map(([x, y]) => dot(x, y, 0.95)).join('')),
      line('#2a2430', 0.35, `M${marks.map((mark) => mark.join(' ')).join('L')}`, 0.45),
      put(150, 100, 1.7, line('#4a4050', 0.8, DRAWN_LAMP, 0.85)),
    ),
    // A pencil, and the lamp that all of this is done by.
    put(
      206,
      138,
      1,
      tilt(
        -24,
        fill('#000', oval(2, 3, 22, 1.4), 0.3),
        fill('#c9923e', 'M-18-1.600H14V1.600H-18z'),
        fill('#f0d9b0', 'M14-1.600L20 0 14 1.600z'),
        fill('#2a2430', 'M18-.55L20 0 18 .55z'),
      ),
    ),
    put(282, 84, 3, lantern()),
  ];
  return { strokes: flat(things), lights: [{ x: 282, y: 72, size: 56, isFixed: true }] };
}
