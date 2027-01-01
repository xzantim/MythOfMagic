import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** The same width as in the @media rules of app.css. */
const WIDE_PIXELS = 900;
const PHONE_PIXELS = 600;
/** A window this low is a phone held sideways, or a page that is zoomed in a lot. */
const LOW_PIXELS = 500;

/**
 * Knows whether there is room for the inventory beside the game, or only above it, and whether this is
 * a phone, where some parts are smaller. Use it where the page itself differs. Looks belong in CSS.
 */
@Injectable({ providedIn: 'root' })
export class ScreenService {
  readonly wide = signal(isWide());
  readonly phone = signal(isPhone());

  constructor() {
    const onResize = () => {
      this.wide.set(isWide());
      this.phone.set(isPhone());
    };
    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
  }
}

function isWide(): boolean {
  return window.innerWidth > WIDE_PIXELS && window.innerHeight > LOW_PIXELS;
}

function isPhone(): boolean {
  return window.innerWidth <= PHONE_PIXELS;
}
