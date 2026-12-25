import { Component, input } from '@angular/core';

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

/** Draws a scene in the colour of its evening sky, as wide as there is room for. */
@Component({
  selector: 'app-night-scene',
  styles: `
    :host {
      --dark: color-mix(in srgb, var(--sky) 8%, #0a131c);
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 6.25rem;
      background:
        radial-gradient(circle at 15% 1.25rem, #fff3d652, transparent 7rem),
        radial-gradient(circle at 12% 30%, #fff 0 0.75px, transparent 1.25px) 0 0 / 97px 41px,
        radial-gradient(circle at 70% 60%, #ffffffb3 0 0.5px, transparent 1px) 0 0 / 61px 29px,
        linear-gradient(
          color-mix(in srgb, var(--sky) 18%, #080f1c),
          color-mix(in srgb, var(--sky) 58%, #14203c) 50%,
          color-mix(in srgb, var(--sky) 72%, #ffb76b) 88%
        );
      stroke-linecap: round;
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
    .body {
      fill: color-mix(in srgb, var(--sky) 30%, #1d2935);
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
    .light {
      fill: #ffdf95;
      filter: drop-shadow(0 0 5px var(--accent));
      /* In a few steps, because the browser paints the whole picture again for each of them. */
      animation: flicker 2.4s steps(8) infinite alternate;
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
      .light {
        animation: none;
      }
    }
  `,
  template: `
    <svg viewBox="0 0 320 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="night-mist" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#ffe9c9" stop-opacity="0.24" />
        </linearGradient>
      </defs>
      <path class="moon" d="M46 8a11 11 0 1 0 11 17 12.5 12.5 0 0 1-11-17z" />
      <path
        class="furthest"
        d="M-400 86V52l60-16 70 20 60-22 90 20 70-16 70 18 60-22 80 20 60-16 70 22 80-20 60 16 70-18 80 14v24z"
      />
      <path
        class="far"
        d="M-400 86V66q80-22 160-4t150-6 130 8 120-12 130 12 140-8 150 6 150-8v32z"
      />
      <path class="mist" d="M-400 46H760v40H-400z" />
      <path class="back" [attr.d]="scene().back" />
      <path class="body" [attr.d]="scene().body" />
      <path class="shade" [attr.d]="scene().shade" />
      <path class="stone" [attr.d]="scene().stone" />
      @if (scene().light) {
        <path class="light" [attr.d]="scene().light" />
      }
      <path class="ground" d="M-400 86q200-5 560-1t600-1v30H-400z" />
      <path class="pale" [attr.d]="scene().pale" />
      <g class="tints">
        @for (each of scene().tints; track $index) {
          <path [attr.fill]="each[0]" [attr.d]="each[1]" />
        }
      </g>
      <path class="rim" [attr.d]="scene().rim" />
      <path class="lines" [attr.d]="scene().lines" />
      <path class="grass" [attr.d]="grass" />
    </svg>
  `,
  host: { '[style.--sky]': 'sky()' },
})
export class NightScene {
  readonly scene = input.required<Scene>();
  /** The colour of the evening there. */
  readonly sky = input.required<string>();
  protected readonly grass = GRASS;
}
