import { PercentPipe } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import {
  FAMILIARS,
  Familiar,
  MAX_FAMILIAR_LEVEL,
  SECOND_TRAIT_LEVEL,
  Trait,
} from './familiars.data';
import { FamiliarService } from './familiar.service';
import { knackText } from './knacks.data';
import { WayfaringService } from './wayfaring.service';
import { GameService } from './game.service';

/** The familiars: the ones that the player has found, and clues to the others. */
@Component({
  imports: [PercentPipe],
  selector: 'app-familiar-list',
  styles: `
    /* A round portrait, with a little light behind the animal. */
    .picture {
      display: grid;
      align-self: center;
      place-items: center;
      box-sizing: border-box;
      width: 4.5rem;
      height: 4.5rem;
      margin-bottom: 0.25rem;
      border: 2px solid var(--edge);
      border-radius: 50%;
      background: radial-gradient(circle at 50% 30%, #5f93a8, var(--chosen) 45%, var(--well));
      box-shadow: inset 0 -6px 12px #00000080;
      font-size: 2.375rem;
      line-height: 1;
    }
    .active .picture {
      border-color: var(--accent);
    }
    div.card {
      border: 1px dashed var(--edge);
      border-radius: var(--radius);
    }
    .unknown .picture {
      border-style: dashed;
      background: var(--well);
      color: transparent;
      /* The shape of the animal, and nothing else. */
      text-shadow: 0 0 #45627a;
    }
    .later {
      color: var(--muted);
    }
  `,
  template: `
    <h2>Familiars: {{ familiars.found().length }} of {{ total }}</h2>
    <p class="hint">
      Familiars find you while you work. Take one along and it helps you, and gains levels while
      you’re busy with a task. You keep them all when you rewrite the myth.
    </p>
    @if (familiars.found().length > 0) {
      <p class="hint">
        The ones at home can go on trips for you. Any of them can also help you dig, unless it’s on
        a trip. You do both on the Explore tab.
      </p>
    }
    <div class="cards">
      @for (familiar of found(); track familiar.id) {
        @let level = familiars.level(familiar.id);
        @let isAway = wayfaring.isAway(familiar.id);
        @let isSecond = familiar.id === familiars.secondId();
        @let isCompanion =
          !familiars.resting() && (familiar.id === familiars.companionId() || isSecond);
        <button
          type="button"
          class="card"
          [class.active]="isCompanion"
          [attr.aria-pressed]="isCompanion"
          [disabled]="isAway || familiars.resting()"
          (click)="familiars.toggle(familiar)"
        >
          <span class="picture" aria-hidden="true">{{ familiar.picture }}</span>
          <span class="card-name">{{ familiar.name }}</span>
          <span class="mastery">
            Level {{ level }}
            @if (level < maxLevel) {
              <progress
                aria-label="Progress to the next level"
                [value]="familiars.progress(familiar.id)"
              ></progress>
            }
          </span>
          @for (trait of familiar.traits; track trait.effect) {
            @let bonus = familiars.traitBonus(familiar, trait, level);
            @if (bonus > 0) {
              <span class="bonus"
                >{{ sign(trait) }}{{ shown(trait, bonus) | percent: '1.0-1' }}
                {{ trait.text }}</span
              >
            } @else {
              <span class="later">Level {{ secondLevel }}: {{ trait.text }}</span>
            }
          }
          <span><span class="later">In a dig:</span> {{ knackText(familiar.id, level) }}</span>
          <span class="later">{{ familiar.description }}</span>
          <span>{{
            isAway
              ? 'On a trip'
              : familiars.resting()
                ? 'Staying at home in this telling'
                : isSecond
                  ? 'Comes along too, and helps half as much'
                  : isCompanion
                    ? 'Travels with you'
                    : 'Tap to take along'
          }}</span>
        </button>
      }
      @for (familiar of missing(); track familiar.id) {
        <div class="card unknown">
          <span class="picture" aria-hidden="true">{{ familiar.picture }}</span>
          <span class="card-name">Not found yet</span>
          <span>{{ familiar.clue }}</span>
          <span class="bonus">{{ tracks(familiar) }}</span>
        </div>
      }
    </div>
  `,
})
export class FamiliarList {
  private readonly game = inject(GameService);
  protected readonly familiars = inject(FamiliarService);
  protected readonly wayfaring = inject(WayfaringService);
  protected readonly total = FAMILIARS.length;
  protected readonly maxLevel = MAX_FAMILIAR_LEVEL;
  protected readonly knackText = knackText;
  protected readonly secondLevel = SECOND_TRAIT_LEVEL;

  protected readonly found = computed(() => {
    const found = this.familiars.found();
    return FAMILIARS.filter(({ id }) => found.includes(id));
  });
  protected readonly missing = computed(() => {
    const found = this.familiars.found();
    return FAMILIARS.filter(({ id }) => !found.includes(id));
  });

  constructor() {
    // Whoever has this list open sees every familiar as soon as it is found.
    effect(() => this.familiars.seen.set(this.familiars.found().length));
  }

  private isPrice({ effect }: Trait): boolean {
    return effect === 'itemCost' || effect === 'researchCost';
  }

  protected sign(trait: Trait): string {
    return this.isPrice(trait) ? '−' : '+';
  }

  /** A price is divided by the bonus, so show how much that takes off. */
  protected shown(trait: Trait, bonus: number): number {
    return this.isPrice(trait) ? 1 - 1 / (1 + bonus) : bonus;
  }

  /** How close the player is, in words. The exact moment stays a surprise. */
  protected tracks(familiar: Familiar): string {
    const { home } = familiar;
    if (!home) return '';
    const skill = this.game.skills.find(({ id }) => id === home.skill)!;
    if (this.game.levels()[home.skill].level < home.level) {
      return `Needs ${skill.name.toLowerCase()} level ${home.level}`;
    }
    const share = this.familiars.trackedShare(familiar);
    if (share === 0) return 'No tracks yet';
    if (share < 0.5) return 'Old tracks';
    return share < 1 ? 'Fresh tracks' : 'Very close now';
  }
}
