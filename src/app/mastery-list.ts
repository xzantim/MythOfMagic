import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FAMILIES, RESOURCES, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { MASTERY_STEPS, MAX_MASTERY, MaterialId } from './mastery.data';
import { MATERIALS, MasteryService } from './mastery.service';
import { PerkService } from './perk.service';
import { PictureComponent } from './picture';
import { Switch } from './switch';

type Order = 'newest' | 'closest';

const UNLOCKS = new Map(RESOURCES.map(({ id, unlock }) => [id, unlock]));

/** The mastery of every material that the player knows, on the Character tab. */
@Component({
  imports: [DecimalPipe, PercentPipe, PictureComponent, Switch],
  selector: 'app-mastery-list',
  styles: `
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
      gap: 0.75rem;
      align-items: start;
      max-width: var(--game-width);
    }
    details {
      padding: 0.125rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-size: 0.9375rem;
      font-variant-numeric: tabular-nums;
    }
    summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
      cursor: pointer;
    }
    summary::before {
      content: var(--arrow-right);
      width: 0.75rem;
    }
    details[open] > summary::before {
      content: var(--arrow-down);
    }
    summary span {
      margin-left: auto;
      color: var(--muted);
    }
    h3,
    ul {
      margin: 0;
    }
    ul {
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) 40%;
      gap: 0 0.625rem;
      align-items: center;
      padding: 0.375rem 0;
      border-top: 1px solid #ffffff0d;
    }
    app-picture {
      grid-row: 1 / span 2;
      width: 1.75rem;
      height: 1.75rem;
    }
    progress {
      width: 100%;
      color: var(--bonus);
    }
    .level,
    .next {
      color: var(--muted);
    }
    .level {
      text-align: right;
    }
    .next {
      grid-column: 2 / -1;
      font-size: 0.8125rem;
    }
    .bar {
      display: grid;
      gap: 0.125rem;
    }
  `,
  template: `
    <h2>Mastery: {{ mastery.total() | number }} of {{ most | number }} levels</h2>
    <p class="hint">
      From mastery, every skill gains {{ mastery.xpBonus() - 1 | percent }} more XP and every task
      is {{ mastery.speedBonus() - 1 | percent }} faster.
      @if (perks.wisdom(); as wisdom) {
        You have {{ wisdom }} wisdom to spend on perks, under Mastery on the Gather tab.
      }
    </p>
    <app-switch label="Which materials come first" [options]="orders" [(value)]="order" />
    <div class="columns">
      @for (group of groups(); track group.name) {
        <details open>
          <summary>
            <h3>{{ group.name }}</h3>
            <span>{{ group.levels | number }} levels</span>
          </summary>
          <ul>
            @for (row of group.rows; track row.id) {
              <li>
                <app-picture [of]="row.id" />
                <strong>{{ row.name }}</strong>
                <span class="bar">
                  <span class="level"
                    >Level {{ row.level }}{{ row.next ? '' : ', the highest' }}</span
                  >
                  <progress
                    [value]="mastery.progress(row.id)"
                    [attr.aria-label]="'Progress to the next mastery level of ' + row.name"
                  ></progress>
                </span>
                @if (row.next; as next) {
                  <span class="next">Level {{ next.level }}: {{ next.text }}</span>
                }
              </li>
            }
          </ul>
        </details>
      }
    </div>
  `,
})
export class MasteryList {
  private readonly game = inject(GameService);
  protected readonly mastery = inject(MasteryService);
  protected readonly perks = inject(PerkService);
  protected readonly most = MATERIALS.length * MAX_MASTERY;
  protected readonly orders: { id: Order; name: string }[] = [
    { id: 'newest', name: 'Newest first' },
    { id: 'closest', name: 'Closest to a level' },
  ];
  protected readonly order = signal<Order>('newest');

  /** What the player can gather now, and what they knew before a rewrite, because mastery stays. */
  protected readonly groups = computed(() =>
    FAMILIES.map(({ name, skill }) => {
      const rows = MATERIALS.filter((id) => UNLOCKS.get(id)!.skill === skill && this.isKnown(id))
        .sort((a, b) => this.rank(b) - this.rank(a))
        .map((id) => {
          const level = this.mastery.level(id);
          const next = MASTERY_STEPS.find((step) => step.level > level);
          return { id, name: RESOURCE_NAMES[id], level, next };
        });
      return { name, rows, levels: rows.reduce((sum, { level }) => sum + level, 0) };
    }).filter(({ rows }) => rows.length > 0),
  );

  private isKnown(id: MaterialId): boolean {
    return this.game.isMet(id) || this.mastery.progress(id) > 0 || this.mastery.level(id) > 0;
  }

  /** The highest comes first. What is at the highest level already has nothing left to come close to. */
  private rank(id: MaterialId): number {
    if (this.order() === 'newest') return UNLOCKS.get(id)!.level;
    return this.mastery.level(id) === MAX_MASTERY ? -1 : this.mastery.progress(id);
  }
}
