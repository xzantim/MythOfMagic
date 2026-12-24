import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { NAME_PART, WAKING_SCENE } from './waking.data';
import { WakingCircles } from './waking-circles';
import { WakingService } from './waking.service';

/** The end of the main story, over the whole screen. The player reads it one part at a time. */
@Component({
  imports: [WakingCircles],
  selector: 'app-waking-scene',
  styles: `
    dialog {
      box-sizing: border-box;
      width: 100vw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      margin: 0;
      padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom));
      border: none;
      background: radial-gradient(circle at 50% 25%, #3d2768, var(--background) 65%);
      color: var(--text);
      overflow-y: auto;
    }
    .inside {
      display: grid;
      gap: 1.25rem;
      align-content: center;
      justify-items: center;
      max-width: 34rem;
      min-height: 100%;
      margin: 0 auto;
    }
    app-waking-circles {
      width: min(15rem, 32vh);
    }
    p {
      margin: 0;
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 1.1875rem;
      line-height: 1.6;
      animation: appear 1.2s ease-out;
    }
    button {
      min-width: 10rem;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      p {
        animation: none;
      }
    }
  `,
  template: `
    <!-- The browser keeps the keyboard inside an open dialog, and Escape closes it. -->
    <dialog #dialog aria-label="The Waking" (close)="waking.sceneOpen.set(false)">
      @if (waking.sceneOpen()) {
        <div class="inside">
          <app-waking-circles />
          <div aria-live="polite">
            @for (text of [part()]; track text) {
              <p>{{ text }}</p>
            }
          </div>
          <button type="button" class="special" (click)="next()">
            {{ buttonText() }}
          </button>
        </div>
      }
    </dialog>
  `,
})
export class WakingScene {
  protected readonly waking = inject(WakingService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly index = signal(0);
  protected readonly part = computed(() => WAKING_SCENE[this.index()]);
  protected readonly isLast = computed(() => this.index() === WAKING_SCENE.length - 1);

  /** Before the last part the player says their name, if they wrote one in the last circle. */
  protected readonly buttonText = computed(() => {
    if (this.isLast()) return 'Good morning';
    if (this.index() === NAME_PART) return this.waking.name() || 'Say it';
    return 'Go on';
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.waking.sceneOpen()) {
        this.index.set(0);
        // The tests run without a real browser, which has no dialogs.
        if (!dialog.open) dialog.showModal?.();
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  protected next(): void {
    if (this.isLast()) this.waking.sceneOpen.set(false);
    else this.index.update((index) => index + 1);
  }
}
