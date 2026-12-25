import { dot } from './night-scene';
import { Stroke } from './painting';
import {
  Strokes,
  fade,
  fill,
  flat,
  glow,
  lantern,
  line,
  maker,
  oval,
  put,
  round,
} from './painting-props';

/*
 * What stands on the hill that comes with the Waking: the lodge, the fence, the gate, and the dark
 * on the other side of it. The paintings of the lodge and of the tenth circle share them. As in
 * painting-props.ts, each thing stands on the point 0, 0 of a grid of its own.
 */

/** Makes things fainter, such as somebody who is only half there. */
export const faint = (opacity: number, ...things: Strokes[]): Stroke[] =>
  flat(things).map((stroke) => ({ ...stroke, opacity: opacity * (stroke.opacity ?? 1) }));

const LODGE_WINDOWS = [
  [-37, -13],
  [-26, -13],
  [-15, -13],
  [15, -13],
  [26, -13],
  [37, -13],
  [-12, -34],
  [0, -34],
  [12, -34],
];

/** The lodge: long and low, with a light in as many of its windows as somebody is in. It is 100 wide. */
export const lodge = (lit = LODGE_WINDOWS.length): Stroke[] => {
  const pane = ([x, y]: number[]) => `M${x - 3.5} ${y - 4}h7v8h-7z`;
  return flat([
    fill('#000', oval(0, 0, 56, 3), 0.35),
    glow('#ffbf6a', 0, -14, 84, 0.15 + 0.045 * lit, 44),
    // The chimney, with some smoke.
    line('#aab4d0', 3, 'M30-62q-6-6 0-12t-2-13', 0.18),
    fade('#8b7f86', '#494555', 'M26-34v-25h9v25z'),
    fill('#5d5664', 'M24.5-61h12v3h-12z'),
    // The wings, made of logs.
    fade('#8a6148', '#4a3029', 'M-46 0v-24h92V0z'),
    line('#2e1d1b', 0.7, 'M-46-19h92M-46-14h92M-46-9h92M-46-4h92', 0.55),
    fade('#54405e', '#2c2440', 'M-54-20L-42-39h84l12 19z'),
    fill('#fff', 'M-54-20L-42-39h84l.7 1.100H-41.500L-52.500-20z', 0.2),
    line('#1d172c', 0.7, 'M-46-32h92M-50-26h100', 0.5),
    // The gable in the middle.
    fade('#9a6d50', '#5a3a30', 'M-20 0v-30L0-50l20 20V0z'),
    line('#2e1d1b', 0.7, 'M-20-25h40M-20-19h40M-20-13h40M-20-7h40M-13-37h26', 0.5),
    fade('#64496c', '#34294a', 'M-26-26L0-54l26 28-3.500 3L0-47.500-22.500-23z'),
    line('#fff', 0.8, 'M-25.500-26.500L0-54l25.500 27.500', 0.22),
    LODGE_WINDOWS.map((at, index) =>
      index < lit
        ? [
            glow('#ffd98a', at[0], at[1], 9, 0.6),
            fade('#fff0c0', '#ffbe62', pane(at)),
            line('#3a241c', 0.7, `M${at[0]} ${at[1] - 4}v8M${at[0] - 3.5} ${at[1]}h7`),
          ]
        : [fill('#1b1826', pane(at)), line('#5b6a92', 0.5, pane(at), 0.6)],
    ),
    // The door, and the step that you have to mind.
    fade('#c9854a', '#7a4a2c', 'M-6 0v-15q0-6 6-6t6 6V0z'),
    line('#4a2c1c', 0.7, 'M0-21V0M-6 0v-15q0-6 6-6t6 6V0'),
    fill('#f4bd58', dot(3.5, -8, 0.8)),
    fade('#9a93a0', '#5a5566', 'M-10 0h20l2 3h-24z'),
  ]);
};

/** A fence with a lamp on each post, from left to right. `lit` of them are burning. */
export function fence(from: number, to: number, y: number, lamps: number, lit: number): Stroke[] {
  const step = (to - from) / (lamps - 1);
  const posts = Array.from({ length: lamps }, (_, index) => round(from + step * index));
  return flat([
    line('#241a1b', 2.2, posts.map((x) => `M${x} ${y}v-22`).join('')),
    line('#5d4433', 1.6, `M${from} ${y - 6}H${to}M${from} ${y - 14}H${to}`),
    line('#c9a27a', 0.4, `M${from} ${y - 6.7}H${to}M${from} ${y - 14.7}H${to}`, 0.5),
    posts.map((x, index) =>
      index < lit
        ? put(x, y - 21, 0.85, lantern())
        : put(
            x,
            y - 21,
            0.85,
            line('#4a5674', 0.8, 'M-2.200-8q2.200-4 4.400 0'),
            fill('#3a4258', 'M-3-8h6v1.400h-6zM-3-1.400h6V0h-6z'),
            fill('#1a2136', 'M-2.400-6.600h4.800v5.200h-4.800z'),
          ),
    ),
  ]);
}

/** The gate: two tall posts with bars between them. An open one has swung to the left. */
export const gate = (isOpen = false): Stroke[] => [
  fill('#000', oval(0, 0, 24, 2.5), 0.35),
  ...(isOpen
    ? [
        fade('#8a6548', '#503526', 'M-18-29l-15 6v25l15-5z'),
        line('#2a1a16', 1.2, 'M-18-21l-15 6M-18-12l-15 6M-18-29l-15 6v25l15-5z'),
      ]
    : [
        line('#6b4e36', 2.4, 'M-17-25h34M-17-15h34M-17-5h34'),
        line('#8a6548', 2, 'M-16-5L16-25M-16-25L16-5'),
        line('#d9b48a', 0.5, 'M-17-26h34M-17-16h34M-17-6h34', 0.6),
        fill('#f4bd58', 'M12-18h5v5h-5z'),
      ]),
  fade('#7a5a42', '#33221c', 'M-21 1v-38h5V1zM16 1v-38h5V1z'),
  fill('#fff', 'M-21-37h1.200V1H-21zM16-37h1.200V1H16z', 0.18),
  fill('#4a3428', 'M-22.500-40h8v3h-8zM14.500-40h8v3h-8z'),
];

/** The First Dream, once it's no taller than a knee. */
export const smallDream = (): Stroke[] => [
  fill('#000', oval(0, 0, 11, 2), 0.35),
  fade(
    '#2c3468',
    '#0d1024',
    'M-10 0C-12-9-8-18 0-18S12-9 10 0L7-1.500 4 0 1-1.500-2 0-5-1.500-8 0z',
  ),
  line('#7f8bd0', 0.7, 'M-9.500-4C-10-12-6-17.500 0-17.500', 0.7),
  fill('#c9d2ff', oval(-3.6, -10, 1.9, 1.5) + oval(3.6, -10, 1.9, 1.5)),
  fill('#0d1024', dot(-3.3, -10, 0.8) + dot(3.9, -10, 0.8)),
];

/** The player, pushing against something large on the right. */
export const pusher = (shine = 0.35): Stroke[] =>
  maker({ arms: 'out', shine }).map((stroke, index) =>
    // The shadow stays flat on the ground.
    index === 0 ? stroke : { ...stroke, at: `rotate(13) ${stroke.at ?? ''}` },
  );

/** The dark on the other side of the fence: a patch of sky with no stars in it. */
export const starless = (x: number, y: number, size: number): Stroke[] => [
  glow('#03040c', x, y, size * 1.25, 1, size),
  glow('#03040c', x + size * 0.15, y - size * 0.05, size, 1, size * 0.8),
  // Thick enough in the middle that no star shines through.
  ...[0.9, 0.85, 0.8].map((part) => glow('#03040c', x, y, size * part, 1, size * part * 0.8)),
];
