import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { DivinityService } from './divinity.service';
import { tellKeepsake } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { NAME_PART, WAKING_SCENE, laterScene } from './waking-scene.data';
import { PaintingComponent } from './painting';
import { WakingCircles } from './waking-circles';
import { wakingHill } from './waking-hill.data';
import { WakingService } from './waking.service';

/** The end of the main story, over the whole screen. The player reads it one part at a time. */
@Component({
  imports: [PaintingComponent, WakingCircles],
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
      background: radial-gradient(circle at 50% 25%, #2b4a6b, var(--background) 65%);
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
    app-painting {
      width: min(20rem, 100%);
      margin-top: -1rem;
    }
    p {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.3125rem;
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
          <app-painting [of]="hill()" />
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
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly index = signal(0);
  /** From the second book on, the player isn't alone on the hill. */
  private readonly parts = computed(() => {
    const newest = this.divinity.joined().at(-1);
    const scene = newest ? laterScene(this.divinity.nameOf(newest)) : WAKING_SCENE;
    return scene.map((text) => tellKeepsake(text, this.keepsake));
  });
  protected readonly part = computed(() => this.parts()[this.index()]);
  protected readonly isLast = computed(() => this.index() === WAKING_SCENE.length - 1);

  /** Before the last part the player says their name, if they wrote one in the last circle. */
  /** The lamps light up as soon as the word is said, and so does the keepsake. */
  protected readonly hill = computed(() =>
    wakingHill(this.keepsake.look(), this.index() > NAME_PART),
  );
  protected readonly buttonText = computed(() => {
    if (this.isLast()) return 'Good morning';
    if (this.index() === NAME_PART) return this.waking.name().trim() || 'Say it';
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
