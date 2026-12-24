import { Component, computed, input } from '@angular/core';
import { PictureId, partsOf, pictureOf } from './pictures.data';

/**
 * The small drawing that belongs to something in the game, such as <app-picture of="log3" />. The
 * parent's styles decide how large it is. There is always a name beside it, so screen readers skip it.
 */
@Component({
  selector: 'app-picture',
  styles: `
    :host {
      display: block;
      flex: none;
      width: 2.25rem;
      height: 2.25rem;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .tint {
      --paint: var(--tint);
    }
    .dark {
      --paint: color-mix(in oklab, var(--tint) 62%, #0a1220);
    }
    .light {
      --paint: color-mix(in oklab, var(--tint) 45%, #fffaf0);
    }
    .wood {
      --paint: var(--wood);
    }
    .bark {
      --paint: var(--wood-dark);
    }
    .steel {
      --paint: var(--stone);
    }
    .iron {
      --paint: var(--stone-dark);
    }
    .leaf {
      --paint: #5c8f63;
    }
    .gold {
      --paint: #e9b64c;
    }
    .paper {
      --paint: var(--paper);
    }
    .ink {
      --paint: var(--ink);
    }
    .night {
      --paint: #0b1420;
    }
    .shine {
      --paint: #ffffffa6;
    }
    path {
      fill: var(--paint);
    }
    .line {
      fill: none;
      stroke: var(--paint);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
  template: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      @for (part of parts(); track $index) {
        <path [attr.class]="part[0]" [attr.d]="part[1]" />
      }
    </svg>
  `,
  host: { '[style.--tint]': 'picture().tint' },
})
export class PictureComponent {
  readonly of = input.required<PictureId>();
  protected readonly picture = computed(() => pictureOf(this.of()));
  protected readonly parts = computed(() => partsOf(this.picture().shape));
}
