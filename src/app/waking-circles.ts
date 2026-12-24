import { Component, computed, inject } from '@angular/core';
import { CIRCLES, GIFTS } from './waking.data';
import { WakingService } from './waking.service';

const SIZE = 200;
export const MIDDLE = SIZE / 2;
/** The radius of the outermost circle, and how much smaller each of the next ones is. */
export const WIDEST = 92;
export const STEP = 9;
/** Each one is finer than the one around it. */
export const widthOf = (index: number): number => 3 - 0.2 * index;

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
    .drawn {
      stroke: var(--accent);
      filter: drop-shadow(0 0 3px #f4bd58b3);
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
    <svg [attr.viewBox]="box" role="img" [attr.aria-label]="label()">
      <defs>
        <radialGradient id="waking-glow">
          <stop offset="0" stop-color="#f4bd58" stop-opacity="0.4" />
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
      <circle
        class="middle"
        [class.awake]="waking.woken()"
        [attr.cx]="middle"
        [attr.cy]="middle"
        [attr.r]="waking.woken() ? 14 : 4"
      />
    </svg>
    @if (waking.drawn() > 1) {
      <svg class="marks" [attr.viewBox]="box" aria-hidden="true">
        <circle [attr.cx]="middle" [attr.cy]="middle" [attr.r]="marksRadius" />
      </svg>
    }
  `,
})
export class WakingCircles {
  protected readonly waking = inject(WakingService);
  protected readonly box = `0 0 ${SIZE} ${SIZE}`;
  protected readonly middle = MIDDLE;
  protected readonly marksRadius = WIDEST - STEP / 2;
  protected readonly circles = CIRCLES.map((_, index) => ({
    radius: WIDEST - STEP * index,
    width: widthOf(index),
  }));
  /** The gifts stand on the outermost circle, evenly spaced from the top. */
  protected readonly lights = computed(() =>
    this.waking.given().map((_, index) => {
      const angle = (2 * Math.PI * index) / GIFTS.length - Math.PI / 2;
      return { x: MIDDLE + WIDEST * Math.cos(angle), y: MIDDLE + WIDEST * Math.sin(angle) };
    }),
  );
  protected readonly label = computed(
    () => `The ritual: ${this.waking.drawn()} of ${CIRCLES.length} circles drawn`,
  );
}
