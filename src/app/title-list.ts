import { Component, computed, effect, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { TitleService } from './title.service';
import { TITLES, Title } from './titles.data';

/** The titles: the ones that the player has, where they choose which to go by, and the rest. */
@Component({
  imports: [AmountPipe, PictureComponent],
  selector: 'app-title-list',
  styles: `
    ul {
      display: grid;
      gap: 0.5rem;
      max-width: 38rem;
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 0.125rem 0.75rem;
      align-items: center;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    .well {
      grid-row: 1 / 4;
    }
    strong {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    .count,
    .description {
      color: var(--muted);
    }
    .description,
    .bonus,
    progress {
      grid-column: 2 / -1;
    }
    progress {
      width: 100%;
      height: 0.3125rem;
      margin-top: 0.25rem;
    }
    .earned {
      padding: 0.875rem 1rem;
      border-color: #f4bd5859;
      background: linear-gradient(100deg, #f4bd5829, transparent 65%), var(--surface);
    }
    .earned strong {
      color: var(--accent);
    }
    .earned .description,
    .earned .bonus {
      grid-column: 2;
    }
    .earned button {
      grid-column: 3;
      grid-row: 1 / 4;
    }
    @media (max-width: 480px) {
      .earned button {
        grid-column: 2;
        grid-row: auto;
        justify-self: start;
        margin-top: 0.375rem;
      }
    }
  `,
  template: `
    <h2>Titles: {{ titles.earned().length }} of {{ all }}</h2>
    <p class="hint">
      A title is harder to get than a deed and gives you more. You keep all of your titles through
      every rewrite, and all of their bonuses count at the same time. The one you go by is shown on
      the Character screen.
    </p>
    @if (earned().length > 0) {
      <ul>
        @for (title of earned(); track title.id) {
          @let isWorn = title.id === titles.worn();
          <li class="earned framed">
            <app-picture class="well" [of]="picture(title)" />
            <strong>{{ title.name }}</strong>
            <span class="description">{{ title.description }}</span>
            <span class="bonus">{{ title.rewardText }}</span>
            <button
              type="button"
              [class.active]="isWorn"
              [attr.aria-pressed]="isWorn"
              (click)="titles.wear(title.id)"
            >
              {{ isWorn ? 'You go by this' : 'Go by this' }}
            </button>
          </li>
        }
      </ul>
    }
    @if (toEarn().length > 0) {
      <h2>Still to earn</h2>
      <ul>
        @for (title of toEarn(); track title.id) {
          <li>
            <app-picture class="well" [of]="picture(title)" />
            <strong>{{ title.name }}</strong>
            <span class="count">
              {{ have(title) | amount }} / {{ title.goal | amount: 'round' }}
            </span>
            <span class="description">{{ title.description }}</span>
            <span class="bonus">{{ title.rewardText }}</span>
            <progress aria-hidden="true" [value]="have(title)" [max]="title.goal"></progress>
          </li>
        }
      </ul>
    }
  `,
})
export class TitleList {
  private readonly game = inject(GameService);
  protected readonly titles = inject(TitleService);
  protected readonly all = TITLES.length;

  /** The newest first. */
  protected readonly earned = computed(() =>
    [...this.titles.earned()].reverse().map((id) => TITLES.find((title) => title.id === id)!),
  );
  protected readonly toEarn = computed(() =>
    TITLES.filter(({ id }) => !this.titles.earned().includes(id)),
  );

  constructor() {
    effect(() => this.titles.seen.set(this.titles.earned().length));
  }

  protected have({ goal, have }: Title): number {
    return Math.min(goal, Math.floor(have(this.game.titleState())));
  }

  /** The drawing of the first thing that it makes better. */
  protected picture({ effects }: Title): PictureId {
    return Object.keys(effects)[0] as PictureId;
  }
}
