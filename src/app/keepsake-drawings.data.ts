import type { SeatId } from './divinity.data';
import type { FormId } from './keepsake.data';
import { dot } from './night-scene';
import type { Drawing } from './picture';
import { Part, pictureOf } from './pictures.data';
import type { Tier } from './game.data';
import { SEAT_COLOURS } from './seat-colours.data';

/**
 * How the keepsake looks, on the grid of the mirror (200 by 240), where the player holds it in their
 * right hand. It's two drawings, one on top of the other: the handle has the colour of its wood, and
 * the rest has the colour of its metal.
 */

/** The part of the grid that the keepsake is in, for a picture of it alone. */
export const KEEPSAKE_BOX = '106 38 92 184';
/** How far the light in the mirror moves up when the player holds the keepsake there. */
export const KEEPSAKE_LIGHT: Record<FormId, number> = {
  staff: -51,
  sickle: -44,
  hammer: -44,
  lantern: -47,
  spade: -48,
  pen: -44,
};

const HANDLE: Part[] = [
  ['tint', 'M149 96q-1.5 26 0 52 1.5 24 0 52v14q2.5 3 5.5 0v-14q-1.5-28 0-52 1.5-26 0-52z'],
  ['dark fine', 'M150.5 100q-1 24 0 48 1.5 24 0 48M153 104q1 22 0 44-1 22 0 44'],
  // The knot in the wood, and the end that has been in the fire.
  ['dark', 'M151.7 172c2.2 0 2.6 3 2.2 5.5s-3.8 2.5-4.2 0 0-5.5 2-5.5z'],
  ['light hair', 'M151.7 174v3'],
  ['night', 'M149 197l2 3 1-4 1.5 3 1-2v17q-2.5 3-5.5 0z'],
  ['dark hair', 'M150.5 203v7M153 202v9'],
];

const HEADS: Record<FormId, Part[]> = {
  staff: [
    ['haze', dot(151.7, 75, 24)],
    [
      'tint',
      'M148 104l-1-8C130 90 126 68 141 55c-5 15 0 27 10.7 27S167 70 162 55c15 13 11 35-6 41l-1 8z',
    ],
    ['dark fine', 'M136 66q-1 20 15.7 24 16.7-4 15.7-24'],
    ['light', dot(151.7, 74, 6.5)],
    ['shine', dot(149.5, 71.5, 2)],
    ['gold', 'M146.5 96h10.4v3.5h-10.4z'],
  ],
  sickle: [
    ['dark', 'M147.5 104c-13-26-5-50 16-54 7-1 13 3 16 10-15-6-25 7-22 44z'],
    ['tint', 'M147.5 102c-11-25-4-47 16-51 6-1 11 2 14 7-17-6-28 9-26 44z'],
    ['light fine', 'M177 58c-18-7-29 10-26 43'],
    ['gold', 'M146.5 98h11v4h-11zM146.5 105h11v3h-11z'],
  ],
  hammer: [
    ['wood', 'M149 62h6v40h-6z'],
    ['dark', 'M128 68l4-3h38l5 3v23l-5 3h-38l-4-3z'],
    ['tint', 'M134 65h35v29h-35z'],
    ['light', 'M125 66h9v27h-9zM169 68h9v23h-9z'],
    ['gold', 'M147 63h9.5v33H147z'],
    ['dark fine', 'M138 70v19M165 70v19M151.7 68v22'],
    ['gold', 'M146.5 97h10.5v4h-10.5z'],
  ],
  lantern: [
    ['haze', dot(151.7, 78, 30)],
    ['gold line', 'M146 58q-1-9 5.7-9t5.7 9', 1.8],
    ['dark', 'M139 68l8-10h9.5l8 10z'],
    ['light', 'M141 68h21.5v24H141z'],
    ['gold', 'M151.7 71c5 7 5 13 0 17-5-4-5-10 0-17z'],
    ['tint line', 'M141 68v24M162.5 68v24M151.7 58v10', 2],
    ['tint', 'M138 91h27.5l-3 6H141zM138 66h27.5v3.5H138z'],
    ['gold', 'M147 97h9.5v5H147z'],
  ],
  spade: [
    ['dark', 'M137 97V73c0-12 8-19 14.7-27 6.7 8 14.7 15 14.7 27v24z'],
    ['tint', 'M139 95V74c0-11 7-17 12.7-24 5.7 7 12.7 13 12.7 24v21z'],
    ['light fine', 'M141.5 92V75c0-9 5-14 10.2-20'],
    ['dark', 'M148.5 70h6.5v32h-6.5z'],
    ['light hair', 'M150 72v28'],
    ['gold', 'M146 98h11.5v4H146zM135.5 94h32.5v3.5h-32.5z'],
  ],
  pen: [
    ['dark', 'M150 132C131 118 130 74 160 44c13 28 11 70-6 88z'],
    ['tint', 'M150 129C134 114 134 76 159 48c10 26 8 64-6 81z'],
    [
      'dark hair',
      'M151 120q-8-5-11-13M152 108q-9-5-12-15M153 96q-8-6-10-15M155 84q-6-5-7-13M152 121q7-5 9-13M153 109q8-6 10-15M155 96q7-5 8-14M157 82q5-4 5-11',
    ],
    ['light fine', 'M151.5 132Q152 88 159 50'],
    ['dark', 'M140 100l9 3-8 2zM163 82l-7 3 7 1z'],
    ['gold', 'M148 128h7.5v3.5H148zM148 135h7.5v2h-7.5z'],
  ],
};

/** What each step adds to the handle, so that it looks finer every time. */
const STEPS: Part[][] = [
  [],
  [
    ['bark', 'M148 142h7.5v18H148z'],
    ['dark hair', 'M148 146l7.5-2M148 150l7.5-2M148 154l7.5-2M148 158l7.5-2'],
  ],
  [
    ['tint', 'M147.5 138h8.5v4h-8.5z'],
    ['tint', 'M147.5 160h8.5v4h-8.5z'],
  ],
  [['gold', 'M147.5 192h8.5v4h-8.5z']],
  [['light', 'M151.7 124l3 4-3 4-3-4z']],
  [['gold hair', 'M149 104q6 4 4.5 9t-4 9M154.5 104q-6 4-4.5 9t4 9']],
  [['gold', 'M147.5 180h8.5v2.5h-8.5zM147.5 116h8.5v2.5h-8.5z']],
  [
    ['shine', dot(151.7, 128, 1.8) + dot(151.7, 194, 1.2)],
    ['haze', dot(151.7, 128, 12)],
  ],
];

/** What it looks like once it's awake: a light all along the handle, even where it was in the fire. */
const AWAKE: Part[] = [
  ['haze', 'M151.7 100c9 0 9 114 0 114s-9-114 0-114z'],
  ['gold hair', 'M150 198q3 4 0 8t2 8M154 200q-2 4 0 8'],
];

/** The middle of the handle. */
const HANDLE_X = 151.7;
/** How far down the handle each sign is. The player's hand is between the fourth and the fifth. */
const SIGN_PLACES = [107, 116, 125, 134, 169, 178, 187, 196, 205];
/** The sign of a god, much smaller than their emblem in the lodge. It's drawn around the point 0, 0. */
const SIGN_LINES: Record<SeatId, string> = {
  breath: 'M-2.2 -.8h3.200a.9 .9 0 1 0-.9-.9M-2 .8h3.600a.9 .9 0 1 1-.9 .9',
  shadow: 'M-1.2 2v-3.200M1.2 2v-2',
  names: 'M0-1.200v3M0-1.200q-1-.8-2.2-.5v3q1.2-.3 2.2.5 1-.8 2.2-.5v-3q-1.2-.3-2.2.5',
  hearth: 'M0-2.300c2 1.8 2 4.3 0 4.300s-2-2 0-4.3',
  weather:
    'M-2 .3a1.2 1.2 0 0 1 1-1.8 1.5 1.5 0 0 1 2.6.6 .9 .9 0 0 1 .2 1.200zM-.8 1.300l-.4 1M1 1.300l-.4 1',
  bones: 'M-2.2-1.500h4.400M-1.3-1.500v3.500M1.3-1.500v3.5',
  doors: 'M-1.5 2v-2.800a1.5 1.5 0 0 1 3 0v2.800zM-1.5-.8l1.7.8v2.8',
  sleep: 'M.8-2.200a2.2 2.2 0 1 0 1.2 3.2 2 2 0 0 1-1.2-3.2',
  name: 'M0 2.200v-2M0-.8c.9-.6.6-1.2 0-1.9-.6.7-.9 1.3 0 1.900M-1.2 2.200h2.4',
};

/** Moves lines that are drawn around 0, 0. Only the start of each one says where it is. */
const moved = (lines: string, x: number, y: number): string =>
  lines.replace(
    /M(-?[\d.]+) ?(-?[\d.]+)/g,
    (_, left, top) => `M${(x + Number(left)).toFixed(1)} ${(y + Number(top)).toFixed(1)}`,
  );

const signDrawing = (seat: SeatId, index: number): Drawing => {
  const y = SIGN_PLACES[index];
  return {
    tint: SEAT_COLOURS[seat],
    parts: [
      ['gold', dot(HANDLE_X, y, 4.6)],
      ['night', dot(HANDLE_X, y, 3.8)],
      ['tint line', moved(SIGN_LINES[seat], HANDLE_X, y), 0.9],
    ],
    isLarge: true,
  };
};

/** The keepsake from the back to the front. Without a form it's the burnt stick, a little shorter. */
export function keepsakeDrawings(
  form: FormId | null,
  steps: number,
  wood: Tier,
  metal: Tier,
  signs: SeatId[] = [],
  isAwake = false,
): Drawing[] {
  const handle: Drawing = {
    tint: pictureOf(`log${form ? wood : 1}`).tint,
    parts: HANDLE,
    finish: 'wood',
    isLarge: true,
  };
  if (!form) return [handle];
  const tint = pictureOf(`bar${metal}`).tint;
  const parts = [...(isAwake ? AWAKE : []), ...HEADS[form], ...STEPS.slice(0, steps + 1).flat()];
  return [
    handle,
    { tint, parts, finish: form === 'pen' ? 'soft' : 'metal', isLarge: true },
    ...signs.map(signDrawing),
  ];
}
