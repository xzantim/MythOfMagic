import type { SeatId } from './divinity.data';
import type { KeepsakeLook } from './keepsake.data';
import { keepsakeDrawings } from './keepsake-drawings.data';
import { clumps, dot } from './night-scene';
import type { Stroke } from './painting';
import { Strokes, fade, fill, flat, glow, leaves, line, tilt } from './painting-props';
import { mix } from './picture-paint';
import { pictureOf } from './pictures.data';
import { SEAT_COLOURS } from './seat-colours.data';

/*
 * The keepsake in the paintings, with the form, the colours and the signs that the player has given
 * it, and the tree that grows out of it in the two best endings. The point 0, 0 is where they stand on
 * the ground.
 */

/** What everybody starts with. */
export const BURNT_STICK: KeepsakeLook = {
  form: null,
  steps: 0,
  wood: 1,
  metal: 1,
  signs: [],
  isAwake: false,
};

/** Where the burnt end of the keepsake is on the grid of its drawing, and how long it is there. */
const FOOT = [151.7, 214];
const LENGTH = 168;
/** The line in the wood, after it has split from the burnt end to the top. */
const CRACK = 'M151-1l1.5-18-3-14 3.5-20-3-22 3-24-2.5-20 3-22-1.5-22';

/** How thick each kind of line in a drawing is. The thinnest ones are too thin for a painting. */
const LINES: Record<string, number> = { line: 2, fine: 1.2 };

/** One part of the drawing as a brush stroke. */
function strokeOf([kind, d, width]: [string, string, number?], tint: string): Stroke | null {
  const [colour, ...how] = kind.split(' ');
  if (how.includes('hair')) return null;
  const [top, bottom] = {
    dark: [mix(tint, '#130c30', 0.4), mix(tint, '#130c30', 0.65)],
    light: [mix(tint, '#fff3cf', 0.65), mix(tint, '#fff3cf', 0.3)],
    gold: ['#ffe08a', '#c98f36'],
    night: ['#2a2430', '#0f0d14'],
    shine: ['#fffdf3', '#fffdf3'],
    bark: ['#7a5638', '#4a3020'],
    wood: ['#a87850', '#5f3f28'],
  }[colour] ?? [mix(tint, '#fff3cf', 0.3), mix(tint, '#130c30', 0.25)];
  // The light around it comes from the painting.
  if (colour === 'haze') return null;
  const thick = how.map((word) => LINES[word]).find((each) => each !== undefined);
  return thick ? line(top, width ?? thick, d) : fade(top, bottom, d);
}

export interface KeepsakePose {
  /** How far it leans to the right, in degrees. */
  lean?: number;
  /** How bright the light around it is, from 0 to 1. Awake, it always shines a little. */
  shine?: number;
  /** A split all the way up, or the thin gold line that is left of it. */
  crack?: 'open' | 'gold';
}

/** The keepsake, standing on its burnt end. A person is about 44 high. */
export function keepsake(
  look: KeepsakeLook,
  height: number,
  { lean = 0, shine = look.isAwake ? 0.55 : 0, crack }: KeepsakePose = {},
): Stroke[] {
  const { form, steps, wood, metal, signs, isAwake } = look;
  const drawings = keepsakeDrawings(form, steps, wood, metal, signs, isAwake);
  const strokes = drawings.flatMap(({ tint, parts }) =>
    parts.flatMap(([kind, d, width]) => strokeOf([kind, d, width], tint) ?? []),
  );
  const size = height / LENGTH;
  const cracked = {
    open: [line('#05060f', 3.4, CRACK), line('#ffe9b8', 1, CRACK)],
    gold: [line('#ffd66b', 1.6, CRACK)],
  };
  return tilt(
    lean,
    shine
      ? [
          glow('#ffe3a0', 0, -height * 0.45, height * 0.42, shine * 0.7, height * 0.7),
          glow('#fff3c4', 0, -height * 0.82, height * 0.4, shine),
        ]
      : [],
    strokes.map((stroke) => ({
      ...stroke,
      at: `scale(${size.toFixed(3)}) translate(${-FOOT[0]} ${-FOOT[1]})`,
    })),
    crack
      ? cracked[crack].map((stroke) => ({
          ...stroke,
          at: `scale(${size.toFixed(3)}) translate(${-FOOT[0]} 0)`,
        }))
      : [],
  );
}

// The tree.

/** The light around the whole tree. */
const AROUND = '#ffe2a0';
/** Where the signs of the gods are in the bark of the great tree, from the bottom up. */
const IN_THE_BARK: [number, number][] = [
  [0, -7],
  [-3, -13.5],
  [3, -17],
  [-2.5, -22.5],
  [2.5, -27],
  [-2, -32],
  [2.5, -37],
  [-1, -42],
  [2, -47],
];
/** In the young tree there is only room for one line of them. */
const IN_THE_STEM: [number, number][] = IN_THE_BARK.map(([x], index) => [x * 0.1, -2 - index * 2]);

const signsIn = (signs: SeatId[], places: [number, number][], size: number): Strokes[] =>
  signs.map((seat, index) => {
    const [x, y] = places[index];
    return [
      glow(SEAT_COLOURS[seat], x, y, size * 3.2, 0.55),
      fill('#1c1418', dot(x, y, size)),
      fill(SEAT_COLOURS[seat], dot(x, y, size * 0.66)),
      fill('#fffdf3', dot(x - size * 0.15, y - size * 0.2, size * 0.24), 0.85),
    ];
  });

/** The leaves from the shadow to the light. The young tree is green, and mythwood is violet. */
const GREEN = ['#2b5c44', '#4c8d5e', '#97cf82'];
const VIOLET = ['#46358a', '#7f66c4', '#c9b6ff'];

/** The colours of a tree: its bark is the wood of the keepsake, and some of the metal is in its leaves. */
const coloursOf = (
  { form, wood, metal }: KeepsakeLook,
  [deep, middle, light]: string[],
  share = 1,
) => {
  const bark = pictureOf(`log${form ? wood : 1}`).tint;
  const leaf = pictureOf(`bar${metal}`).tint;
  return {
    bark: mix(bark, '#ffe3b8', 0.12),
    shade: mix(bark, '#1a1016', 0.62),
    deep: mix(mix(deep, leaf, 0.22 * share), '#0e1c22', 0.15),
    middle: mix(middle, leaf, 0.32 * share),
    light: mix(light, leaf, 0.4 * share),
    lamp: mix('#ffd98a', leaf, 0.2),
  };
};

/** The morning after: a young tree, about 36 high, with the light of the keepsake still in it. */
export function youngTree(look: KeepsakeLook): Stroke[] {
  const { bark, shade, deep, middle, light } = coloursOf(look, GREEN);
  return flat([
    glow('#000', 0, 0, 9, 0.45, 2),
    glow(AROUND, 0, -24, 25, 0.6),
    fade(
      bark,
      shade,
      'M-3 .6C-1.6-2-1.7-10-1.3-15L-7-21.500l.9-.7L-1-17.5-.8-27h1.800L1.2-19 6-24l.9.8L1.5-14C1.6-9 1.7-2 3.2 .6z',
    ),
    fill(deep, clumps(0, -29, 7) + clumps(-7, -22.5, 4.4) + clumps(7, -24, 4.8)),
    fill(middle, clumps(-1, -30.5, 5) + clumps(-7.5, -23.5, 3) + clumps(6.5, -25.3, 3.2)),
    fill(light, clumps(-2.5, -32.5, 2.5) + clumps(-8.5, -24.5, 1.4) + clumps(5.5, -26.5, 1.6), 0.8),
    leaves(middle, 0.9, 40, 3, 0, -28, 12, 8, 3),
    leaves(light, 0.6, 26, 5, -3, -31, 8, 6, 2.4),
    signsIn(look.signs, IN_THE_STEM, 0.62),
  ]);
}

/** Where the lanterns hang in the great tree. */
export const TREE_LANTERNS: [number, number][] = [
  [-50, -55],
  [-33, -50],
  [-17, -58],
  [17, -57],
  [34, -52],
  [52, -57],
];

/** The greatest mythwood tree there is, about 118 high, with lanterns in its branches. */
export function greatTree(look: KeepsakeLook): Stroke[] {
  const { bark, shade, deep, middle, light, lamp } = coloursOf(look, VIOLET, 0.4);
  return flat([
    glow('#000', 0, 1, 30, 0.5, 4),
    glow(AROUND, 0, -78, 86, 0.5, 60),
    fade(
      bark,
      shade,
      'M-19 3C-11-1-7-9-6.5-20-6-30-7-37-10-42L-38-62l2.4-3L-9-50-20-78l3.4-1.200L-4-52-1.5-88h4L4.5-52 18-80l3.4 1.200L9.5-49 37-66l2.2 3L10.5-41C7.5-36 7-29 7.3-20 7.7-9 12-1 20 3 14 1.5 10 .6 7 2.2 4 .4 1 .4-1 2-4 .4-8 .6-10 2.2-13 1-16 1.5-19 3z',
    ),
    line(
      shade,
      0.7,
      'M-4.5-6C-2.5-18-4-30-5.5-40M4.8-8C3.5-20 4.5-30 5.5-40M.4-10C1-20-.5-32 .5-46',
      0.55,
    ),
    line('#fff0cf', 0.5, 'M-6-10C-5-20-5.5-32-8.5-41M-12-45L-34-61.5', 0.4),
    fill(
      deep,
      clumps(-41, -66, 15) +
        clumps(-24, -76, 17) +
        clumps(0, -84, 21) +
        clumps(25, -78, 18) +
        clumps(43, -68, 15) +
        clumps(-56, -62, 9) +
        clumps(58, -63, 9),
    ),
    fill(
      middle,
      clumps(-43, -70, 10) +
        clumps(-25, -83, 12) +
        clumps(-2, -93, 15) +
        clumps(24, -85, 12) +
        clumps(42, -73, 10) +
        clumps(-57, -65, 5.5) +
        clumps(57, -66, 5.5),
    ),
    fill(
      light,
      clumps(-46, -74, 5) +
        clumps(-29, -88, 6) +
        clumps(-7, -100, 7.5) +
        clumps(20, -91, 6) +
        clumps(39, -77, 5),
      0.65,
    ),
    // The edge of the crown is all leaves, and the light comes from the left.
    leaves(deep, 1, 110, 3, 0, -72, 62, 21, 5.5),
    leaves(middle, 0.8, 90, 5, -4, -80, 50, 18, 4.5),
    leaves(light, 0.55, 80, 7, -12, -88, 38, 13, 4),
    leaves('#fff6cf', 0.3, 26, 9, -18, -93, 26, 9, 3),
    TREE_LANTERNS.map(([x, y]) => [
      line('#2a1f1c', 0.5, `M${x} ${y - 9}v7`),
      glow(lamp, x, y, 11, 0.95),
      fill(
        '#3a2a1c',
        `M${x - 1.9} ${y - 1.8}l1.9-1.7 1.9 1.700zM${x - 1.7} ${y + 2.3}h3.400v.8h-3.400z`,
      ),
      fill('#fff3c8', `M${x - 1.3} ${y - 1.8}h2.600v4.100h-2.600z`),
    ]),
    signsIn(look.signs, IN_THE_BARK, 1.7),
  ]);
}

/**
 * Moves and scales an outline, for the picture of the valley, whose shapes can't be moved in any other
 * way. It knows the commands that the trees use.
 */
export function placed(outline: string, x: number, y: number, size: number): string {
  const fine = (value: number) => Math.round(value * 100) / 100;
  return outline.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, command: string, rest: string) => {
    const values = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const moved = values.map((value, index) => {
      // An arc has two sizes, a turn and two choices before the point where it ends.
      if (command === 'a') return [2, 3, 4].includes(index % 7) ? value : fine(value * size);
      if (command === command.toLowerCase()) return fine(value * size);
      const isAcross = command === 'H' || (command !== 'V' && index % 2 === 0);
      return fine(value * size + (isAcross ? x : y));
    });
    return command + moved.join(' ');
  });
}

/** The tree in the picture of the valley, which only has filled shapes: the colour and the outline. */
export function treeInValley(
  look: KeepsakeLook,
  isGreat: boolean,
  [x, y, size]: [number, number, number],
): [string, string][] {
  const strokes = isGreat ? greatTree(look) : youngTree(look);
  return (
    strokes
      // A light as large as the tree would have an edge there, because nothing can fade.
      .filter(({ line, colour }) => line === undefined && colour !== '#000' && colour !== AROUND)
      .map(({ colour, d, soft, opacity = 1 }) => {
        const share = soft ? 14 : Math.round(opacity * 100);
        // In the evening light no colour is as bright as in the morning.
        const paint = soft ? colour : `color-mix(in srgb, ${colour} 78%, #1b2438)`;
        return [`color-mix(in srgb, ${paint} ${share}%, transparent)`, placed(d, x, y, size)];
      })
  );
}
