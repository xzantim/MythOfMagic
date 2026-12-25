import { Component, computed, inject, input } from '@angular/core';
import { EggService } from './egg.service';
import { FamiliarService } from './familiar.service';
import { Item, ItemLineId } from './game.data';
import { dot } from './night-scene';
import { Drawing, PictureComponent } from './picture';
import { Part, pictureOf } from './pictures.data';
import { WakingService } from './waking.service';

/** What the player wears until they have made something: undyed wool. */
const WOOL = '#6d7c8f';

const ROBE = 'M84 86C70 90 65 100 61 122L51 207q49 12 98 0L139 122C135 100 130 90 116 86z';
const ROBE_SHADE = 'M104 86h12c14 4 19 14 23 36l10 85q-22 5-43 6 6-64-2-127z';
/** The left arm holds what is in the hand, and the right one holds up a light. */
const SLEEVES =
  'M75 93C59 104 47 120 42 138l13 6c5-12 13-20 24-28zM125 93c17 10 28 26 32 42l-13 6c-5-12-12-19-23-25z';
const COWL = 'M100 40c-19 2-27 20-24 45 7 9 41 9 48 0 3-25-5-43-24-45z';
const COWL_SHADE = 'M102 40c17 3 24 21 22 45-3 4-10 6-17 7 8-15 6-38-5-52z';
const FACE = 'M100 51c-11 1-15 13-13 27 5 8 21 8 26 0 2-14-2-26-13-27z';
const EYES: Part = ['light', dot(94.5, 68, 1.8) + dot(105.5, 68, 1.8)];

const PLAIN_ROBE: Part[] = [
  ['tint', ROBE],
  ['dark', ROBE_SHADE],
];
const PLAIN_COWL: Part[] = [['tint', COWL], ['dark', COWL_SHADE], ['night', FACE], EYES];
const SHOES = 'M75 203h20v14H66q0-8 9-10zM125 203h-20v14h29q0-8-9-10z';
const SOLES: Part = ['bark', 'M65 216h31v4H65zM104 216h31v4h-31z'];

/** Rings go in the frame of the mirror, and everything else on the player. */
type WornLine = Exclude<ItemLineId, 'ring' | 'band' | 'signet'>;

/** Each kind of item as the player wears it, on a grid of 200 by 240 with the player in the middle. */
const WORN: Record<WornLine, Part[]> = {
  robe: [
    ...PLAIN_ROBE,
    ['light', 'M88 87l12 24 12-24-5-2-7 13-7-13zM98 111h4v99h-4z'],
    ['gold', 'M62 134q38 9 76 0l1 8q-39 9-78 0z'],
  ],
  apron: [
    ['light', 'M80 100h40l3 36 11 6-3 52q-31 7-62 0l-3-52 11-6z'],
    ['tint', 'M83 103h34l3 36 10 5-3 47q-27 6-54 0l-3-47 10-5z'],
    ['dark', 'M104 103h13l3 36 10 5-3 47q-9 2-19 3 2-46-4-91z'],
    ['light', 'M84 156h32v18H84z'],
    ['dark line', 'M100 156v18'],
  ],
  mantle: [
    [
      'dark',
      'M80 86C54 100 38 150 32 211q18-6 34-1C68 164 76 124 94 92zM120 86c26 14 42 64 48 125q-18-6-34-1-2-46-28-118z',
    ],
    [
      'tint',
      'M80 86C58 100 43 150 38 209q12-3 22 0C64 164 74 124 90 92zM120 86c20 14 33 60 38 122q-10-2-18 0-4-46-28-116z',
    ],
    ['light', 'M76 86q24-12 48 0l-6 10q-18 6-36 0z'],
    ['gold', dot(100, 94, 5)],
  ],
  hood: [
    ['tint', 'M101 30c-24 6-32 30-28 56 7 10 47 10 54 0 4-26-4-46-26-56z'],
    ['dark', 'M101 30c20 8 30 30 26 56-3 5-11 7-19 8 10-18 8-44-7-64z'],
    ['night', FACE],
    EYES,
    ['light line', 'M100 48c-13 2-18 16-15 31M100 48c13 2 18 16 15 31'],
    ['gold', dot(100, 91, 4)],
  ],
  circlet: [
    ['tint', 'M82 57q18-8 36 0v5q-18-8-36 0z'],
    ['light', 'M100 46l5 8-5 9-5-9z'],
  ],
  mask: [
    ['tint', 'M85 55q15-6 30 0c3 17-3 28-15 33-12-5-18-16-15-33z'],
    ['dark', 'M100 53q8 0 15 2c3 17-3 28-15 33z'],
    ['night', 'M88 65q6-4 10 1-5 5-10-1zM112 65q-6-4-10 1 5 5 10-1zM94 78q6 3 12 0-6 7-12 0z'],
    ['light line', 'M100 57v5'],
  ],
  crown: [
    ['dark', 'M79 52l-4-23 12 10 13-18 13 18 12-10-4 23q-21-8-42 0z'],
    ['tint', 'M79 52l-4-23 12 10 13-18v27q-11 0-21 4z'],
    ['light', 'M79 48q21-8 42 0v7q-21-8-42 0z'],
    ['gold', dot(75, 28, 3) + dot(125, 28, 3) + dot(100, 20, 3.5) + dot(100, 47, 3)],
  ],
  staff: [
    ['dark', 'M49 72h5v144h-5z'],
    ['tint', 'M48 72h4v144h-4z'],
    ['gold line', 'M51 78c-15-4-16-25 0-28 16 3 15 24 0 28'],
    ['light', dot(51, 64, 6.5)],
  ],
  crook: [
    ['tint', 'M48 216V66c0-12-16-12-16 0 0 5 6 5 6 0h5c0 13-16 13-16 0 0-18 26-18 26 0v150z'],
    ['gold', 'M46 88h9v3h-9zM46 95h9v3h-9z'],
    ['light', dot(40.5, 78, 3)],
  ],
  tools: [
    ['wood', 'M48 74h5v142h-5z'],
    ['dark', 'M24 86Q50 52 77 86 50 72 24 86z'],
    ['tint', 'M24 86Q48 54 64 70 44 68 24 86z'],
  ],
  boots: [['tint', SHOES], ['light', 'M75 203h20v4H75zM105 203h20v4h-20z'], SOLES],
  greaves: [
    ['tint', SHOES],
    ['light', 'M80 203h10v14H80zM110 203h10v14h-10z'],
    ['gold', 'M66 213h30v3H66zM104 213h30v3h-30z'],
    SOLES,
  ],
  sandals: [
    ['paper', SHOES],
    ['tint', 'M72 207h23v3H71zM68 212h27v3H67zM128 207h-23v3h24zM132 212h-27v3h28z'],
    ['light', 'M72 208q-12 0-16-9 9 0 18 5zM128 208q12 0 16-9-9 0-18 5z'],
    SOLES,
  ],
  amulet: [
    ['gold line', 'M85 90c2 11 8 16 15 19 7-3 13-8 15-19'],
    ['dark', dot(100, 116, 8.5)],
    ['tint', dot(100, 116, 6.5)],
    ['light', 'M100 110l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z'],
  ],
  talisman: [
    ['bark line', 'M86 90c4 9 9 13 14 16 5-3 10-7 14-16'],
    ['dark', 'M92 107h16l3 10-11 11-11-11z'],
    ['tint', 'M92 107h8v21l-11-11z'],
    ['gold', dot(100, 107, 2.5)],
  ],
  locket: [
    ['gold line', 'M85 90c2 11 8 14 15 17 7-3 13-6 15-17'],
    ['dark', 'M100 127c-8-5-11-9-10-13 1-6 8-6 10-1 2-5 9-5 10 1 1 4-2 8-10 13z'],
    ['tint', 'M100 127c-8-5-11-9-10-13 1-6 8-6 10-1z'],
  ],
};

/** The places for ten rings: small sockets round the top of the frame. */
const SOCKETS = Array.from({ length: 10 }, (_, index) => {
  const angle = Math.PI * (1 + (index + 0.5) / 10);
  return { x: 100 + 91 * Math.cos(angle), y: 97 + 91 * Math.sin(angle) };
});
const CIRCLES = 9;

/**
 * The player in the mirror, wearing what they have equipped. Every item has the colour of its
 * material. The circles that they have drawn for the Waking are behind them, their rings are in the
 * frame, and their familiars sit in front. The words beside it say the same, so it is only to look at.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-mirror',
  styles: `
    :host {
      position: relative;
      display: block;
      aspect-ratio: 200 / 240;
      flex: none;
    }
    svg,
    .layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    svg {
      overflow: visible;
    }
    .frame {
      fill: none;
      stroke: url(#mirror-gold);
      stroke-width: 7;
    }
    .edge {
      fill: none;
      stroke: #0a131c;
      stroke-width: 1;
      opacity: 0.6;
    }
    .halo {
      fill: none;
      stroke: var(--accent);
      opacity: 0.55;
    }
    .awake {
      fill: url(#mirror-light);
    }
    .shadow {
      fill: #060c13;
      opacity: 0.5;
    }
    .socket {
      fill: #0a131c;
      stroke: #8a6426;
      stroke-width: 1;
    }
    .gem {
      stroke: #fff6dd;
      stroke-width: 0.8;
    }
    .familiar {
      position: absolute;
      bottom: 5%;
      width: 25%;
      height: auto;
      aspect-ratio: 1;
      filter: drop-shadow(0 3px 5px #000000b3);
    }
    .first {
      right: 7%;
    }
    .second {
      left: 7%;
    }
  `,
  template: `
    <svg viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <linearGradient id="mirror-gold" x2="1" y2="1">
          <stop offset="0" stop-color="#ffe9b0" />
          <stop offset="0.5" stop-color="#c98f35" />
          <stop offset="1" stop-color="#7d571d" />
        </linearGradient>
        <radialGradient id="mirror-glass" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#3f6688" />
          <stop offset="0.55" stop-color="#1c3147" />
          <stop offset="1" stop-color="#0c1722" />
        </radialGradient>
        <radialGradient id="mirror-light">
          <stop offset="0" stop-color="#ffe3a0" stop-opacity="0.75" />
          <stop offset="1" stop-color="#f4bd58" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path fill="url(#mirror-glass)" [attr.d]="arch" />
      @if (waking.woken()) {
        <circle class="awake" cx="100" cy="72" r="70" />
      }
      @for (radius of halo(); track radius) {
        <circle class="halo" cx="100" cy="72" [attr.r]="radius" />
      }
      <ellipse class="shadow" cx="100" cy="216" rx="62" ry="8" />
    </svg>
    @for (layer of layers(); track $index) {
      <app-picture class="layer" box="0 0 200 240" [of]="layer" />
    }
    <svg viewBox="0 0 200 240" aria-hidden="true">
      <!-- The light in the player's hand. -->
      <circle cx="153" cy="126" r="20" fill="url(#mirror-light)" />
      <circle cx="153" cy="126" r="5" fill="#fff3d6" />
      <path class="frame" [attr.d]="arch" />
      <path class="edge" [attr.d]="arch" />
      @for (socket of sockets; track $index) {
        <circle class="socket" [attr.cx]="socket.x" [attr.cy]="socket.y" r="5.5" />
        @if (gems()[$index]; as gem) {
          <circle class="gem" [attr.cx]="socket.x" [attr.cy]="socket.y" r="4" [attr.fill]="gem" />
        }
      }
    </svg>
    @for (member of familiars.party(); track member.familiar.id) {
      <app-picture
        class="familiar"
        [class.first]="$first"
        [class.second]="!$first"
        [of]="eggs.look(member.familiar.id)"
      />
    }
  `,
})
export class Mirror {
  /** Everything that the player wears, with their rings. */
  readonly worn = input.required<Item[]>();
  protected readonly waking = inject(WakingService);
  protected readonly familiars = inject(FamiliarService);
  protected readonly eggs = inject(EggService);

  protected readonly arch = 'M9 97a91 91 0 0 1 182 0v128q0 9-9 9H18q-9 0-9-9z';
  protected readonly sockets = SOCKETS;
  protected readonly halo = computed(() =>
    Array.from({ length: Math.min(this.waking.drawn(), CIRCLES) }, (_, index) => 63 - 4 * index),
  );
  protected readonly gems = computed(() =>
    this.worn()
      .filter(({ slot }) => slot === 'finger')
      .map(({ id }) => pictureOf(id).tint),
  );

  /** From the back to the front. What isn't there is plain wool, or nothing at all. */
  protected readonly layers = computed<Drawing[]>(() => {
    const drawn = (slot: Item['slot']): Drawing | null => {
      const item = this.worn().find((each) => each.slot === slot);
      return item ? { tint: pictureOf(item.id).tint, parts: WORN[item.line as WornLine] } : null;
    };
    const plain = (parts: Part[]): Drawing => ({ tint: WOOL, parts });
    const body = this.worn().find(({ slot }) => slot === 'body');
    const cloth = body?.line === 'robe' ? pictureOf(body.id).tint : WOOL;
    return [
      drawn('feet') ?? plain([['bark', SHOES]]),
      ...(body?.line === 'robe' ? [] : [plain(PLAIN_ROBE)]),
      drawn('body'),
      drawn('hand'),
      {
        tint: cloth,
        parts: [
          ['tint', SLEEVES] as Part,
          ['paper', dot(50, 143, 5.5)] as Part,
          ['paper', dot(151, 141, 5.5)] as Part,
        ],
      },
      plain(PLAIN_COWL),
      drawn('charm'),
      drawn('head'),
    ].filter((layer) => layer !== null);
  });
}
