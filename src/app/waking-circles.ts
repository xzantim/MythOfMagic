import { Component, computed, inject, input } from '@angular/core';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { CIRCLES, GIFTS, LAMPS, TENTH_CIRCLE } from './waking.data';
import { WakingService } from './waking.service';

const SIZE = 200;
export const MIDDLE = SIZE / 2;
/** The radius of the outermost circle, and how much smaller each of the next ones is. */
export const WIDEST = 92;
export const STEP = 9;
/** Where the tenth circle is among the others, counted from the outside in: one step outside the first. */
export const OUTSIDE = -1;
/** Each one is finer than the one around it. */
export const widthOf = (index: number): number => 3 - 0.2 * index;

/** How much wider than a finished circle the lines of its glow are. The gaps stay dark, so that each circle can still be seen. */
export const GLOWS = [4.6, 3.4, 2.3, 1.3];
/** How strong each of those lines is. One circle hardly glows, and each further one makes all of them brighter. */
export const glowOf = (done: number): number =>
  0.02 + (0.16 * (Math.min(Math.max(done, 1), CIRCLES.length) - 1)) / (CIRCLES.length - 1);

/** The light outside the outermost circle: how far it goes, next to that circle, and how strong it is. */
export const AURA = 1.17;
export const auraOf = (done: number): number =>
  (Math.min(done, CIRCLES.length) / CIRCLES.length) ** 1.4;

/** A place on a circle, where 0 is the top and 1 is once all the way round. */
function placeOn(radius: number, share: number): { x: number; y: number } {
  const angle = 2 * Math.PI * share - Math.PI / 2;
  return { x: MIDDLE + radius * Math.cos(angle), y: MIDDLE + radius * Math.sin(angle) };
}

/** A lantern around the point 0, 0: a ring, a roof, a case and a foot. */
export const LAMP_SHAPE =
  'M-3.500-11a3.500 3.500 0 0 1 7 0M-8.500-6l3.500-5h10l3.500 5zM-6.500-6h13V7h-13zM-8 7H8v3.500H-8z';
/** The glass in it, which is what lights up. */
export const LAMP_GLASS = 'M-4.500-4h9v9h-9z';

/** Where the lamps of the tenth circle stand: on it, evenly spaced from the top. */
export const LAMPS_AT = Array.from({ length: LAMPS }, (_, index) =>
  placeOn(WIDEST - STEP * OUTSIDE, index / LAMPS),
);

/** A picture of the great ritual. Circles that the player has drawn are gold, and gifts are lights. */
@Component({
  selector: 'app-waking-circles',
  styles: `
    :host {
      position: relative;
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      fill: none;
      stroke: var(--line);
      overflow: visible;
    }
    .glow {
      stroke: none;
      fill: url(#waking-glow);
    }
    .aura {
      stroke: none;
      fill: url(#waking-aura);
    }
    .drawn,
    .shine {
      stroke: var(--accent);
    }
    /*
     * Small marks between the two outermost circles, like those on a clock. They turn in a picture
     * of their own, because otherwise the browser draws all the glowing circles again 60 times a second.
     */
    .marks {
      position: absolute;
      inset: 0;
      stroke: var(--accent);
      stroke-width: 5;
      stroke-dasharray: 1 13.53;
      opacity: 0.75;
      animation: turn 90s linear infinite;
    }
    .next {
      stroke: var(--bonus);
      stroke-dasharray: 2 5;
    }
    .gift {
      stroke: none;
      fill: var(--bonus);
    }
    /* The tenth circle is hardly there until the player draws it. */
    .tenth {
      stroke-dasharray: 1 3;
    }
    .tenth.drawn {
      stroke-dasharray: none;
    }
    .lamp {
      stroke: var(--muted);
      stroke-width: 1.5;
      fill: var(--surface);
    }
    .lamp.lit {
      stroke: var(--accent);
      filter: drop-shadow(0 0 4px var(--accent));
    }
    .glass {
      stroke: none;
      fill: var(--well);
    }
    .lit .glass {
      fill: #fff6d5;
    }
    .middle {
      stroke: none;
      fill: var(--line);
    }
    .awake {
      fill: var(--accent);
      animation: glow 3s ease-in-out infinite alternate;
    }
    @keyframes turn {
      to {
        transform: rotate(1turn);
      }
    }
    @keyframes glow {
      to {
        opacity: 0.6;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .awake,
      .marks {
        animation: none;
      }
    }
  `,
  template: `
    <svg [attr.viewBox]="box()" role="img" [attr.aria-label]="label()">
      <defs>
        <radialGradient id="waking-glow">
          <stop offset="0" stop-color="#f4bd58" stop-opacity="0.4" />
          <stop offset="1" stop-color="#f4bd58" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="waking-aura">
          <stop offset="0.84" stop-color="#f4bd58" stop-opacity="0" />
          <stop offset="0.855" stop-color="#f4bd58" stop-opacity="0.75" />
          <stop offset="0.91" stop-color="#f4bd58" stop-opacity="0.28" />
          <stop offset="1" stop-color="#f4bd58" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- The more there is, the brighter it gets. -->
      <circle
        class="glow"
        [attr.cx]="middle"
        [attr.cy]="middle"
        [attr.r]="middle"
        [attr.opacity]="0.25 + (0.75 * waking.drawn()) / circles.length"
      />
      @if (waking.drawn() > 0) {
        <circle
          class="aura"
          [attr.cx]="middle"
          [attr.cy]="middle"
          [attr.r]="auraRadius()"
          [attr.opacity]="aura()"
        />
      }
      @for (circle of shining(); track circle.radius) {
        @for (wider of glows; track wider) {
          <circle
            class="shine"
            [attr.cx]="middle"
            [attr.cy]="middle"
            [attr.r]="circle.radius"
            [attr.stroke-width]="circle.width + wider"
            [attr.opacity]="shine()"
          />
        }
      }
      @for (circle of circles; track circle.radius) {
        <circle
          [attr.cx]="middle"
          [attr.cy]="middle"
          [attr.r]="circle.radius"
          [attr.stroke-width]="circle.width"
          [class.drawn]="$index < waking.drawn()"
          [class.next]="$index === waking.drawn()"
        />
      }
      @for (light of lights(); track $index) {
        <circle class="gift" [attr.cx]="light.x" [attr.cy]="light.y" r="4" />
      }
      @if (showsTenth()) {
        <circle
          class="tenth"
          [attr.cx]="middle"
          [attr.cy]="middle"
          [attr.r]="tenthRadius"
          [class.drawn]="waking.tenth()"
          [class.next]="game.toDraw() === tenth"
        />
        @for (lamp of lamps; track $index) {
          <g
            class="lamp"
            [attr.transform]="'translate(' + lamp.x + ' ' + lamp.y + ')'"
            [class.lit]="$index < divinity.gods().length"
          >
            <path [attr.d]="lampShape" />
            <path class="glass" [attr.d]="lampGlass" />
          </g>
        }
      }
      <circle
        class="middle"
        [class.awake]="waking.woken()"
        [attr.cx]="middle"
        [attr.cy]="middle"
        [attr.r]="waking.woken() ? 14 : 4"
      />
    </svg>
    @if (waking.drawn() > 1) {
      <svg class="marks" [attr.viewBox]="box()" aria-hidden="true">
        <circle [attr.cx]="middle" [attr.cy]="middle" [attr.r]="marksRadius" />
      </svg>
    }
  `,
})
export class WakingCircles {
  protected readonly waking = inject(WakingService);
  protected readonly divinity = inject(DivinityService);
  protected readonly game = inject(GameService);
  /** Whether to draw the circle outside the nine, with its lamps. */
  readonly showsTenth = input(false);
  protected readonly tenth = TENTH_CIRCLE;
  protected readonly lampShape = LAMP_SHAPE;
  protected readonly lampGlass = LAMP_GLASS;
  protected readonly tenthRadius = WIDEST - STEP * OUTSIDE;
  protected readonly lamps = LAMPS_AT;
  /** It needs a little more room with the tenth circle. */
  protected readonly box = computed(() => {
    const more = this.showsTenth() ? 14 : 0;
    return `${-more} ${-more} ${SIZE + 2 * more} ${SIZE + 2 * more}`;
  });
  protected readonly middle = MIDDLE;
  protected readonly marksRadius = WIDEST - STEP / 2;
  protected readonly circles = CIRCLES.map((_, index) => ({
    radius: WIDEST - STEP * index,
    width: widthOf(index),
  }));
  protected readonly glows = GLOWS;
  protected readonly shine = computed(() => glowOf(this.waking.drawn()));
  protected readonly aura = computed(() => auraOf(this.waking.drawn()));
  protected readonly auraRadius = computed(
    () => AURA * (this.showsTenth() && this.waking.tenth() ? this.tenthRadius : WIDEST),
  );
  /** The circles that glow: all the finished ones, and the tenth if it's in the picture. */
  protected readonly shining = computed(() => [
    ...this.circles.slice(0, this.waking.drawn()),
    ...(this.showsTenth() && this.waking.tenth() ? [{ radius: this.tenthRadius, width: 1 }] : []),
  ]);
  /** The gifts stand on the outermost circle, evenly spaced from the top. */
  protected readonly lights = computed(() =>
    this.waking.given().map((_, index) => placeOn(WIDEST, index / GIFTS.length)),
  );
  protected readonly label = computed(
    () => `The ritual: ${this.waking.drawn()} of ${CIRCLES.length} circles drawn`,
  );
}
