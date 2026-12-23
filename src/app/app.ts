import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActionCards } from './action-cards';
import { AmountPipe } from './amount.pipe';
import { Buildings } from './buildings';
import { Cost } from './cost';
import { Equipment } from './equipment';
import { BONUS_NAMES, FAMILIES, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { Gather } from './gather';
import { Settings } from './settings';
import { UpgradeCards } from './upgrade-cards';

@Component({
  imports: [
    ActionCards,
    AmountPipe,
    Buildings,
    Cost,
    Equipment,
    Gather,
    PercentPipe,
    Settings,
    UpgradeCards,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly game = inject(GameService);
  protected readonly title = signal('Myth of Magic');

  protected readonly tabs = ['Magic', 'Gather', 'Buildings', 'Equipment', 'Research', 'Settings'];
  protected readonly activeTab = signal('Magic');

  /** Whole seconds until the active task pays out. */
  protected readonly secondsLeft = computed(() => {
    const task = this.game.activeTask();
    if (!task) return 0;
    return Math.ceil((task.seconds - this.game.taskElapsed()) / this.game.multipliers().taskSpeed);
  });

  /** The resource list, in groups that open and close. Empty groups are left out. */
  protected readonly groups = computed(() =>
    [...FAMILIES, { id: 'rare', name: 'Rare' }]
      .map(({ id, name }) => ({
        id,
        name,
        resources: this.game.resources.filter(
          (resource) => resource.group === id && this.game.isShown(resource),
        ),
      }))
      .filter(({ resources }) => resources.length > 0),
  );
  /** Phones start with the groups closed, so the resources don't fill the screen. */
  protected readonly startOpen = window.innerWidth > 900;

  protected readonly bonusNames = BONUS_NAMES;
  protected readonly names = RESOURCE_NAMES;

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
