import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { FAMILIES, RESOURCE_NAMES, SkillId, Task } from './game.data';
import { GameService } from './game.service';
import { Switch } from './switch';
import { TaskQueue } from './task-queue';
import { GatherArea, QueueLoops, TapMode, ViewState } from './view-state';

/** The Gather tab: collect raw materials, refine them into essence, or process them. */
@Component({
  imports: [AmountPipe, Cost, DecimalPipe, PercentPipe, Switch, TaskQueue],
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

  protected readonly tapModes: { id: TapMode; name: string }[] = [
    { id: 'start', name: 'Start now' },
    { id: 'queue', name: 'Add to queue' },
  ];
  protected readonly loopChoices: { id: QueueLoops; name: string }[] = [
    { id: '10', name: '×10' },
    { id: '100', name: '×100' },
    { id: '1000', name: '×1,000' },
    { id: 'all', name: 'No limit' },
  ];

  protected readonly family = computed(
    () => FAMILIES.find(({ id }) => id === this.view.family()) ?? FAMILIES[0],
  );
  /** The skill that the open area trains. */
  protected readonly skill = computed(() => {
    const skills: Record<GatherArea, SkillId> = {
      gather: this.family().skill,
      refine: 'refining',
      process: 'processing',
    };
    return this.game.skills.find(({ id }) => id === skills[this.view.gatherArea()])!;
  });
  protected readonly progress = computed(() => this.game.levels()[this.skill().id]);

  /** The next tier to reach comes last. Before it are the ones that the player has, newest first. */
  protected readonly tasks = computed(() => {
    const tasks = this.game.tasks
      .filter(({ family, skill }) => family === this.family().id && skill === this.skill().id)
      .sort((a, b) => a.level - b.level); // each tier's second material comes after its first
    const reached = tasks.filter((task) => this.game.isUnlocked(task));
    return [...reached].reverse().concat(tasks.slice(reached.length, reached.length + 1));
  });

  protected tap(task: Task): void {
    if (this.view.tapMode() === 'start') {
      this.game.toggleTask(task);
      return;
    }
    const loops = this.view.queueLoops();
    this.game.addToQueue(task, loops === 'all' ? null : Number(loops));
  }

  /** What tapping a task does, for the bottom of its card. */
  protected hint(task: Task): string {
    if (this.view.tapMode() === 'queue') {
      return this.game.canQueue(task) ? 'Tap to queue' : 'The queue is full';
    }
    return task.id === this.game.activeTaskId() ? 'Tap to stop' : 'Tap to start';
  }

  /** A task can always be stopped, but starting needs the level and the materials. */
  protected canTap(task: Task): boolean {
    if (this.view.tapMode() === 'queue') return this.game.canQueue(task);
    return task.id === this.game.activeTaskId() || this.game.canStart(task);
  }

  protected readonly floor = Math.floor;
}
