import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { FAMILIES, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { JumpDown } from './jump-down';
import { POTIONS, POTION_USES, Potion, PotionUse, potionBonus } from './potions.data';
import { PotionService } from './potion.service';
import { PrestigeService } from './prestige.service';
import { QuietPlaceComponent } from './quiet-place';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { Batch, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** The Potions area of the Magic tab: what is working now, and what the player could use. */
@Component({
  imports: [
    AmountPipe,
    JumpDown,
    PercentPipe,
    PictureComponent,
    QuietPlaceComponent,
    Switch,
    TimePipe,
  ],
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
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
      gap: 0.75rem;
      max-width: 76rem;
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }
    .potion {
      display: grid;
      gap: 0.5rem;
      padding: 0.625rem 0.75rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }
    .top {
      display: flex;
      gap: 0.625rem;
      align-items: center;
    }
    .top small {
      margin-left: auto;
    }
    /* The two ways to use a potion. */
    .uses {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .uses .card {
      --pad: 0.625rem;
    }
    .use-name {
      color: var(--text);
      font-weight: 600;
    }
    /* The name of the potion is above both, so one line is enough here. It stays at the bottom. */
    .cost {
      margin-top: auto;
      padding-top: 0.25rem;
      border-top: 1px solid var(--line);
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
            <small>none in use</small>
          }
        </div>
      }
    </div>
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
    <app-jump-down
      label="Strongest"
      [to]="strongest()?.id"
      [name]="strongest() && names[strongest()!.id]"
      [count]="inStock().length"
    />
    <ul>
      @for (potion of inStock(); track potion.id) {
        <li class="potion" [attr.data-tour]="potion.id">
          <div class="top">
            <app-picture class="well" [of]="potion.id" />
            <span class="card-name">{{ names[potion.id] }}</span>
            <small>{{ floor(game.amounts()[potion.id]) | amount }} in stock</small>
          </div>
          <div class="uses">
            @for (use of usesOf(potion); track use.id) {
              @let working = game.useOf(potion, use);
              @let isActive = potions.isActive(potion, working);
              @let isFull = potions.room(potion, working) < 1;
              @let bottles = game.bottlesToUse(potion, use, times());
              <button
                type="button"
                class="card"
                [attr.aria-label]="names[potion.id] + ' ' + use.name"
                [class.active]="isActive"
                [disabled]="isFull"
                (click)="game.usePotion(potion, use, times())"
              >
                <span class="use-name">{{ capitalise(use.name) }}</span>
                <span class="gives">
                  <span class="caption">You get</span>
                  <span>
                    +{{ bonus(use, potion.tier) | percent }} {{ use.text }} for
                    {{ (isFull ? 1 : bottles) * potions.bottleSeconds() | time }}
                  </span>
                </span>
                @if (isFull) {
                  <span>You have 12 hours’ worth in use, which is the most you can</span>
                } @else {
                  @if (!isActive && potions.active()[potion.family.id]; as other) {
                    <span class="risky">Ends your {{ names[other.potion.id].toLowerCase() }}</span>
                  }
                  <span class="fact cost">
                    <span class="caption">Cost</span>
                    <span>{{ bottles }} {{ bottles === 1 ? 'bottle' : 'bottles' }}</span>
                  </span>
                }
              </button>
            }
          </div>
        </li>
      }
    </ul>
    @if (inStock().length === 0) {
      <app-quiet-place of="potions" />
      <p class="hint">
        You have no potions. You can brew some under Alchemy on the Processing tab.
      </p>
    }
    <p class="hint">
      One tonic, one oil and one tincture can work at the same time. Each bottle lasts
      {{ potions.bottleSeconds() / 60 }} minutes, and you can stack up to 12 hours of the same one.
    </p>
    <p class="hint">
      On the Explore tab, an oil can light up a dig and a tonic can make a familiar’s trip shorter.
    </p>
  `,
})
export class PotionCards {
  protected readonly game = inject(GameService);
  protected readonly potions = inject(PotionService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  /** What a use adds for this player, whose path can make potions stronger. */
  protected bonus(use: PotionUse, tier: Potion['tier']): number {
    return potionBonus(use, tier) * this.prestige.effects().potions;
  }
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
  /** The bottles that the player has, the weakest first. Tonics, oils and tinctures share the list. */
  protected readonly inStock = computed(() =>
    POTIONS.filter(({ id }) => this.game.amounts()[id] >= 1).sort((a, b) => a.tier - b.tier),
  );
  protected readonly strongest = computed(() => this.inStock().at(-1));
  protected usesOf({ family }: Potion): PotionUse[] {
    return POTION_USES.filter((use) => use.family === family.id);
  }

  protected capitalise(name: string): string {
    return name[0].toUpperCase() + name.slice(1);
  }

  protected readonly floor = Math.floor;
}
