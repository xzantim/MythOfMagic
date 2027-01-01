import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { AmountPipe, formatRate } from './amount.pipe';
import { ExamineText } from './examine-text';
import { ExamineService } from './examine.service';
import { RESOURCES } from './game.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';

/** The card that opens when the player examines something. */
@Component({
  imports: [AmountPipe, ExamineText, PictureComponent],
  selector: 'app-examine-card',
  styles: `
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
    .inside {
      display: grid;
      gap: 0.75rem;
    }
    header {
      display: flex;
      gap: 0.875rem;
      align-items: center;
    }
    header app-picture {
      width: 4.5rem;
      height: 4.5rem;
    }
    h2,
    p {
      margin: 0;
    }
    h2 {
      font-size: 1.5rem;
    }
    .have {
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .known {
      color: var(--muted);
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.5;
    }
  `,
  template: `
    <dialog
      #dialog
      class="framed"
      aria-labelledby="examine-title"
      (close)="examine.close()"
      (click)="$event.target === dialog && examine.close()"
    >
      @if (examine.shown(); as shown) {
        <div class="inside">
          <header>
            @if (resource(); as resource) {
              <app-picture class="well" [of]="resource.id" />
            }
            <div>
              <h2 id="examine-title">{{ shown.name }}</h2>
              @if (resource(); as resource) {
                @if (resource.tier; as tier) {
                  <p class="have">Tier {{ tier }}</p>
                }
                <p class="have">You have {{ floor(game.amounts()[resource.id]) | amount }}</p>
              }
            </div>
          </header>
          @if (shown.text) {
            <p class="known">{{ shown.text }}</p>
          }
          <!-- The browser fetches this part, with all its words, the first time that it is needed. -->
          @defer {
            <app-examine-text [of]="shown.id" />
          } @placeholder {
            <p class="known">Loading…</p>
          } @error {
            <p class="known">This part didn’t load. Reload the page and try again.</p>
          }
          @if (shown.id === 'mana' && game.manaIncome() > 0) {
            <!-- Where the mana that comes in by itself goes. -->
            <p class="have">
              Magic and towers {{ formatRate(game.manaIncome()) }}
              @if (game.toolDrain(); as drain) {
                · Your tools {{ formatRate(-drain) }}
              }
              @if (others(); as rate) {
                · Your tasks {{ formatRate(rate) }}
              }
            </p>
          }
          @if (shown.bonus) {
            <p class="bonus">{{ shown.bonus }}</p>
          }
          @for (fact of shown.facts; track fact) {
            <p class="have">{{ fact }}</p>
          }
          @if (shown.also; as also) {
            <button type="button" (click)="examine.show(also)">
              You sometimes get {{ also.name }} too. See what that’s for
            </button>
          }
          <button type="button" (click)="examine.close()">Close</button>
        </div>
      }
    </dialog>
  `,
})
export class ExamineCard {
  protected readonly examine = inject(ExamineService);
  protected readonly game = inject(GameService);
  private readonly card = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  /** The resource, or null when the player examines an artefact. */
  protected readonly resource = computed(
    () => RESOURCES.find(({ id }) => id === this.examine.shown()?.id) ?? null,
  );
  protected readonly formatRate = formatRate;
  /** What the player's own tasks add to the mana or take away, or 0 if that's next to nothing. */
  protected readonly others = computed(() => {
    const { game } = this;
    const rate = game.balance('mana') - game.manaIncome() + game.toolDrain();
    return Math.abs(rate) < 0.001 ? 0 : rate;
  });
  protected readonly floor = Math.floor;

  constructor() {
    effect(() => {
      const card = this.card().nativeElement;
      // The tests run without a real browser, which has no dialogs.
      if (this.examine.shown() && !card.open) card.showModal?.();
      if (!this.examine.shown() && card.open) card.close();
    });
  }
}
