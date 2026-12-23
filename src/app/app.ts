import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { Equipment } from './equipment';
import { BONUS_NAMES, RESOURCES, ResourceId, SkillId, Task } from './game.data';
import { GameService } from './game.service';
import { Settings } from './settings';
import { UpgradeCards } from './upgrade-cards';

@Component({
  imports: [Cost, DecimalPipe, Equipment, PercentPipe, Settings, UpgradeCards],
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
    return Math.ceil(
      (task.seconds - this.game.taskElapsed()) / this.game.multipliers().gatherSpeed,
    );
  });

  /** The resources the player has met so far. Higher tiers appear as skills level up. */
  protected readonly resources = computed(() =>
    this.game.resources.filter((resource) => this.game.isRevealed(resource)),
  );

  /** The actions that only use resources the player has met. */
  protected readonly actions = computed(() => {
    const known = this.resources().map(({ id }) => id);
    return this.game.actions.filter((action) =>
      (Object.keys(action.cost) as ResourceId[]).every((id) => known.includes(id)),
    );
  });

  protected readonly bonusNames = BONUS_NAMES;
  /** Looks up a resource's name from its id, such as names['pineLogs']. */
  protected readonly names = Object.fromEntries(
    RESOURCES.map(({ id, name }) => [id, name]),
  ) as Record<ResourceId, string>;

  protected tasksFor(skill: SkillId): Task[] {
    return this.game.tasks.filter((task) => task.skill === skill);
  }

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
