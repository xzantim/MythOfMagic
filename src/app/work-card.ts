import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { BONUS_NAMES, FAMILIES } from './game.data';
import { GameService } from './game.service';
import { WakingService } from './waking.service';
import { Work, workNeed } from './works.data';
import { WorksService } from './works.service';

/** What the valley builds from the raw materials that the stores have no room for. */
@Component({
  imports: [AmountPipe],
  selector: 'app-work-card',
  styles: `
    .note {
      display: grid;
      gap: 0.5rem;
    }
    h2,
    p,
    .hint {
      margin: 0;
    }
    progress {
      width: 100%;
    }
    button {
      justify-self: start;
    }
  `,
  template: `
    <section class="note" data-tour="work">
      <h2>{{ work().name }} ({{ level() }})</h2>
      <p>{{ text() }}</p>
      <span class="gives">+{{ percent() * level() }}% {{ bonusName() }}</span>
      <progress
        [attr.aria-label]="'Next level of ' + work().name"
        [value]="done() / need()"
      ></progress>
      <span class="hint">
        {{ floor(done()) | amount }} / {{ need() | amount: 'round' }} for another {{ percent() }}%.
        Higher tiers count for more. A rewrite starts it again.
      </span>
      <button type="button" [disabled]="!hasSome()" (click)="game.bringHalf(work())">
        Give half of your raw {{ family().name.toLowerCase() }}
      </button>
    </section>
  `,
})
export class WorkCard {
  protected readonly game = inject(GameService);
  private readonly works = inject(WorksService);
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
  protected readonly floor = Math.floor;
}
