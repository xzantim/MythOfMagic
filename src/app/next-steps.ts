import { Component, computed, inject } from '@angular/core';
import { EMPOWERMENTS, FAMILIES, TASKS } from './game.data';
import { GameService } from './game.service';
import type { Tab } from './tab-icon';
import { ViewState } from './view-state';

interface NextStep {
  text: string;
  isDone: boolean;
  /** How far the player is, such as "5 / 10". */
  count?: string;
  tab: Tab;
  /** Opens the right area of that tab. */
  open: () => void;
}

const WISPS = EMPOWERMENTS[0].owned;
/** The level that opens the second tier of materials. */
const LEVEL = TASKS.find(({ id }) => id === 'gather.log2')!.level;

/** A few things to do after the tutorial. Each one ticks itself off, and a tap goes to it. */
@Component({
  selector: 'app-next-steps',
  styles: `
    section {
      margin-bottom: 0.75rem;
      padding: 0.5rem 0.625rem 0.25rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-size: 0.875rem;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li + li,
    .close {
      border-top: 1px solid var(--line);
    }
    button {
      display: grid;
      grid-template-columns: 1rem minmax(0, 1fr) auto;
      gap: 0.5rem;
      align-items: center;
      width: 100%;
      min-height: 2rem;
      padding: 0.25rem 0;
      border: none;
      border-radius: 0;
      background: none;
      box-shadow: none;
      font-size: inherit;
      font-variant-numeric: tabular-nums;
      text-align: left;
    }
    .tick {
      box-sizing: border-box;
      width: 1rem;
      height: 1rem;
      border: 2px solid var(--edge);
      border-radius: 50%;
      line-height: 1;
    }
    .done {
      color: var(--muted);
    }
    .done .tick {
      border: none;
      color: var(--bonus);
    }
    .close {
      display: block;
      color: var(--muted);
    }
    /* Room for a fingertip, where there is no mouse. */
    @media (max-width: 900px), (pointer: coarse) {
      button {
        min-height: 44px;
      }
    }
  `,
  template: `
    <section aria-label="What to do next">
      <span class="caption">What to do next: {{ doneCount() }} of {{ steps().length }} done</span>
      <ul>
        @for (step of steps(); track step.text) {
          <li>
            <button type="button" [class.done]="step.isDone" (click)="goTo(step)">
              <span class="tick" aria-hidden="true">{{ step.isDone ? '✓' : '' }}</span>
              <span>{{ step.text }}</span>
              @if (step.isDone) {
                <span>Done</span>
              } @else if (step.count) {
                <span>{{ step.count }}</span>
              }
            </button>
          </li>
        }
      </ul>
      <button type="button" class="close" (click)="view.nextSteps.set('off')">
        {{ doneCount() === steps().length ? 'Close this list' : 'Hide this list' }}
      </button>
    </section>
  `,
})
export class NextSteps {
  private readonly game = inject(GameService);
  protected readonly view = inject(ViewState);

  protected readonly steps = computed<NextStep[]>(() => {
    const { game, view } = this;
    const { crafted, empowered, helped, researched } = game.deedState().totals;
    const wisps = Math.min(WISPS, game.owned().wisp);
    const level = Math.min(...FAMILIES.map(({ skill }) => game.levels()[skill].level));
    return [
      {
        text: `Buy ${WISPS} Wisps and empower them`,
        isDone: empowered > 0,
        count: `${wisps} / ${WISPS}`,
        tab: 'Magic',
        open: () => view.magicArea.set('upgrades'),
      },
      {
        text: 'Learn Herb lore, for more mana from your herbs',
        isDone: researched > 0,
        tab: 'Research',
        open: () => view.researchArea.set('research'),
      },
      {
        text: 'Help somebody with a quest',
        isDone: helped > 0,
        tab: 'Explore',
        open: () => view.exploreArea.set('quests'),
      },
      {
        text: 'Mine some copper, smelt a bar, and build a Pine camp',
        isDone: game.owned().camp1 > 0,
        tab: 'Buildings',
        open: () => view.buildingLine.set('camp'),
      },
      {
        text: 'Make your first item, such as a Pine staff',
        isDone: crafted > 0,
        tab: 'Crafting',
        open: () => {
          view.craftingArea.set('equipment');
          view.benchArea.set('make');
        },
      },
      {
        text: `Reach level ${LEVEL} in Foraging, Woodcutting and Mining, for better materials`,
        isDone: level >= LEVEL,
        count: `${level} / ${LEVEL}`,
        tab: 'Gather',
        open: () => view.gatherArea.set('gather'),
      },
    ];
  });
  protected readonly doneCount = computed(() => this.steps().filter(({ isDone }) => isDone).length);

  protected goTo({ tab, open }: NextStep): void {
    open();
    this.view.activeTab.set(tab);
  }
}
