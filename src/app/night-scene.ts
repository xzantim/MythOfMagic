import { Component, computed, input } from '@angular/core';

/**
 * A place against the evening sky, on a grid of 320 by 100 where the ground is at 84. The moon is on
 * the left, so that is the side with the bright edges, and the shade is on the right. A place only
 * has the layers that it needs.
 */
export interface Scene {
  /** What stands behind it, half in the mist. */
  back?: string;
  body: string;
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
  /** What still glows there. */
  light?: string;
  /**
   * How much more ground there is in front, below the grid. The picture is higher by as much. What
   * stands there brings its own light on the ground.
   */
  front?: number;
}

/** A round shape. */
export const dot = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0 ${r} ${r} 0 1 0-${r * 2} 0z`;
/** The same round shape at several points, such as the apples in a tree. */
export const dots = (r: number, ...points: [number, number][]): string =>
  points.map(([x, y]) => dot(x, y, r)).join('');

/** Tufts of grass along the ground, each a little different from the last. */
const GRASS = Array.from({ length: 58 }, (_, index) => {
  const x = -390 + index * 19 + ((index * 7) % 11);
  const height = 3 + ((index * 5) % 4);
  return `M${x} 87l-2-${height}M${x + 1} 87v-${height + 2}M${x + 2} 87l3-${height}`;
}).join('');

/** Firs along the hills behind, smaller than anything that stands in front. */
const FIRS = Array.from({ length: 74 }, (_, index) => {
  // Most of them stand close together, with gaps between the groups.
  const x = -390 + index * 15 + ((index * 11) % 9);
  const height = index % 9 > 5 ? 0 : 7 + ((index * 5) % 7);
  const foot = 76 + ((index * 3) % 4);
  return height ? `M${x} ${foot - height}l${height * 0.3} ${height}h-${height * 0.6}z` : '';
}).join('');

/** Large leaves and stems close by, too near to be sharp, which frame the picture. */
const NEAR = [-250, -130, 6, 306, 440, 570]
  .map(
    (x) =>
      `M${x - 16} 102q2-16-8-24 13 6 15 20 0-20-5-32 13 12 11 31 4-15 15-21-8 12-7 26z` +
      `M${x + 22} 102q2-10-3-17 9 6 8 17z`,
  )
  .join('');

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
      --dark: color-mix(in srgb, var(--sky) 8%, #0a131c);
      position: relative;
      display: block;
      overflow: hidden;
      background:
        radial-gradient(circle at 15% 1.25rem, #fff3d65c, transparent 8rem),
        radial-gradient(circle at 12% 30%, #fff 0 0.75px, transparent 1.25px) 0 0 / 97px 41px,
        radial-gradient(circle at 70% 60%, #ffffffb3 0 0.5px, transparent 1px) 0 0 / 61px 29px,
        linear-gradient(
          color-mix(in srgb, var(--sky) 18%, #080f1c),
          color-mix(in srgb, var(--sky) 58%, #14203c) 46%,
          color-mix(in srgb, var(--sky) 66%, #ffb76b) 80%
        );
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
    .cloud {
      fill: color-mix(in srgb, var(--sky) 45%, #c9d3ea);
      opacity: 0.16;
    }
    .moon {
      fill: #fff3d6;
      filter: drop-shadow(0 0 5px #fff3d6) drop-shadow(0 0 14px #ffe3a899);
    }
    /* The further away, the more of the evening light is on it. */
    .furthest {
      fill: color-mix(in srgb, var(--sky) 58%, #2b2a4a);
    }
    .far {
      fill: color-mix(in srgb, var(--sky) 38%, #16203a);
    }
    .back {
      fill: color-mix(in srgb, var(--sky) 30%, #131d2e);
    }
    .mist {
      fill: url(#night-mist);
    }
    .firs {
      fill: color-mix(in srgb, var(--sky) 32%, #101a2c);
    }
    /* Brighter at the top, where the moon is on it. */
    .body {
      fill: url(#night-body);
    }
    .high {
      stop-color: color-mix(in srgb, var(--sky) 40%, #2c3b4a);
    }
    .low {
      stop-color: color-mix(in srgb, var(--sky) 20%, #121c27);
    }
    .stone {
      fill: color-mix(in srgb, var(--sky) 28%, #45525e);
    }
    .shade {
      fill: var(--dark);
      opacity: 0.62;
    }
    .pale {
      fill: color-mix(in srgb, var(--sky) 35%, #b9c3c4);
    }
    .rim,
    .grass,
    .lines {
      fill: none;
      stroke: color-mix(in srgb, var(--sky) 40%, #dfe6e2);
      stroke-width: 0.9;
      opacity: 0.6;
    }
    .lines {
      stroke: var(--dark);
      stroke-width: 1.75;
      opacity: 1;
    }
    .ground {
      fill: var(--dark);
    }
    .grass {
      stroke: var(--dark);
      stroke-width: 1.25;
      opacity: 1;
    }
    .halo {
      fill: #ffb95c;
      stroke: #ffb95c;
      stroke-width: 7;
      filter: blur(5px);
      opacity: 0.6;
    }
    .pool {
      fill: url(#night-pool);
    }
    .near {
      fill: #050b12;
      filter: blur(1.2px);
      opacity: 0.85;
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
    <svg [attr.viewBox]="box()" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="night-mist" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#ffe9c9" stop-opacity="0.24" />
        </linearGradient>
        <linearGradient
          id="night-body"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1="20"
          y2="86"
        >
          <stop class="high" offset="0" />
          <stop class="low" offset="1" />
        </linearGradient>
        <radialGradient id="night-pool">
          <stop offset="0" stop-color="#ffc261" stop-opacity="0.6" />
          <stop offset="1" stop-color="#ffc261" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path class="moon" d="M46 8a11 11 0 1 0 11 17 12.5 12.5 0 0 1-11-17z" />
      <path
        class="cloud"
        d="M96 22q24-9 60-4t78-3 66 5q-40 5-84 3t-62 4-58-5zM-260 26q40-10 90-5t96 4q-60 7-104 4t-82-3zM420 18q50-9 96-4t110 3q-60 9-110 6t-96-5zM170 34q30-5 62-2t44 2q-30 4-56 2t-50-2z"
      />
      <path
        class="furthest"
        d="M-400 86V52l60-16 70 20 60-22 90 20 70-16 70 18 60-22 80 20 60-16 70 22 80-20 60 16 70-18 80 14v24z"
      />
      <path
        class="far"
        d="M-400 86V66q80-22 160-4t150-6 130 8 120-12 130 12 140-8 150 6 150-8v32z"
      />
      <path class="firs" [attr.d]="firs" />
      <path class="mist" d="M-400 46H760v40H-400z" />
      <path class="back" [attr.d]="scene().back" />
      <path class="body" [attr.d]="scene().body" />
      <path class="shade" [attr.d]="scene().shade" />
      <path class="stone" [attr.d]="scene().stone" />
      @if (scene().light) {
        <path class="halo" [attr.d]="scene().light" />
      }
      <path class="ground" d="M-400 86q200-5 560-1t600-1v99H-400z" />
      @for (x of pools(); track x) {
        <ellipse class="pool" [attr.cx]="x" cy="89" rx="24" ry="5" />
      }
      <path class="pale" [attr.d]="scene().pale" />
      <g class="tints">
        @for (each of scene().tints; track $index) {
          <path [attr.fill]="each[0]" [attr.d]="each[1]" />
        }
      </g>
      <path class="rim" [attr.d]="scene().rim" />
      <path class="lines" [attr.d]="scene().lines" />
      <path class="grass" [attr.d]="grass" />
      <path class="near" [attr.d]="near" [attr.transform]="'translate(0 ' + front() + ')'" />
    </svg>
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
    @for (each of fireflies; track each.left) {
      <span
        class="firefly"
        [style.left.%]="each.left"
        [style.top.%]="each.top"
        [style.animation-delay.s]="each.left * -0.1"
      ></span>
    }
  `,
  host: { '[style.--sky]': 'sky()', '[style.--share]': '(100 + front()) / 100' },
})
export class NightScene {
  readonly scene = input.required<Scene>();
  /** The colour of the evening there. */
  readonly sky = input.required<string>();
  protected readonly grass = GRASS;
  protected readonly firs = FIRS;
  protected readonly near = NEAR;
  protected readonly fireflies = FIREFLIES;
  protected readonly front = computed(() => this.scene().front ?? 0);
  protected readonly box = computed(() => `0 0 320 ${100 + this.front()}`);
  protected readonly pools = computed(() =>
    this.scene().front === undefined ? lightsAt(this.scene().light) : [],
  );
}
