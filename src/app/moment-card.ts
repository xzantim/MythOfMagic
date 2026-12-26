import { GainText } from './gain-text';
import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { GameService } from './game.service';
import { MomentService } from './moment.service';
import { Moment } from './moments.data';
import { PrestigeService } from './prestige.service';
import { TabIcon } from './tab-icon';

/** A small button that says that something has happened, and the dialog that it opens. */
@Component({
  imports: [GainText, TabIcon],
  selector: 'app-moment-card',
  styles: `
    .call {
      position: fixed;
      /* Over the empty end of the log. */
      right: 0.75rem;
      bottom: calc(1.375rem + var(--tutorial-room, 0px));
      z-index: 2;
      display: flex;
      gap: 0.375rem;
      align-items: center;
      max-width: calc(100vw - 6rem);
      border-color: var(--bonus);
      border-radius: 999px;
      background: var(--chosen);
      box-shadow:
        inset 0 1px 0 #ffffff26,
        0 4px 16px #000000b3;
      color: #d9fff0;
      font-size: 0.875rem;
      animation: arrive 0.4s ease-out;
    }
    @keyframes arrive {
      from {
        opacity: 0;
        translate: 0 1rem;
      }
    }
    dialog {
      box-sizing: border-box;
      width: min(26rem, 100vw - 1.5rem);
      padding: 1.5rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#f4bd5814, transparent 8rem), var(--surface);
      box-shadow: 0 12px 48px #000000cc;
      color: var(--text);
    }
    dialog::backdrop {
      background: #060c12cc;
    }
    .inside,
    .choices {
      display: grid;
      gap: 0.75rem;
    }
    h2,
    p {
      margin: 0;
    }
    p:not(.bonus, .risky) {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.5;
    }
    h2 {
      text-align: center;
      font-size: 1.5rem;
    }
    .choices button {
      display: grid;
      gap: 0.125rem;
      text-align: left;
    }
    small {
      font-size: 0.875rem;
    }
    /* On a phone this goes above the tabs, on the left. */
    @media (max-width: 600px) {
      .call {
        right: auto;
        left: 0.75rem;
        bottom: calc(
          var(--tabs-height) + 0.75rem + env(safe-area-inset-bottom) + var(--tutorial-room, 0px)
        );
        justify-content: center;
        min-width: 44px;
        padding-inline: 0.75rem;
      }
      dialog {
        margin-bottom: calc(1rem + env(safe-area-inset-bottom));
      }
    }
    /* After a while only the sparkle stays, because the title covers what is under it. */
    @media (max-width: 600px) {
      .title {
        overflow: hidden;
        white-space: nowrap;
        animation: fold 0.5s ease-in 6s forwards;
      }
    }
    @keyframes fold {
      from {
        max-width: 16rem;
      }
      to {
        max-width: 0;
        margin-left: -0.375rem;
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .title {
        animation-duration: 0s;
      }
      .call {
        animation: none;
      }
    }
  `,
  template: `
    @if (moments.waiting(); as moment) {
      <button type="button" class="call" data-tour="moment" (click)="open(moment)">
        <app-tab-icon tab="Magic" /> <span class="title">{{ moment.title }}</span>
      </button>
    }
    <dialog #dialog class="framed" aria-labelledby="moment-title" (close)="shown.set(null)">
      @if (shown(); as moment) {
        <div class="inside">
          <h2 id="moment-title">{{ moment.title }}</h2>
          @if (outcome(); as result) {
            <p role="status">{{ result.text }}</p>
            <p [class]="result.gained ? 'bonus' : 'risky'">
              <app-gain-text [text]="result.gained ?? 'Nothing'" />
            </p>
            <button type="button" (click)="shown.set(null)">Back to work</button>
          } @else {
            <p>{{ moment.text }}</p>
            @if (prestige.hasRule('bothChoices')) {
              <p class="bonus">You get the rewards of both choices.</p>
            }
            <div class="choices">
              @for (choice of moment.choices; track choice.name) {
                <button type="button" (click)="choose($index)">
                  <span>{{ choice.name }}</span>
                  <small class="bonus">{{ game.momentText(moment, choice) }}</small>
                </button>
              }
            </div>
          }
        </div>
      }
    </dialog>
  `,
})
export class MomentCard {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly moments = inject(MomentService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  /** The one in the dialog. It stays there after the choice, to show what came of it. */
  protected readonly shown = signal<Moment | null>(null);
  protected readonly outcome = signal<{ text: string; gained: string | null } | null>(null);

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      // The tests run without a real browser, which has no dialogs.
      if (this.shown() && !dialog.open) dialog.showModal?.();
      if (!this.shown() && dialog.open) dialog.close();
    });
  }

  protected choose(index: number): void {
    const outcome = this.game.chooseMoment(index);
    this.outcome.set(outcome);
    // Another tab can have dealt with it already, and then there is nothing left to choose.
    if (!outcome) this.shown.set(null);
  }

  protected open(moment: Moment): void {
    this.outcome.set(null);
    this.shown.set(moment);
  }
}
