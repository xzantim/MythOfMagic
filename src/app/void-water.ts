import { Component, computed, input } from '@angular/core';

/** Numbers that look like chance, but are the same every time, so that the stars stay where they are. */
function scatter(count: number, seed: number): number[][] {
  let state = seed;
  const next = () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647;
  return Array.from({ length: count }, () => [next(), next(), next()]);
}

const WIDTH = 1_600;
/** Where the sky ends and the water begins, in pixels from the top. */
const HORIZON = 132;

const STARS = scatter(150, 7).map(([x, y, size]) => ({
  x: Math.round(x * WIDTH),
  y: Math.round(y * y * (HORIZON - 14)) + 4,
  r: 0.4 + size * size * 1.3,
}));
/** Lamps that are a very long way out. */
const LAMPS = scatter(15, 41).map(([x, , size]) => ({
  x: Math.round(x * WIDTH),
  r: 0.7 + size * 1.1,
}));
/** The light on the water: short strokes that get longer as they come closer. */
const RIPPLES = scatter(150, 23).map(([x, y, size]) => {
  const near = y * y;
  const long = 8 + near * 60 + size * 16;
  return {
    d: `M${Math.round(x * WIDTH)} ${Math.round(HORIZON + 4 + near * 170)}h${Math.round(long)}`,
    width: 0.6 + near * 1.4,
    opacity: 0.08 + size * 0.2,
  };
});

/** The ring that the player draws on the page. It stays open at the top. */
const RING = 'M794 259.500a15 5.500 0 1 0 10-.3';
/** How long it takes to draw. The ritual lasts a little longer, so that the ring can glow for a moment. */
const RING_SECONDS = 1.6;
const RITE_SECONDS = 2;
/** The strokes of the ring: a soft glow, and then the line itself. */
const RING_STROKES = [
  { colour: '#ff2a1a', width: 13, opacity: 0.1 },
  { colour: '#ff2a1a', width: 9.5, opacity: 0.14 },
  { colour: '#ff2a1a', width: 6.5, opacity: 0.2 },
  { colour: '#ff3b24', width: 4, opacity: 0.4 },
  { colour: '#c80f12', width: 1.9, opacity: 1 },
];
/** Sparks that come off the ring right where it is being drawn, and rise into the dark. */
const SPARKS = scatter(54, 97).map(([side, high, size], index, { length }) => {
  // The line starts and stops gently (ease-in-out), so work out when it gets to each place.
  const t = (index + 0.5) / length;
  const time = 3 * (1 - t) ** 2 * t * 0.42 + 3 * (1 - t) * t ** 2 * 0.58 + t ** 3;
  const share = 3 * (1 - t) * t ** 2 + t ** 3;
  // It goes round to the left, from just before the top to just after it.
  const angle = -1.91 - share * (2 * Math.PI - 0.68);
  const delay = time * RING_SECONDS;
  return {
    x: 799 + 15 * Math.cos(angle),
    y: 264.7 + 5.5 * Math.sin(angle),
    r: 0.6 + size * 0.8,
    colour: ['#ffd9a0', '#ff8a4a', '#ff4a30'][index % 3],
    sideways: `${Math.round((side - 0.5) * 44)}px`,
    up: `${-Math.round(12 + high * 42)}px`,
    delay,
    // All of them are gone by the end of the ritual.
    seconds: Math.min(0.6 + size * 0.4, RITE_SECONDS - delay),
  };
});

/**
 * The night past the player's doorstep: the sky, the water, and the step with a lamp and a page on it.
 * The boats go in between, as its content.
 */
@Component({
  selector: 'app-void-water',
  host: {
    '[style.--glow]': 'glow()',
    '[class.rite]': 'isRite()',
    '[class.unlit]': 'isLampOut()',
    '[class.dawn]': 'isDawn()',
    '[class.chosen]': 'isChosen()',
    'aria-hidden': 'true',
  },
  styles: `
    :host {
      display: block;
      position: relative;
      height: 312px;
      overflow: hidden;
      border-radius: var(--radius);
      background: #050b14;
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--glow) 35%, var(--line)),
        0 10px 30px #0008;
      isolation: isolate;
    }
    .sky,
    .water,
    .light,
    .morning,
    .edge {
      position: absolute;
      inset: 0;
    }
    .sky {
      bottom: auto;
      height: 132px;
      overflow: hidden;
      background:
        radial-gradient(ellipse 60% 70% at 22% 20%, #33407a55, transparent),
        radial-gradient(ellipse 50% 60% at 78% 35%, #4d2f6e44, transparent),
        linear-gradient(#050a16, #101d3a 60%, #2a3f68);
    }
    .water {
      top: 132px;
      background: linear-gradient(#22365a, #0d1c33 22%, #050d18);
    }
    svg {
      position: absolute;
      left: 50%;
      top: 0;
      width: 1600px;
      height: 312px;
      margin-left: -800px;
    }
    .mist {
      position: absolute;
      left: -10%;
      width: 120%;
      top: 108px;
      height: 48px;
      background: radial-gradient(ellipse 50% 50%, #9db7e033, transparent);
      animation: drift 16s ease-in-out infinite;
    }
    .light {
      background:
        radial-gradient(ellipse 46% 60% at 50% 45%, var(--glow), transparent),
        radial-gradient(ellipse 90% 90% at 50% 60%, var(--glow), transparent 75%);
      mix-blend-mode: screen;
      transition: opacity 0.5s;
    }
    .path {
      transition: opacity 0.6s;
    }
    .morning {
      background: linear-gradient(#5a3a6a, #d9774f 26%, #ffc46b 42%, #c9752f 43%, #4a2a2c);
      opacity: 0;
      transition: opacity 2.4s;
    }
    .sun {
      position: absolute;
      left: 50%;
      top: 132px;
      width: 260px;
      height: 260px;
      margin-left: -130px;
      border-radius: 50%;
      background: radial-gradient(#fffdf0 0 24%, #ffe07a 30%, #ff9d3c88 48%, transparent 70%);
      transition: transform 2.8s cubic-bezier(0.2, 0.7, 0.3, 1);
    }
    :host(.dawn) .morning {
      opacity: 0.9;
    }
    :host(.dawn) .sun {
      transform: translateY(-150px);
    }
    .twinkle {
      animation: twinkle 3.6s ease-in-out infinite;
    }
    .shimmer {
      animation: drift 9s ease-in-out infinite;
    }
    .ripple {
      fill: none;
      stroke: var(--glow);
      stroke-width: 1.5;
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
    }
    :host(.chosen) .ripple {
      animation: spread 3.6s ease-out infinite;
    }
    .edge {
      background:
        linear-gradient(90deg, #050b14, transparent 16%, transparent 84%, #050b14),
        linear-gradient(transparent 72%, #03070dcc);
      pointer-events: none;
    }
    /* After the ritual the ring fades together with the page, and only then goes back to the start. */
    .ring,
    .tip {
      opacity: 0;
      transition:
        opacity 0.9s,
        stroke-dashoffset 0s 0.9s;
    }
    .ring {
      stroke-dasharray: 100;
      stroke-dashoffset: 100;
    }
    /* The white-hot point where the line is being drawn. */
    .tip {
      stroke-dasharray: 1 200;
      stroke-dashoffset: 0;
    }
    :host(.rite) .ring,
    :host(.rite) .tip {
      opacity: 1;
      stroke-dashoffset: 0;
      transition: stroke-dashoffset 1.6s ease-in-out;
    }
    :host(.rite) .tip {
      stroke-dashoffset: -99;
    }
    /* Red light on the stone around the page. */
    .embers {
      opacity: 0;
      transition: opacity 0.9s;
    }
    :host(.rite) .embers {
      opacity: 1;
      transition-duration: 1.6s;
    }
    .spark {
      opacity: 0;
    }
    :host(.rite) .spark {
      animation: fly 1s ease-out;
    }
    .flame {
      transform-box: fill-box;
      transform-origin: 50% 100%;
      transition: transform 1.2s;
    }
    .lamplight {
      transition: opacity 0.5s;
    }
    :host(.unlit) .lamplight {
      opacity: 0;
    }
    .page {
      transition: opacity 0.9s;
    }
    @keyframes fly {
      0% {
        opacity: 1;
      }
      60% {
        opacity: 0.8;
      }
      100% {
        opacity: 0;
        transform: translate(var(--sideways), var(--up));
      }
    }
    @keyframes twinkle {
      50% {
        opacity: 0.25;
      }
    }
    @keyframes drift {
      50% {
        translate: 22px 0;
      }
    }
    @keyframes spread {
      0% {
        opacity: 0.9;
        transform: scale(0.3);
      }
      100% {
        opacity: 0;
        transform: scale(1.5);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        animation: none !important;
        transition: none !important;
      }
    }
  `,
  template: `
    <div class="sky">
      <svg viewBox="0 0 1600 312">
        @for (star of stars; track $index) {
          <circle
            fill="#e8eeff"
            [class.twinkle]="$index % 5 === 0"
            [style.animation-delay.s]="$index * -0.37"
            [attr.cx]="star.x"
            [attr.cy]="star.y"
            [attr.r]="star.r"
            [attr.opacity]="0.35 + star.r * 0.35"
          />
        }
      </svg>
    </div>
    <div class="water"></div>
    <div class="morning"><div class="sun"></div></div>
    <svg viewBox="0 0 1600 312">
      @for (lamp of lamps; track $index) {
        <circle [attr.cx]="lamp.x" cy="130" [attr.r]="lamp.r * 4" fill="#ffcf7a" opacity=".14" />
        <circle [attr.cx]="lamp.x" cy="130" [attr.r]="lamp.r" fill="#ffe3a8" />
        <path
          [attr.d]="'M' + lamp.x + ' 135v' + (8 + lamp.r * 8)"
          stroke="#ffcf7a"
          stroke-opacity=".3"
          stroke-width="1.6"
        />
      }
      <g class="shimmer" stroke="#a8c4f0" stroke-linecap="round">
        @for (ripple of ripples; track $index) {
          <path
            [attr.d]="ripple.d"
            [attr.stroke-width]="ripple.width"
            [attr.stroke-opacity]="ripple.opacity"
          />
        }
      </g>
    </svg>
    <div class="light" [style.opacity]="light()"></div>
    <div class="mist"></div>
    <svg viewBox="0 0 1600 312">
      @for (delay of [0, -1.2, -2.4]; track delay) {
        <ellipse
          class="ripple"
          cx="800"
          cy="198"
          rx="150"
          ry="24"
          [style.animation-delay.s]="delay"
        />
      }
    </svg>
    <ng-content />
    <div class="edge"></div>
    <svg viewBox="0 0 1600 312">
      <defs>
        <linearGradient id="void-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7c8a9a" />
          <stop offset="1" stop-color="#3c4856" />
        </linearGradient>
        <radialGradient id="void-lantern">
          <stop offset="0" stop-color="#ffd27a" stop-opacity=".75" />
          <stop offset="1" stop-color="#ff9d3c" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="void-embers">
          <stop offset="0" stop-color="#ff2a1a" stop-opacity=".7" />
          <stop offset="1" stop-color="#ff2a1a" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- The step: slabs of worn stone, with a front edge. -->
      <path d="M640 276l26-22h268l26 22z" fill="url(#void-stone)" />
      <path d="M636 276h328v36H636z" fill="#2c3642" />
      <path d="M636 276h328" stroke="#a9b8c8" stroke-opacity=".6" stroke-width="1.5" />
      <path
        d="M748 254l-8 22v36M858 254l10 22v36M672 268l22-3M890 263l20 4M774 304l24 2"
        fill="none"
        stroke="#1a222c"
        stroke-opacity=".7"
      />
      <path d="M640 277q12 9 26 1t24 2 20-3z" fill="#40593f" />
      <!-- An almanac, and the page that has come loose from it. -->
      <path d="M690 271l8-13h42l-6 13z" fill="#7d3b34" />
      <path d="M690 271h44v4h-43z" fill="#ecdcb4" />
      <path d="M690 275h44v2h-45z" fill="#5c2823" />
      <path d="M703 262h28M701 265h20" stroke="#f4bd58" stroke-opacity=".7" />
      <ellipse class="embers" cx="799" cy="264" rx="95" ry="42" fill="url(#void-embers)" />
      <g class="page" [style.opacity]="hasPage() ? 1 : 0">
        <path d="M762 273l9-16h58l9 16z" fill="#fff6df" />
        <path
          d="M775 260h14m24 0h12M771 266h10m38 0h12"
          stroke="#4a3f2c"
          stroke-opacity=".4"
          stroke-width=".9"
        />
        @for (stroke of ringStrokes; track $index) {
          <path
            class="ring"
            pathLength="100"
            fill="none"
            [attr.d]="ring"
            [attr.stroke]="stroke.colour"
            [attr.stroke-opacity]="stroke.opacity"
            [attr.stroke-width]="stroke.width"
          />
        }
        <path
          class="tip"
          pathLength="100"
          fill="none"
          stroke="#fff3d0"
          stroke-width="3.4"
          stroke-linecap="round"
          [attr.d]="ring"
        />
      </g>
      @for (spark of sparks; track $index) {
        <circle
          class="spark"
          [attr.cx]="spark.x"
          [attr.cy]="spark.y"
          [attr.r]="spark.r"
          [attr.fill]="spark.colour"
          [style.--sideways]="spark.sideways"
          [style.--up]="spark.up"
          [style.animation-delay.s]="spark.delay"
          [style.animation-duration.s]="spark.seconds"
        />
      }
      <!-- The lamp. -->
      <circle class="lamplight" cx="893" cy="246" r="62" fill="url(#void-lantern)" />
      <path d="M884 222a9 10 0 0 1 18 0" fill="none" stroke="#c9864a" stroke-width="2" />
      <path d="M880 230l6-8h14l6 8z" fill="#8f4a2c" />
      <path d="M882 230h22v32h-22z" fill="#2a1c12" />
      <path class="lamplight" d="M882 230h22v32h-22z" fill="#ffcf6b" fill-opacity=".45" />
      <path
        class="flame lamplight"
        d="M893 259c-8-5-5-12 0-20 5 8 8 15 0 20z"
        fill="#ffe7a0"
        stroke="#f4902b"
        [style.transform]="lean()"
      />
      <path d="M882 230v32M904 230v32M893 230v5" stroke="#cf7a4b" stroke-width="2" />
      <path d="M878 262h30v5h-30z" fill="#a85a34" />
    </svg>
  `,
})
export class VoidWater {
  /** The colour of the light, and how much of the night it fills. */
  readonly glow = input.required<string>();
  readonly light = input.required<number>();
  readonly isRite = input(false);
  readonly isLampOut = input(false);
  readonly isDawn = input(false);
  /** Whether one of the boats has stopped at the step. */
  readonly isChosen = input(false);
  readonly hasPage = input(true);
  /** How many times the player has called today. The flame leans further towards the dark each time. */
  readonly asked = input(0);
  protected readonly lean = computed(() => `skewX(${Math.min(this.asked(), 6) * -7}deg)`);
  protected readonly ring = RING;
  protected readonly ringStrokes = RING_STROKES;
  protected readonly sparks = SPARKS;
  protected readonly stars = STARS;
  protected readonly lamps = LAMPS;
  protected readonly ripples = RIPPLES;
}
