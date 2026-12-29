import { lodge } from './hill-props';
import { dot } from './night-scene';
import { Painting, Stroke } from './painting';
import {
  Look,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  lantern,
  line,
  maker,
  mist,
  oval,
  person,
  put,
  sky,
  stars,
} from './painting-props';

/*
 * The Listening Temple in the big paintings: above the pages about it, and in the endings. On its own
 * screen it's drawn in another way, in listening-scenes.data.ts.
 */

/** El, once there is somebody in front of the lamp and not only a shadow. */
export const EL: Look = {
  coat: '#4a5c7c',
  dark: '#27324a',
  skin: '#e0bd9c',
  hair: '#5a4330',
  style: 'bun',
  isInCoat: true,
  long: true,
};

const pane = (x: number, y: number, w: number, h: number): string =>
  `M${x - w / 2} ${y}v${-h}q0-${w / 2} ${w / 2}-${w / 2}t${w / 2} ${w / 2}v${h}z`;
const panes = (xs: number[], ys: number[], w: number, h: number): string =>
  xs.flatMap((x) => ys.map((y) => pane(x, y, w, h))).join('');

/**
 * The whole Temple from a long way off, 200 wide and 130 high, with the middle of its gate on 0, 0. With
 * fewer rooms, the rest isn't there yet. The ninth has the great lamp in it.
 */
export function temple(rooms = 9): Stroke[] {
  const has = (room: number) => rooms >= room;
  const hall = has(5) ? 50 : has(4) ? 42 : 34;
  const stone = (d: string) => [fade('#a3a8bf', '#555b78', d), line('#e6e8f5', 0.6, d, 0.25)];
  const roof = (d: string) => [fade('#6a5078', '#33294c', d), line('#fff', 0.6, d, 0.18)];
  const lit = (d: string, colour = '#ffd98a') => fade('#fff3cf', colour, d);
  return flat([
    fill('#000', oval(0, 1, has(7) ? 104 : 60, 4), 0.35),
    glow('#ffcf80', 0, -20, 130, 0.12 + rooms * 0.03, 60),
    // The Round Room, with the lamp as tall as a mill on top of it.
    has(9)
      ? [
          stone('M-23-50v-42h46v42z'),
          lit(panes([-15, -5, 5, 15], [-66], 5, 14)),
          stone('M-27-92h54v5h-54z'),
          glow('#fff0c0', 0, -107, 190, 0.55),
          glow('#fff6dc', 0, -107, 70, 0.9),
          fade('#fffdf2', '#ffd37a', 'M-10-92v-25h20v25z'),
          line('#5a4a3a', 0.9, 'M-10-92v-25M10-92v-25M-3.500-92v-25M3.500-92v-25'),
          roof('M-13-117h26L0-129z'),
        ]
      : [],
    // The Night Ward, where somebody is always sitting up.
    has(8)
      ? [
          stone('M44 0v-88h18v88z'),
          roof('M41-88h24L53-103z'),
          lit(pane(53, -72, 7, 8)),
          lit(panes([53], [-52, -34], 4, 6), '#d9b06a'),
        ]
      : [],
    // The Almanac Room, which has green lamps.
    has(3)
      ? [
          stone('M-64 0v-72h19v72z'),
          roof('M-67-72h25l-12.500-15z'),
          lit(panes([-54.5], [-56, -40, -24], 5, 6), '#8fdca8'),
        ]
      : [],
    // The Sundial Court, and the roads from the Crossing on both sides of it.
    has(7)
      ? [
          stone('M-104 0v-13h208v13z'),
          fill('#23283c', panes([-97, -88, 88, 97], [0], 6, 5)),
          fill('#ffe2a0', dot(-103, -15, 1.4) + dot(103, -15, 1.4) + dot(-92, -15, 1.4)),
          fill('#ffe2a0', dot(92, -15, 1.4)),
        ]
      : [],
    has(2)
      ? [stone('M-82 0v-21h164v21z'), fill('#2c3148', panes([-75, 34, 70, 78], [0], 6, 9))]
      : [],
    // The hall, with smoke from the Kitchen and the great window of the Rain Loft.
    has(4)
      ? [
          line('#aab4d0', 3, `M27 ${-hall - 22}q-6-6 0-12t-2-13`, 0.22),
          stone(`M23 ${-hall + 6}v-26h8v26z`),
        ]
      : [],
    stone(`M-38 0v${-hall}h76v${hall}z`),
    has(2) ? lit(panes([-29, -20, 20, 29], [-12], 5, 9)) : [],
    has(4) ? lit(panes([-29, -20, 20, 29], [-28], 5, 7)) : [],
    roof(`M-44 ${-hall}L0 ${-hall - 22} 44 ${-hall}z`),
    has(5) ? [lit(dot(0, -hall - 7, 6.5)), line('#4a3f5c', 0.7, `M0 ${-hall - 13}v13`)] : [],
    // The gate that forty people can walk through side by side, and its three lamps.
    fade('#c3c7da', '#6d7391', pane(0, 0, 31, 17)),
    glow('#ffd98a', 0, -10, 34, 0.7),
    lit(pane(0, 0, 23, 15)),
    fill('#fffbe6', dot(-19, -22, 1.8) + dot(0, -36, 1.8) + dot(19, -22, 1.8)),
    // The steps.
    fade('#b8bcd0', '#6d7391', 'M-18 0h36l5 5h-46z'),
  ]);
}

/** One colour of evening for each page, from the first book after the Waking to the last. */
const EVENINGS = [
  ['#1d2a5c', '#d98f7a'],
  ['#3f74b4', '#ffdca0'],
  ['#2a4478', '#ffc49a'],
  ['#24306a', '#e0a080'],
  ['#1a2140', '#5f6a8c'],
  ['#3a5c9a', '#ffd0a0'],
  ['#2a2c62', '#c98aa0'],
  ['#0d1438', '#4a4a86'],
  ['#1a2a68', '#ffb98a'],
];

/** The picture above a page about the Temple, with as much of it as is standing by then. */
export const templePainting = (page: number): Painting => {
  const [top, bottom] = EVENINGS[page];
  const rooms = page + 1;
  return {
    strokes: flat([
      sky(top, bottom),
      // It rains in the sixth book, and in the ninth the dark is close.
      page === 4 ? [] : stars(page === 7 ? 60 : 24, 31 + page, 70),
      page === 7 ? glow('#04050d', 36, 28, 120, 1, 76) : [],
      hills(104, 12, 3 + page, '#4d4f82', '#5d5a86'),
      mist(110, '#ffe2c4', 0.25),
      fade('#3f4a6a', '#20283c', 'M0 134Q70 118 120 118h96q60 2 104 22v20H0z'),
      put(172, 121, 0.86, temple(rooms)),
      page === 4
        ? line(
            '#cfe0f4',
            0.6,
            Array.from({ length: 60 }, (_, n) => `M${(n * 53) % 318} ${(n * 37) % 120}l-3 11`).join(
              '',
            ),
            0.45,
          )
        : [],
      // The way up, with whoever has just found the book again.
      line('#d9c49a', 5, 'M60 158q40-8 66-18t44-13', 0.28),
      page > 0 ? put(286, 122, 0.3, lodge()) : [],
      firs(0, 90, 146, 7, '#1c2740', 5),
      put(76, 154, 1.05, maker({ back: true, arms: 'up', shine: 0.2 })),
      put(88, 128, 0.7, lantern()),
      grass(0, 320, 161, 7, '#121a2c', 7),
    ]),
    lights: [
      { x: 88, y: 124, size: 14, isFixed: true },
      { x: 172, y: 110, size: 18, isFixed: true },
      ...(rooms === 9 ? [{ x: 172, y: 29, size: 40, isFixed: true }] : []),
    ],
  };
};

/** El herself, in the light. */
export const el = (pose: Parameters<typeof person>[1] = {}): Stroke[] => person(EL, pose);
