import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { Amounts, FAMILIES, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { OlderTiers } from './older-tiers';
import { POTIONS, POTION_USES, Potion, PotionUse, potionBonus } from './potions.data';
import { PotionService } from './potion.service';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { Batch, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** The Potions area of the Magic tab: what is working now, and what the player could use. */
@Component({
  imports: [AmountPipe, Cost, OlderTiers, PercentPipe, PictureComponent, Switch, TimePipe],
  selector: 'app-potion-cards',
  styles: `
    /* A shelf with a place for each kind of potion. */
    .working {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
      max-width: 34.5rem;
      margin-bottom: 0.75rem;
    }
    .working > div {
      display: grid;
      gap: 0.125rem;
      align-content: start;
      justify-items: center;
      padding: 0.625rem 0.375rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-size: 0.875rem;
      line-height: 1.3;
      text-align: center;
    }
    .working .empty {
      border-style: dashed;
      background: none;
      box-shadow: none;
    }
    .empty app-picture {
      filter: grayscale(1) brightness(0.55);
    }
    small {
      color: var(--muted);
    }
  `,
  template: `
    <div class="working">
      @for (family of families; track family.id) {
        @let active = potions.active()[family.id];
        <div [class.empty]="!active">
          <app-picture [of]="active ? active.potion.id : samples[family.id]" />
          @if (active) {
            <span>{{ names[active.potion.id] }}</span>
            <span class="bonus">+{{ bonus(active.use, active.potion.tier) | percent }}</span>
            <small
              >{{ active.use.name }}, {{ potions.secondsLeft()[family.id]! | time }} left</small
            >
          } @else {
            <span>{{ kinds[family.id] }}</span>
            <small>none working</small>
          }
        </div>
      }
    </div>
    <p class="hint">
      One tonic, one oil and one tincture can work at the same time. Each bottle lasts
      {{ potions.bottleSeconds() / 60 }} minutes, and you can stack up to 12 hours of the same one.
    </p>
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
    <div class="cards">
      @for (potion of shown(); track potion.id) {
        @for (use of usesOf(potion); track use.id) {
          @let isActive = potions.isActive(potion, use);
          @let isFull = potions.room(potion, use) < 1;
          @let bottles = game.bottlesToUse(potion, use, times());
          <button
            type="button"
            class="card"
            [class.active]="isActive"
            [disabled]="isFull"
            (click)="game.usePotion(potion, use, times())"
          >
            <span class="card-top">
              <app-picture class="well" [of]="potion.id" />
              <span class="card-name">{{ names[potion.id] }}</span>
            </span>
            <span>{{ use.name }}</span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>
                +{{ bonus(use, potion.tier) | percent }} {{ use.text }} for
                {{ (isFull ? 1 : bottles) * potions.bottleSeconds() | time }}
              </span>
            </span>
            @if (isFull) {
              <span>That’s 12 hours’ worth already</span>
            } @else if (!isActive && potions.active()[potion.family.id]; as other) {
              <span class="risky">Ends your {{ names[other.potion.id].toLowerCase() }}</span>
            }
            <span class="fact">
              <span>In stock</span>
              <span>{{ floor(game.amounts()[potion.id]) | amount }}</span>
            </span>
            @if (!isFull) {
              <app-cost [cost]="bottleCost(potion, bottles)" />
            }
          </button>
        }
      } @empty {
        <p class="hint">None in stock. You can brew some under Alchemy on the Processing tab.</p>
      }
    </div>
    <app-older-tiers [count]="older()" />
  `,
})
export class PotionCards {
  protected readonly game = inject(GameService);
  protected readonly potions = inject(PotionService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly bonus = potionBonus;
  protected readonly families = FAMILIES;
  protected readonly kinds = { plants: 'Tonic', wood: 'Oil', metals: 'Tincture' };
  /** The pictures for the places where no potion is working. */
  protected readonly samples = { plants: 'tonic1', wood: 'oil1', metals: 'tincture1' } as const;
  protected readonly batches: { id: Batch; name: string }[] = [
    { id: '1', name: '×1' },
    { id: '10', name: '×10' },
    { id: 'max', name: 'Max' },
  ];

  protected readonly times = computed(() =>
    this.view.batch() === 'max' ? Infinity : Number(this.view.batch()),
  );
  /** The bottles that the player has, the strongest first. Tonics, oils and tinctures share the list. */
  private readonly inStock = computed(() =>
    POTIONS.filter(({ id }) => this.game.amounts()[id] >= 1).sort((a, b) => b.tier - a.tier),
  );
  /** The best of each kind. Weaker ones only add clutter. */
  private readonly best = computed(() =>
    this.inStock().filter(
      (potion, index, all) => all.findIndex(({ family }) => family === potion.family) === index,
    ),
  );
  /** Those, and the ones that are working, or everything if the player asks for that. */
  protected readonly shown = computed(() =>
    this.view.showOlder()
      ? this.inStock()
      : this.inStock().filter(
          (potion) =>
            this.best().includes(potion) ||
            this.potions.active()[potion.family.id]?.potion === potion,
        ),
  );
  protected readonly older = computed(() => this.inStock().length - this.best().length);

  /** A template can't build an object with a name that it works out, so this does it. */
  protected bottleCost({ id }: Potion, bottles: number): Amounts {
    return { [id]: bottles };
  }

  protected usesOf({ family }: Potion): PotionUse[] {
    return POTION_USES.filter((use) => use.family === family.id);
  }

  protected readonly floor = Math.floor;
}
