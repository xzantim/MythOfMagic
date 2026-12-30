import { Component, computed, input } from '@angular/core';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { GOLD, Tier } from './void.data';

export const COLOURS = ['#9fb0bd', '#7fd48a', '#5f9dff', '#c07bff', '#ff5a5f', '#ffc629'];
/** How strong the light around each kind of boat is, and how wide it is. */
const HALO = [0.12, 0.4, 0.55, 0.7, 0.85, 1];
const HALO_SIZE = [46, 60, 70, 80, 92, 112];
const SPARKS = [0, 3, 3, 6, 10, 14];
/** The colours of the paper: the lit side, the side in the shade, and the inside. */
const PAPER = {
  plain: { lit: ['#fffaf0', '#e9d9b6'], shade: ['#d9c49a', '#ab9063'], inside: '#6f5b3d' },
  gold: { lit: ['#fff7cf', '#f6c544'], shade: ['#e3a126', '#9c5f0f'], inside: '#6b3d08' },
};

/**
 * The gradients and the print that all the boats share. It's on the page once, so that a run of forty
 * boats stays light.
 */
@Component({
  selector: 'app-void-paints',
  styles: `
    svg {
      position: absolute;
      width: 0;
      height: 0;
    }
  `,
  template: `
    <svg aria-hidden="true">
      <defs>
        @for (colour of colours; track $index) {
          <radialGradient [attr.id]="'void-halo' + $index">
            <stop offset="0" [attr.stop-color]="colour" [attr.stop-opacity]="halo[$index]" />
            <stop
              offset="0.5"
              [attr.stop-color]="colour"
              [attr.stop-opacity]="halo[$index] * 0.35"
            />
            <stop offset="1" [attr.stop-color]="colour" stop-opacity="0" />
          </radialGradient>
          <!-- A lamp in the boat shines through the paper from inside. -->
          <radialGradient
            [attr.id]="'void-lamp' + $index"
            gradientUnits="userSpaceOnUse"
            cx="80"
            cy="104"
            r="74"
          >
            <stop offset="0" stop-color="#fff3cf" stop-opacity="0.95" />
            <stop offset="0.35" [attr.stop-color]="colour" [attr.stop-opacity]="0.65" />
            <stop offset="1" [attr.stop-color]="colour" stop-opacity="0" />
          </radialGradient>
        }
        @for (paper of papers; track paper.id) {
          <linearGradient [attr.id]="'void-lit-' + paper.id" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" [attr.stop-color]="paper.lit[0]" />
            <stop offset="1" [attr.stop-color]="paper.lit[1]" />
          </linearGradient>
          <linearGradient [attr.id]="'void-shade-' + paper.id" x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0" [attr.stop-color]="paper.shade[0]" />
            <stop offset="1" [attr.stop-color]="paper.shade[1]" />
          </linearGradient>
        }
        <!-- Lines of print, which run with the fold that they're on. -->
        @for (turn of turns; track turn.id) {
          <pattern
            [attr.id]="'void-print-' + turn.id"
            width="46"
            height="15"
            patternUnits="userSpaceOnUse"
            [attr.patternTransform]="'rotate(' + turn.angle + ')'"
          >
            <path
              d="M2 3h13m3 0h8m3 0h12M2 8h7m3 0h16m3 0h5M2 13h20m3 0h9"
              stroke="#4a3f2c"
              stroke-width="1.1"
              stroke-opacity="0.3"
            />
          </pattern>
        }
        <linearGradient id="void-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#fff" stop-opacity="0.75" />
        </linearGradient>
        <!-- The boat stands on its head in the water, so this mask does as well. -->
        <mask id="void-water" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="150">
          <path d="M0 40h160v110H0z" fill="url(#void-fade)" />
        </mask>
      </defs>
    </svg>
  `,
})
export class VoidPaints {
  protected readonly colours = COLOURS;
  protected readonly halo = HALO;
  protected readonly papers = [
    { id: 'plain', ...PAPER.plain },
    { id: 'gold', ...PAPER.gold },
  ];
  protected readonly turns = [
    { id: 'left', angle: 21 },
    { id: 'right', angle: -21 },
    { id: 'sail', angle: 0 },
  ];
}

/**
 * A boat folded from a page of an almanac: a peak in the middle, two long wings, and the prize between
 * them. A gold one is sealed with a star. It needs an app-void-paints somewhere on the page.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-void-boat',
  host: { '[style.--boat]': 'colour()', '[class.glows]': 'tier() > 2', 'aria-hidden': 'true' },
  styles: `
    :host {
      display: block;
      position: relative;
      flex: none;
      width: 160px;
      height: 190px;
    }
    .afloat {
      position: absolute;
      inset: 0;
      transform-origin: 50% 78%;
      animation: bob 4.2s ease-in-out infinite;
    }
    :host(:nth-child(3n + 1)) .afloat {
      animation-delay: -1.4s;
    }
    :host(:nth-child(3n + 2)) .afloat {
      animation-delay: -2.9s;
      animation-duration: 4.8s;
    }
    svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    app-picture {
      position: absolute;
      left: 53px;
      top: 57px;
      width: 54px;
      height: 54px;
      filter: drop-shadow(0 2px 3px #2a1a08b0);
    }
    .fold {
      stroke: #fffdf4;
      stroke-opacity: 0.75;
      stroke-width: 0.9;
      fill: none;
    }
    .crease {
      stroke: #5b4526;
      stroke-opacity: 0.35;
      stroke-width: 0.8;
      fill: none;
    }
    /* Forty boats that rock and sparkle at once are too much for a phone. */
    :host(.racing) .afloat {
      animation-play-state: paused;
    }
    :host(.live) .pulse {
      animation: pulse 1.9s ease-in-out infinite;
    }
    .rays {
      transform-origin: 80px 74px;
    }
    :host(.live) .rays {
      animation: turn 24s linear infinite;
    }
    :host(.live) .spark {
      animation: rise 3s ease-out infinite;
    }
    @keyframes bob {
      0%,
      100% {
        transform: rotate(-1.6deg);
      }
      50% {
        transform: translateY(4px) rotate(1.6deg);
      }
    }
    @keyframes pulse {
      50% {
        opacity: 0.6;
      }
    }
    @keyframes turn {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes rise {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      35% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translateY(-26px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        animation: none !important;
      }
    }
  `,
  template: `
    <svg viewBox="0 0 160 190">
      <circle
        cx="80"
        cy="88"
        [class.pulse]="tier() > 2"
        [attr.r]="size()"
        [attr.fill]="'url(#void-halo' + tier() + ')'"
      />
      @if (isGold()) {
        <g class="rays" fill="var(--boat)">
          @for (ray of rays; track ray) {
            <path
              d="M80 74L74-46h12z"
              [attr.opacity]="ray % 2 ? 0.14 : 0.32"
              [attr.transform]="'rotate(' + ray * 22.5 + ' 80 74)'"
            />
          }
        </g>
      }
      <!-- The boat in the water below it. -->
      <g transform="matrix(1 0 0 -0.5 0 222)" opacity="0.55" mask="url(#void-water)">
        <path d="M80 8L122 106H38z" [attr.fill]="shade()" />
        <path d="M6 82L80 112 154 82 122 140 80 148 38 140z" [attr.fill]="shade()" />
      </g>
      <ellipse cx="80" cy="147" rx="62" ry="6" fill="var(--boat)" opacity="0.3" />
      <ellipse cx="80" cy="147" rx="48" ry="3" fill="#050c14" opacity="0.6" />
    </svg>
    <div class="afloat">
      <svg viewBox="0 0 160 190">
        <!-- The far side, seen from the inside. -->
        <path d="M6 82L80 97 154 82 118 118H42z" [attr.fill]="paper().inside" />
        <path class="fold" d="M6 82L80 97 154 82" stroke-opacity="0.45" />
        <!-- The peak. -->
        <path d="M80 8L36 110 80 118z" [attr.fill]="lit()" />
        <path d="M80 8L124 110 80 118z" [attr.fill]="shade()" />
        <path d="M80 8L36 110 80 118 124 110z" fill="url(#void-print-sail)" />
        <path
          d="M80 8L36 110 80 118 124 110z"
          [attr.fill]="'url(#void-lamp' + tier() + ')'"
          [class.pulse]="tier() > 2"
        />
        <path class="crease" d="M80 8v110M58 59l22 6 22-6" />
        <path class="fold" d="M36 110L80 8l44 102" />
        @if (isGold()) {
          <circle cx="80" cy="76" r="23" fill="#a3560b" />
          <circle cx="80" cy="75" r="21" fill="#c9780f" stroke="#ffe9a0" stroke-width="1.5" />
          <path
            d="M80 58l5 11.500 12.500 1.200-9.500 8.300 2.800 12.300L80 85l-10.800 6.300L72 79l-9.500-8.300L75 69.500z"
            fill="#fff0b0"
            stroke="#fffdf0"
          />
        }
      </svg>
      @if (!isGold()) {
        <app-picture [of]="picture()" />
      }
      <svg viewBox="0 0 160 190">
        <!-- The near side: a wing, and the fold under it, on the left and on the right. -->
        <path d="M6 82L80 112 38 141z" [attr.fill]="lit()" />
        <path d="M80 112L38 141 80 149z" [attr.fill]="shade()" opacity="0.82" />
        <path d="M80 112L38 141 80 149z" [attr.fill]="lit()" opacity="0.5" />
        <path d="M154 82L80 112 122 141z" [attr.fill]="shade()" />
        <path d="M80 112L122 141 80 149z" [attr.fill]="shade()" />
        <path d="M80 112L122 141 80 149z" fill="#3b2607" opacity="0.2" />
        <path d="M6 82L80 112 38 141z" fill="url(#void-print-left)" />
        <path d="M154 82L80 112 122 141z" fill="url(#void-print-right)" />
        <path
          d="M6 82L80 112 154 82 122 141 80 149 38 141z"
          [attr.fill]="'url(#void-lamp' + tier() + ')'"
          opacity="0.5"
        />
        <path class="crease" d="M38 141L80 112l42 29M80 112v37" />
        <path class="fold" d="M6 82L80 112 154 82" stroke-width="1.6" />
        <path class="fold" d="M6 82L38 141" stroke-opacity="0.4" />
        @for (mark of marks(); track mark) {
          <circle [attr.cx]="mark" cy="137" r="2.2" fill="#2b3a63" />
        }
        @for (spark of sparks(); track $index) {
          <g [attr.transform]="spark">
            <path
              class="spark"
              d="M0-5L1.200-1.200 5 0 1.200 1.200 0 5-1.200 1.200-5 0-1.200-1.200z"
              [attr.fill]="$index % 3 ? 'var(--boat)' : '#fff6d8'"
              [style.animation-delay.s]="$index * -0.7"
            />
          </g>
        }
      </svg>
    </div>
  `,
})
export class VoidBoat {
  readonly tier = input.required<Tier>();
  readonly picture = input.required<PictureId>();
  protected readonly rays = Array.from({ length: 16 }, (_, index) => index);
  protected readonly isGold = computed(() => this.tier() === GOLD);
  protected readonly colour = computed(() => COLOURS[this.tier()]);
  protected readonly size = computed(() => HALO_SIZE[this.tier()]);
  protected readonly paper = computed(() => (this.isGold() ? PAPER.gold : PAPER.plain));
  protected readonly lit = computed(() => `url(#void-lit-${this.isGold() ? 'gold' : 'plain'})`);
  protected readonly shade = computed(() => `url(#void-shade-${this.isGold() ? 'gold' : 'plain'})`);
  /** One dot for the first kind, and one more for each after it, for players who can't tell the colours apart. */
  protected readonly marks = computed(() =>
    Array.from({ length: this.tier() + 1 }, (_, index) => 80 - this.tier() * 3.5 + index * 7),
  );
  /** Where the sparks are, all round the boat. */
  protected readonly sparks = computed(() =>
    Array.from({ length: SPARKS[this.tier()] }, (_, index) => {
      const away = 50 + ((index * 11) % 26);
      const x = 80 + Math.cos(index * 2.4) * away;
      return `translate(${x.toFixed(1)} ${(72 + Math.sin(index * 2.4) * away * 0.75).toFixed(1)})`;
    }),
  );
}
