import { Component, computed, input } from '@angular/core';
import { Tab } from './tab-icon';

/**
 * What stands on the hills behind the title, for each tab, on a grid of 400 by 64 where the ground
 * is at 56. On a phone the title is on the left and the buttons are on the right, so everything is
 * between 165 and 260. `shape` is filled in, `lines` are only drawn, and `light` is what glows.
 */
interface Place {
  /** The colour of the sky, and of the light on the rest of the page. */
  colour: string;
  shape: string;
  lines: string;
  light: string;
}

// The Character, Log and Settings screens share a quiet hill.
const HILL: Place = {
  colour: '#5d83a8',
  shape: 'M196 58V38l3-2V26l5-6 5 6v10l3 2v20z',
  lines: 'M226 58V46M222 50l4-4 4 4M222 45l4-4 4 4',
  light: 'M202 28h4v6h-4z',
};

const PLACES: Record<Tab, Place> = {
  // The house with the kiln beside it, and the green hump behind.
  Story: {
    colour: '#c9803f',
    shape:
      'M168 58c12-22 40-22 52 0zM196 58V38l-4 0 16-14 16 14h-4v20zM214 24h5v8h-5zM232 58c0-20 3-26 8-28v-8h6v8c5 2 8 8 8 28z',
    lines: 'M172 44v-10M190 42V34M172 36q9 4 18 0M243 18q-4-4 0-8t0-6',
    light: 'M201 42h6v6h-6zM211 42h6v6h-6zM238 58v-8a5 5 0 0 1 10 0v8z',
  },
  // A ring of standing stones, with wisps over it.
  Magic: {
    colour: '#6a7df0',
    shape:
      'M166 58l2-20 8-2 2 22zM184 58l1-30 9-3 3 33zM190 28l28-3 1 5-28 3zM210 58l2-32 9 1 1 31zM228 58l1-24 8 2 2 22zM246 58l1-15 7 1 2 14z',
    lines: '',
    light:
      'M181 20a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0zM201 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0zM226 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM242 30a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0zM208 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z',
  },
  // The edge of the woods, with a lamp left hanging.
  Gather: {
    colour: '#58a05c',
    shape:
      'M172 58v-8h-9l7-9h-4l7-10h-3l6-12 6 12h-3l7 10h-4l7 9h-9v8zM196 58V46h-10l8-12h-5l8-12h-4l7-16 7 16h-4l8 12h-5l8 12h-10v12zM234 58v-8h-9l7-9h-4l7-10h-3l6-12 6 12h-3l7 10h-4l7 9h-9v8zM256 58v-6h-6l8-14 8 14h-6v6z',
    lines: 'M220 58V38h7v4',
    light: 'M225 42h4v6h-4z',
  },
  // A smithy, with its fire going.
  Crafting: {
    colour: '#9468c4',
    shape:
      'M176 58V38l-6 0 26-18 26 18h-6v20zM202 12h8v16h-8zM228 48h22c-1 4-4 5-7 5l1 5h-10l1-5c-4 0-6-2-7-5z',
    lines: 'M206 8q-4-3 0-6M240 46l8-12M244 31l8 5',
    light:
      'M188 58V46a8 8 0 0 1 16 0v12zM206 12a1.5 1.5 0 1 0 3 0zM234 42l2 2-2 2-2-2zM229 37l1.5 1.5-1.5 1.5-1.5-1.5z',
  },
  // What is left of a temple, with a lantern in the arch and a spade in the ground.
  Explore: {
    colour: '#a8943a',
    shape:
      'M170 58V26h-3v-5h14v5h-3v32zM187 58V41l3-3 2 3 3-2v19zM202 58V22h-3v-6h40v6h-3v36h-8V37a9 9 0 0 0-18 0v21zM242 58c3-9 20-9 24 0z',
    lines: 'M219 28v11M254 52V32M250 32h8',
    light: 'M217 39h4v7h-4z',
  },
  // Towers and roofs of all sizes.
  Buildings: {
    colour: '#c4653f',
    shape:
      'M166 58V40l8-8 8 8v18zM184 58V26h-2v-6h4v3h3v-3h4v3h3v-3h4v6h-2v32zM202 58V44l9-8 9 8v14zM222 58V24l8-18 8 18v34zM240 58V42h16v16zM238 42l10-9 10 9z',
    lines: 'M230 6V1M174 32v-5',
    light:
      'M171 44h5v5h-5zM189 32h4v6h-4zM208 46h5v6h-5zM228 26h4v7h-4zM228 40h4v5h-4zM245 47h5v5h-5z',
  },
  // A tent with its lamp lit, and a suit of armour and a spear beside it.
  Equipment: {
    colour: '#b5567a',
    shape:
      'M168 58l5-23-5-2 27-21 27 21-5 2 5 23zM235 24c0-10 14-10 14 0v5h-14zM230 31h24l-3 9-3 12h-12l-3-12zM240 52h4v6h-4zM259 6l3 7h-6z',
    lines: 'M195 12V2l10 3-10 3M259 58V12M242 33v16',
    light: 'M195 32l8 26h-16zM237 23h10v2h-10z',
  },
  // An observatory, for looking things up.
  Research: {
    colour: '#3f9f9c',
    shape:
      'M180 58V36h52v22zM184 35a22 20 0 0 1 18-20l2 16 8-15a22 20 0 0 1 16 19zM208 18L228 2l5 5-20 17zM170 58v-8h72v8z',
    lines: 'M180 36h52',
    light:
      'M200 58V46a6 6 0 0 1 12 0v12zM170 14l1.5 3.5L175 19l-3.5 1.5L170 24l-1.5-3.5L165 19l3.5-1.5zM248 18l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z',
  },
  Character: HILL,
  Log: HILL,
  Settings: HILL,
};

/** A fir tree that stands at a point, for the woods on the hills. */
const fir = (x: number, y: number, size: number): string =>
  // Three layers of branches, each wider than the one above.
  [0.1, 0.38, 0.66]
    .map(
      (from, layer) =>
        `M${x} ${(y - size * (1 - from)).toFixed(1)}l${(size * (0.13 + layer * 0.06)).toFixed(1)} ${(size * 0.36).toFixed(1)}h${(-size * (0.26 + layer * 0.12)).toFixed(1)}z`,
    )
    .join('') + `M${x - 0.4} ${y - size}h.8l.6 ${size}h-2z`;

/** Groups of firs on the hills to the left and right, which only a wide screen shows. */
const WOODS = [
  -860, -750, -640, -470, -330, -205, -90, 20, 330, 470, 560, 690, 800, 930, 1060, 1190,
]
  .flatMap((start, group) =>
    Array.from({ length: 5 + (group % 4) }, (_, index) =>
      fir(start + index * 9, 58, 14 + ((index * 7 + group * 5) % 13)),
    ),
  )
  .join('');

/** Blades of grass on the nearest hill, each a little different from the last. */
const GRASS = Array.from({ length: 366 }, (_, index) => {
  const x = -900 + index * 6 + ((index * 7) % 5);
  const high = 4.5 + ((index * 5) % 4);
  const lean = ((index * 3) % 7) - 3;
  return `M${x} 58q${lean / 4}-${high / 2} ${lean}-${high} 0 ${high / 2} ${1 - lean} ${high}z`;
}).join('');

/** The colour of a tab. The whole page takes some of it. */
export const placeColour = (tab: Tab): string => PLACES[tab].colour;

/** The night behind the title. It shows a different place for each tab. */
@Component({
  selector: 'app-place-scene',
  styles: `
    :host {
      display: block;
      background:
        radial-gradient(circle at 12% 30%, #fff 0 0.75px, transparent 1.25px) 0 0 / 97px 41px,
        radial-gradient(circle at 70% 60%, #ffffffb3 0 0.5px, transparent 1px) 0 0 / 61px 29px,
        linear-gradient(
          color-mix(in srgb, var(--place) 20%, #080f1c),
          color-mix(in srgb, var(--place) 62%, #0d1630) 45%,
          color-mix(in srgb, var(--place) 78%, #ffb76b) 88%
        );
      transition: background-color 0.4s;
      overflow: hidden;
    }
    svg {
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 25rem;
      height: 4rem;
      translate: -50% 0;
      overflow: visible;
      stroke-linecap: round;
    }
    /* On a phone it is a little smaller, so that it fits between the title and the buttons. */
    @media (max-width: 600px) {
      svg {
        width: 340px;
        height: 54.4px;
        translate: -50.5% 0;
      }
    }
    /* Three rows of hills. The further away, the more of the evening light is on them. */
    .furthest {
      fill: color-mix(in srgb, var(--place) 66%, #2b2a4a);
    }
    .far {
      fill: color-mix(in srgb, var(--place) 36%, #0d1528);
    }
    .woods {
      fill: color-mix(in srgb, var(--place) 22%, #0a1220);
    }
    .mist {
      fill: url(#mist);
    }
    .moon {
      fill: #fff3d6;
      filter: drop-shadow(0 0 5px #fff3d6) drop-shadow(0 0 16px #ffe3a899);
    }
    /* Now and then a star falls. */
    .falling {
      stroke: url(#falling);
      stroke-width: 1.5;
      animation: fall 17s linear infinite;
    }
    @keyframes fall {
      0%,
      92% {
        opacity: 0;
        transform: translate(60px, -30px);
      }
      94% {
        opacity: 1;
      }
      98%,
      100% {
        opacity: 0;
        transform: translate(-90px, 45px);
      }
    }
    /* There is only room for these beside a wide game. */
    @media (max-width: 1100px) {
      .moon {
        display: none;
      }
    }
    /* The moon is on the upper left, so a thin edge of everything catches its light. */
    .edge {
      fill: color-mix(in srgb, var(--place) 55%, #fff0cc);
      opacity: 0.7;
    }
    .cloud {
      fill: color-mix(in srgb, var(--place) 40%, #e9e4f2);
      opacity: 0.12;
    }
    .pool {
      fill: url(#place-pool);
    }
    .near {
      fill: color-mix(in srgb, var(--place) 9%, #0a131c);
    }
    .lines {
      fill: none;
      stroke: color-mix(in srgb, var(--place) 9%, #0a131c);
      stroke-width: 1.5;
    }
    .light {
      fill: #ffdf95;
      filter: drop-shadow(0 0 4px var(--accent));
      animation: flicker 2.4s ease-in-out infinite alternate;
    }
    /* The new place comes up from behind the hill. */
    .arriving {
      animation: rise 0.45s ease-out;
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(14px);
      }
    }
    @keyframes flicker {
      to {
        opacity: 0.65;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .arriving,
      .light {
        animation: none;
      }
      .falling {
        display: none;
      }
    }
  `,
  template: `
    <svg viewBox="0 0 400 64" aria-hidden="true">
      <defs>
        <linearGradient id="mist" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#ffe9c9" stop-opacity="0.22" />
        </linearGradient>
        <linearGradient
          id="falling"
          gradientUnits="userSpaceOnUse"
          x1="250"
          y1="24"
          x2="298"
          y2="0"
        >
          <stop offset="0" stop-color="#fff" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <radialGradient id="place-pool">
          <stop offset="0" stop-color="#ffc261" stop-opacity="0.5" />
          <stop offset="1" stop-color="#ffc261" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path class="falling" d="M250 24L298 0" />
      <path class="moon" d="M290 2a13 13 0 1 0 13 20 15 15 0 0 1-13-20z" />
      <path
        class="cloud"
        d="M-840 14q90-9 190-3t150 0q-70 8-170 5t-170-2zM-420 24q80-8 170-3t160-1q-90 9-170 6t-160-2zM30 12q70-8 150-3t140 1q-60 7-140 4t-150-2zM120 21q60-5 110-2t90 1q-50 5-100 3t-100-2zM470 18q100-9 190-3t160 0q-80 8-180 5t-170-2zM900 26q80-7 160-3t140 0q-70 7-150 5t-150-2z"
      />
      <!-- The hills go from -900 to 1300. On a wider screen their mirror image goes on from there. -->
      <g id="place-hills">
        <path
          class="furthest"
          d="M-900 66V34l60-14 50 12 80-22 70 24 60-10 90 16 70-22 60 14 80-20 70 26 60-12 50 10 60-22 60 16 70-24 60 22 90-14 60 18 80-24 70 20 60-14 90 20 70-18 80 14v30z"
        />
        <path
          class="far"
          d="M-900 66V50q110-16 200-4q90-30 190 0t210-8 160 2 150-6 130 6 140-14 150 12 170-6 190 4 200-8 200 6q60 8 110 4v28z"
        />
        <path class="woods" [attr.d]="woods" />
        <path class="mist" d="M-900 34h2200v32h-2200z" />
      </g>
      <use href="#place-hills" transform="matrix(-1 0 0 1 -1800 0)" />
      <use href="#place-hills" transform="matrix(-1 0 0 1 2600 0)" />
      <!-- A list with one place in it: a new tab makes a new group, which starts the animation. -->
      @for (each of [place()]; track each) {
        <g class="arriving">
          <ellipse class="pool" cx="214" cy="57" rx="62" ry="13" />
          <path class="edge" transform="translate(-0.7 -0.6)" [attr.d]="each.shape" />
          <path class="near" [attr.d]="each.shape" />
          <path class="lines" [attr.d]="each.lines" />
          <path class="light" [attr.d]="each.light" />
        </g>
      }
      <g id="place-ground">
        <path
          class="near"
          d="M-900 70V57c120-6 240-6 360-2s220 4 340 0 240-1 400-1 240 3 360 1 240-5 360-1 240 3 380-1v17z"
        />
        <path class="near" [attr.d]="grass" />
      </g>
      <use href="#place-ground" transform="matrix(-1 0 0 1 -1800 0)" />
      <use href="#place-ground" transform="matrix(-1 0 0 1 2600 0)" />
    </svg>
  `,
  host: { '[style.--place]': 'place().colour' },
})
export class PlaceScene {
  protected readonly woods = WOODS;
  protected readonly grass = GRASS;
  readonly tab = input.required<Tab>();
  protected readonly place = computed(() => PLACES[this.tab()]);
}
