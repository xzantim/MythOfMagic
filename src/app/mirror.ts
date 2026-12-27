import { Component, computed, inject, input } from '@angular/core';
import { EggService } from './egg.service';
import { FamiliarService } from './familiar.service';
import { KEEPSAKE_LIGHT, keepsakeDrawings } from './keepsake-drawings.data';
import { KeepsakeService } from './keepsake.service';
import { Item, ItemLineId } from './game.data';
import { dot } from './night-scene';
import { Drawing, PictureComponent } from './picture';
import type { Finish } from './picture-paint';
import { leaf } from './picture-shapes';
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

const ARMS: Part[] = [
  ['tint', SLEEVES],
  ['dark fine', 'M68 104q-14 14-20 34M62 118q-6 8-9 18M132 104q14 14 19 34M138 118q6 8 9 18'],
  ['light', 'M41 135l16 7-2 5-16-7zM159 132l-16 7 2 5 16-7z'],
  // Two hands, with the fingers round what they hold.
  ['paper', 'M44 141q6-4 11 0l1 5-2 5q-5 2-9-1-3-4-1-9zM146 138q5-3 10 0 3 4 1 8-4 4-9 2l-3-4z'],
  ['bark hair', 'M46 144h8M45.5 146.5h8M46 149h7M148 141.5h7.5M147.5 144h8M148.5 146.5h6'],
];

/** Where the wool falls in folds, and where the moon is on them. */
const ROBE_FOLDS: Part[] = [
  [
    'dark fine',
    'M78 104q-9 30-15 103M90 112q-7 40-9 99M112 116q7 44 9 94M124 104q11 34 16 102M70 140q-4 30-9 66M97 130q-1 40-1 82',
  ],
  ['light hair', 'M80 104q-9 30-15 103M92 112q-7 40-9 99M114 116q7 44 9 94M126 106q11 34 15 98'],
];
const PLAIN_ROBE: Part[] = [
  ['tint', ROBE],
  ['dark', ROBE_SHADE],
  ...ROBE_FOLDS,
  ['bark', 'M62 133q38 9 76 0l1 6q-39 9-78 0z'],
  ['gold', dot(100, 139, 4)],
  ['bark', 'M96 142l-7 26 4 1 7-24zM102 142l6 20 4-1-6-20z'],
  ['light fine', 'M53 200q47 12 94 0'],
];
const PLAIN_COWL: Part[] = [
  ['tint', 'M72 82q28 14 56 0l5 12q-33 17-66 0z'],
  ['dark fine', 'M76 88q24 12 48 0M82 96q18 6 36 0'],
  ['tint', COWL],
  ['dark', COWL_SHADE],
  ['dark fine', 'M84 50q-5 14-3 32M116 50q5 14 3 32M92 44q-3 3-5 7M108 44q3 3 5 7'],
  ['night', FACE],
  EYES,
];
const SHOES = 'M75 203h20v14H66q0-8 9-10zM125 203h-20v14h29q0-8-9-10z';
const SOLES: Part = ['bark', 'M65 216h31v4H65zM104 216h31v4h-31z'];

/** Rings go in the frame of the mirror, and everything else on the player. */
type WornLine = Exclude<ItemLineId, 'ring' | 'band' | 'signet'>;

/** Each kind of item as the player wears it, on a grid of 200 by 240 with the player in the middle. */
const WORN: Record<WornLine, Part[]> = {
  robe: [
    ...PLAIN_ROBE,
    ['light', 'M88 87l12 24 12-24-5-2-7 13-7-13zM98 111h4v99h-4z'],
    ['light', 'M52 196q48 12 96 0l1.5 11q-49.5 12-99 0z'],
    [
      'gold hair',
      Array.from({ length: 13 }, (_, index) => {
        const [x, y] = [56 + index * 7.3, 203 + 3 * Math.sin((index / 12) * Math.PI)];
        return `M${x.toFixed(1)} ${y.toFixed(1)}l3-3.5 3 3.5-3 3.5z`;
      }).join(''),
    ],
    ['gold', 'M62 134q38 9 76 0l1 8q-39 9-78 0z'],
    ['bark hair', 'M64 138q36 8.5 72 0'],
    ['gold', dot(100, 142, 6)],
    ['tint', dot(100, 142, 3.5)],
  ],
  apron: [
    ['light', 'M80 100h40l3 36 11 6-3 52q-31 7-62 0l-3-52 11-6z'],
    ['tint', 'M83 103h34l3 36 10 5-3 47q-27 6-54 0l-3-47 10-5z'],
    ['dark', 'M104 103h13l3 36 10 5-3 47q-9 2-19 3 2-46-4-91z'],
    ['light', 'M84 156h32v18H84z'],
    ['dark line', 'M100 156v18'],
    ['dark fine', 'M80 128q-3 30-3 62M92 176q-1 10-1 18M108 176q1 10 1 18M120 128q3 30 3 62'],
    ['light hair', 'M85 158h13M102 158h13M85 171h13M102 171h13'],
    ['bark', leaf(92, 158, 12, 3, -8) + leaf(108, 158, 10, 3, 12)],
    ['leaf', leaf(89, 158, 9, 3, -28) + leaf(112, 158, 9, 3, 26)],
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
    [
      'dark fine',
      'M72 102q-22 38-26 100M80 104q-20 40-22 100M128 102q22 38 26 100M120 104q20 40 22 100',
    ],
    ['light hair', 'M74 102q-22 38-26 100M126 102q22 38 26 100'],
    ['gold hair', 'M36 203q9-2.5 18-.5M146 202.5q9-2 18 .5'],
    ['light', 'M76 86q24-12 48 0l-6 10q-18 6-36 0z'],
    ['paper hair', 'M80 88l2 5M86 85l2 7M92 84l1 8M100 84v8M108 84l-1 8M114 85l-2 7M120 88l-2 5'],
    ['gold', dot(100, 94, 5)],
  ],
  hood: [
    ['tint', 'M101 30c-24 6-32 30-28 56 7 10 47 10 54 0 4-26-4-46-26-56z'],
    ['dark', 'M101 30c20 8 30 30 26 56-3 5-11 7-19 8 10-18 8-44-7-64z'],
    ['night', FACE],
    EYES,
    ['dark fine', 'M90 38q-11 14-11 40M96 34q-14 8-18 26M110 38q11 14 11 40'],
    ['light line', 'M100 48c-13 2-18 16-15 31M100 48c13 2 18 16 15 31'],
    ['gold hair', 'M97 52c-9 3-12 14-10 26M103 52c9 3 12 14 10 26'],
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
    ['dark hair', 'M82 50q18-7 36 0M84 44l-2-8M116 44l2-8M100 40V28'],
    ['shine', dot(99, 46, 1) + dot(74, 27, 1) + dot(124, 27, 1) + dot(99, 19, 1.2)],
  ],
  staff: [
    ['dark', 'M49 72h5v144h-5z'],
    ['tint', 'M48 72h4v144h-4z'],
    ['dark fine', 'M50.5 84v128M49 100l4 5M49 122l4 5M49 160l4 5M49 184l4 5'],
    ['gold', 'M46 82h10v4H46zM46.5 110h9v3h-9zM46.5 170h9v3h-9zM47 212h8v6h-8z'],
    ['haze', dot(51, 64, 20)],
    ['gold line', 'M51 78c-15-4-16-25 0-28 16 3 15 24 0 28'],
    ['light', dot(51, 64, 6.5)],
    ['shine', dot(48.5, 61, 2)],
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
    ['iron', 'M44 66h13v10H44z'],
    ['light hair', 'M28 82Q46 62 60 69'],
    ['bark fine', 'M50.5 82v128'],
  ],
  boots: [
    ['tint', SHOES],
    ['dark fine', 'M80 206v8M84 206v8M116 206v8M120 206v8'],
    ['light', 'M75 203h20v4H75zM105 203h20v4h-20z'],
    SOLES,
  ],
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

/** What each of them is made of. */
const FINISH: Partial<Record<WornLine, Finish>> = {
  robe: 'cloth',
  apron: 'cloth',
  mantle: 'cloth',
  hood: 'cloth',
  circlet: 'metal',
  crown: 'metal',
  staff: 'wood',
  crook: 'wood',
  tools: 'metal',
  greaves: 'metal',
  amulet: 'gem',
  talisman: 'gem',
  locket: 'metal',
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
    .glint {
      fill: none;
      stroke: #fff6d8;
      stroke-width: 0.8;
      opacity: 0.7;
      transform: translate(-1.2px, -1.6px);
    }
    /* Small cuts all along the frame. */
    .notches {
      fill: none;
      stroke: #5e3f12;
      stroke-width: 4.5;
      stroke-dasharray: 0.7 4.6;
      opacity: 0.5;
    }
    /* Light on the glass. */
    .sheen {
      fill: #dcefff;
      opacity: 0.05;
    }
    .ray {
      fill: none;
      stroke: #fff0c4;
      stroke-width: 0.9;
      stroke-linecap: round;
      opacity: 0.75;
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
      <!-- The light in the player's hand, or on the keepsake if they hold that. -->
      <g [attr.transform]="'translate(0 ' + lift() + ')'">
        <circle cx="153" cy="126" r="30" fill="url(#mirror-light)" />
        @if (lift() === 0) {
          <circle cx="153" cy="126" r="14" fill="url(#mirror-light)" />
          <path
            class="ray"
            d="M153 106v8M153 138v-4M133 126h8M165 126h8M139 112l5 5M167 112l-5 5M139 140l4-4M167 140l-4-4"
          />
          <circle cx="153" cy="126" r="5" fill="#fff8e6" />
        }
      </g>
      <path class="frame" [attr.d]="arch" />
      <path class="edge" [attr.d]="arch" />
      <path class="glint" [attr.d]="arch" />
      <path class="notches" [attr.d]="arch" />
      <path
        class="sheen"
        d="M22 100Q24 40 74 20q-34 34-36 92l-2 96-14 14zM48 118q2-50 34-84-18 36-20 84l-2 60-12 14z"
      />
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
  private readonly keepsake = inject(KeepsakeService);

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

  /** How far up the light is, from the player's hand to the top of the keepsake. */
  protected readonly lift = computed(() => {
    const form = this.keepsake.form();
    return form ? KEEPSAKE_LIGHT[form] : 0;
  });

  /** From the back to the front. What isn't there is plain wool, or nothing at all. */
  protected readonly layers = computed<Drawing[]>(() => {
    const drawn = (slot: Item['slot']): Drawing | null => {
      const item = this.worn().find((each) => each.slot === slot);
      if (!item) {
        return null;
      }
      const line = item.line as WornLine;
      const tint = pictureOf(item.id).tint;
      return { tint, parts: WORN[line], finish: FINISH[line], isLarge: true };
    };
    const plain = (parts: Part[]): Drawing => ({
      tint: WOOL,
      parts,
      finish: 'cloth',
      isLarge: true,
    });
    const body = this.worn().find(({ slot }) => slot === 'body');
    const cloth = body?.line === 'robe' ? pictureOf(body.id).tint : WOOL;
    const { form, steps, wood, metal, signs, isAwake } = this.keepsake;
    return [
      drawn('feet') ?? plain([['bark', SHOES]]),
      ...(body?.line === 'robe' ? [] : [plain(PLAIN_ROBE)]),
      drawn('body'),
      drawn('hand'),
      ...(form() ? keepsakeDrawings(form(), steps(), wood(), metal(), signs(), isAwake()) : []),
      { ...plain(ARMS), tint: cloth },
      plain(PLAIN_COWL),
      drawn('charm'),
      drawn('head'),
    ].filter((layer) => layer !== null);
  });
}
