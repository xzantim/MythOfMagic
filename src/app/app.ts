import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActionCards } from './action-cards';
import { Cost } from './cost';
import { Equipment, EquipmentArea } from './equipment';
import { BONUS_NAMES, RESOURCE_NAMES, SkillId, Task } from './game.data';
import { GameService } from './game.service';
import { Settings } from './settings';
import { UpgradeCards } from './upgrade-cards';

@Component({
  imports: [ActionCards, Cost, DecimalPipe, Equipment, PercentPipe, Settings, UpgradeCards],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly game = inject(GameService);
  protected readonly title = signal('Myth of Magic');

  protected readonly tabs = ['Magic', 'Gather', 'Buildings', 'Equipment', 'Research', 'Settings'];
  protected readonly activeTab = signal('Magic');
  /** Kept here, because Angular destroys the Equipment component when the player leaves its tab. */
  protected readonly equipmentArea = signal<EquipmentArea>('Equipment');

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

  protected readonly bonusNames = BONUS_NAMES;
  protected readonly names = RESOURCE_NAMES;

  protected tasksFor(skill: SkillId): Task[] {
    return this.game.tasks.filter((task) => task.skill === skill);
  }

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
