import { PercentPipe } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { About } from './about';
import { EggNest } from './egg-nest';
import { EggService } from './egg.service';
import {
  FAMILIARS,
  Familiar,
  MAX_FAMILIAR_LEVEL,
  SECOND_TRAIT_LEVEL,
  Trait,
} from './familiars.data';
import { FamiliarService } from './familiar.service';
import { PictureComponent } from './picture';
import { knackText } from './knacks.data';
import { WayfaringService } from './wayfaring.service';
import { GameService } from './game.service';

/** The familiars: the ones that the player has found, and clues to the others. */
@Component({
  imports: [About, EggNest, PercentPipe, PictureComponent],
  selector: 'app-familiar-list',
  styles: `
    /* A round portrait, with a little light behind the animal. */
    .picture {
      display: grid;
      align-self: center;
      place-items: center;
      box-sizing: border-box;
      width: 6.5rem;
      height: 6.5rem;
      margin: 0.25rem 0 0.375rem;
      border: 2px solid var(--edge);
      border-radius: 50%;
      background: radial-gradient(circle at 50% 28%, #4d7f95, var(--chosen) 42%, var(--well) 88%);
      box-shadow:
        0 0 0 3px var(--well),
        0 0 0 4px var(--line),
        0 0 2.5rem 0.5rem #5f93a838;
    }
    .picture app-picture {
      width: 4.75rem;
      height: 4.75rem;
      filter: drop-shadow(0 3px 4px #00000080);
    }
    .active .picture {
      border-color: var(--accent);
      box-shadow:
        0 0 0 3px var(--well),
        0 0 0 4px var(--accent-deep),
        0 0 2.5rem 0.5rem #f4bd5838;
    }
    div.card {
      border: 1px dashed var(--edge);
      border-radius: var(--radius);
    }
    .unknown .picture {
      border-style: dashed;
      background: radial-gradient(circle at 50% 28%, var(--edge), var(--line) 45%, var(--well) 95%);
      box-shadow: none;
    }
    /* The shape of the animal, and nothing else. */
    .unknown .picture app-picture {
      filter: brightness(0) opacity(0.8);
    }
    .later {
      color: var(--muted);
    }
  `,
  template: `
    @if (eggs.isKnown()) {
      @defer (on immediate) {
        <app-egg-nest />
      } @placeholder {
        <p class="hint">You tiptoe up to the nest.</p>
      } @error {
        <p class="hint">The nest didn’t load. Reload the page and try again.</p>
      }
    }
    <h2>Familiars: {{ familiars.found().length }} of {{ total }}</h2>
    <app-about topic="familiars">
      Familiars find you while you work. Take one along and it helps you, and gains levels while
      you’re busy with a task. You keep them all when you rewrite the myth.
      @if (familiars.found().length > 0) {
        The ones at home can go on trips for you. Any of them can also help you dig, unless it’s on
        a trip. You do both on the Explore tab.
      }
    </app-about>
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
          <span class="picture"><app-picture [of]="eggs.look(familiar.id)" /></span>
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
          <span class="picture"><app-picture [of]="familiar.id" /></span>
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
  protected readonly eggs = inject(EggService);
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
