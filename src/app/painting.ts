import { Component, computed, input } from '@angular/core';

/**
 * One brush stroke of a painting. The outline is in the language of SVG paths, and a later stroke
 * lies on top of an earlier one.
 */
export interface Stroke {
  d: string;
  colour: string;
  /** The colour at the bottom, if it changes on the way down, or at the edge of a glow. */
  to?: string;
  /** How thick a line is. Without it, the shape is filled in. */
  line?: number;
  /** A soft light or a bank of mist: strongest in the middle, and gone at the edge. */
  soft?: boolean;
  /** From 0, which is invisible, to 1. */
  opacity?: number;
  /** Where it is moved to, and how it is turned, in the language of SVG transforms. */
  at?: string;
}

/** A small light in the picture: its place, its size and its colour. */
export interface Light {
  x: number;
  y: number;
  size: number;
  colour?: string;
  /** A lamp or a fire flickers where it is. Any other light drifts about. */
  isFixed?: boolean;
}

/** A whole picture. */
export interface Painting {
  /** How wide and how high its grid is: 320 by 160, if it doesn't say. */
  size?: [number, number];
  /** Whether what is behind it shows, such as for one figure in front of something else. */
  isClear?: boolean;
  strokes: Stroke[];
  lights?: Light[];
}

/** The usual size of the grid. */
export const WIDTH = 320;
export const HEIGHT = 160;

/** SVG finds a gradient by its id, so every painting on the page needs ids of its own. */
let paintings = 0;

/**
 * Paints an illustration. It repeats what the words beside it say, so screen readers skip it.
 *
 * The small lights aren't part of the drawing. They are elements of their own that lie over it, so
 * that the browser can move them without painting the whole picture again.
 */
@Component({
  selector: 'app-painting',
  styles: `
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      background: #0b1420;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: inherit;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    /* The paint lies on the canvas in strokes, which show a little. They only mix with the picture,
       not with the lights over it, so the browser doesn't have to do it again when those move. */
    .canvas {
      isolation: isolate;
      width: 100%;
      height: 100%;
    }
    :host(:not(.clear)) .canvas::after {
      content: '';
      position: absolute;
      inset: 0;
      background: url('./brush-strokes.webp') 0 0 / 10rem;
      mix-blend-mode: soft-light;
      opacity: 0.55;
    }
    /* The corners are a little darker, which draws the eye to the middle. */
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 45%, transparent 55%, #050a12a6 115%);
    }
    :host(.clear) {
      background: none;
      overflow: visible;
    }
    :host(.clear)::after {
      display: none;
    }
    .light {
      position: absolute;
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        #fffdf3 0 9%,
        color-mix(in srgb, var(--glow) 75%, transparent) 20%,
        color-mix(in srgb, var(--glow) 26%, transparent) 44%,
        transparent 70%
      );
      translate: -50% -50%;
      animation: drift 7s ease-in-out infinite alternate;
    }
    .light.fixed {
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--glow) 55%, transparent),
        color-mix(in srgb, var(--glow) 20%, transparent) 40%,
        transparent 70%
      );
      animation: flicker 3.7s ease-in-out infinite;
    }
    @keyframes flicker {
      18% {
        opacity: 0.6;
      }
      31% {
        opacity: 0.9;
        transform: scale(1.06);
      }
      47% {
        opacity: 0.5;
      }
      72% {
        opacity: 0.8;
        transform: scale(0.95);
      }
    }
    @keyframes drift {
      40% {
        opacity: 0.75;
      }
      to {
        transform: translate(14%, -22%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .light {
        animation: none;
      }
    }
  `,
  template: `
    <div class="canvas">
      <svg [attr.viewBox]="'0 0 ' + width() + ' ' + height()" aria-hidden="true">
        <defs>
          @for (each of paint().fades; track each.id) {
            <linearGradient [attr.id]="each.id" x2="0" y2="1">
              <stop offset="0" [attr.stop-color]="each.from" />
              <stop offset="1" [attr.stop-color]="each.to" />
            </linearGradient>
          }
          @for (each of paint().glows; track each.id) {
            <radialGradient [attr.id]="each.id">
              <stop offset="0" [attr.stop-color]="each.from" />
              <stop offset="0.35" [attr.stop-color]="each.from" stop-opacity="0.5" />
              <stop offset="0.7" [attr.stop-color]="each.from" stop-opacity="0.13" />
              <stop offset="1" [attr.stop-color]="each.from" stop-opacity="0" />
            </radialGradient>
          }
        </defs>
        @for (each of paint().strokes; track $index) {
          <path
            [attr.d]="each.d"
            [attr.fill]="each.fill"
            [attr.stroke]="each.edge"
            [attr.stroke-width]="each.line"
            [attr.opacity]="each.opacity"
            [attr.transform]="each.at"
          />
        }
      </svg>
    </div>
    @for (light of of().lights; track $index) {
      <span
        class="light"
        [class.fixed]="light.isFixed"
        [style.left.%]="(light.x / width()) * 100"
        [style.top.%]="(light.y / height()) * 100"
        [style.width.%]="(light.size / width()) * 100"
        [style.--glow]="light.colour ?? '#ffd98a'"
        [style.animation-delay.s]="$index * -1.7"
      ></span>
    }
  `,
  host: { '[style.aspect-ratio]': 'width() / height()', '[class.clear]': 'of().isClear' },
})
export class PaintingComponent {
  readonly of = input.required<Painting>();
  protected readonly width = computed(() => this.of().size?.[0] ?? WIDTH);
  protected readonly height = computed(() => this.of().size?.[1] ?? HEIGHT);
  private readonly name = `painting${paintings++}`;

  /** The strokes with their real paint, and the gradients that they share. */
  protected readonly paint = computed(() => {
    const fades = new Map<string, { id: string; from: string; to: string }>();
    const glows = new Map<string, { id: string; from: string }>();
    const paintOf = ({ colour, to, soft }: Stroke): string => {
      if (soft) {
        const glow = glows.get(colour) ?? { id: `${this.name}-glow${glows.size}`, from: colour };
        glows.set(colour, glow);
        return `url(#${glow.id})`;
      }
      if (!to) return colour;
      const key = colour + to;
      const fade = fades.get(key) ?? { id: `${this.name}-fade${fades.size}`, from: colour, to };
      fades.set(key, fade);
      return `url(#${fade.id})`;
    };
    const strokes = this.of().strokes.map((stroke) => {
      const paint = paintOf(stroke);
      const isLine = stroke.line !== undefined;
      return {
        ...stroke,
        fill: isLine ? 'none' : paint,
        edge: isLine ? paint : null,
        line: stroke.line ?? null,
        opacity: stroke.opacity ?? null,
        at: stroke.at ?? null,
      };
    });
    return { strokes, fades: [...fades.values()], glows: [...glows.values()] };
  });
}
