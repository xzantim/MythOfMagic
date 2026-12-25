import { Component, booleanAttribute, computed, input } from '@angular/core';
import { Ruin, RuinId } from './archaeology.data';

/**
 * Each ruin against the evening sky, on a grid of 320 by 100 where the ground is at 84. The moon is on
 * the left, so that is the side with the bright edges, and the shade is on the right.
 */
interface Scene {
  /** What stands behind it, half in the mist. */
  back?: string;
  body: string;
  /** Bare stone on top of the body, such as a door in a green hill. */
  stone?: string;
  shade: string;
  /** What is lighter than the rest: washing, water, paving or scrolls. */
  pale?: string;
  /** Thin bright lines: the edges in the moonlight, joints between stones, and grass. */
  rim: string;
  /** Thicker dark lines, such as ropes, poles and smoke. */
  lines: string;
  /** What still glows there. */
  light: string;
}

const SCENES: Record<RuinId, Scene> = {
  // A green hump with a chimney, and the washing.
  house: {
    body: 'M66 86c22-50 132-58 176 0zM178 32h15v30h-15zM175 29h21v5h-21z',
    shade:
      'M154 45c44 0 74 20 88 41h-52c0-20-12-34-36-41zM186 34h7v26h-7zM132 86V73a18 18 0 0 1 36 0v13z',
    pale: 'M256 53h12v16h-12zM273 54h8v11h-8zM286 53h12v18l-6-3-6 3z',
    rim: 'M70 82c20-34 52-42 84-42M84 66l-3-5M97 56l-2-6M112 48l-1-6M130 43v-6M150 41l2-6M134 80h-4M134 72l-4-1M138 64l-3-3M146 58l-2-4M154 58l2-4M162 64l3-3M166 72l4-1M166 80h4M179 41h6M181 48h5',
    lines: 'M250 86V48M304 86V48M250 50q27 7 54 0M186 27q-7-7 0-13t1-12',
    light: 'M139 86V74a11 11 0 0 1 22 0v12zM205 66h9v8h-9z',
  },
  // The mill, its wheel, and the pond that it stood in.
  mill: {
    body: 'M94 86V46l38-26 38 26v40zM146 14h11v24h-11z',
    shade:
      'M86 49l46-33 46 33-4 6-42-30-42 30zM152 14h5v17l-5-4zM148 56h22v30h-22zM168 55h12v6h-12zM108 86V70h14v16z',
    pale: 'M20 89q60-4 130-1t150-1v3q-90 4-150 2t-130 1z',
    rim: 'M88 49l44-31M97 58h10M97 66h7M126 60h8M126 78h10M97 78h7M30 94h40M90 95h30M186 95h50M256 93h34M100 84v-6M104 84v-9M160 84v-7',
    lines:
      'M228 58a26 26 0 1 1-52 0 26 26 0 0 1 52 0zM222 58a20 20 0 1 1-40 0 20 20 0 0 1 40 0zM176 58h52M202 32v52M184 40l36 36M220 40l-36 36M202 29v6M223 37l-5 5M231 58h-6M181 37l5 5M173 58h6M223 79l-5-5M181 79l5-5',
    light: 'M112 48h10v13h-10zM140 40h9v11h-9z',
  },
  // Two rows of kilns. The last one is still warm.
  kilns: {
    back: 'M2 86c0-28 6-32 12-36h8c6 4 12 8 12 36zM58 86c0-28 6-32 12-36h8c6 4 12 8 12 36zM114 86c0-28 6-32 12-36h8c6 4 12 8 12 36zM170 86c0-28 6-32 12-36h8c6 4 12 8 12 36zM226 86c0-28 6-32 12-36h8c6 4 12 8 12 36zM284 86c0-28 6-32 12-36h8c6 4 12 8 12 36z',
    body: 'M28 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM84 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM140 86c0-34 6-38 12-42l6 6 10-4 4 10 12 8v22zM196 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM252 86c0-40 8-46 18-52h8c10 6 18 12 18 52z',
    shade:
      'M52 34h2c10 6 18 12 18 52H60c2-26-2-42-8-52zM108 34h2c10 6 18 12 18 52h-12c2-26-2-42-8-52zM170 50l2 6 12 8v22h-12c1-16 0-26-2-36zM220 34h2c10 6 18 12 18 52h-12c2-26-2-42-8-52zM276 34h2c10 6 18 12 18 52h-12c2-26-2-42-8-52zM40 86V74a9 9 0 0 1 18 0v12zM96 86V74a9 9 0 0 1 18 0v12zM152 86V76a9 9 0 0 1 18 0v10zM208 86V74a9 9 0 0 1 18 0v12z',
    rim: 'M30 74c1-20 6-32 16-38M86 74c1-20 6-32 16-38M142 74c1-14 4-22 10-27M198 74c1-20 6-32 16-38M254 74c1-20 6-32 16-38M36 60h6M40 52h7M92 60h6M97 52h7M148 64h6M204 60h6M209 52h7M260 60h6M265 52h7M184 84h6M188 81h5',
    lines: 'M274 28q-7-7 0-13t0-12',
    light: 'M264 86V75a10 10 0 0 1 20 0v11z',
  },
  // A milestone and a signpost, where the roads meet in a field of turnips.
  milestone: {
    body: 'M128 86V42a19 19 0 0 1 38 0v44zM206 16h6v70h-6zM212 24h42l8 7-8 7h-42zM206 44h-34l-8 7 8 7h34z',
    shade:
      'M152 24a19 19 0 0 1 14 18v44h-10V44c0-10-1-16-4-20zM209 16h3v70h-3zM212 34h46l-4 4h-42zM168 54h38v4h-34z',
    pale: 'M18 91l22-4 18 2-20 5zM64 88l20-3 16 2-18 4zM236 86l20-1 20 3-18 2zM282 89l20-1 18 4-20 2zM42 81a5 5 0 0 0 10 0c0-3-10-3-10 0zM76 79a4.5 4.5 0 0 0 9 0c0-3-9-3-9 0zM238 79a4.5 4.5 0 0 0 9 0c0-3-9-3-9 0zM276 81a5 5 0 0 0 10 0c0-3-10-3-10 0z',
    rim: 'M130 80V42a17 17 0 0 1 12-16M206 84V18M214 26h38M174 46h30M47 78l-5-8M47 78v-10M47 78l5-8M80 76l-4-7M80 76l1-9M80 76l5-6M242 76l-4-7M242 76l1-9M242 76l5-6M281 78l-5-8M281 78v-10M281 78l5-8',
    lines: 'M218 31h26M178 51h20',
    light: 'M139 42h16v3h-16zM139 50h16v3h-16zM143 58h8v3h-8z',
  },
  // A long hall whose roof came down on the looms.
  hall: {
    back: 'M66 86V48h8v38zM246 86V48h8v38z',
    body: 'M46 86V40h13v46zM88 86V34h13v52zM219 86V34h13v52zM259 86V46h13v40zM40 40l62-23 40 22 16 27-26-10-30-22zM280 46l-48-29-36 10-20 35 28-14 28-14zM112 86l48-24 54 24z',
    shade:
      'M54 44h5v42h-5zM96 38h5v48h-5zM227 38h5v48h-5zM267 50h5v36h-5zM102 34l30 22 26 10-4-7-24-9-28-20zM232 34l-28 14-28 14 5-9 23-11 28-13zM160 62l54 24h-34l-22-23z',
    pale: 'M126 84V70h20v14zM184 82V72h16v12z',
    rim: 'M42 39l60-20 38 20M88 37l14-5M196 29l36-10 44 27M48 82V44M90 82V42M221 82V42M261 82V52M129 70v14M133 70v14M137 70v14M141 70v14M187 72v10M191 72v10M195 72v10M72 28l26 16M56 34l14 9M250 28l-24 7',
    lines: 'M122 86V66h28v20M181 86V68h22v18M150 50q6 14 2 26M176 60q-2 8 3 14',
    light: 'M156 75h9v11h-9z',
  },
  // Arches, and the steps down.
  cistern: {
    back: 'M-20 86C40 6 280 6 340 86z',
    body: 'M40 86V26h240v60h-16V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26zM52 18h30v8H52zM210 14h44v12h-44z',
    shade:
      'M40 26h240v6H40zM228 60a18 18 0 0 1 5-12 20 20 0 0 0-3 12v26h-2zM84 86V60a18 18 0 0 1 36 0v26h-4V60a14 14 0 0 0-28 0v26zM134 86V60a18 18 0 0 1 36 0v26h-4V60a14 14 0 0 0-28 0v26zM184 86V60a18 18 0 0 1 30 0v26h-4V60a14 14 0 0 0-22 0v26zM232 86V60a18 18 0 0 1 32 0v26h-4V60a14 14 0 0 0-24 0v26z',
    rim: 'M42 34v48M46 36h12M66 36h14M52 44h12M44 52h10M58 60h12M46 68h12M104 36h14M126 36h12M150 36h14M176 36h12M200 36h12M224 36h14M250 36h16M120 44h10M170 44h10M268 46h8M268 56h8M268 70h8M212 16h40M54 20h26',
    lines: 'M180 86h34M182 82h30M185 78h24M102 42v8M152 42v5M246 42v10',
    light: 'M191 70a6 6 0 0 1 12 0l-2 5h-8zM101 54h2v3h-2zM245 58h2v3h-2z',
  },
  // A long mound with a stone door, that stands open.
  barrow: {
    body: 'M14 86c62-56 222-62 292 0z',
    shade: 'M170 42c60 2 108 20 136 44h-90c4-20-14-36-46-44zM118 86V52h62v34z',
    stone:
      'M112 44l72-6 4 12-76 5zM120 55h13v31h-13zM165 52h13v34h-13zM60 86V72l8-3 4 17zM84 86V68l9-3 3 21zM196 86l2-20 9 2 1 18zM222 86l3-16 8 3 1 13z',
    rim: 'M18 83c30-26 66-37 100-40M114 45l68-6M122 57v26M167 54v28M61 73v10M85 69v14M198 68v16M225 72v12M250 58l-3-10M253 59l1-12M257 61l6-10M52 60l-5-8M56 58v-10M61 56l5-8M92 47l-3-7M96 46l2-8M214 49l-2-8M218 50l3-7',
    lines: '',
    light: 'M136 86V60h22l4-2v28z',
  },
  // A dome with a gap in it, for the stars.
  observatory: {
    body: 'M112 86V58h96v28zM115 55a45 41 0 0 1 37-39l5 26 14-27a45 41 0 0 1 34 40zM84 86l14-17h124l14 17zM106 54h108v5H106z',
    shade:
      'M171 15a45 41 0 0 1 34 40h-22c2-16-3-30-12-40zM184 59h24v27h-24zM214 69h8l14 17h-16zM122 86V70h12v16zM186 86V70h12v16z',
    stone: 'M157 40l34-31 9 9-34 32zM188 6l5-5 14 14-5 5z',
    rim: 'M118 50c3-16 14-28 32-33M130 53c2-14 8-26 20-34M108 56h104M98 71h34M92 78h36M114 62h10M130 64h12M114 66v16M191 9l-32 30M190 5l13 13M190 71v14M194 71v14M126 71v14M130 71v14',
    lines: 'M100 69V58M220 69V58M100 60h12M208 60h12',
    light:
      'M153 72a7 7 0 0 1 14 0v14h-14zM88 10l2 4-2 4-2-4zM84 44l1 3-1 3-1-3zM250 30l2 4-2 4-2-4zM276 14l1 3-1 3-1-3zM296 46l1 3-1 3-1-3zM230 12l1 3-1 3-1-3z',
  },
  // Columns with the shelves between them, full of scrolls.
  archive: {
    back: 'M82 80V40h140v40z',
    body: 'M66 34l94-30 62 20-10 10zM74 38h15v44H74zM114 38h15v44h-15zM154 38h15v44h-15zM194 38h15v44h-15zM234 58h15v24h-15zM70 34h142v5H70zM58 80h206v6H58zM256 86l4-12 12 3 2 9z',
    shade:
      'M66 34l94-30 62 20-4 4-58-18-74 24zM83 39h6v41h-6zM123 39h6v41h-6zM163 39h6v41h-6zM203 39h6v41h-6zM243 60h6v20h-6zM58 83h206v3H58z',
    pale: 'M91 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM97 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM105 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM93 59a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM101 59a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM131 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM141 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM147 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM133 59a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM171 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM177 47a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM175 59a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM183 59a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM215 80q0-4 4-4h12v4zM98 80q0-4 4-4h9v4z',
    rim: 'M70 33l90-28M76 42v36M80 42v36M116 42v36M156 42v36M196 42v36M236 62v16M60 81h200M72 36h138',
    lines:
      'M89 50h25M89 62h25M129 50h25M129 62h25M169 50h25M169 62h25M228 24l12 9M248 36l8 10M262 54l5 8',
    light: 'M136 66h12v14h-12z',
  },
  // A small house under a big hill, with a light in the window.
  workshop: {
    back: 'M-20 86C60 4 250-10 340 86z',
    body: 'M116 86V56l44-28 44 28v30zM184 42V24h10v24z',
    shade: 'M106 59l54-36 54 36-4 7-50-33-50 33zM189 24h5v14l-5-3zM178 60h26v26h-26z',
    pale: 'M150 46a5 5 0 1 0 10 0 5 5 0 1 0-10 0z',
    rim: 'M109 58l51-34M119 62h8M119 70h6M119 78h8M160 62h8M160 74h6M60 46l-3-8M64 44l1-9M69 42l5-7M262 40l-3-8M266 41l2-8M96 28l-2-7M100 27l3-7M127 80h32',
    lines: 'M190 22q-6-6 0-11t0-11M131 67h24M143 57v20',
    light: 'M131 57h24v20h-24zM172 86V63h17v23z',
  },
};

/** Tufts of grass along the ground, each a little different from the last. */
const GRASS = Array.from({ length: 58 }, (_, index) => {
  const x = -390 + index * 19 + ((index * 7) % 11);
  const height = 3 + ((index * 5) % 4);
  return `M${x} 87l-2-${height}M${x + 1} 87v-${height + 2}M${x + 2} 87l3-${height}`;
}).join('');

/** A picture of a ruin, with room for a few words under it. */
@Component({
  selector: 'app-ruin-scene',
  styles: `
    :host {
      --dark: color-mix(in srgb, var(--earth) 8%, #0a131c);
      display: block;
      margin-bottom: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
    }
    svg {
      display: block;
      width: 100%;
      height: 6.25rem;
      background:
        radial-gradient(circle at 15% 1.25rem, #fff3d652, transparent 7rem),
        radial-gradient(circle at 12% 30%, #fff 0 0.75px, transparent 1.25px) 0 0 / 97px 41px,
        radial-gradient(circle at 70% 60%, #ffffffb3 0 0.5px, transparent 1px) 0 0 / 61px 29px,
        linear-gradient(
          color-mix(in srgb, var(--earth) 18%, #080f1c),
          color-mix(in srgb, var(--earth) 58%, #14203c) 50%,
          color-mix(in srgb, var(--earth) 72%, #ffb76b) 88%
        );
      stroke-linecap: round;
    }
    .moon {
      fill: #fff3d6;
      filter: drop-shadow(0 0 5px #fff3d6) drop-shadow(0 0 14px #ffe3a899);
    }
    /* The further away, the more of the evening light is on it. */
    .furthest {
      fill: color-mix(in srgb, var(--earth) 58%, #2b2a4a);
    }
    .far {
      fill: color-mix(in srgb, var(--earth) 38%, #16203a);
    }
    .back {
      fill: color-mix(in srgb, var(--earth) 30%, #131d2e);
    }
    .mist {
      fill: url(#ruin-mist);
    }
    .body {
      fill: color-mix(in srgb, var(--earth) 30%, #1d2935);
    }
    .stone {
      fill: color-mix(in srgb, var(--earth) 28%, #45525e);
    }
    .shade {
      fill: var(--dark);
      opacity: 0.62;
    }
    .pale {
      fill: color-mix(in srgb, var(--earth) 35%, #b9c3c4);
    }
    .rim,
    .grass,
    .lines {
      fill: none;
      stroke: color-mix(in srgb, var(--earth) 40%, #dfe6e2);
      stroke-width: 0.9;
      opacity: 0.6;
    }
    .lines {
      stroke: var(--dark);
      stroke-width: 1.75;
      opacity: 1;
    }
    .ground {
      fill: var(--dark);
    }
    .grass {
      stroke: var(--dark);
      stroke-width: 1.25;
      opacity: 1;
    }
    .light {
      fill: #ffdf95;
      filter: drop-shadow(0 0 5px var(--accent));
      animation: flicker 2.4s ease-in-out infinite alternate;
    }
    .words {
      display: grid;
      gap: 0.125rem;
      padding: 0.625rem 0.75rem;
      background: var(--surface);
      color: var(--muted);
      font-size: 0.875rem;
    }
    .words:empty {
      display: none;
    }
    /* Nobody has found it yet, so it is only a shape in the fog. */
    :host(.lost) svg {
      opacity: 0.55;
      filter: blur(5px);
    }
    @keyframes flicker {
      to {
        opacity: 0.65;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .light {
        animation: none;
      }
    }
  `,
  template: `
    <svg viewBox="0 0 320 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="ruin-mist" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#ffe9c9" stop-opacity="0.24" />
        </linearGradient>
      </defs>
      <path class="moon" d="M46 8a11 11 0 1 0 11 17 12.5 12.5 0 0 1-11-17z" />
      <path
        class="furthest"
        d="M-400 86V52l60-16 70 20 60-22 90 20 70-16 70 18 60-22 80 20 60-16 70 22 80-20 60 16 70-18 80 14v24z"
      />
      <path
        class="far"
        d="M-400 86V66q80-22 160-4t150-6 130 8 120-12 130 12 140-8 150 6 150-8v32z"
      />
      <path class="mist" d="M-400 46H760v40H-400z" />
      <path class="back" [attr.d]="scene().back" />
      <path class="body" [attr.d]="scene().body" />
      <path class="shade" [attr.d]="scene().shade" />
      <path class="stone" [attr.d]="scene().stone" />
      @if (!lost()) {
        <path class="light" [attr.d]="scene().light" />
      }
      <path class="ground" d="M-400 86q200-5 560-1t600-1v30H-400z" />
      <path class="pale" [attr.d]="scene().pale" />
      <path class="rim" [attr.d]="scene().rim" />
      <path class="lines" [attr.d]="scene().lines" />
      <path class="grass" [attr.d]="grass" />
    </svg>
    @if (!lost()) {
      <div class="words"><ng-content /></div>
    }
  `,
  host: { '[style.--earth]': 'ruin().earth', '[class.lost]': 'lost()' },
})
export class RuinScene {
  readonly ruin = input.required<Ruin>();
  /** Whether the player still has to find it. */
  readonly lost = input(false, { transform: booleanAttribute });
  protected readonly grass = GRASS;
  protected readonly scene = computed(() => SCENES[this.ruin().id]);
}
