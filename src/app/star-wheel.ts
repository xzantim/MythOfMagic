import { Component, input, output } from '@angular/core';
import {
  DIAL,
  DIVIDERS,
  LOOSE_STARS,
  MIDDLE,
  PEARLS_AT,
  SUN_RAYS,
  Section,
  WHEEL,
  pointAt,
} from './star-wheel.data';

/** What goes on in the chart: nobody plays, it shows the pattern, the player repeats it, and so on. */
export type WheelPhase = 'choose' | 'showing' | 'yours' | 'cleared' | 'over';

/** The light that flies from a section to the sun after the player has pressed it. */
export interface Burst {
  /** Goes up with each one, so that the same section can have two of them. */
  key: number;
  section: number;
}

/** Where the sparks of a burst start, around the middle of the section. */
const SPARKS = Array.from({ length: 9 }, (_, index) => ({
  x: Math.round(Math.cos(index * 2.4) * (8 + index * 3.4)),
  y: Math.round(Math.sin(index * 2.4) * (8 + index * 3.4)),
  wait: index * 0.022,
}));

/** The star chart of Mana shaping. It only draws, and says which section the player presses. */
@Component({
  selector: 'app-star-wheel',
  styles: `
    :host {
      display: block;
      position: relative;
      aspect-ratio: 1;
      border-radius: 50%;
      background:
        radial-gradient(circle, color-mix(in srgb, var(--goal) 20%, transparent), transparent 42%),
        radial-gradient(circle, #1b3349, #0d1925 62%, #08111a);
      box-shadow:
        0 0 0 1px #f4d9a03d,
        0 0 3.5rem color-mix(in srgb, var(--goal) 22%, transparent),
        inset 0 0 3rem #000000a6;
      transition: box-shadow 0.8s;
    }
    :host(.yours) {
      box-shadow:
        0 0 0 2px color-mix(in srgb, var(--goal) 70%, transparent),
        0 0 4.5rem color-mix(in srgb, var(--goal) 38%, transparent),
        inset 0 0 3rem #000000a6;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .gold {
      stroke: #f4d9a0;
      stroke-opacity: 0.42;
    }
    .dial,
    .rays {
      transform-origin: 300px 300px;
      animation: turn 240s linear infinite;
    }
    .rays {
      animation-duration: 90s;
      animation-direction: reverse;
      transition: opacity 0.5s;
    }
    .playing .rays {
      opacity: 0.22;
    }
    .loose {
      fill: #ffffff;
      opacity: 0.5;
      animation: twinkle 5s ease-in-out infinite alternate;
    }
    .halo {
      transform-origin: 300px 300px;
      animation: breathe 5s ease-in-out infinite alternate;
    }
    .sun {
      stroke: var(--goal);
      fill: color-mix(in srgb, var(--goal) 28%, #0d1925);
    }
    .playing .sun {
      opacity: 0;
    }

    /* One section. --light is its own colour. */
    .section {
      outline: none;
      cursor: default;
    }
    .yours .section {
      cursor: pointer;
    }
    .tap {
      fill: transparent;
    }
    .glow,
    .beam {
      opacity: 0;
      /* Out more slowly than in, like something that cools down. */
      transition: opacity 0.4s ease-out;
      pointer-events: none;
    }
    .stars {
      stroke: var(--light);
      pointer-events: none;
      opacity: 0.72;
      transition: opacity 0.4s;
    }
    .stars circle {
      stroke: none;
      fill: color-mix(in srgb, var(--light) 60%, #ffffff);
    }
    .number {
      fill: #f4d9a0;
      font: 600 13px var(--story-font);
      text-anchor: middle;
      dominant-baseline: central;
      opacity: 0.55;
      pointer-events: none;
    }
    .showing .section:not(.lit) .stars,
    .over .section:not(.lit, .wrong, .answer) .stars {
      opacity: 0.35;
    }
    @media (hover: hover) {
      .yours .section:hover .glow {
        opacity: 0.32;
      }
      .yours .section:hover .stars {
        opacity: 1;
      }
    }
    .section:focus-visible .edge {
      stroke: var(--accent);
      stroke-width: 3;
    }
    .section.lit .glow,
    .section.lit .beam {
      opacity: 1;
      transition-duration: 0.05s;
    }
    .section.lit .stars {
      opacity: 1;
      stroke-width: 2.4;
      filter: drop-shadow(0 0 5px var(--light)) drop-shadow(0 0 14px var(--light));
      transition-duration: 0.05s;
    }
    .section.lit .number {
      opacity: 1;
    }
    .section.wrong {
      /* Stronger than the section's own colour, which is on the element itself. */
      --light: var(--warning) !important;
    }
    .section.wrong .glow {
      opacity: 0.9;
    }
    .section.answer .glow {
      animation: hint 0.75s ease-in-out 2 alternate both;
    }
    .section.answer .stars {
      opacity: 1;
      filter: drop-shadow(0 0 8px var(--light));
    }

    /* The pearls that count the pattern. */
    .pearl {
      fill: #0d1925;
      stroke: #f4d9a0;
      stroke-opacity: 0.55;
      transition:
        fill 0.2s,
        stroke 0.2s;
    }
    .pearl.full {
      fill: var(--goal);
      stroke: #ffffff;
      stroke-opacity: 0.8;
      filter: drop-shadow(0 0 5px var(--goal));
    }
    .label,
    .count {
      fill: var(--text);
      font-family: var(--story-font);
      text-anchor: middle;
      font-variant-numeric: lining-nums;
      pointer-events: none;
    }
    .label {
      font-size: 17px;
      opacity: 0.8;
    }
    .count {
      font-size: 58px;
      font-weight: 700;
      filter: drop-shadow(0 0 12px var(--goal));
    }

    /* What follows a tap. */
    .ripple {
      stroke: var(--light);
      transform-box: fill-box;
      transform-origin: center;
      animation: ripple 0.65s ease-out both;
      pointer-events: none;
    }
    .spark {
      fill: color-mix(in srgb, var(--light) 55%, #ffffff);
      filter: drop-shadow(0 0 4px var(--light));
      animation: fly 0.6s cubic-bezier(0.5, 0, 0.8, 0.5) both;
      pointer-events: none;
    }
    .wave {
      stroke: var(--goal);
      transform-origin: 300px 300px;
      opacity: 0;
      pointer-events: none;
    }
    .cleared .wave {
      animation: wave 0.95s ease-out both;
    }
    .cleared .wave + .wave {
      animation-delay: 0.14s;
    }
    .cleared .stars {
      opacity: 1;
      filter: drop-shadow(0 0 7px var(--light));
    }
    .cleared .count {
      transform-origin: 300px 312px;
      animation: pop 0.6s ease-out;
    }
    .over {
      animation: shake 0.45s;
    }
    @keyframes turn {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes twinkle {
      to {
        opacity: 0.08;
      }
    }
    @keyframes breathe {
      from {
        transform: scale(0.88);
        opacity: 0.6;
      }
    }
    @keyframes hint {
      from {
        opacity: 0;
      }
      to {
        opacity: 0.85;
      }
    }
    @keyframes ripple {
      from {
        transform: scale(0.2);
        opacity: 1;
      }
      to {
        transform: scale(1.5);
        opacity: 0;
      }
    }
    @keyframes fly {
      from {
        opacity: 1;
      }
      to {
        transform: translate(var(--to-x), var(--to-y)) scale(0.3);
        opacity: 0.2;
      }
    }
    @keyframes wave {
      from {
        transform: scale(0.24);
        opacity: 1;
      }
      to {
        transform: scale(1);
        opacity: 0;
      }
    }
    @keyframes pop {
      40% {
        transform: scale(1.35);
      }
    }
    @keyframes shake {
      20%,
      60% {
        transform: translateX(-7px);
      }
      40%,
      80% {
        transform: translateX(7px);
      }
    }
    /* Without movement the chart still lights up, because the game is about that. */
    .calm,
    .calm * {
      animation: none !important;
    }
    .calm .section.answer .glow {
      opacity: 0.6;
    }
    .calm :is(.spark, .ripple) {
      display: none;
    }
    @media (prefers-reduced-motion: reduce) {
      svg,
      svg * {
        animation: none !important;
      }
      .section.answer .glow {
        opacity: 0.6;
      }
      .spark,
      .ripple {
        display: none;
      }
    }
  `,
  host: { '[class.yours]': "phase() === 'yours'", '[style.--goal]': 'light()' },
  template: `
    <svg
      viewBox="0 0 600 600"
      role="group"
      aria-label="Star chart"
      [class]="phase()"
      [class.playing]="phase() !== 'choose'"
      [class.calm]="calm()"
    >
      <defs>
        <radialGradient id="shaping-halo">
          <stop offset="0" [attr.stop-color]="light()" stop-opacity=".6" />
          <stop offset=".4" [attr.stop-color]="light()" stop-opacity=".2" />
          <stop offset="1" [attr.stop-color]="light()" stop-opacity="0" />
        </radialGradient>
        @for (section of wheel; track section.id) {
          @let color = phase() === 'over' && section.id === wrong() ? '#ff8a70' : section.light;
          <!-- In the units of the chart, so that the light comes from the sun in the middle. -->
          <radialGradient
            [attr.id]="'shaping-glow-' + section.id"
            gradientUnits="userSpaceOnUse"
            [attr.cx]="section.at.x"
            [attr.cy]="section.at.y"
            r="96"
          >
            <stop offset="0" stop-color="#ffffff" stop-opacity=".85" />
            <stop offset=".28" [attr.stop-color]="color" stop-opacity=".78" />
            <stop offset="1" [attr.stop-color]="color" stop-opacity=".28" />
          </radialGradient>
          <radialGradient
            [attr.id]="'shaping-beam-' + section.id"
            gradientUnits="userSpaceOnUse"
            [attr.cx]="middle"
            [attr.cy]="middle"
            r="170"
          >
            <stop offset=".1" [attr.stop-color]="color" stop-opacity="0" />
            <stop offset="1" [attr.stop-color]="color" stop-opacity=".42" />
          </radialGradient>
        }
      </defs>

      @for (star of loose; track $index) {
        <circle
          class="loose"
          [attr.cx]="star.x"
          [attr.cy]="star.y"
          [attr.r]="star.size"
          [style.animation-delay.s]="-star.wait"
        />
      }
      <circle
        class="halo"
        [attr.cx]="middle"
        [attr.cy]="middle"
        r="150"
        fill="url(#shaping-halo)"
      />
      <g class="gold">
        <circle [attr.cx]="middle" [attr.cy]="middle" r="292" stroke-width="1.5" />
        <circle [attr.cx]="middle" [attr.cy]="middle" r="284" />
        <circle [attr.cx]="middle" [attr.cy]="middle" r="248" stroke-width="1.5" />
        <circle [attr.cx]="middle" [attr.cy]="middle" r="170" />
        <circle [attr.cx]="middle" [attr.cy]="middle" r="166" stroke-width=".6" />
        <circle [attr.cx]="middle" [attr.cy]="middle" r="74" stroke-width="1.2" />
        <circle [attr.cx]="middle" cy="262" r="128" stroke-dasharray="2 7" stroke-opacity=".25" />
        <circle cx="336" cy="318" r="126" stroke-width=".8" stroke-opacity=".25" />
        <path class="dial" [attr.d]="dial" />
        <path [attr.d]="dividers" />
        <path class="rays" [attr.d]="rays" />
      </g>
      <circle class="sun" [attr.cx]="middle" [attr.cy]="middle" r="20" stroke-width="1.5" />

      @for (section of wheel; track section.id) {
        <g
          class="section"
          role="button"
          [attr.tabindex]="phase() === 'yours' ? 0 : -1"
          [attr.aria-label]="section.name"
          [attr.aria-disabled]="phase() !== 'yours'"
          [class.lit]="lit() === section.id"
          [class.wrong]="phase() === 'over' && wrong() === section.id"
          [class.answer]="phase() === 'over' && answer() === section.id"
          [style.--light]="section.light"
          (pointerdown)="press(section, $event)"
          (keydown.enter)="press(section, $event)"
          (keydown.space)="press(section, $event)"
        >
          <path
            class="beam"
            [attr.d]="section.beam"
            [attr.fill]="'url(#shaping-beam-' + section.id + ')'"
          />
          <path
            class="glow"
            [attr.d]="section.glow"
            [attr.fill]="'url(#shaping-glow-' + section.id + ')'"
          />
          <path class="edge" [attr.d]="section.glow" />
          <g class="stars">
            <path [attr.d]="section.lines" stroke-width="1.4" />
            @for (star of section.stars; track $index) {
              <circle [attr.cx]="star.x" [attr.cy]="star.y" [attr.r]="star.size * 1.5" />
            }
          </g>
          <text class="number" [attr.x]="section.number.x" [attr.y]="section.number.y">
            {{ section.id + 1 }}
          </text>
          <path class="tap" [attr.d]="section.tap" />
        </g>
      }

      @for (pearl of pearlsOf(length()); track $index) {
        <circle
          class="pearl"
          [class.full]="$index < filled()"
          [attr.cx]="pearl.x"
          [attr.cy]="pearl.y"
          [attr.r]="pearl.size"
        />
      }
      @if (phase() !== 'choose') {
        <text class="label" x="300" y="274">Round</text>
        <text class="count" x="300" y="329">{{ round() }}</text>
      }
      <circle class="wave" [attr.cx]="middle" [attr.cy]="middle" r="288" stroke-width="5" />
      <circle class="wave" [attr.cx]="middle" [attr.cy]="middle" r="288" stroke-width="2" />
      @for (burst of bursts(); track burst.key) {
        @let from = wheel[burst.section];
        <g [style.--light]="from.light">
          <circle
            class="ripple"
            [attr.cx]="from.at.x"
            [attr.cy]="from.at.y"
            r="48"
            stroke-width="3"
          />
          @for (spark of sparks; track $index) {
            <circle
              class="spark"
              [attr.cx]="from.at.x + spark.x"
              [attr.cy]="from.at.y + spark.y"
              r="3.2"
              [style.--to-x.px]="middle - from.at.x - spark.x"
              [style.--to-y.px]="middle - from.at.y - spark.y"
              [style.animation-delay.s]="spark.wait"
            />
          }
        </g>
      }
    </svg>
  `,
})
export class StarWheel {
  readonly phase = input.required<WheelPhase>();
  /** The colour of the path that the player has chosen. */
  readonly light = input.required<string>();
  /** The section that is lit now, and after a mistake the wrong one and the right one. */
  readonly lit = input<number | null>(null);
  readonly wrong = input<number | null>(null);
  readonly answer = input<number | null>(null);
  readonly round = input(1);
  /** How long the pattern is, and how much of it has been shown or repeated. */
  readonly length = input(0);
  readonly filled = input(0);
  readonly bursts = input<Burst[]>([]);
  /** Whether the player has switched moving effects off. */
  readonly calm = input(false);
  readonly pressed = output<number>();

  protected readonly wheel = WHEEL;
  protected readonly loose = LOOSE_STARS;
  protected readonly middle = MIDDLE;
  protected readonly dial = DIAL;
  protected readonly dividers = DIVIDERS;
  protected readonly rays = SUN_RAYS;
  protected readonly sparks = SPARKS;

  protected pearlsOf(count: number) {
    // They get smaller once there are so many that they would touch.
    const size = Math.min(7, (Math.PI * PEARLS_AT) / Math.max(1, count) / 1.4);
    return Array.from({ length: count }, (_, index) => ({
      ...pointAt((index * 360) / count, PEARLS_AT),
      size,
    }));
  }

  protected press({ id }: Section, event: Event): void {
    // The right mouse button opens a menu, and isn't an answer. Neither is a key that is held down.
    if (event instanceof MouseEvent && event.button > 0) return;
    if (event instanceof KeyboardEvent && event.repeat) return;
    if (event instanceof KeyboardEvent) event.preventDefault();
    this.pressed.emit(id);
  }
}
