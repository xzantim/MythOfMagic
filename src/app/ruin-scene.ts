import { Component, booleanAttribute, computed, input } from '@angular/core';
import { Ruin, RuinId } from './archaeology.data';

/**
 * Each ruin against the evening sky, on a grid of 320 by 100 where the ground is at 84. `shape` is
 * filled in, `lines` are only drawn, and `light` is what still glows there.
 */
const SCENES: Record<RuinId, { shape: string; lines: string; light: string }> = {
  // A green hump with a chimney, and the washing.
  house: {
    shape:
      'M70 86c22-46 128-54 168 0zM176 34h15v26h-15zM256 52h11v15h-11zM272 53h8v11h-8zM285 53h12v18h-12z',
    lines: 'M248 86V48M306 86V48M248 50q29 6 58 0',
    light: 'M140 86V72a10 10 0 0 1 20 0v14zM186 66h9v8h-9z',
  },
  // The mill, its wheel, and the pond.
  mill: {
    shape: 'M92 86V46l40-26 40 26v40zM144 16h10v20h-10z',
    lines:
      'M226 58a26 26 0 1 1-52 0 26 26 0 1 1 52 0zM174 58h52M200 32v52M182 40l36 36M218 40l-36 36M30 90h50M60 95h70M190 94h80M250 89h40',
    light: 'M112 52h10v12h-10zM140 52h10v12h-10z',
  },
  // A row of kilns. The last one is still warm.
  kilns: {
    shape:
      'M28 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM84 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM140 86c0-34 6-38 12-42l6 6 10-4 4 10 12 8v22zM196 86c0-40 8-46 18-52h8c10 6 18 12 18 52zM252 86c0-40 8-46 18-52h8c10 6 18 12 18 52z',
    lines: 'M272 28q-6-8 0-14t0-12',
    light: 'M264 86V74a10 10 0 0 1 20 0v12z',
  },
  // A milestone and a signpost, where the roads meet.
  milestone: {
    shape:
      'M130 86V42a18 18 0 0 1 36 0v44zM212 24h42l8 7-8 7h-42zM206 44h-34l-8 7 8 7h34zM206 18h6v68h-6z',
    lines: 'M20 86l100-6M300 86l-80-6M60 98l64-12M250 98l-50-12',
    light: 'M140 44h16v3h-16zM140 52h16v3h-16zM144 60h8v3h-8z',
  },
  // A long hall whose roof came down.
  hall: {
    shape:
      'M50 86V40h12v46zM90 86V34h12v52zM218 86V34h12v52zM258 86V46h12v40zM44 40l58-22 40 22 14 26-24-10-30-22zM276 46l-46-28-34 10-20 34 28-14 26-14zM120 86l40-22 50 22z',
    lines: 'M136 70l44 12M184 70l-30 12',
    light: 'M156 76h9v10h-9z',
  },
  // Arches, and the steps down.
  cistern: {
    shape:
      'M40 86V24h240v62h-16V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26h-14V60a18 18 0 0 0-36 0v26zM52 16h30v8H52zM210 12h44v12h-44z',
    lines: 'M182 78h28M180 82h32',
    light: 'M190 72a6 6 0 0 1 12 0l-2 4h-8z',
  },
  // A long mound with a stone door.
  barrow: {
    shape: 'M16 86c60-54 220-60 290 0zM116 48l66-6 4 10-70 6zM122 56h12v30h-12zM164 54h12v32h-12z',
    lines: 'M250 50l-3-10M256 53l1-12M262 56l6-9M60 58l-4-9M66 55l1-10',
    light: 'M136 86V60h26v26z',
  },
  // A dome with a gap in it, for the stars.
  observatory: {
    shape:
      'M112 86V58h96v28zM116 54a44 40 0 0 1 36-38l4 26 14-28a44 40 0 0 1 34 40zM158 38l34-30 7 8-32 32zM90 86l12-18h116l12 18z',
    lines: 'M112 58h96',
    light:
      'M154 70a6 6 0 0 1 12 0v16h-12zM60 20l2 4-2 4-2-4zM84 44l1 3-1 3-1-3zM250 30l2 4-2 4-2-4zM276 14l1 3-1 3-1-3zM296 46l1 3-1 3-1-3zM226 12l1 3-1 3-1-3z',
  },
  // Columns with the shelves between them.
  archive: {
    shape:
      'M70 34l90-28 60 18-10 10zM74 38h14v48H74zM114 38h14v48h-14zM154 38h14v48h-14zM194 38h14v48h-14zM234 58h14v28h-14zM62 80h200v6H62z',
    lines:
      'M90 50h22M90 62h22M130 50h22M130 62h22M170 50h22M170 62h22M212 72h20M226 24l14 10M246 40l8 10',
    light: 'M136 66h12v14h-12z',
  },
  // A small house under a big hill, with a light in the window.
  workshop: {
    shape: 'M0 86C60 10 250-4 320 86zM118 86V56l42-28 42 28v30z',
    lines: 'M110 60l50-34 50 34M182 40V26h8v20',
    light: 'M132 58h22v18h-22zM172 86V62h16v24z',
  },
};

/** A picture of a ruin, with room for a few words under it. */
@Component({
  selector: 'app-ruin-scene',
  styles: `
    :host {
      --sky: color-mix(in srgb, var(--earth) 70%, var(--chosen));
      display: block;
      margin-bottom: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background:
        radial-gradient(circle at 9% 1.5rem, var(--text) 0 0.5rem, transparent 0.5625rem),
        radial-gradient(circle at 9% 1.5rem, #ffffff30, transparent 5rem),
        linear-gradient(var(--background) -10%, var(--sky) 6.25rem, var(--surface) 6.3125rem);
      overflow: hidden;
    }
    svg {
      display: block;
      width: 100%;
      height: 6.25rem;
      fill: var(--background);
      stroke: var(--background);
      stroke-linecap: round;
    }
    .lines {
      fill: none;
      stroke-width: 2;
    }
    .light {
      fill: var(--accent);
      stroke: none;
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
      <path d="M-400 84q200-6 560 0t560 0v30H-400z" />
      <path [attr.d]="scene().shape" />
      <path class="lines" [attr.d]="scene().lines" />
      @if (!lost()) {
        <path class="light" [attr.d]="scene().light" />
      }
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
  protected readonly scene = computed(() => SCENES[this.ruin().id]);
}
