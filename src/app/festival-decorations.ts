import { Component, computed, input } from '@angular/core';
import type { FestivalId } from './festivals.data';

/** What hangs on the string over the title, and what floats through the air behind it. */
interface Decoration {
  /** Three things for one piece of string, each around the point that it hangs from. */
  hang: { colour: string; shape: string }[];
  air: { colour: string; shape: string };
  /** Sparks and lights go up, and snow and leaves come down. */
  goesUp?: boolean;
}

const FLAG = 'M-5 0h10l-5 9z';
const LANTERN = 'M-3 1h6c3 2 3 7 0 9h-6c-3-2-3-7 0-9zM-2-1h4v1h-4zM-1 11h2v2h-2z';
const STAR = 'M0 1l1.6 3.4 3.7.5-2.7 2.6.7 3.7L0 9.4l-3.3 1.8.7-3.7L-5.3 4.9l3.7-.5z';
const FLOWER =
  'M0 1a2.4 2.4 0 0 1 2.3 3.1A2.4 2.4 0 0 1 3.7 8.3 2.4 2.4 0 0 1 0 9.5 2.4 2.4 0 0 1-3.7 8.3 2.4 2.4 0 0 1-2.3 4.1 2.4 2.4 0 0 1 0 1z';
const LEAF = 'M0 0c5 3 5 8 0 12-5-4-5-9 0-12z';
const APPLE = 'M0 2c5-2 6 3 4 7-2 3-3 2-4 2s-2 1-4-2c-2-4-1-9 4-7z';

const hang = (shape: string, ...colours: string[]) => colours.map((colour) => ({ colour, shape }));
const DOT = 'M-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0z';
const SMALL_LEAF = 'M-4 0q4-4 8 0-4 4-8 0z';

const DECORATIONS: Record<FestivalId, Decoration> = {
  flowers: {
    hang: hang(FLOWER, '#f3a6c4', '#f7ef9d', '#ffffff'),
    air: { colour: '#f9c4d8', shape: SMALL_LEAF },
  },
  midsummer: {
    hang: hang(FLAG, '#f4bd58', '#e8705a', '#6fc2a5'),
    air: { colour: '#ffc861', shape: 'M-1.2 0a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0z' },
    goesUp: true,
  },
  harvest: {
    hang: [
      { colour: '#e0a040', shape: LEAF },
      { colour: '#d2503f', shape: APPLE },
      { colour: '#b9692f', shape: LEAF },
    ],
    air: { colour: '#dd8a3a', shape: SMALL_LEAF },
  },
  lanterns: {
    hang: hang(LANTERN, '#ffb45c', '#ff8a5c', '#ffd27a'),
    air: { colour: '#ffd27a', shape: DOT },
    goesUp: true,
  },
  midwinter: {
    hang: hang(STAR, '#ffe08a', '#9cc8f0', '#d3b8f2'),
    air: { colour: '#ffffff', shape: DOT },
  },
};

/** Where the things in the air are, across the header, and when each one sets off. */
const PLACES = [4, 13, 24, 33, 45, 54, 63, 72, 84, 95].map((left, index) => ({
  left: `${left}%`,
  delay: `${-((index * 3.7) % 11)}s`,
  time: `${9 + ((index * 5) % 7)}s`,
}));

/** Hangs something over the title while the valleys have a festival. Only to look at. */
@Component({
  selector: 'app-festival-decorations',
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      animation: arrive 0.6s ease-out;
    }
    .string {
      position: absolute;
      top: 0;
      left: 0;
      width: 160%;
      height: 1.5rem;
      /* Smaller than it is drawn, so that it hangs over the title and not across it. */
      transform: scale(0.625);
      transform-origin: 0 0;
    }
    @media (min-width: 901px) {
      .string {
        width: 125%;
        transform: scale(0.8);
      }
    }
    /* On a big screen the title is bigger too. */
    @media (min-width: 2200px) and (min-height: 1100px) {
      .string {
        width: 100%;
        transform: none;
      }
    }
    .air {
      position: absolute;
      top: -0.625rem;
      width: 0.625rem;
      height: 0.625rem;
      overflow: visible;
      opacity: 0.75;
      animation: fall linear infinite;
    }
    .up {
      animation-direction: reverse;
    }
    @keyframes fall {
      to {
        transform: translate(1.5rem, 6.5rem) rotate(200deg);
      }
    }
    @keyframes arrive {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
      .air {
        display: none;
      }
    }
  `,
  template: `
    @let look = decoration();
    @for (place of places; track $index) {
      <svg
        class="air"
        viewBox="-5 -5 10 10"
        aria-hidden="true"
        [class.up]="look.goesUp"
        [style.left]="place.left"
        [style.animation-delay]="place.delay"
        [style.animation-duration]="place.time"
      >
        <path [attr.d]="look.air.shape" [attr.fill]="look.air.colour" />
      </svg>
    }
    <svg class="string" aria-hidden="true">
      <defs>
        <pattern id="garland" width="78" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 1q39 12 78 0" fill="none" stroke="#0a1220" stroke-width="1.5" />
          @for (each of look.hang; track $index) {
            <path
              [attr.transform]="
                'translate(' + (13 + $index * 26) + ' ' + ($index === 1 ? 7 : 4) + ')'
              "
              [attr.d]="each.shape"
              [attr.fill]="each.colour"
            />
          }
        </pattern>
      </defs>
      <rect width="100%" height="24" fill="url(#garland)" />
    </svg>
  `,
})
export class FestivalDecorations {
  readonly of = input.required<FestivalId>();
  protected readonly decoration = computed(() => DECORATIONS[this.of()]);
  protected readonly places = PLACES;
}
