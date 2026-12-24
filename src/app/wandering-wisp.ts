import { Component, DestroyRef, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { WispService } from './wisp.service';

/** How long the player sees what a wisp brought. */
const GIFT_MS = 3_000;

/** A light that floats over the page now and then. A tap catches it, and it brings something. */
@Component({
  selector: 'app-wandering-wisp',
  styles: `
    :host {
      position: fixed;
      right: 0.75rem;
      bottom: calc(1.25rem + var(--tutorial-room, 0px));
      z-index: 2;
      display: flex;
      gap: 0.5rem;
      align-items: center;
      /* Only the wisp itself takes taps, not the empty space around it. */
      pointer-events: none;
    }
    button {
      position: relative;
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      padding: 0;
      border: none;
      border-radius: 50%;
      box-shadow: none;
      background: radial-gradient(circle, #fffbe6 0 12%, #ffd77a 26%, #5fb8ff80 48%, #5fb8ff00 70%);
      font-weight: 700;
      pointer-events: auto;
      animation: drift 6s ease-in-out infinite alternate;
    }
    button:active:enabled {
      background: radial-gradient(circle, #ffffff 0 20%, #ffd77a 40%, #5fb8ff00 70%);
    }
    .count {
      position: absolute;
      top: 0;
      right: 0;
      min-width: 1.25rem;
      border-radius: 999px;
      background: var(--accent);
      color: var(--on-accent);
      font-size: 0.75rem;
      line-height: 1.25rem;
    }
    p {
      margin: 0;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--accent);
      border-radius: 6px;
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    p:empty {
      display: none;
    }
    @keyframes drift {
      0% {
        transform: translate(0, 0) scale(0.92);
      }
      50% {
        transform: translate(-10px, -14px) scale(1.06);
      }
      100% {
        transform: translate(2px, -24px) scale(0.96);
      }
    }
    /* Some people get dizzy from movement and tell their device so. */
    @media (prefers-reduced-motion: reduce) {
      button {
        animation: none;
      }
    }
    /* Above the tabs on a phone. */
    @media (max-width: 600px) {
      :host {
        bottom: calc(
          var(--tabs-height) + 0.75rem + env(safe-area-inset-bottom) + var(--tutorial-room, 0px)
        );
      }
    }
  `,
  template: `
    <p role="status">{{ gift() }}</p>
    @if (wisps.waiting(); as waiting) {
      <button
        type="button"
        [attr.aria-label]="'Catch a wandering wisp. Waiting: ' + waiting"
        (click)="catch()"
      >
        @if (waiting > 1) {
          <span class="count">{{ waiting }}</span>
        }
      </button>
    }
  `,
})
export class WanderingWisp {
  private readonly game = inject(GameService);
  protected readonly wisps = inject(WispService);
  /** What the last wisp brought. Empty again after a few seconds. */
  protected readonly gift = signal('');
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected catch(): void {
    this.gift.set(this.game.catchWisp() ?? '');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.gift.set(''), GIFT_MS);
  }
}
