import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** The same width as in the @media rules of app.css. */
const WIDE_PIXELS = 900;

/** Knows whether there is room for the inventory beside the game, or only above it. */
@Injectable({ providedIn: 'root' })
export class ScreenService {
  readonly wide = signal(isWide());

  constructor() {
    const onResize = () => this.wide.set(isWide());
    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
  }
}

function isWide(): boolean {
  return window.innerWidth > WIDE_PIXELS;
}
