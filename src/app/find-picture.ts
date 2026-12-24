import { Component, computed, input } from '@angular/core';
import { FIND_KINDS, FindKind } from './dig';

/**
 * A drawing of something from the ground. Each tile of its shape is 100 by 100 in the drawing, so a
 * tile of the dig can show its own part, and together the tiles show the whole thing.
 */
@Component({
  selector: 'app-find-picture',
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .line {
      fill: none;
      stroke-width: 5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .clay {
      fill: var(--clay);
    }
    .clay-dark {
      fill: var(--clay-dark);
    }
    .wood {
      fill: var(--wood);
    }
    .wood-dark {
      fill: var(--wood-dark);
    }
    .stone {
      fill: var(--stone);
    }
    .stone-dark {
      fill: var(--stone-dark);
    }
    .stone-light {
      fill: var(--stone-light);
    }
    .paper {
      fill: var(--paper);
    }
    .paper-dark {
      fill: var(--paper-dark);
    }
    .gold {
      fill: var(--accent);
    }
    .light {
      fill: var(--text);
    }
    .shard {
      fill: var(--bonus);
    }
    .ink {
      stroke: var(--ink);
    }
    .red {
      stroke: var(--clay-dark);
      stroke-width: 9;
    }
    .gold-line {
      stroke: var(--accent);
    }
    .dark-line {
      stroke: var(--stone-dark);
    }
    .faint {
      opacity: 0.35;
    }
  `,
  template: `
    <svg [attr.viewBox]="viewBox()" [style.rotate]="turns() * 90 + 'deg'" aria-hidden="true">
      @switch (kind()) {
        @case ('shards') {
          <!-- A pot on its side, with what was in it. -->
          <path class="clay-dark" d="M120 26c-14 0-14-12-34-12v14c14 0 16 8 30 8z" />
          <path
            class="clay"
            d="M14 50C14 24 40 14 72 14c34 0 44 22 66 24v24c-22 2-32 24-66 24-32 0-58-10-58-36z"
          />
          <path
            class="clay-dark"
            d="M14 50c0 26 26 36 58 36 34 0 44-22 66-24v-8c-24 2-40 18-66 18-30 0-50-8-58-22z"
          />
          <path class="clay-dark" d="M134 30h12v40h-12z" />
          <path class="line gold-line" d="M52 16c-8 22-8 46 0 68M70 14c-8 22-8 50 0 72" />
          <path class="light faint" d="M26 40c4-10 14-16 24-18-8 6-14 12-16 20z" />
          <path
            class="shard"
            d="M154 62l14-10 8 16-12 10zM176 40l12 6-4 14-12-6zM160 34l10-4 2 10-10 2zM178 74l12-2-4 12z"
          />
        }
        @case ('cache') {
          <!-- A long chest with a bow in the lid. -->
          <path class="wood-dark" d="M16 40h268v44H16z" />
          <path class="wood" d="M16 42c0-18 10-28 26-28h216c16 0 26 10 26 28z" />
          <path class="wood" d="M22 50h256v13H22zM22 67h256v12H22z" />
          <path class="light faint" d="M36 20h228l6 6H30z" />
          <path class="gold" d="M52 14h16v72H52zM232 14h16v72h-16zM16 40h268v7H16z" />
          <path class="gold" d="M132 32h36v30l-18 10-18-10z" />
          <path class="wood-dark" d="M146 42h8l2 16h-12z" />
        }
        @case ('artefact') {
          <!-- A stone lion, lying down. Its head is above its front paws. -->
          <path class="stone" d="M18 186V118c0-16 14-22 30-22h70c40 0 66 24 66 62v28z" />
          <path class="stone-dark" d="M18 186v-14h110c-14-34 10-52 34-50 14 10 22 24 22 44v20z" />
          <path class="stone" d="M126 176c-2-28 14-40 30-40 14 0 24 14 24 40z" />
          <path
            class="stone-dark"
            d="M12 58c0-30 16-46 40-46s40 16 40 46-14 52-40 52-40-22-40-52z"
          />
          <path
            class="stone-light"
            d="M24 60c0-20 10-32 28-32s28 12 28 32-10 34-28 34-28-14-28-34z"
          />
          <path class="stone-light" d="M10 176h54v12H10zM96 176h90v12H96z" />
          <path
            class="line dark-line"
            d="M36 54h8M60 54h8M46 68l6 6 6-6M52 74v6M42 84c6 4 14 4 20 0"
          />
          <path class="line gold-line" d="M22 108c18 12 44 12 64-2" />
          <circle class="gold" cx="52" cy="118" r="8" />
        }
        @case ('page') {
          <!-- A sheet with a plan on it, and two curled edges. -->
          <path class="paper" d="M24 22l150-8 10 160-152 12z" />
          <path
            class="paper-dark"
            d="M18 16h160c10 0 10 18 0 18H22c-12 0-14-18-4-18zM22 168h160c10 0 10 18 0 18H26c-12 0-14-18-4-18z"
          />
          <path class="paper" d="M24 19h148v5H24zM28 171h148v5H28z" />
          <circle class="line ink" cx="100" cy="92" r="36" />
          <circle class="line ink" cx="100" cy="92" r="12" />
          <path
            class="line ink"
            d="M100 44v28M100 112v28M52 92h28M120 92h28M66 58l20 20M134 126l-20-20M134 58l-20 20M66 126l20-20"
          />
          <path class="line ink faint" d="M46 154h60M120 154h30" />
        }
        @case ('map') {
          <path class="paper" d="M14 22l24-8 24 8 24-8v64l-24 8-24-8-24 8z" />
          <path class="paper-dark" d="M38 14l24 8v64l-24-8z" />
          <path class="line ink" stroke-dasharray="7 9" d="M24 70c4-24 20-6 28-22" />
          <path class="line red" d="M60 30l14 14M74 30L60 44" />
        }
        @case ('wonder') {
          <!-- A star whose points reach into all of its five tiles. -->
          <path
            class="gold faint"
            d="M150 60l26 64 64 26-64 26-26 64-26-64-64-26 64-26z"
            transform="rotate(45 150 150)"
          />
          <path class="gold" d="M150 8l32 110 110 32-110 32-32 110-32-110L8 150l110-32z" />
          <path
            class="light"
            d="M150 8l32 110-32 32zM292 150l-110 32-32-32zM150 292l-32-110 32-32zM8 150l110-32 32 32z"
            opacity="0.6"
          />
          <circle class="light" cx="150" cy="150" r="20" />
        }
      }
    </svg>
  `,
})
export class FindPicture {
  readonly kind = input.required<FindKind>();
  /** Which tile of its shape to show, or null for the whole thing. */
  readonly part = input<number | null>(null);
  /** How many quarter turns to the right it lies at. */
  readonly turns = input(0);

  protected readonly viewBox = computed(() => {
    const { shape } = FIND_KINDS.find(({ id }) => id === this.kind())!;
    const part = this.part();
    if (part !== null) return `${shape[part][1] * 100} ${shape[part][0] * 100} 100 100`;
    const size = (side: 0 | 1) => (Math.max(...shape.map((spot) => spot[side])) + 1) * 100;
    return `0 0 ${size(1)} ${size(0)}`;
  });
}
