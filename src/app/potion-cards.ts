import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { FAMILIES, FamilyId } from './game.data';
import { GameService } from './game.service';
import { JumpDown } from './jump-down';
import { CONCENTRATIONS, POTIONS, Potion, Step, potionKey, potionName } from './potions.data';
import { PotionEffects } from './potion-effects';
import { PotionService } from './potion.service';
import { PrestigeService } from './prestige.service';
import { QuietPlaceComponent } from './quiet-place';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { Batch, PotionKind, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** With more kinds of bottles than this, the player can choose to see only tonics, for example. */
const LONG_LIST = 6;

/** The Potions area of the Magic tab: what is working now, and what the player could use. */
@Component({
  imports: [
    AmountPipe,
    JumpDown,
    PictureComponent,
    PotionEffects,
    QuietPlaceComponent,
    Switch,
    TimePipe,
  ],
  selector: 'app-potion-cards',
  styles: `
    /* A shelf with a place for each kind of potion, or two for an Alchemist. */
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
      font-size: 0.75rem;
    }
  `,
  template: `
    <div class="working" data-tour="potions-working">
      @for (place of places(); track place.id) {
        @let active = place.active;
        <div [class.empty]="!active">
          <app-picture [of]="active ? active.potion.id : samples[place.family]" />
          @if (active) {
            <span>{{ potionName(active.potion, active.step) }}</span>
            <app-potion-effects [potion]="active.potion" [step]="active.step" />
            <small>{{ potions.timeLeft(active.potion, active.step) | time }} left</small>
          } @else {
            <span>{{ kinds[place.family] }}</span>
            <small>none in use</small>
          }
        </div>
      }
    </div>
    @if (inStock().length > longList) {
      <app-switch label="Kind of potion" [options]="kindChoices" [(value)]="view.potionKind" />
    }
    <div class="amounts">
      <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />
      <app-jump-down
        label="Strongest"
        [to]="strongest()?.key"
        [name]="strongest() && potionName(strongest()!.potion, strongest()!.step)"
        [count]="shown().length"
      />
    </div>
    <div class="cards">
      @for (bottle of shown(); track bottle.key) {
        @let potion = bottle.potion;
        @let step = bottle.step;
        @let isActive = potions.isActive(potion, step);
        @let isFull = potions.room(potion, step) < 1;
        @let count = game.bottlesToUse(potion, step, times());
        <button
          type="button"
          class="card potion"
          [attr.data-tour]="bottle.key"
          [attr.aria-label]="'Use ' + potionName(potion, step)"
          [class.active]="isActive"
          [disabled]="isFull"
          (click)="game.usePotion(potion, step, times())"
        >
          <span class="card-top">
            <app-picture class="well" [of]="potion.id" />
            <span class="card-name">
              {{ potionName(potion, step) }}
              <span class="tier">Tier {{ potion.tier }}</span>
            </span>
          </span>
          <span class="gives">
            <span class="caption">You get</span>
            <app-potion-effects [potion]="potion" [step]="step" />
            <span>for {{ (isFull ? 1 : count) * potions.bottleSeconds() | time }}</span>
          </span>
          @if (isFull) {
            <span>You have 12 hours’ worth in use, and it can’t be more</span>
          } @else if (potions.replacedBy(potion, step, prestige.potionPlaces()); as other) {
            <span class="risky"
              >Ends your {{ potionName(other.potion, other.step).toLowerCase() }}</span
            >
          }
          <span class="fact">
            <span class="caption">Cost</span>
            <span>
              {{ isFull ? 1 : count }} of your {{ game.potionStock(potion, step) | amount }}
              {{ game.potionStock(potion, step) === 1 ? 'bottle' : 'bottles' }}
            </span>
          </span>
        </button>
      }
    </div>
    @if (inStock().length === 0) {
      <app-quiet-place of="potions" />
      <p class="hint">You have no potions. You can brew some under Alchemy on the Crafting tab.</p>
    } @else if (shown().length === 0) {
      <p class="hint">You have no {{ kindName() }} at the moment.</p>
    }
    <p class="hint">
      @if (prestige.potionPlaces() > 1) {
        On your path, two tonics, two oils and two tinctures can work at the same time.
      } @else {
        One tonic, one oil and one tincture can work at the same time.
      }
      Each bottle lasts {{ potions.bottleSeconds() / 60 }} minutes, and you can stack up to 12 hours
      of the same one.
    </p>
    <p class="hint">
      You can make a potion stronger under Alchemy on the Crafting tab. On the Explore tab, an
      ordinary oil can light up a dig and an ordinary tonic can make a familiar’s trip shorter.
    </p>
  `,
})
export class PotionCards {
  protected readonly game = inject(GameService);
  protected readonly potions = inject(PotionService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);
  protected readonly kinds: Record<FamilyId, string> = {
    plants: 'Tonic',
    wood: 'Oil',
    metals: 'Tincture',
  };
  /** The pictures for the places where no potion is working. */
  protected readonly samples = { plants: 'tonic1', wood: 'oil1', metals: 'tincture1' } as const;
  protected readonly batches: { id: Batch; name: string }[] = [
    { id: '1', name: '×1' },
    { id: '10', name: '×10' },
    { id: 'max', name: 'Max' },
  ];
  protected readonly kindChoices: { id: PotionKind; name: string }[] = [
    { id: 'all', name: 'All' },
    { id: 'plants', name: 'Tonics' },
    { id: 'wood', name: 'Oils' },
    { id: 'metals', name: 'Tinctures' },
  ];
  protected readonly kindName = computed(() =>
    this.kindChoices.find(({ id }) => id === this.view.potionKind())!.name.toLowerCase(),
  );

  protected readonly times = computed(() =>
    this.view.batch() === 'max' ? Infinity : Number(this.view.batch()),
  );

  /** Where potions can work: a place for each kind, or two of them, with what is there now. */
  protected readonly places = computed(() =>
    Array.from({ length: this.prestige.potionPlaces() }, (_, row) =>
      FAMILIES.map(({ id: family }) => ({
        id: `${family}${row}`,
        family,
        active: this.potions
          .active()
          .filter(({ potion }) => potion.family.id === family)
          .at(row),
      })),
    ).flat(),
  );

  /** The bottles that the player has, lowest tier first, and the most concentrated ones of each last. */
  protected readonly inStock = computed(() =>
    [...POTIONS]
      .sort((a, b) => a.tier - b.tier)
      .flatMap((potion) =>
        CONCENTRATIONS.map(({ step }) => ({ potion, step, key: potionKey(potion, step) })).filter(
          ({ step }) => this.game.potionStock(potion, step) >= 1,
        ),
      ),
  );
  protected readonly shown = computed<{ potion: Potion; step: Step; key: string }[]>(() => {
    const kind = this.view.potionKind();
    // A short list has no switch, so then nothing may hide.
    if (kind === 'all' || this.inStock().length <= LONG_LIST) return this.inStock();
    return this.inStock().filter(({ potion }) => potion.family.id === kind);
  });

  protected readonly strongest = computed(() => this.shown().at(-1));

  protected readonly longList = LONG_LIST;
  protected readonly potionName = potionName;
}
