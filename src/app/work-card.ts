import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { BONUS_NAMES, FAMILIES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { WakingService } from './waking.service';
import { TimePipe } from './time.pipe';
import { ViewState } from './view-state';
import { WORK_FOR, Work, workNeed } from './works.data';
import { WorksService } from './works.service';

/** What the valley builds from what the stores have no room for. */
@Component({
  imports: [AmountPipe, TimePipe],
  selector: 'app-work-card',
  styles: `
    .note {
      display: grid;
      gap: 0.5rem;
      padding: 0.375rem 0.5rem;
    }
    /* One row: what it is and does, and the one thing to do with it. */
    .row {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .open {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: 0 0.625rem;
      align-items: baseline;
      align-content: center;
      min-width: 0;
      padding: 0.25rem;
      border: none;
      background: none;
      box-shadow: none;
      text-align: left;
    }
    strong {
      font-family: var(--story-font);
      font-size: 1.125rem;
    }
    .open .gives {
      white-space: nowrap;
      font-size: 0.875rem;
    }
    .give {
      flex: none;
      max-width: 7rem;
      padding-inline: 0.75rem;
      line-height: 1.25;
      font-size: 0.875rem;
    }
    .more {
      display: grid;
      gap: 0.5rem;
      padding: 0 0.25rem 0.375rem;
    }
    p,
    .hint {
      margin: 0;
    }
    progress {
      width: 100%;
    }
  `,
  template: `
    <section class="note" data-tour="work">
      <div class="row">
        <button
          type="button"
          class="open"
          [attr.aria-expanded]="isOpen()"
          (click)="isOpen.set(!isOpen())"
        >
          <strong>{{ work().name }} ({{ level() }})</strong>
          <span class="gives"
            >+{{ percent() * level() }}% {{ bonusName() }}
            <span aria-hidden="true">{{ isOpen() ? '▴' : '▾' }}</span></span
          >
        </button>
        <button type="button" class="give" [disabled]="!hasSome()" (click)="game.bringHalf(work())">
          Give half your {{ family().name.toLowerCase() }}
        </button>
      </div>
      <progress
        [attr.aria-label]="'Next level of ' + work().name"
        [value]="done() / need()"
      ></progress>
      @if (isOpen()) {
        <div class="more">
          <p>{{ text() }}</p>
          <span class="hint">
            {{ floor(done()) | amount }} / {{ need() | amount: 'round' }} for another
            {{ percent() }}%. Higher tiers count for more. A rewrite starts it again. The button
            gives half of your raw {{ family().name.toLowerCase()
            }}{{ hasFull() ? ' and of what’s full' : '' }}.
          </span>
          @if (game.cartPlaces() > 0) {
            <label>
              <input
                type="checkbox"
                [checked]="!works.closed().includes(work().id)"
                (change)="works.toggleCarts(work().id)"
              />
              Let carts come for what’s full
            </label>
            <span class="hint">
              {{ cartText() }}
              @if (nextCart(); as seconds) {
                The next one is back in {{ seconds | time }}.
              }
            </span>
          }
        </div>
      }
    </section>
  `,
})
export class WorkCard implements OnInit {
  private readonly view = inject(ViewState);
  /** Open the first time that the player sees it, and after that only when they tap it. */
  protected readonly isOpen = signal(false);
  protected readonly game = inject(GameService);
  protected readonly works = inject(WorksService);
  private readonly waking = inject(WakingService);
  readonly work = input.required<Work>();
  protected readonly text = computed(
    () => (this.waking.woken() && this.work().textAwake) || this.work().text,
  );
  protected readonly level = computed(() => this.works.levels()[this.work().id]);
  protected readonly done = computed(() => this.works.done()[this.work().id]);
  protected readonly need = computed(() => workNeed(this.level()));
  protected readonly percent = computed(() => Math.round(this.work().bonus.amount * 100));
  protected readonly bonusName = computed(() => BONUS_NAMES[this.work().bonus.id]);
  protected readonly family = computed(() => FAMILIES.find(({ id }) => id === this.work().id)!);
  protected readonly hasSome = computed(
    () => Object.keys(this.game.halfFor(this.work())).length > 0,
  );
  /** Whether there's something else than raw materials in it. */
  protected readonly hasFull = computed(() =>
    Object.keys(this.game.halfFor(this.work())).some((id) => !WORK_FOR[id as ResourceId]?.isRaw),
  );
  protected readonly cartText = computed(() => {
    const all = this.game.cartPlaces();
    const home = all - this.works.carts().length;
    const carts = all === 1 ? 'Your cart is' : `${home} of your ${all} carts are`;
    const where = all === 1 && home === 0 ? 'out in the valley' : 'ready';
    return `${carts} ${where}. A cart takes a quarter of what fits in the store, when you have no room left for what you’re making.`;
  });
  /** How long until a cart comes back, or 0 if they are all here. */
  protected readonly nextCart = computed(() =>
    this.works.carts().length > 0 ? Math.min(...this.works.carts()) : 0,
  );
  protected readonly floor = Math.floor;

  ngOnInit(): void {
    this.isOpen.set(!this.view.seen().includes('works'));
    this.view.markSeen('works');
  }
}
