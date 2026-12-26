import { FIND_PAINTS, FindPart } from './find-paints.data';
import type { Part } from './pictures.data';

/**
 * Paints the small drawings. A drawing says only where its shapes are and what they are made of.
 * This adds the rest: light from the top left, a soft shadow under every shape that lies on another,
 * a bright edge where the light falls, and the surface of the material, such as grain in wood.
 *
 * The result is one picture for an <img>, not hundreds of elements on the page. The browser draws
 * it once, however often the page around it changes.
 */

/** What the coloured shapes of a drawing are made of, which decides how light falls on them. */
export type Finish =
  'soft' | 'stone' | 'metal' | 'gem' | 'cloth' | 'wood' | 'fur' | 'glass' | 'glow';

/** The parts of a drawing, and the colour to paint them in. */
export interface Drawing {
  tint: string;
  parts: (Part | FindPart)[];
  finish?: Finish;
  /** Shown large, so that the shading has to be smooth. */
  isLarge?: boolean;
}

// Colours. They are mixed the way that the eye sees them (in "oklab"), so a shadow isn't grey.

type Colour = [number, number, number];

function toLab(hex: string): Colour {
  const long = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(long.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [
    0.2105 * l + 0.7936 * m - 0.0041 * s,
    1.978 * l - 2.4286 * m + 0.4506 * s,
    0.0259 * l + 0.7828 * m - 0.8087 * s,
  ];
}

function toHex([light, a, b]: Colour): string {
  const l = (light + 0.3963 * a + 0.2158 * b) ** 3;
  const m = (light - 0.1056 * a - 0.0639 * b) ** 3;
  const s = (light - 0.0895 * a - 1.2915 * b) ** 3;
  const parts = [
    4.0767 * l - 3.3077 * m + 0.231 * s,
    -1.2684 * l + 2.6098 * m - 0.3413 * s,
    -0.0042 * l - 0.7034 * m + 1.7076 * s,
  ].map((value) => {
    const seen = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, seen)) * 255)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${parts.join('')}`;
}

/** Some of the second colour in the first: 0 is none of it, and 1 is nothing else. */
export function mix(from: string, to: string, share: number): string {
  const [a, b] = [toLab(from), toLab(to)];
  return toHex(a.map((value, at) => value + (b[at] - value) * share) as Colour);
}

/**
 * What is in the shade turns a little blue, and what is in the light a little golden. Warm colours
 * go to a deep red instead: with blue, gold in the shade would be the colour of mud.
 */
const LIGHT = '#fff3cf';
const shade = (colour: string, share: number) =>
  mix(colour, toLab(colour)[2] > 0.045 ? '#3a0d16' : '#130c30', share);
const light = (colour: string, share: number) => mix(colour, LIGHT, share);

/** The colours that don't depend on the thing, the same as in styles.css. */
const COLOURS: Record<string, string> = {
  wood: '#a8733f',
  bark: '#6b4524',
  steel: '#8b9bab',
  iron: '#4f5f70',
  leaf: '#5c8f63',
  stem: '#b5d6a0',
  gold: '#e9b64c',
  paper: '#ecdcb4',
  ink: '#37476e',
  night: '#0b1420',
};

/** What those are made of. */
const FINISHES: Record<string, Finish> = {
  wood: 'wood',
  bark: 'wood',
  steel: 'metal',
  iron: 'soft',
  gold: 'metal',
};

/** Where the colour changes on the way from the top left to the bottom right. */
function stopsOf(colour: string, finish: Finish, isBright: boolean): [number, string][] {
  // What is meant to be bright stays bright, or a star would look like a stone.
  if (isBright) {
    return [
      [0, light(colour, 0.7)],
      [0.5, colour],
      [1, shade(colour, finish === 'glow' ? 0.04 : 0.16)],
    ];
  }
  switch (finish) {
    // A polished edge shows the sky, then the ground, then the sky again.
    case 'metal':
      return [
        [0, light(colour, 0.62)],
        [0.24, light(colour, 0.12)],
        [0.46, shade(colour, 0.2)],
        [0.56, light(colour, 0.4)],
        [0.74, colour],
        [1, shade(colour, 0.4)],
      ];
    case 'gem':
      return [
        [0, light(colour, 0.6)],
        [0.35, colour],
        [0.66, shade(colour, 0.34)],
        [1, light(colour, 0.22)],
      ];
    case 'glow':
      return [
        [0, light(colour, 0.35)],
        [0.55, colour],
        [1, shade(colour, 0.2)],
      ];
    case 'glass':
      return [
        [0, light(colour, 0.45)],
        [0.4, colour],
        [0.8, shade(colour, 0.38)],
        [1, light(colour, 0.1)],
      ];
    default:
      return [
        [0, light(colour, 0.34)],
        [0.45, colour],
        [1, shade(colour, 0.32)],
      ];
  }
}

/** The surface of a material: short lines that repeat, dark ones and light ones. */
const SURFACES: Partial<Record<Finish, [size: number, dark: string, light: string]>> = {
  wood: [
    16,
    'M0 2q4 1.5 8 0t8 0M0 7q5-2 9 .5t7-.5M0 12.5q4 1.5 8 0t8 0M4 9.8q2.5-1.2 5 0-2.5 1.2-5 0z',
    'M0 3q4 1.5 8 0t8 0M0 8q5-2 9 .5t7-.5M0 13.5q4 1.5 8 0t8 0',
  ],
  // Small pits and chips, as on old clay, bone and stone.
  stone: [
    15,
    'M2 3h.4M7 1.5l.5.4M12 4h.3M4 8l.4.3M9.5 7h.4M13.5 9.5l.3.5M2.5 12.5h.5M7.5 12l.6.4M11 13.5h.3M6 4.5l1.800.8',
    'M2.2 3.7h.4M7.2 2.5l.5.3M4.2 8.9l.4.3M9.7 7.7h.4M7.7 13l.6.4M10.5 10.5l2 .7',
  ],
  cloth: [2.4, 'M0 0l2.4 2.4M-.6 1.8l1.2 1.2', 'M0 2.4L2.4 0'],
  fur: [
    7,
    'M1 1l.6 2.2M4.5 0l.3 2.4M2.8 4l.7 2.3M6 3.6l.2 2.4',
    'M1.800.8l.6 2.2M5.300.2l.3 2.2M3.6 3.8l.7 2.3M0 4.8l.5 1.7',
  ],
};

const round = (value: number): number => Math.round(value * 100) / 100;

/** The share of the grid that is added on each side, for shadows and for lines that stick out. */
export const ROOM = 1 / 16;

/** The whole picture, as an SVG document. The box is the grid that it is drawn on. */
export function paintPicture(
  { tint, parts, finish = 'soft', isLarge }: Drawing,
  box = '0 0 48 48',
): string {
  const [left, top, width, height] = box.split(' ').map(Number);
  // On a larger grid, light and shadow are wider too.
  const scale = Math.sqrt(width / 48);
  const defs: string[] = [];
  const known = new Map<string, string>();
  const define = (key: string, make: (id: string) => string): string => {
    const id = known.get(key) ?? `i${known.size}`;
    if (!known.has(key)) {
      known.set(key, id);
      defs.push(make(id));
    }
    return `url(#${id})`;
  };

  const find = (paint: string): [string, Finish] | undefined =>
    (FIND_PAINTS as Record<string, [string, Finish]>)[paint];
  const colourOf = (paint: string): string => {
    if (paint === 'tint') return tint;
    if (paint === 'dark') return shade(tint, 0.33);
    if (paint === 'light') return light(tint, 0.5);
    return find(paint)?.[0] ?? COLOURS[paint];
  };
  const fadeOf = (colour: string, made: Finish, isLine: boolean, isBright: boolean): string =>
    // A line can be quite straight, and then only a gradient over the whole picture works.
    define(`${colour} ${made} ${isLine} ${isBright}`, (id) => {
      const stops = stopsOf(colour, made, isBright)
        .map(([at, each]) => `<stop offset="${at}" stop-color="${each}"/>`)
        .join('');
      const place = isLine
        ? `gradientUnits="userSpaceOnUse" x1="${left + width * 0.15}" y1="${top + height * 0.1}" x2="${left + width * 0.75}" y2="${top + height * 0.95}"`
        : 'x1=".12" y1="0" x2=".8" y2="1"';
      return `<linearGradient id="${id}" ${place}>${stops}</linearGradient>`;
    });

  const blur = () =>
    define(
      'blur',
      (id) =>
        `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${round(1.1 * scale)}"/></filter>`,
    );

  const drawn = parts.map(([paint, d, wide], index) => {
    const [name, line] = paint.split(' ');
    if (name === 'shine') {
      const paint = define('shine', (id) => {
        const stops =
          '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/>';
        return `<linearGradient id="${id}" x2=".7" y2="1">${stops}</linearGradient>`;
      });
      return `<path d="${d}" fill="${paint}"/>`;
    }
    if (name === 'glint') {
      return `<path d="${d}" fill="#fff" opacity=".32"/>`;
    }
    const colour = colourOf(name);
    const isTinted = name === 'tint' || name === 'dark' || name === 'light';
    const made = isTinted ? finish : (find(name)?.[1] ?? FINISHES[name] ?? 'soft');
    const glows = made === 'glow';

    if (name === 'haze') {
      const paint = define('haze', (id) => {
        const stops = `<stop offset="0" stop-color="${light(tint, 0.4)}" stop-opacity=".75"/><stop offset=".5" stop-color="${tint}" stop-opacity=".3"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/>`;
        return `<radialGradient id="${id}">${stops}</radialGradient>`;
      });
      return `<path d="${d}" fill="${paint}"/>`;
    }
    if (line === 'fine' || line === 'hair') {
      const wide = (line === 'fine' ? 0.8 : 0.5) * scale;
      return `<path d="${d}" class="l" stroke="${colour}" stroke-width="${round(wide)}" opacity=".85"/>`;
    }
    if (line === 'faint') {
      const look = wide
        ? `class="l" stroke="${colour}" stroke-width="${wide}"`
        : `fill="${colour}"`;
      return `<path d="${d}" ${look} opacity=".35"/>`;
    }
    // Carved in: dark, with light on the lower edge.
    if (line === 'cut') {
      const stroke = (paint: string, opacity: number, by: number) =>
        `<path d="${d}" class="l" stroke="${paint}" stroke-width="${wide}" opacity="${opacity}" transform="translate(${by} ${by})"/>`;
      const deep = Math.max(0.7, Number(wide) * 0.3);
      return stroke('#fff3cf', 0.45, round(deep)) + stroke(shade(colour, 0.35), 0.85, 0);
    }
    if (line || wide) {
      const thick = wide ?? 2.5;
      const by = (times: number) => round(times * (wide ? Math.min(scale, wide / 3) : 1));
      const shadow = glows
        ? ''
        : `<path d="${d}" class="l" stroke="#050818" stroke-width="${round(thick * 1.44)}" opacity=".42" transform="translate(${by(0.5)} ${by(0.9)})"/>`;
      return (
        shadow +
        `<path d="${d}" class="l" stroke="${shade(colour, 0.45)}" stroke-width="${round(thick * 1.28)}"/>` +
        `<path d="${d}" class="l" stroke="${fadeOf(colour, made, true, name === 'light')}" stroke-width="${thick}" transform="translate(-${by(0.15)} -${by(0.2)})"/>` +
        `<path d="${d}" class="l" stroke="${light(colour, 0.7)}" stroke-width="${round(thick * 0.28)}" opacity=".6" transform="translate(-${round(thick * 0.22)} -${round(thick * 0.28)})"/>`
      );
    }

    const clip = define(
      `clip ${index}`,
      (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`,
    );
    const surface = SURFACES[made];
    let texture = '';
    if (surface) {
      const [size, dark, bright] = surface;
      const ink = shade(colour, 0.55);
      const chalk = light(colour, 0.5);
      const fill = define(
        `surface ${colour} ${made}`,
        (id) =>
          `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="scale(${round(isLarge ? scale * 0.55 : scale)})${made === 'wood' ? ' rotate(-38)' : ''}"><path d="${dark}" class="l" stroke="${ink}" stroke-width=".5" opacity=".5"/><path d="${bright}" class="l" stroke="${chalk}" stroke-width=".35" opacity=".4"/></pattern>`,
      );
      texture = `<path d="${d}" fill="${fill}"/>`;
    }
    // A wide line along the outline, moved to one side, leaves a soft edge on the other side.
    const edge = (stroke: string, wide: number, opacity: number, by: number) =>
      `<path d="${d}" class="l" stroke="${stroke}" stroke-width="${round(wide * scale)}" opacity="${opacity}" transform="translate(${round(by * scale)} ${round(by * scale * 1.15)})"/>`;
    const dark = shade(colour, name === 'light' ? 0.3 : glows ? 0.25 : 0.75);
    const bright = light(colour, 0.85);
    return (
      (glows ? '' : `<path d="${d}" fill="#050818" opacity=".38" transform="translate(.6 1.1)"/>`) +
      `<path d="${d}" fill="${fadeOf(colour, made, false, name === 'light')}"/>` +
      `<g clip-path="${clip}">${texture}` +
      (isLarge
        ? `<g filter="${blur()}">${edge(dark, 6, 0.3, -1.3)}${edge(bright, 3, 0.4, 0.9)}</g>`
        : edge(dark, 6.5, 0.08, -1.1) + edge(dark, 4, 0.12, -0.9) + edge(bright, 3.4, 0.16, 1)) +
      edge(dark, 1.6, 0.26, -0.4) +
      edge(bright, 0.9, 0.5, 0.25) +
      '</g>'
    );
  });

  const halo =
    finish === 'glow'
      ? `<circle cx="${left + width / 2}" cy="${top + height * 0.56}" r="${width * 0.54}" fill="${define(
          'halo',
          (id) =>
            `<radialGradient id="${id}"><stop offset=".2" stop-color="${tint}" stop-opacity=".5"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient>`,
        )}"/>`
      : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left - width * ROOM} ${top - height * ROOM} ${width * (1 + ROOM * 2)} ${height * (1 + ROOM * 2)}">` +
    '<style>.l{fill:none;stroke-linecap:round;stroke-linejoin:round}</style>' +
    `<defs>${defs.join('')}</defs>${halo}${drawn.join('')}</svg>`
  );
}

/** The addresses of pictures that have been painted before: many things are on several screens. */
const painted = new Map<string, string>();

/** The picture as an address for an <img>. */
export function pictureUrl(drawing: Drawing, box?: string): string {
  const key = [drawing.tint, drawing.finish, box, ...drawing.parts].join('|');
  let url = painted.get(key);
  if (!url) {
    url = `data:image/svg+xml,${paintPicture(drawing, box).replace(/[%#<>"]/g, encodeURIComponent)}`;
    painted.set(key, url);
  }
  return url;
}
