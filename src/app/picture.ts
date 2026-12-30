import { Component, computed, input, signal } from '@angular/core';
import type { LaterShape } from './later-pictures.data';
import { Drawing, pictureUrl } from './picture-paint';
import { Picture, PictureId, finishOf, partsOf, pictureOf } from './pictures.data';

export type { Drawing } from './picture-paint';

/** The drawings that aren't in the first download, once the browser has them. */
const later = signal<Record<LaterShape, Drawing['parts']> | null>(null);
let isFetching = false;

async function fetchLater(): Promise<void> {
  if (isFetching) return;
  isFetching = true;
  try {
    later.set((await import('./later-pictures.data')).LATER_DRAWINGS);
  } catch {
    // There was no connection. The next picture that needs them tries again.
    isFetching = false;
  }
}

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
    /* The picture has some room around the drawing for shadows (ROOM in picture-paint.ts), which
       isn't part of the size that the parent asked for. */
    img {
      display: block;
      width: 112.5%;
      max-width: none;
      height: 112.5%;
      margin: -6.25%;
      pointer-events: none;
    }
  `,
  template: `<img
    [attr.src]="url()"
    alt=""
    aria-hidden="true"
    decoding="sync"
    draggable="false"
  />`,
})
export class PictureComponent {
  /** An id, a shape in a colour of its own, or a drawing that isn't in pictures.data.ts. */
  readonly of = input.required<PictureId | Picture | Drawing>();
  /** The grid that it is drawn on. Only large drawings, such as the one in the mirror, need another. */
  readonly box = input<string>();
  protected readonly url = computed(() => {
    const of = this.of();
    if (typeof of !== 'string' && 'parts' in of) return pictureUrl(of, this.box());
    const { shape, tint } = typeof of === 'string' ? pictureOf(of) : of;
    const parts = partsOf(shape) ?? later()?.[shape as LaterShape];
    if (!parts) {
      void fetchLater();
      return null;
    }
    return pictureUrl({ tint, parts, finish: finishOf(shape) }, this.box());
  });
}
