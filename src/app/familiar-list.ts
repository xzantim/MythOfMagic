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
import { WayfaringPanel } from './wayfaring-panel';
import { WayfaringService } from './wayfaring.service';
import { GameService } from './game.service';

/** The familiars: the ones that the player has found, and clues to the others. */
@Component({
  imports: [PercentPipe, WayfaringPanel],
  selector: 'app-familiar-list',
  styles: `
    .picture {
      font-size: 2.25rem;
      line-height: 1.2;
      /* Turns the emoji gold, to match the rest of the game. */
      filter: grayscale(1) sepia(1) saturate(2.5) brightness(1.05);
    }
    .unknown {
      border-style: dashed;
      color: var(--muted);
    }
    .unknown .picture {
      filter: brightness(0) invert(0.35);
    }
    .card {
      box-sizing: border-box;
    }
    div.card {
      border: 1px dashed var(--line);
      border-radius: 6px;
      text-align: center;
    }
    .later {
      color: var(--muted);
    }
  `,
  template: `
    @if (familiars.found().length > 0) {
      <app-wayfaring-panel />
    }
    <h2>Familiars: {{ familiars.found().length }} of {{ total }}</h2>
    <p class="hint">
      Familiars find you while you work. The one you take along helps you, and learns for as long as
      you have a task. They all stay with you through every rewrite.
    </p>
    <div class="cards">
      @for (familiar of found(); track familiar.id) {
        @let level = familiars.level(familiar.id);
        @let isAway = wayfaring.isAway(familiar.id);
        @let isSecond = familiar.id === familiars.secondId();
        @let isCompanion = familiar.id === familiars.companionId() || isSecond;
        <button
          type="button"
          class="card"
          [class.active]="isCompanion"
          [attr.aria-pressed]="isCompanion"
          [disabled]="isAway"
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
          <span class="later">{{ familiar.description }}</span>
          <span>{{
            isAway
              ? 'On a trip'
              : isSecond
                ? 'Tags along for half the help'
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
