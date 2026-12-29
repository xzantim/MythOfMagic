import { DecimalPipe, PercentPipe, formatPercent } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  EXTRA_MASTERY,
  MASTERY_EXTRA,
  MASTERY_SPEED,
  MASTERY_XP,
  MAX_MASTERY,
  XP_MASTERY,
} from './mastery.data';
import { PerkList } from './perk-list';
import { PerkService } from './perk.service';
import { MATERIALS, MasteryService } from './mastery.service';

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
        <li>Level {{ extraLevel }}: tasks with that material give {{ extra | percent }} more.</li>
        <li>Level {{ xpLevel }}: +{{ xp | percent }} XP in every skill.</li>
        <li>Level {{ max }}: +{{ speed | percent }} speed for every task.</li>
      </ul>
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
  protected readonly extraLevel = EXTRA_MASTERY;
  protected readonly extra = MASTERY_EXTRA;
  protected readonly xpLevel = XP_MASTERY;
  protected readonly xp = MASTERY_XP;
  protected readonly speed = MASTERY_SPEED;
}
