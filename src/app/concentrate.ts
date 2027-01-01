import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { FAMILIES, scaleAmounts } from './game.data';
import { GameService } from './game.service';
import { InfoButton } from './info-button';
import { JumpDown } from './jump-down';
import { KindButtons } from './kind-buttons';
import { PictureComponent } from './picture';
import { PotionEffects } from './potion-effects';
import { PotionService } from './potion.service';
import {
  CONCENTRATIONS,
  MOST_BOTTLES,
  POTIONS,
  Potion,
  STEPS_UP,
  Step,
  potionName,
  stepLevel,
  weakerBottles,
} from './potions.data';
import { PrestigeService } from './prestige.service';
import { ScreenService } from './screen.service';
import { Switch } from './switch';
import { Batch, StepChoice, ViewState } from './view-state';

/** Concentrate, under Alchemy on the Crafting tab: boil potions down into stronger ones. */
@Component({
  imports: [
    AmountPipe,
    Cost,
    InfoButton,
    JumpDown,
    KindButtons,
    PercentPipe,
    PictureComponent,
    PotionEffects,
    Switch,
  ],
  selector: 'app-concentrate',
  styles: `
    /* A card with the "i" right below it, so that they look like one thing. */
    .task {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .task .card {
      flex: 1;
      border-end-start-radius: 0;
      border-end-end-radius: 0;
    }
    /* As wide as the switch in it, for the tip that points at it. */
    .steps {
      max-width: 34.5rem;
    }
    app-info-button {
      border-radius: 0 0 var(--radius) var(--radius);
    }
  `,
  template: `
    @let newest = open().at(-1);
    <div class="skill">
      <app-picture class="well" of="alchemy" />
      <div>
        <h2>
          Alchemy: <span class="level">level {{ potions.alchemyLevel() }}</span>
        </h2>
        <span>{{ furthest() }}</span>
      </div>
      @if (screen.phone()) {
        <app-kind-buttons [options]="families" [(value)]="view.family" />
        <app-jump-down
          [to]="newest && 'boil.' + newest.id"
          [name]="newest && potionName(newest, step())"
          [count]="open().length"
        />
      }
      <button
        type="button"
        [class.active]="view.showHelp()"
        [attr.aria-expanded]="view.showHelp()"
        aria-label="About concentrating"
        (click)="view.showHelp.set(!view.showHelp())"
      >
        ?
      </button>
    </div>
    @if (view.showHelp()) {
      <p class="hint">
        Boil several bottles of a potion down into one that’s stronger. There are five steps, from
        Strong to Primal, and each one needs a higher Alchemy level. A Strong potion is made from
        ordinary bottles, a Potent one from Strong ones, and so on.
      </p>
      <p class="hint">
        A potion of a low tier does one thing very well, so it’s still worth concentrating later on.
      </p>
      <p class="hint">
        From Fierce on, a potion also has a drawback. The drawback gets smaller with every Alchemy
        level you have above the one that the step needs, and there’s a perk that helps as well.
      </p>
    }

    @if (!screen.phone()) {
      <app-switch label="Kind of material" [options]="families" [(value)]="view.family" />
    }
    <div class="steps" data-tour="steps">
      <app-switch label="How strong" [options]="steps" [(value)]="view.step" />
    </div>
    <app-switch label="How many at once" [options]="batches" [(value)]="view.batch" />

    @if (!screen.phone()) {
      <app-jump-down
        [to]="newest && 'boil.' + newest.id"
        [name]="newest && potionName(newest, step())"
        [count]="open().length"
      />
    }
    <div class="cards">
      @for (potion of list(); track potion.id) {
        @let level = stepLevel(potion, step());
        @let isOpen = potions.canReach(potion, step());
        @let isFull = potions.space(potion, step()) < 1;
        @let count = countOf(potion);
        @let weaker = weakerBottles(step()) * count;
        <div class="task">
          <button
            type="button"
            class="card"
            [attr.data-tour]="'boil.' + potion.id"
            [disabled]="!isOpen || game.bottlesToMake(potion, step(), 1) < 1"
            (click)="game.concentrate(potion, step(), times())"
          >
            <span class="card-top">
              <app-picture class="well" [of]="potion.id" />
              <span class="card-name">
                {{ potionName(potion, step()) }}
                <span class="tier">Tier {{ potion.tier }}</span>
              </span>
            </span>
            @if (!isOpen) {
              <span class="risky">Needs Alchemy level {{ level }}</span>
            }
            <span class="gives">
              <span class="caption">You get</span>
              <span>+{{ count }} {{ count === 1 ? 'bottle' : 'bottles' }}, each with</span>
              <app-potion-effects [potion]="potion" [step]="step()" />
              @if (hasDrawback() && potions.softening(potion, step()); as softening) {
                <span class="now">
                  @if (softening < 1) {
                    Drawbacks are {{ softening | percent }} smaller for you
                  } @else {
                    No drawbacks for you
                  }
                </span>
              }
            </span>
            <span class="fact">
              <span>You have</span>
              <span [class.risky]="isFull">
                {{ potions.count(potion, step()) | amount }} of {{ mostBottles }}
              </span>
            </span>
            @if (weaker) {
              @let stock = game.potionStock(potion, before());
              <span class="fact">
                <span>Uses</span>
                <span [class.risky]="stock < weaker">
                  {{ weaker }} {{ potionName(potion, before()) }} (you have {{ stock }})
                </span>
              </span>
            }
            <app-cost [cost]="costOf(potion, count)" />
          </button>
          <app-info-button [of]="{ id: potion.id, name: potionName(potion, 0) }" />
        </div>
      }
    </div>
    <p class="hint">You use potions under Potions on the Magic tab.</p>
  `,
})
export class Concentrate {
  protected readonly game = inject(GameService);
  protected readonly potions = inject(PotionService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);
  protected readonly screen = inject(ScreenService);
  protected readonly families = [
    { id: 'plants', name: 'Tonics' },
    { id: 'wood', name: 'Oils' },
    { id: 'metals', name: 'Tinctures' },
  ] satisfies { id: (typeof FAMILIES)[number]['id']; name: string }[];
  protected readonly steps = STEPS_UP.map(({ step, name }) => ({
    id: String(step) as StepChoice,
    name,
  }));
  protected readonly batches: { id: Batch; name: string }[] = [
    { id: '1', name: '×1' },
    { id: '10', name: '×10' },
    { id: 'max', name: 'Max' },
  ];

  protected readonly step = computed(
    () => STEPS_UP.find(({ step }) => String(step) === this.view.step())!.step,
  );
  /** The step whose bottles go into this one. */
  protected readonly before = computed(() => (this.step() - 1) as Step);
  protected readonly hasDrawback = computed(() => CONCENTRATIONS[this.step()].drawbacks.length > 0);
  protected readonly times = computed(() =>
    this.view.batch() === 'max' ? Infinity : Number(this.view.batch()),
  );

  /** The potions of the kind that the player has chosen, lowest tier first. */
  private readonly all = computed(() =>
    POTIONS.filter(({ family }) => family.id === this.view.family()),
  );
  /** The ones that they can concentrate this far. */
  protected readonly open = computed(() =>
    this.all().filter((potion) => this.potions.canReach(potion, this.step())),
  );
  /** Those, and the next one after them. */
  protected readonly list = computed(() => this.all().slice(0, this.open().length + 1));

  /** The strongest step that the player can take with any potion. */
  protected readonly furthest = computed(() => {
    const last = STEPS_UP.filter(({ step }) => this.potions.canReach(POTIONS[0], step)).at(-1);
    return last
      ? `The strongest you can make: ${last.name}`
      : `You can start at level ${stepLevel(POTIONS[0], 1)}`;
  });

  /** How many bottles a tap makes. At least one, so that there is a price. */
  protected countOf(potion: Potion): number {
    return Math.max(1, this.game.bottlesToMake(potion, this.step(), this.times()));
  }

  protected costOf(potion: Potion, count: number) {
    return scaleAmounts(this.potions.cost(potion, this.step()), count);
  }

  protected readonly mostBottles = MOST_BOTTLES;
  protected readonly potionName = potionName;
  protected readonly stepLevel = stepLevel;
  protected readonly weakerBottles = weakerBottles;
}
