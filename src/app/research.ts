import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ApprenticePanel } from './apprentice-panel';
import { ApprenticeService } from './apprentice.service';
import { Cost } from './cost';
import { BONUS_NAMES } from './game.data';
import { GameService } from './game.service';
import { Journal } from './journal';
import { JournalService } from './journal.service';
import { PictureComponent } from './picture';
import { ScreenService } from './screen.service';
import { Switch } from './switch';
import { ResearchArea, ViewState } from './view-state';

/** The Research tab. It also has their journal and, from the second telling on, the apprentice that they teach. */
@Component({
  imports: [ApprenticePanel, Cost, Journal, PercentPipe, PictureComponent, Switch],
  selector: 'app-research',
  styles: `
    .top {
      display: flex;
      gap: 0.5rem;
    }
    .top .all {
      min-width: 0;
    }
    .about {
      flex: none;
      min-width: 44px;
      margin-left: auto;
      margin-bottom: 0.75rem;
    }
    .about.active {
      border-color: var(--accent);
      background: var(--chosen);
    }
  `,
  template: `
    @if (areas().length > 1) {
      <app-switch
        areas
        label="Areas of the Research tab"
        [options]="areas()"
        [(value)]="view.researchArea"
      />
    }
    @if (apprentice.places() > 0 && view.researchArea() === 'apprentice') {
      <app-apprentice-panel />
    } @else if (journal.isOpen() && view.researchArea() === 'journal') {
      @defer (on immediate) {
        <app-journal />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else {
      <div class="top">
        @if (game.knowsShortcuts()) {
          <button
            type="button"
            class="all"
            [disabled]="game.learnable().length === 0"
            (click)="game.learnAll()"
          >
            Research all you can
          </button>
        }
        @if (screen.phone()) {
          <!-- On a phone the descriptions make the list twice as long. -->
          <button
            type="button"
            class="about"
            aria-label="What each research is about"
            title="What each research is about"
            [class.active]="view.showResearch()"
            [attr.aria-expanded]="view.showResearch()"
            (click)="view.showResearch.set(!view.showResearch())"
          >
            ?
          </button>
        }
      </div>
      <div class="cards">
        @for (research of game.openResearch(); track research.id) {
          @let cost = game.researchCost(research);
          <button
            type="button"
            class="card"
            [attr.data-tour]="research.id"
            [class.active]="!cost"
            [disabled]="!cost || !game.canAfford(cost)"
            (click)="game.learn(research)"
          >
            <span class="card-top">
              <app-picture class="well" [of]="research.bonus.id" />
              <span class="card-name">
                {{ research.name }} ({{ game.ranks()[research.id] }}/{{ research.costs.length }})
              </span>
            </span>
            @if (!screen.phone() || view.showResearch()) {
              <span>{{ research.text }}</span>
            }
            <span class="gives">
              <span class="caption">You get</span>
              <span>
                +{{ research.bonus.amount | percent: '1.0-1' }} {{ bonusNames[research.bonus.id] }}
                @if (!cost) {
                  each rank
                }
              </span>
              <span class="now">
                +{{ game.researchBonus(research).amount | percent: '1.0-1' }} so far
              </span>
            </span>
            @if (cost) {
              <app-cost [cost]="cost" />
            } @else {
              <span>
                {{
                  game.ranks()[research.id] < research.costs.length
                    ? 'Needs another seal'
                    : 'Complete'
                }}
              </span>
            }
          </button>
        }
      </div>
    }
  `,
})
export class ResearchTab {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly screen = inject(ScreenService);
  protected readonly apprentice = inject(ApprenticeService);
  protected readonly journal = inject(JournalService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly areas = computed<{ id: ResearchArea; name: string }[]>(() => [
    { id: 'research', name: 'Research' },
    ...(this.journal.isOpen()
      ? [{ id: 'journal' as const, name: this.journal.hasNew() ? 'Journal •' : 'Journal' }]
      : []),
    ...(this.apprentice.places() > 0
      ? [
          {
            id: 'apprentice' as const,
            name:
              this.apprentice.isNew() || this.apprentice.hasTime() ? 'Apprentice •' : 'Apprentice',
          },
        ]
      : []),
  ]);
}
