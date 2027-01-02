import { Component, computed, effect, inject } from '@angular/core';
import { About } from './about';
import { AmountPipe } from './amount.pipe';
import { AnimationService } from './animation.service';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { TitleService } from './title.service';
import { ALL_TITLES, GODS_TITLE, NEWER_TITLES, TITLES, TOOLS_TITLE, Title } from './titles.data';

/** The titles: the ones that the player has, where they choose which to go by, and the rest. */
@Component({
  imports: [About, AmountPipe, PictureComponent],
  selector: 'app-title-list',
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
      gap: 0.5rem;
      max-width: var(--game-width);
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }
    li {
      position: relative;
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
    .bonus {
      grid-column: 2 / -1;
    }
    /* Along the bottom edge, where it takes no room. */
    progress {
      position: absolute;
      inset: auto 0.5rem 0;
      width: calc(100% - 1rem);
      height: 0.25rem;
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
    /* On a phone the words of the button go below each other, so that it still fits beside the title. */
    @media (max-width: 480px) {
      .earned {
        column-gap: 0.625rem;
      }
      .earned button {
        max-width: 5.25rem;
        padding-inline: 0.5rem;
        font-size: 0.875rem;
      }
    }
  `,
  template: `
    <h2>Titles: {{ titles.counted() }} of {{ all }}</h2>
    <app-about topic="titles">
      A title is harder to get than a deed and gives you more. You keep all of your titles through
      every rewrite, and all of their bonuses count at the same time. The one you go by is shown on
      the Character screen.
    </app-about>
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
  private readonly animation = inject(AnimationService);
  private readonly divinity = inject(DivinityService);
  protected readonly titles = inject(TitleService);
  protected readonly all = TITLES.length;

  /** The newest first. */
  protected readonly earned = computed(() =>
    [...this.titles.earned()].reverse().map((id) => ALL_TITLES.find((title) => title.id === id)!),
  );
  protected readonly toEarn = computed(() =>
    [
      ...TITLES,
      ...NEWER_TITLES,
      ...(this.animation.isOpen() ? [TOOLS_TITLE] : []),
      ...(this.divinity.isLater() ? [GODS_TITLE] : []),
    ].filter(({ id }) => !this.titles.earned().includes(id)),
  );

  constructor() {
    effect(() => this.titles.seen.set(this.titles.earned().length));
  }

  protected have({ goal, have }: Title): number {
    return Math.min(goal, Math.floor(have(this.game.titleState())));
  }

  /** The drawing of the first thing that it makes better. */
  protected picture({ effects }: Title): PictureId {
    return (Object.keys(effects)[0] ?? 'candles') as PictureId;
  }
}
