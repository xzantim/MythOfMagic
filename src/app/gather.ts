import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActionCards } from './action-cards';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { FAMILIES, RESOURCE_NAMES, SkillId, Task } from './game.data';
import { GameService } from './game.service';
import { Switch } from './switch';
import { GatherArea, ViewState } from './view-state';

/** The Gather tab: collect raw materials, refine them into essence, or process them. */
@Component({
  imports: [ActionCards, AmountPipe, Cost, DecimalPipe, PercentPipe, Switch],
  selector: 'app-gather',
  templateUrl: './gather.html',
})
export class Gather {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly names = RESOURCE_NAMES;
  protected readonly families = FAMILIES;
  protected readonly areas: { id: GatherArea; name: string }[] = [
    { id: 'gather', name: 'Gather' },
    { id: 'refine', name: 'Refine' },
    { id: 'process', name: 'Process' },
  ];

  protected readonly family = computed(
    () => FAMILIES.find(({ id }) => id === this.view.family()) ?? FAMILIES[0],
  );
  /** The skill that the open area trains. */
  protected readonly skill = computed(() => {
    const id: SkillId = this.view.gatherArea() === 'refine' ? 'refining' : this.family().skill;
    return this.game.skills.find((skill) => skill.id === id)!;
  });
  protected readonly progress = computed(() => this.game.levels()[this.skill().id]);

  /** The tiers that the player has reached, and the next one. */
  protected readonly tasks = computed(() => {
    const tasks = this.game.tasks.filter(
      ({ family, skill }) => family === this.family().id && skill === this.skill().id,
    );
    const reached = tasks.filter((task) => this.game.isUnlocked(task)).length;
    return tasks.slice(0, reached + 1);
  });

  protected readonly processes = computed(() =>
    this.game.processes.filter(({ raw }) => raw.startsWith(this.family().raw)),
  );

  /** A task can always be stopped, but starting needs the level and the materials. */
  protected canToggle(task: Task): boolean {
    return task.id === this.game.activeTaskId() || this.game.canStart(task);
  }

  protected readonly floor = Math.floor;
}
