import { dot } from './night-scene';
import { HEIGHT, Stroke, WIDTH } from './painting';

/**
 * What the paintings are made of: skies, hills, houses, rooms and people. Every function returns the
 * strokes of one thing. A thing stands on the point 0, 0 of a small grid of its own, and `put` moves
 * it to its place in the picture. A grown person is about 42 high there.
 */

// The simplest strokes.

export const fill = (colour: string, d: string, opacity?: number): Stroke => ({
  colour,
  d,
  opacity,
});
/** A shape that changes from one colour at the top to another at the bottom. */
export const fade = (colour: string, to: string, d: string, opacity?: number): Stroke => ({
  colour,
  to,
  d,
  opacity,
});
export const line = (colour: string, width: number, d: string, opacity?: number): Stroke => ({
  colour,
  line: width,
  d,
  opacity,
});
export const oval = (x: number, y: number, rx: number, ry: number): string =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0 ${rx} ${ry} 0 1 0-${rx * 2} 0z`;
/** Light around a point, or mist if it is wide and pale. */
export const glow = (
  colour: string,
  x: number,
  y: number,
  rx: number,
  opacity = 1,
  ry = rx,
): Stroke => ({ colour, soft: true, d: oval(x, y, rx, ry), opacity });

/** One stroke, or a list with more strokes and lists in it. */
export type Strokes = Stroke | Strokes[];
export const flat = (things: Strokes[]): Stroke[] =>
  things.flatMap((thing) => (Array.isArray(thing) ? flat(thing) : [thing]));

/** Moves things to a place, and makes them larger or smaller. A size below 0 turns them round. */
export function put(x: number, y: number, size: number, ...things: Strokes[]): Stroke[] {
  const at = `translate(${round(x)} ${round(y)}) scale(${size} ${Math.abs(size)})`;
  return flat(things).map((stroke) => ({ ...stroke, at: stroke.at ? `${at} ${stroke.at}` : at }));
}
/** Leans things to one side, in degrees. */
export const tilt = (degrees: number, ...things: Strokes[]): Stroke[] =>
  flat(things).map((stroke) => ({ ...stroke, at: `rotate(${degrees}) ${stroke.at ?? ''}` }));

export const round = (value: number): number => Math.round(value * 10) / 10;

/** Numbers from 0 to 1 that look random, but are the same each time. */
export function dice(seed: number): () => number {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
const many = <T>(count: number, make: (index: number) => T): T[] =>
  Array.from({ length: count }, (_, index) => make(index));

const PAGE = `M0 0H${WIDTH}V${HEIGHT}H0z`;

// The sky.

export const sky = (top: string, bottom: string): Stroke => fade(top, bottom, PAGE);

export function stars(count: number, seed: number, low = 80): Stroke[] {
  const roll = dice(seed);
  const at = (size: number) => dot(round(roll() * WIDTH), round(roll() * low), size);
  return [
    fill('#fff', many(count, () => at(0.45)).join(''), 0.55),
    fill('#fff', many(Math.ceil(count / 4), () => at(0.8)).join(''), 0.9),
  ];
}

export const moon = (x: number, y: number, r: number): Stroke[] => [
  glow('#ffe9bd', x, y, r * 5, 0.5),
  fade('#fffaf0', '#f3dcae', dot(x, y, r)),
  fill(
    '#d9bf90',
    dot(x - r * 0.35, y - r * 0.2, r * 0.2) +
      dot(x + r * 0.3, y + r * 0.35, r * 0.26) +
      dot(x + r * 0.25, y - r * 0.45, r * 0.12),
    0.35,
  ),
];

/** A flat cloud with a bright edge on top. */
export const cloud = (
  x: number,
  y: number,
  size: number,
  colour: string,
  opacity = 0.5,
): Stroke[] =>
  put(
    x,
    y,
    size,
    fill(colour, 'M-34 5C-32-1-22-2-18-3-14-10-3-11 2-6 8-10 18-7 19-2 27-3 35 0 36 5z', opacity),
  );

// The land.

/** A row of hills across the picture. They are lighter at the foot, where the mist lies. */
export function hills(y: number, height: number, seed: number, top: string, foot = top): Stroke {
  const height1 = (x: number) =>
    y -
    height *
      (0.5 * Math.sin(x / 47 + seed * 1.7) +
        0.32 * Math.sin(x / 23 + seed * 3.1) +
        0.18 * Math.sin(x / 11 + seed));
  const tops = many(33, (index) => `${index * 10} ${round(height1(index * 10))}`);
  return fade(top, foot, `M0 ${HEIGHT}L${tops.join(' ')}V${HEIGHT}z`);
}

export const mist = (y: number, colour = '#ffe9c9', opacity = 0.3): Stroke =>
  glow(colour, WIDTH / 2, y, 260, opacity, 22);

/** Firs in a row, each a little different. */
export function firs(
  from: number,
  to: number,
  y: number,
  height: number,
  colour: string,
  seed = 1,
): Stroke {
  const roll = dice(seed);
  let d = '';
  for (let x = from; x < to; x += height * (0.3 + roll() * 0.4)) {
    const h = height * (0.6 + roll() * 0.5);
    const w = h * 0.24;
    const foot = y + roll() * 2;
    d +=
      `M${round(x)} ${round(foot - h)}l${round(w * 0.6)} ${round(h * 0.4)}h${round(-w * 0.2)}` +
      `l${round(w * 0.6)} ${round(h * 0.6)}h${round(-w * 2)}l${round(w * 0.6)} ${round(-h * 0.6)}` +
      `h${round(-w * 0.2)}z`;
  }
  return fill(colour, d);
}

/** Grass along a line, which hides where things meet the ground. */
export function grass(
  from: number,
  to: number,
  y: number,
  height: number,
  colour: string,
  seed = 1,
) {
  const roll = dice(seed);
  let d = '';
  for (let x = from; x < to; x += 1.5 + roll() * 3) {
    const lean = (roll() - 0.5) * height * 0.8;
    d += `M${round(x)} ${y}q${round(lean * 0.2)} ${round(-height * 0.5)} ${round(lean)} ${round(-height * (0.5 + roll() * 0.6))}`;
  }
  return line(colour, 0.9, d);
}

/** A leafy tree: a trunk and three clouds of leaves, brighter where the light comes from. */
export const tree = (leaves: string, light: string, bark = '#2a1f1c'): Stroke[] => [
  fill(
    bark,
    'M-3 1C-2-10-2-18-3-26L3-26C2-18 2-10 4 1zM-1-20l-9-9 1.5-1L0-24zM1-18l9-10 1 1.5L2-13z',
  ),
  fill(leaves, dot(0, -42, 16) + dot(-13, -32, 11) + dot(13, -31, 12)),
  fill(light, dot(-4, -46, 11) + dot(-16, -35, 7) + dot(9, -36, 7), 0.55),
];

export const house = (wall: string, roof: string, light = '#ffd98a', open = false): Stroke[] => [
  fill(wall, 'M-13 0v-14h26V0z'),
  fill('#000', 'M4 0v-14h9V0z', 0.22),
  fill(roof, 'M-16-13L-8-25H9l7 12zM6-31h4v9H6z'),
  fill('#fff', 'M-16-13L-8-25H9l.6 1H-7l-7.4 11z', 0.22),
  glow(light, -5, -8, 11, 0.55),
  fill(light, 'M-8-11h6v6h-6z'),
  fill(open ? light : '#1b1412', 'M4 0v-9h5V0z'),
  line('#2a1b14', 0.7, 'M-5-11v6M-8-8h6'),
];

export const lantern = (colour = '#ffd98a'): Stroke[] => [
  glow(colour, 0, -4, 20, 0.75),
  line('#2a2018', 0.8, 'M-2.2-8q2.2-4 4.4 0'),
  fill('#33261c', 'M-3-8h6v1.4h-6zM-3-1.4h6V0h-6z'),
  fill('#fff1c9', 'M-2.4-6.6h4.8v5.2h-4.8z'),
  line('#33261c', 0.6, 'M0-6.6v5.2'),
];

export const lampPost = (colour = '#ffd98a'): Stroke[] => [
  fill('#171d27', 'M-.9 0v-38h1.8V0zM-3 0h6v-1.5h-6z'),
  line('#171d27', 1.2, 'M0-37q5-3 7 1'),
  ...put(7, -27, 1, lantern(colour)),
];

/** A circle on the floor, seen from the side. `count` rings are drawn, from the outside in. */
export function rings(
  x: number,
  y: number,
  rx: number,
  count: number,
  colour = '#ffd98a',
): Stroke[] {
  const flat = 0.3;
  const all = (from: number, to: number) =>
    many(to - from, (index) => {
      const r = rx * (1 - (index + from) * 0.1);
      return oval(x, y, round(r), round(r * flat));
    }).join('');
  return [
    glow(colour, x, y, rx * 1.4, 0.45, rx * 0.55),
    line(colour, 2.6, all(0, count), 0.22),
    line('#fff3d6', 0.9, all(0, count)),
  ];
}

// Indoors.

/** A room by lamplight, with a window on the night. The floor starts at 112. */
export const room = (windowAt: number | null = 250, wall = '#5a3d2e'): Stroke[] => [
  fade('#2b1d1c', wall, PAGE),
  line('#1c1212', 1, 'M0 34H320M0 62H320M0 88H320', 0.35),
  fill('#1f1415', 'M0 0h320v9H0zM42 9h9v103h-9zM196 9h9v103h-9z', 0.85),
  fill('#fff', 'M42 9h1.2v103H42zM196 9h1.2v103h-1.2zM0 8h320v1H0z', 0.1),
  ...(windowAt === null
    ? []
    : [
        fade('#182650', '#5f7fb8', `M${windowAt} 26h44v46h-44z`),
        fill(
          '#fff',
          dot(windowAt + 9, 36, 0.7) + dot(windowAt + 17, 48, 0.6) + dot(windowAt + 36, 55, 0.7),
        ),
        fill('#fff3d6', `M${windowAt + 31} 33a6 6 0 1 0 5 9 7 7 0 0 1-5-9z`),
        line('#1f1415', 2.4, `M${windowAt} 26h44v46h-44zM${windowAt + 22} 26v46M${windowAt} 49h44`),
        fill('#a9c4f5', `M${windowAt} 72h44l-34 88h-66z`, 0.07),
      ]),
  fade('#5b3b28', '#2a1a16', 'M0 112H320V160H0z'),
  line(
    '#1c1010',
    0.9,
    'M0 121H320M0 133H320M0 148H320M40 112l-9 9M130 112l-4 9M222 112l3 9M290 112l8 9M80 121l-9 12M178 121v12M262 121l7 12M30 133l-13 15M128 133l-7 15M222 133l5 15M306 133l9 15',
    0.55,
  ),
  fill('#fff', 'M0 112H320v.8H0z', 0.14),
];

export const table = (width: number, colour = '#8a5b38'): Stroke[] => [
  fill('#000', oval(0, 0, width * 0.55, 3), 0.3),
  fill('#3b2518', `M${-width / 2 + 4} 0l2-23h4l-1 23zM${width / 2 - 4} 0l-2-23h-4l1 23z`),
  fade(colour, '#5b3a25', `M${-width / 2}-26h${width}v5h${-width}z`),
  fill('#ffe2b0', `M${-width / 2}-26h${width}v1h${-width}z`, 0.45),
];

export const candle = (): Stroke[] => [
  glow('#ffc977', 0, -13, 26, 0.7),
  fill('#c9b48a', 'M-4 0h8l-1.5-2h-5z'),
  fade('#fff4d8', '#d9bf90', 'M-1.8-2v-7h3.6v7z'),
  fill('#ff9d3f', 'M0-16c3 4 2.6 7 0 7s-3-3 0-7z'),
  fill('#fff6d0', 'M0-13.4c1.4 2 1.2 4 0 4s-1.4-2 0-4z'),
];

export const bottle = (colour: string): Stroke[] => [
  fade(colour, '#1a1420', 'M-3.5 0v-7q0-2 2.2-3v-4h2.6v4q2.2 1 2.2 3v7z'),
  fill('#fff', 'M-2.4-1v-6q0-1.2 1-2v8z', 0.45),
  fill('#b98a58', 'M-1.6-16h3.2v2.4h-3.2z'),
];

/** The book, lying open towards the reader: large, for pictures of the book itself. */
export const openBook = (light = '#ffe6ad'): Stroke[] => [
  fill('#000', oval(0, 5, 74, 9), 0.35),
  fill('#4a2c22', 'M-70 2C-48-8-18-8 0 0 18-8 48-8 70 2l3 5C50-1 20-1 0 7-20-1-50-1-73 7z'),
  fade('#fff3d3', '#d5b985', 'M-64-2C-44-13-16-12 0-3V3C-18-5-46-6-68 4z'),
  fade('#f6e6bd', '#c5a774', 'M64-2C44-13 16-12 0-3V3C18-5 46-6 68 4z'),
  fill(
    '#7a5a38',
    'M-1.6-4.5C-8-9-16-10.5-24-10.8-15-9-7-6 0 3 7-6 15-9 24-10.8 16-10.5 8-9 1.6-4.5z',
    0.35,
  ),
  glow(light, 0, -8, 60, 0.5, 26),
];
/** The book in somebody's hands. */
export const smallBook = (): Stroke[] => [
  glow('#ffe6ad', 0, 0, 13, 0.6),
  fill('#4a2c22', 'M0 3L-7 .5V-5l7 2.5L7-5V.5z'),
  fill('#fff0cc', 'M0 1.8L-6-.3v-5L0-3z'),
  fill('#ecd6a4', 'M0 1.8L6-.3v-5L0-3z'),
];

// People.

const SHADOW = fill('#000', oval(0, 0, 13, 2.2), 0.32);

/** How the maker, who is the player, stands. */
interface MakerPose {
  pose?: 'stand' | 'kneel' | 'sit';
  /** Seen from behind, looking at what the picture is about. */
  back?: boolean;
  /** One arm up, or both held out in front. */
  arms?: 'up' | 'out' | 'both';
  /** The light that they give off, which grows with every circle. */
  shine?: number;
}

/** The maker, in a grey robe. The hood hides the face, so that it can be anyone. */
export function maker({ pose = 'stand', back, arms, shine = 0 }: MakerPose = {}): Stroke[] {
  const down = pose === 'stand' ? 0 : pose === 'kneel' ? 12 : 11;
  const [body, shade] =
    pose === 'stand'
      ? [
          'M-5-30C-9-25-11-10-12 0Q0 3 12 0C11-10 9-25 5-30z',
          'M1-30h4C9-25 11-10 12 0 9 1 6 1.6 3 1.7 6-10 5-22 1-30z',
        ]
      : [
          'M-5-19C-11-15-13-6-15 0Q0 3 15 0C13-6 11-15 5-19z',
          'M1-19h4C11-15 13-6 15 0 11 1 8 1.6 5 1.7 7-7 5-14 1-19z',
        ];
  const sleeve = (d: string) => [fill('#74839a', d), fill('#46536a', d, 0.4)];
  return [
    SHADOW,
    ...(shine ? [glow('#ffe3a0', 0, -20 + down / 2, 34 + shine * 22, Math.min(0.85, shine))] : []),
    ...(arms === 'both'
      ? sleeve(
          `M-4-${27 - down}C-10-${29 - down}-14-${33 - down}-18-${39 - down}l-3 2.4C-18-${30 - down}-13-${23 - down}-6-${19 - down}z`,
        )
      : []),
    fade('#93a2b8', '#4d5a71', body),
    fill('#2b3548', shade, 0.6),
    ...(arms === 'up' || arms === 'both'
      ? sleeve(
          `M4-${27 - down}C10-${29 - down} 14-${33 - down} 18-${39 - down}l3 2.4C18-${30 - down} 13-${23 - down} 6-${19 - down}z`,
        )
      : arms === 'out'
        ? sleeve(
            `M2-${26 - down}C8-${25 - down} 13-${23 - down} 17-${22 - down}l.5 3.6C12-${17 - down} 7-${16 - down} 2-${18 - down}z`,
          )
        : []),
    ...put(
      0,
      down,
      1,
      fade('#a3b1c5', '#5f6d84', 'M0-43C-7-42-9-35-7.5-28-3-25 3-25 7.5-28 9-35 7-42 0-43z'),
      fill('#2b3548', 'M1-43c6 1.4 7.8 8 6.5 15C5.5-26.5 4-26 2-25.8 6-31 5-38 1-43z', 0.6),
      ...(back
        ? [line('#4d5a71', 0.8, 'M0-42q-1.5 7 0 15.5', 0.7)]
        : [
            fill('#0b1420', 'M-.4-39c-3.9.4-5.3 5-4.3 9.3 2.6 2 6 2 8.6 0C4.9-34 3.5-38.6-.4-39z'),
            fill('#ffe9b8', dot(-2, -33.5, 0.75) + dot(1.4, -33.5, 0.75)),
          ]),
    ),
  ];
}

interface Look {
  coat: string;
  dark: string;
  skin: string;
  hair: string;
  style: 'bun' | 'short' | 'long' | 'cap' | 'hat';
  /** A long skirt or coat instead of legs. */
  long?: boolean;
}

/** Everyone who comes back in the story. */
export const LOOKS = {
  oldWoman: {
    coat: '#a8574b',
    dark: '#6f3538',
    skin: '#e0b08c',
    hair: '#e9e4dc',
    style: 'bun',
    long: true,
  },
  child: { coat: '#e0a840', dark: '#a86f2b', skin: '#a8714e', hair: '#2b1c1a', style: 'long' },
  sister: {
    coat: '#4f8a86',
    dark: '#2f5a5e',
    skin: '#d9a886',
    hair: '#8f3f2a',
    style: 'long',
    long: true,
  },
  firstMaker: {
    coat: '#2f3850',
    dark: '#1a2033',
    skin: '#d9b59a',
    hair: '#8b8f9c',
    style: 'short',
    long: true,
  },
  farmer: { coat: '#6d8a4f', dark: '#465c36', skin: '#c98f68', hair: '#5a3a22', style: 'hat' },
  smith: { coat: '#7d5a94', dark: '#523a66', skin: '#7a4d36', hair: '#1d1516', style: 'cap' },
  weaver: {
    coat: '#c9803f',
    dark: '#8a5328',
    skin: '#e2b893',
    hair: '#c98a3c',
    style: 'bun',
    long: true,
  },
  boy: { coat: '#5a86b8', dark: '#395a82', skin: '#dcaa84', hair: '#a4602c', style: 'short' },
} satisfies Record<string, Look>;

const HAIR: Record<Look['style'], string> = {
  bun: 'M-5.2-35c-1-9 11.4-9 10.4 0-2-3.6-8.4-3.6-10.4 0zM-2.6-42.5a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 1 1-5.2 0z',
  short: 'M-5.3-34.5c-1.2-9.5 11.8-9.5 10.6 0-1.5-4-9-4.5-10.6 0z',
  long: 'M-5.2-36c-1-8.5 11.4-8.5 10.4 0l1.8 11.5c-2 .8-3 .5-3.6-.5L3-34c-2-2.4-4-2.4-6 0l-.4 9c-.6 1-1.6 1.3-3.6.5z',
  cap: 'M-5.4-35.5c-.6-8 11.4-8 10.8 0zM3-36.3l5.5.8-1 1.4-5-.4z',
  hat: 'M-10-36.5q10 3 20 0l-4.5-2.2c0-7-11-7-11 0z',
};

interface PersonPose {
  back?: boolean;
  /** The line that the arm in front follows. */
  arm?: string;
  sit?: boolean;
}

/** Somebody from the valleys. */
export function person(look: Look, { back, arm, sit }: PersonPose = {}): Stroke[] {
  const { coat, dark, skin, hair, style, long } = look;
  const down = sit ? 11 : 0;
  const body = sit
    ? 'M-5-19C-9-14-9-5-9 0H10C10-6 9-14 5-19 2-20.5-2-20.5-5-19z'
    : long
      ? 'M-5-30C-8-24-10-9-10.5-1Q0 1.5 10.5-1C10-9 8-24 5-30 2-31.5-2-31.5-5-30z'
      : 'M-5-30C-8-26-8.5-17-8.5-10H8.5C8.5-17 8-26 5-30 2-31.5-2-31.5-5-30z';
  return [
    SHADOW,
    ...(sit || long ? [] : [fill('#1d1a22', 'M-5.5-11H-.8L-1 0h-5zM.8-11h4.7L6 0H1z')]),
    fade(coat, dark, body),
    ...put(
      0,
      down,
      1,
      fill(skin, 'M-2-32h4v4h-4z'),
      fill(skin, dot(0, -35, 4.7)),
      fill('#000', 'M1.5-39.5a4.7 4.7 0 0 1 0 9q2-4.5 0-9z', 0.14),
      ...(back
        ? [fill(hair, dot(0, -35.6, 5.1))]
        : [fill('#1d1516', dot(-1.8, -34.6, 0.6) + dot(1.6, -34.6, 0.6))]),
      fill(hair, HAIR[style]),
      ...(arm ? [line(dark, 4, arm), line(coat, 3, arm)] : []),
    ),
  ];
}

/** The Unwriter: a gap in the lamplight, the shape of somebody tall. */
export const unwriter = (knife = false): Stroke[] => [
  SHADOW,
  fade('#141b2a', '#04070d', 'M-5-39C-10-30-10-10-12 0Q0 3 12 0C10-10 10-30 5-39z'),
  fade('#1c2536', '#0a0f19', 'M0-53C-7-52-9-44-7.5-37-3-34 3-34 7.5-37 9-44 7-52 0-53z'),
  fill('#010204', 'M-.4-49c-4 .4-5.3 5-4.3 9.5 2.6 2 6 2 8.6 0 1-4.5-.3-9.1-4.3-9.5z'),
  line('#8fa8d8', 0.7, 'M-7.6-38c-1.2-8 1.6-14 7.6-14.8M-5.5-38C-10-30-10.2-10-12-.5', 0.55),
  ...(knife
    ? [line('#141b2a', 4, 'M-5-34q-6 4-10 5'), fill('#cfd8e6', 'M-15-30.5l-9-7 1.5-1 9 5.5z')]
    : []),
];

/** A wisp's light on whatever is under it. The wisp itself is one of the painting's lights. */
export const wispLight = (x: number, y: number): Stroke => glow('#ffd98a', x, y, 26, 0.35);
