import { Component, computed, input } from '@angular/core';
import { GRAINS, Grain } from './scene-grains.data';

/**
 * A place against the evening sky, on a grid of 320 by 100 where the ground is at 84. The moon is on
 * the left, so that is the side with the bright edges, and the shade is on the right. A place only
 * has the layers that it needs.
 */
export interface Scene {
  /** What stands behind it, half in the mist. */
  back?: string;
  body: string;
  /** What the body is made of. Without it, it is rough stone. */
  grain?: Grain;
  /** Bare stone on top of the body, such as a door in a green hill. */
  stone?: string;
  shade?: string;
  /** What is lighter than the rest: washing, water, paving or scrolls. */
  pale?: string;
  /** What has a colour of its own, such as fruit or flags: the colour, and its shape. */
  tints?: [string, string][];
  /** Thin bright lines: the edges in the moonlight, joints between stones, and grass. */
  rim?: string;
  /** Thicker dark lines, such as ropes, poles and smoke. */
  lines?: string;
  /** Smoke from a chimney, as a line. */
  smoke?: string;
  /** What still glows there. */
  light?: string;
  /**
   * How much more ground there is in front, below the grid. The picture is higher by as much. What
   * stands there brings its own light on the ground.
   */
  front?: number;
  /** How much more sky there is above the grid. The picture is higher by as much. */
  above?: number;
  /** Whether the clouds hide the moon. */
  isMoonless?: boolean;
  /** Whether it's a room, where no grass grows. */
  isIndoors?: boolean;
}

/** A round shape. */
export const dot = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0 ${r} ${r} 0 1 0-${r * 2} 0z`;
/** The same round shape at several points, such as the apples in a tree. */
export const dots = (r: number, ...points: [number, number][]): string =>
  points.map(([x, y]) => dot(x, y, r)).join('');

/** Leaves in many small clumps around a point, so that the edge isn't smooth. */
export const clumps = (x: number, y: number, size: number): string =>
  dot(x, y, size * 0.86) +
  Array.from({ length: 11 }, (_, index) => {
    const angle = index * 0.571;
    const out = size * (0.74 + (index % 3) * 0.07);
    return dot(
      Math.round((x + Math.cos(angle) * out) * 10) / 10,
      Math.round((y + Math.sin(angle) * out) * 10) / 10,
      Math.round(size * (0.24 + (index % 4) * 0.045) * 10) / 10,
    );
  }).join('');

/** A number from 0 to 1 that looks like chance, but is the same every time. */
const chance = (seed: number): number => {
  const wild = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return wild - Math.floor(wild);
};
const round = (value: number): number => Math.round(value * 10) / 10;
/** One path out of many small ones. A minus before a negative number makes it positive. */
const many = (count: number, shape: (index: number) => string): string =>
  Array.from({ length: count }, (_, index) => shape(index))
    .join('')
    .replaceAll('--', ' ')
    .replace(/\d+\.\d{3,}/g, (long) => `${Math.round(Number(long) * 100) / 100}`);

/** Blades of grass in tufts along the ground. The layers are different heights and places. */
const blades = (count: number, seed: number, foot: number, tall: number): string =>
  many(count, (index) => {
    const chances = [0, 1, 2, 3].map((each) => chance(seed + index * 4.7 + each * 1.3));
    // Three out of four grow in a tuft with others, and the rest anywhere.
    const tuft = -396 + Math.floor(index / 5) * (5780 / count);
    const x = round(chances[3] < 0.75 ? tuft + chances[0] * 9 : -398 + chances[0] * 1150);
    const height = round(tall * (0.45 + chances[1] * 0.75));
    const lean = round((chances[2] - 0.5) * height * 1.1);
    return `M${x - 0.45} ${foot}q${round(lean * 0.15)}-${round(height * 0.6)} ${lean}-${height}-${round(lean * 0.35)} ${round(height * 0.45)}-${round(lean - 0.9)} ${height}z`;
  });
const GRASS_BEHIND = blades(300, 3, 87.5, 5.5);
const GRASS = blades(340, 57, 88.5, 7);

/** Firs along the hills behind, smaller than anything that stands in front. */
const firsAlong = (count: number, seed: number, foot: number, tall: number): string =>
  many(count, (index) => {
    // Most of them stand close together, with gaps between the groups.
    if (chance(seed + Math.floor(index / 6)) < 0.3) {
      return '';
    }
    const x = round(-396 + (index * 1150) / count + chance(seed + index) * 5);
    const height = tall * (0.6 + chance(seed + index * 2.3) * 0.7);
    const bottom = foot + chance(seed + index * 3.1) * 3;
    const [step, wide] = [round(height / 4), round(height * 0.12)];
    return (
      `M${x} ${round(bottom - height)}l${wide * 1.1} ${step}h-${wide * 0.5}l${wide} ${step}h-${wide * 0.6}` +
      `l${wide * 1.2} ${step}h-${wide * 0.6}l${wide * 1.3} ${step}h-${round(wide * 5.8)}` +
      `l${wide * 1.3}-${step}h-${wide * 0.6}l${wide * 1.2}-${step}h-${wide * 0.6}l${wide}-${step}h-${wide * 0.5}z`
    );
  });
const FIRS_AFAR = firsAlong(190, 5, 70, 7);
const FIRS = firsAlong(150, 31, 79, 12);

/** Stars of three sizes, fewer of them near the hills. */
const starsOf = (count: number, seed: number, size: number): string =>
  many(count, (index) => {
    const x = round(-398 + chance(seed + index) * 1156);
    const y = round(Math.pow(chance(seed + index * 1.7), 1.5) * 66 - 6);
    return dot(x, y, size);
  });
/** The Milky Way: a great many stars, too small to tell apart, that lie along a slanted band. */
const DUST = many(420, (index) => {
  const along = chance(index * 1.9);
  // Two chances together fall in the middle more often than one.
  const across = chance(index * 2.7) + chance(index * 3.3) - 1;
  return dot(round(60 + along * 330 + across * 14), round(66 - along * 78 + across * 26), 0.22);
});
const STARS = [starsOf(230, 2, 0.28), starsOf(90, 400, 0.5), starsOf(22, 900, 0.85)];

/** Clouds in thin, torn banks, with the moon on their upper edge. */
const cloudsOf = (seed: number): string =>
  [-330, -170, 96, 196, 380, 520]
    .map((left, bank) =>
      many(9, (index) => {
        const at = seed + bank * 10 + index;
        const wide = round(12 + chance(at) * 26);
        const high = round(0.8 + chance(at + 0.4) * 1.9);
        const x = round(left + chance(at + 0.2) * 90);
        const y = round(17 + (bank % 3) * 7 + chance(at + 0.6) * 9);
        return `M${x} ${y}a${wide} ${high} 0 1 0 ${wide * 2} 0 ${wide} ${high} 0 1 0-${wide * 2} 0z`;
      }),
    )
    .join('');
const CLOUDS = cloudsOf(7);

/** Fern leaves close by, too near to be sharp, which frame the picture. */
const fern = (x: number, height: number, lean: number): string => {
  const stem = `M${x} 103q${round(lean * 0.1)}-${height * 0.7} ${lean}-${height} -${round(lean * 0.55)} ${height * 0.5}-${round(lean - 1.4)} ${height}z`;
  return (
    stem.replaceAll('--', ' ') +
    many(9, (index) => {
      const up = (index + 1.5) / 11;
      // The leaves grow along the same bend as the stem.
      const [cx, cy] = [
        x + lean * (0.2 * up * (1 - up) + up * up),
        103 - height * (1.4 * up * (1 - up) + up * up),
      ];
      const long = 8.5 * (1 - up * 0.75);
      return (
        `M${round(cx)} ${round(cy)}q${round(long * 0.5)}-${round(long * 0.5)} ${round(long)}-${round(long * 0.2)}-${round(long * 0.5)} ${round(long * 0.3)}-${round(long)} ${round(long * 0.45)}z` +
        `M${round(cx)} ${round(cy)}q-${round(long * 0.5)}-${round(long * 0.6)}-${round(long)}-${round(long * 0.35)} ${round(long * 0.4)} ${round(long * 0.4)} ${round(long)} ${round(long * 0.6)}z`
      );
    })
  );
};
const NEAR = [-250, -130, 4, 312, 440, 570]
  .map((x) => fern(x - 8, 24, 13) + fern(x - 2, 30, 3) + fern(x + 5, 21, -14 + 26 * chance(x)))
  .join('');

/** Each scene on the page needs gradients of its own, because they are in its own colours. */
let scenes = 0;

/** Where the lights of a scene are, so that some of their light can fall on the ground. */
const lightsAt = (light = ''): number[] => [
  ...new Set(
    [...light.matchAll(/M(-?[\d.]+)/g)].map(([, x]) => Math.round(Number(x) / 14) * 14 + 3),
  ),
];

/** Small lights that drift over the grass: how far from the left and the top, in percent. */
const FIREFLIES = [
  { left: 22, top: 74 },
  { left: 58, top: 64 },
  { left: 81, top: 78 },
];

/** Draws a scene in the colour of its evening sky, as wide as there is room for. */
@Component({
  selector: 'app-night-scene',
  styles: `
    :host {
      --dark: color-mix(in srgb, var(--sky) 9%, #08111a);
      /* What the moon does to an edge. */
      --moonlit: color-mix(in srgb, var(--sky) 45%, #fdf6e0);
      position: relative;
      display: block;
      overflow: hidden;
    }
    /* The paint lies on it in strokes, which show a little. They only mix with the picture, not with
       the lights over it, so the browser doesn't have to do it again when those move. */
    .canvas {
      isolation: isolate;
      background:
        radial-gradient(circle at 15% 1.25rem, #fff3d657, #fff3d61f 5rem, transparent 11rem),
        linear-gradient(
          color-mix(in srgb, var(--sky) 20%, #070d1c),
          color-mix(in srgb, var(--sky) 54%, #14205a) 34%,
          color-mix(in srgb, var(--sky) 82%, #8a4a7c) 60%,
          color-mix(in srgb, var(--sky) 55%, #ffb466) 80%
        );
    }
    .canvas::after {
      content: '';
      position: absolute;
      inset: 0;
      background: url('./brush-strokes.webp') 0 0 / 7rem;
      mix-blend-mode: soft-light;
      opacity: 0.26;
    }
    svg {
      display: block;
      width: 100%;
      height: calc(var(--scene-height, 6.25rem) * var(--share, 1));
      stroke-linecap: round;
    }
    /* The corners are a little darker, which draws the eye to the middle. */
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 40%, transparent 60%, #050a128c 120%);
    }
    .stars {
      fill: #fff;
    }
    .cloud {
      fill: color-mix(in srgb, var(--sky) 50%, #dfe4f4);
      opacity: 0.13;
    }
    .cloud.lit {
      fill: #fff3da;
      opacity: 0.09;
    }
    .moon {
      fill: #fff3d6;
      filter: drop-shadow(0 0 5px #fff3d6) drop-shadow(0 0 14px #ffe3a899);
    }
    .old-moon {
      fill: #fff3d6;
      opacity: 0.09;
    }
    .seas {
      fill: #c9b48c;
      opacity: 0.45;
    }
    /* The further away, the more of the evening light is on it. */
    .furthest {
      fill: color-mix(in srgb, var(--sky) 62%, #3a2f6e);
    }
    .far {
      fill: color-mix(in srgb, var(--sky) 44%, #14205a);
    }
    .ridge {
      fill: color-mix(in srgb, var(--sky) 52%, #2a2a68);
    }
    .back {
      fill: color-mix(in srgb, var(--sky) 32%, #131d30);
    }
    .firs {
      fill: color-mix(in srgb, var(--sky) 36%, #101a2e);
    }
    .firs.afar {
      fill: color-mix(in srgb, var(--sky) 50%, #1c2746);
    }
    /* Brighter at the top, where the moon is on it. */
    .high {
      stop-color: color-mix(in srgb, var(--sky) 46%, #42556a);
    }
    .low {
      stop-color: color-mix(in srgb, var(--sky) 22%, #141f2c);
    }
    .stone-high {
      stop-color: color-mix(in srgb, var(--sky) 34%, #7c8894);
    }
    .stone-low {
      stop-color: color-mix(in srgb, var(--sky) 26%, #36424e);
    }
    /* The same shape again, a little up and to the left, so that only the lit edge shows. */
    .edge {
      fill: var(--moonlit);
      opacity: 0.75;
    }
    .grain {
      stroke-linejoin: round;
    }
    .shade {
      fill: var(--dark);
      opacity: 0.6;
    }
    .pale {
      fill: color-mix(in srgb, var(--sky) 35%, #cdd6d6);
    }
    .rim,
    .lines {
      fill: none;
      stroke: var(--moonlit);
      stroke-width: 0.7;
      opacity: 0.55;
    }
    .lines {
      stroke: var(--dark);
      stroke-width: 1.75;
      opacity: 1;
    }
    .smoke {
      fill: none;
      stroke: color-mix(in srgb, var(--sky) 50%, #e8e4ee);
      stroke-width: 5;
      filter: blur(1.6px);
      opacity: 0.34;
    }
    .turf {
      stop-color: color-mix(in srgb, var(--sky) 26%, #101b22);
    }
    .soil {
      stop-color: color-mix(in srgb, var(--sky) 6%, #070d14);
    }
    .grass {
      fill: var(--dark);
    }
    .grass.behind {
      fill: color-mix(in srgb, var(--sky) 40%, #1c2b30);
    }
    .halo {
      fill: #ffb95c;
      stroke: #ffb95c;
      stroke-width: 7;
      filter: blur(5px);
      opacity: 0.62;
    }
    .near {
      fill: #050b12;
      filter: blur(0.8px);
      opacity: 0.9;
    }
    /* A picture of its own on top of the other, so that the lights can flicker without the browser
       painting everything again. */
    .lights {
      position: absolute;
      inset: 0;
      fill: #ffe7ad;
      filter: drop-shadow(0 0 4px var(--accent));
      animation: flicker 2.4s ease-in-out infinite alternate;
    }
    .firefly {
      position: absolute;
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        #fff9dc 0 12%,
        #ffd98a80 24%,
        #ffd98a1f 50%,
        transparent 70%
      );
      animation: hover 6s ease-in-out infinite alternate;
    }
    @keyframes hover {
      30% {
        opacity: 0.3;
      }
      to {
        transform: translate(1.25rem, -0.75rem);
      }
    }
    /* The night takes some of the brightness away from every colour. */
    .tints {
      opacity: 0.85;
    }
    @keyframes flicker {
      to {
        opacity: 0.65;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .lights,
      .firefly {
        animation: none;
      }
    }
  `,
  template: `
    <div class="canvas">
      <svg [attr.viewBox]="box()" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <linearGradient [attr.id]="id + 'mist'" x2="0" y2="1">
            <stop offset="0" stop-color="#ffe9c9" stop-opacity="0" />
            <stop offset="1" stop-color="#ffe9c9" stop-opacity="0.26" />
          </linearGradient>
          <linearGradient
            [attr.id]="id + 'body'"
            gradientUnits="userSpaceOnUse"
            x1="150"
            x2="170"
            y1="14"
            y2="88"
          >
            <stop class="high" offset="0" />
            <stop class="low" offset="1" />
          </linearGradient>
          <linearGradient
            [attr.id]="id + 'stone'"
            gradientUnits="userSpaceOnUse"
            x2="0"
            y1="14"
            y2="88"
          >
            <stop class="stone-high" offset="0" />
            <stop class="stone-low" offset="1" />
          </linearGradient>
          <linearGradient [attr.id]="id + 'round'" x2="1" y2="0.25">
            <stop offset="0" stop-color="#fff6dc" stop-opacity="0.24" />
            <stop offset="0.45" stop-color="#fff6dc" stop-opacity="0" />
            <stop offset="0.55" stop-color="#050a1c" stop-opacity="0" />
            <stop offset="1" stop-color="#050a1c" stop-opacity="0.42" />
          </linearGradient>
          <linearGradient [attr.id]="id + 'ground'" x2="0" y2="1">
            <stop class="turf" offset="0" />
            <stop class="soil" offset="0.17" />
          </linearGradient>
          <radialGradient id="night-pool">
            <stop offset="0" stop-color="#ffc261" stop-opacity="0.6" />
            <stop offset="1" stop-color="#ffc261" stop-opacity="0" />
          </radialGradient>
          <radialGradient [attr.id]="id + 'band'">
            <stop offset="0" stop-color="#e6dcff" stop-opacity="0.24" />
            <stop offset="0.5" stop-color="#c9c4ff" stop-opacity="0.1" />
            <stop offset="1" stop-color="#c9c4ff" stop-opacity="0" />
          </radialGradient>
          <pattern
            [attr.id]="id + 'grain'"
            patternUnits="userSpaceOnUse"
            [attr.width]="grain().width"
            [attr.height]="grain().height"
          >
            <path [attr.d]="grain().dark" fill="#060b18" opacity="0.34" />
            <path [attr.d]="grain().light" fill="#fff3d6" opacity="0.2" />
          </pattern>
          <pattern
            [attr.id]="id + 'rough'"
            patternUnits="userSpaceOnUse"
            [attr.width]="rough.width"
            [attr.height]="rough.height"
          >
            <path [attr.d]="rough.dark" fill="#060b18" opacity="0.3" />
            <path [attr.d]="rough.light" fill="#fff3d6" opacity="0.2" />
          </pattern>
        </defs>
        <ellipse
          cx="236"
          cy="24"
          rx="190"
          ry="30"
          transform="rotate(-14 236 24)"
          [attr.fill]="fills.band"
        />
        <path class="stars" opacity="0.5" [attr.d]="dust" />
        <path class="stars" opacity="0.55" [attr.d]="stars[0]" />
        <path class="stars" opacity="0.75" [attr.d]="stars[1]" />
        <path class="stars" opacity="0.95" [attr.d]="stars[2]" />
        @if (above()) {
          <!-- The same stars once more, in the sky above them. -->
          <g [attr.transform]="'translate(0 ' + -above() + ')'">
            <path class="stars" opacity="0.5" [attr.d]="dust" />
            <path class="stars" opacity="0.65" [attr.d]="stars[0]" />
            <path class="stars" opacity="0.9" [attr.d]="stars[2]" />
          </g>
        }
        @if (!scene().isMoonless) {
          <circle class="old-moon" cx="49.5" cy="18.5" r="11" />
          <path class="moon" d="M46 8a11 11 0 1 0 11 17 12.5 12.5 0 0 1-11-17z" />
          <path
            class="seas"
            d="M42 14a2 2.600 0 1 0 1 5 3 3 0 0 1-1-5zM43 23.500a1.600 1.300 0 1 0 3.200 0 1.600 1.300 0 1 0-3.200 0zM48.500 26.500a1.200.900 0 1 0 2.400 0 1.200.900 0 1 0-2.400 0zM40.200 20.500a.8.800 0 1 0 1.600 0 .8.800 0 1 0-1.600 0z"
          />
        }
        <path class="cloud" [attr.d]="clouds" />
        <path class="cloud lit" transform="translate(-3 -1)" [attr.d]="clouds" />
        <path
          class="furthest"
          d="M-400 86V52l22-9 14 3 24-10 26 9 14-2 30 13 32-15 12 4 16-11 28 8 24 11 38 1 30-9 10 3 30-10 34 9 12-2 24 11 28-13 10 2 22-11 30 8 12-1 38 13 32-11 28-5 34 12 12-1 24 11 30-11 14 1 36-10 26 9 34 7 30-11 40-7 40 9 40 5 34-8 40-9 36 11 38-10 32 7v33z"
        />
        <path
          class="ridge"
          d="M-400 86V64l50-13 40 9 46-12 50 14 44-15 60 13 40-7 46 8 40-15 44 12 34-9 46 13 50-16 40 12 34-10 50 14 46-13 60 15 50-10 90 14 46-10 50 12 48-9 56 7v18z"
        />
        <path class="firs afar" [attr.d]="firsAfar" />
        <path
          class="far"
          d="M-400 86V66q80-22 160-4t150-6 130 8 120-12 130 12 140-8 150 6 150-8v32z"
        />
        <path class="mist" d="M-400 40H760v46H-400z" [attr.fill]="fills.mist" />
        <path class="firs" [attr.d]="firs" />
        <path class="mist" d="M-400 62H760v24H-400z" [attr.fill]="fills.mist" />
        <path class="back" [attr.d]="scene().back" />
        <path [attr.d]="scene().back" [attr.fill]="fills.round" />
        <path class="smoke" [attr.d]="scene().smoke" />
        <path class="edge" transform="translate(-0.6 -0.5)" [attr.d]="scene().body" />
        <path [attr.d]="scene().body" [attr.fill]="fills.body" />
        <path class="grain" [attr.d]="scene().body" [attr.fill]="fills.grain" />
        <path [attr.d]="scene().body" [attr.fill]="fills.round" />
        <path class="shade" [attr.d]="scene().shade" />
        <path class="edge" transform="translate(-0.5 -0.5)" [attr.d]="scene().stone" />
        <path [attr.d]="scene().stone" [attr.fill]="fills.stone" />
        <path [attr.d]="scene().stone" [attr.fill]="fills.rough" />
        @if (scene().light) {
          <path class="halo" [attr.d]="scene().light" />
        }
        <path class="grass behind" [attr.d]="grassBehind" />
        <path d="M-400 86q200-5 560-1t600-1v99H-400z" [attr.fill]="fills.ground" />
        @for (x of pools(); track x) {
          <ellipse fill="url(#night-pool)" [attr.cx]="x" cy="89" rx="24" ry="5" />
        }
        <path class="pale" [attr.d]="scene().pale" />
        <g class="tints">
          @for (each of scene().tints; track $index) {
            <path [attr.fill]="each[0]" [attr.d]="each[1]" />
            @if (scene().front === undefined) {
              <path opacity="0.6" [attr.fill]="fills.round" [attr.d]="each[1]" />
            }
          }
        </g>
        <path class="rim" [attr.d]="scene().rim" />
        <path class="lines" [attr.d]="scene().lines" />
        @if (!scene().isIndoors) {
          <path class="grass" [attr.d]="grass" />
          <path class="near" [attr.d]="near" [attr.transform]="'translate(0 ' + front() + ')'" />
        }
      </svg>
    </div>
    @if (scene().light) {
      <svg
        class="lights"
        [attr.viewBox]="box()"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <path [attr.d]="scene().light" />
      </svg>
    }
    @for (each of fireflies(); track each.left) {
      <span
        class="firefly"
        [style.left.%]="each.left"
        [style.top.%]="each.top"
        [style.animation-delay.s]="each.left * -0.1"
      ></span>
    }
  `,
  host: { '[style.--sky]': 'sky()', '[style.--share]': '(100 + front() + above()) / 100' },
})
export class NightScene {
  readonly scene = input.required<Scene>();
  /** The colour of the evening there. */
  readonly sky = input.required<string>();
  protected readonly id = `night-${scenes++}-`;
  protected readonly fills = {
    band: this.url('band'),
    mist: this.url('mist'),
    body: this.url('body'),
    stone: this.url('stone'),
    round: this.url('round'),
    grain: this.url('grain'),
    rough: this.url('rough'),
    ground: this.url('ground'),
  };
  protected readonly dust = DUST;
  protected readonly stars = STARS;
  protected readonly clouds = CLOUDS;
  protected readonly grassBehind = GRASS_BEHIND;
  protected readonly grass = GRASS;
  protected readonly firs = FIRS;
  protected readonly firsAfar = FIRS_AFAR;
  protected readonly rough = GRAINS.stone;
  protected readonly grain = computed(() => GRAINS[this.scene().grain ?? 'stone']);
  protected readonly near = NEAR;
  protected readonly fireflies = computed(() => (this.scene().isIndoors ? [] : FIREFLIES));
  protected readonly front = computed(() => this.scene().front ?? 0);
  protected readonly above = computed(() => this.scene().above ?? 0);
  protected readonly box = computed(
    () => `0 ${-this.above()} 320 ${100 + this.front() + this.above()}`,
  );
  protected readonly pools = computed(() =>
    this.scene().front === undefined ? lightsAt(this.scene().light) : [],
  );

  private url(name: string): string {
    return `url(#${this.id}${name})`;
  }
}
