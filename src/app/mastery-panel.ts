import { DecimalPipe, PercentPipe, formatPercent } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MASTERY_STEPS, MAX_MASTERY } from './mastery.data';
import { PerkList } from './perk-list';
import { PerkService } from './perk.service';
import { MATERIALS, MasteryService } from './mastery.service';
import { SPACE_PER_MASTERY } from './storage.data';
import { ViewState } from './view-state';

/** Explains mastery under the tasks, and shows what it adds up to. */
@Component({
  imports: [DecimalPipe, PercentPipe, PerkList],
  selector: 'app-mastery-panel',
  styles: `
    details {
      color: var(--muted);
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    ul,
    p {
      max-width: 38rem;
    }
    ul {
      display: grid;
      gap: 0.375rem;
      margin: 0 0 0.75rem;
      padding-left: 1.25rem;
    }
    p {
      margin: 0 0 0.75rem;
    }
  `,
  template: `
    <details data-tour="mastery" #all (toggle)="wasOpened.set(wasOpened() || all.open)">
      <summary>
        Mastery: {{ mastery.total() | number }} of {{ materials * max | number }} levels{{
          bonuses()
        }}
        @if (perks.wisdom(); as wisdom) {
          <strong class="bonus">· {{ wisdom }} wisdom to spend</strong>
        }
      </summary>
      <p>
        Gathering a material or making something from it raises your mastery of it. You never lose
        mastery, even when you rewrite the myth.
      </p>
      <ul>
        <li>Every level: {{ space | percent }} more room for it, and for what you make from it.</li>
        @for (step of steps; track step.level) {
          <li>Level {{ step.level }}: {{ step.text }}.</li>
        }
      </ul>
      @if (mastery.total() > 0) {
        <p>
          <button type="button" (click)="openList()">See every material you know</button>
        </p>
      }
      @defer (when wasOpened()) {
        <app-perk-list />
      } @placeholder {
        <p>Loading…</p>
      } @error {
        <p>This part didn’t load. Reload the page and try again.</p>
      }
    </details>
  `,
})
export class MasteryPanel {
  protected readonly mastery = inject(MasteryService);
  protected readonly perks = inject(PerkService);
  /** The perks only load once the player opens this. */
  protected readonly wasOpened = signal(false);
  /** Such as ", +12% XP, +3% speed", or nothing while there are none. */
  protected readonly bonuses = computed(() => {
    const parts = [
      { bonus: this.mastery.xpBonus() - 1, name: 'XP' },
      { bonus: this.mastery.speedBonus() - 1, name: 'speed' },
    ].filter(({ bonus }) => bonus > 0);
    return parts.map(({ bonus, name }) => `, +${formatPercent(bonus, 'en')} ${name}`).join('');
  });
  protected readonly materials = MATERIALS.length;
  protected readonly max = MAX_MASTERY;
  protected readonly steps = MASTERY_STEPS;
  protected readonly space = SPACE_PER_MASTERY;
  private readonly view = inject(ViewState);

  /** Goes to the list on the Character tab. */
  protected openList(): void {
    this.view.characterArea.set('mastery');
    this.view.activeTab.set('Character');
  }
}
