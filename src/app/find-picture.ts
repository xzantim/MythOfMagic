import { Component, computed, input } from '@angular/core';
import { ARTEFACT_DRAWINGS } from './artefact-drawings.data';
import { FindKind, shapeOf } from './dig';
import { FIND_DRAWINGS } from './find-drawings.data';
import { ROOM, pictureUrl } from './picture-paint';

/**
 * A drawing of something from the ground. A tile of the dig can show its own part of it, and together
 * the tiles show the whole thing.
 */
@Component({
  selector: 'app-find-picture',
  styles: `
    :host {
      display: block;
      overflow: hidden;
    }
    :host(.whole) {
      overflow: visible;
    }
    /* The picture has some room around the drawing for shadows, the same as in picture.ts. */
    img {
      display: block;
      width: 112.5%;
      max-width: none;
      height: 112.5%;
      margin: -6.25%;
      object-fit: contain;
      pointer-events: none;
    }
    .spot {
      position: relative;
      width: 100%;
      height: 100%;
    }
    /* A tile is a window onto its own part of the whole picture. */
    .spot img {
      position: absolute;
      margin: 0;
    }
  `,
  template: `
    @if (place(); as at) {
      <div class="spot" [style.rotate]="turns() * 90 + 'deg'">
        <img
          [src]="url()"
          [style.left.%]="at.left"
          [style.top.%]="at.top"
          [style.width.%]="at.width"
          [style.height.%]="at.height"
          alt=""
          aria-hidden="true"
          decoding="sync"
        />
      </div>
    } @else {
      <img [src]="url()" alt="" aria-hidden="true" decoding="sync" />
    }
  `,
  host: { '[class.whole]': 'part() === null' },
})
export class FindPicture {
  readonly kind = input.required<FindKind>();
  /** The id of the artefact that it is, if that's known. Without one, it's the pewter lion. */
  readonly artefact = input<string | null>(null);
  /** Which tile of its shape to show, or null for the whole thing. */
  readonly part = input<number | null>(null);
  /** How many quarter turns to the right it lies at. */
  readonly turns = input(0);

  private readonly known = computed(() => this.artefact() ?? 'eel');
  private readonly parts = computed(() => {
    const kind = this.kind();
    return kind === 'artefact' ? ARTEFACT_DRAWINGS[this.known()] : FIND_DRAWINGS[kind];
  });
  /** How many tiles wide and high it is. */
  private readonly size = computed(() => {
    const shape = shapeOf(this.kind(), this.known());
    const tiles = (side: 0 | 1) => Math.max(...shape.map((spot) => spot[side])) + 1;
    return { shape, wide: tiles(1), high: tiles(0) };
  });
  protected readonly url = computed(() => {
    const { wide, high } = this.size();
    return pictureUrl({ tint: '#f4bd58', parts: this.parts() }, `0 0 ${wide * 100} ${high * 100}`);
  });
  /** Where the whole picture lies around the tile that shows a part of it, in percent of the tile. */
  protected readonly place = computed(() => {
    const part = this.part();
    if (part === null) return null;
    const { shape, wide, high } = this.size();
    const [row, column] = shape[part];
    return {
      left: -100 * (column + wide * ROOM),
      top: -100 * (row + high * ROOM),
      width: 100 * wide * (1 + 2 * ROOM),
      height: 100 * high * (1 + 2 * ROOM),
    };
  });
}
