import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Cost } from './cost';
import { DigSite } from './dig-site';
import { FAMILIES, LEVELS_PER_RUNE, RESOURCE_NAMES, SkillId, Task, nameFor } from './game.data';
import { GameService } from './game.service';
import { MAX_MASTERY, materialOf } from './mastery.data';
import { MasteryPanel } from './mastery-panel';
import { MasteryService } from './mastery.service';
import { OlderTiers } from './older-tiers';
import { PictureComponent } from './picture';
import { PerkService } from './perk.service';
import { Switch } from './switch';
import { TaskQueue } from './task-queue';
import { GatherArea, QueueLoops, ViewState } from './view-state';

/** How many of the player's tasks show before the older ones are folded away. */
const TASKS_SHOWN = 5;
/** The same where plants, wood and metals share a list. It has three tasks for each tier. */
const POOLED_TASKS_SHOWN = 6;

/** The Gather tab: collect raw materials, refine, process or brew them, carve runes, or dig in the ruins. */
@Component({
  imports: [
    AmountPipe,
    Cost,
    DecimalPipe,
    DigSite,
    MasteryPanel,
    OlderTiers,
    PercentPipe,
    PictureComponent,
    Switch,
    TaskQueue,
  ],
  selector: 'app-gather',
  templateUrl: './gather.html',
})
export class Gather {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly mastery = inject(MasteryService);
  protected readonly perks = inject(PerkService);
  protected readonly maxMastery = MAX_MASTERY;
  protected readonly materialOf = materialOf;
  protected readonly names = RESOURCE_NAMES;
  protected readonly families = FAMILIES;
  protected readonly areas: { id: GatherArea; name: string }[] = [
    { id: 'gather', name: 'Gather' },
    { id: 'refine', name: 'Refine' },
    { id: 'process', name: 'Process' },
    { id: 'brew', name: 'Alchemy' },
    { id: 'carve', name: 'Runecrafting' },
    { id: 'dig', name: 'Dig' },
  ];

  /** Whether tapping a task adds it to the queue. Otherwise it starts straight away. */
  protected readonly queueing = computed(() => this.view.tapMode() === 'queue');
  /** Whether tapping a task makes it the side task. That needs a perk. */
  protected readonly aside = computed(
    () => this.view.tapMode() === 'side' && this.perks.has('sideWork'),
  );
  /** The task whose card stands out: the one that a tap would stop. */
  protected readonly chosenId = computed(() =>
    this.aside() ? this.game.sideTaskId() : this.game.activeTaskId(),
  );
  protected readonly loopChoices: { id: QueueLoops; name: string }[] = [
    { id: '10', name: '×10' },
    { id: '100', name: '×100' },
    { id: '1000', name: '×1,000' },
    { id: 'full', name: 'Until full' },
    { id: 'all', name: 'No limit' },
  ];

  protected readonly family = computed(
    () => FAMILIES.find(({ id }) => id === this.view.family()) ?? FAMILIES[0],
  );
  /** The skill that the open area trains. */
  protected readonly skill = computed(() => {
    const skills: Record<Exclude<GatherArea, 'dig'>, SkillId> = {
      gather: this.family().skill,
      refine: 'refining',
      process: 'processing',
      brew: 'alchemy',
      carve: 'runecrafting',
    };
    // Archaeology isn't one of the seven skills. The DigSite component shows it instead of the tasks.
    const area = this.view.gatherArea();
    return this.game.skills.find(({ id }) => id === skills[area === 'dig' ? 'gather' : area])!;
  });
  protected readonly progress = computed(() => this.game.levels()[this.skill().id]);

  /** Whether plants, wood and metals share one list here, so that there is nothing to switch. */
  protected readonly isPooled = computed(() =>
    ['alchemy', 'runecrafting'].includes(this.skill().id),
  );
  private readonly mostShown = computed(() => (this.isPooled() ? POOLED_TASKS_SHOWN : TASKS_SHOWN));

  /** All tasks for this skill and family, the lowest level first. */
  private readonly allTasks = computed(
    () =>
      this.game.tasks
        .filter(({ skill }) => skill === this.skill().id)
        .filter(({ family }) => this.isPooled() || family === this.family().id)
        .sort((a, b) => a.level - b.level), // each tier's second material comes after its first
  );
  private readonly reached = computed(() =>
    this.allTasks().filter((task) => this.game.isUnlocked(task)),
  );
  /** The next tier to reach comes last. Before it are the ones that the player has, newest first. */
  protected readonly tasks = computed(() => {
    const newest = [...this.reached()]
      .sort((a, b) => b.level - a.level)
      // The one that is going on always shows, so that the player can stop it here.
      .filter((task, index) => this.isShown(task, index));
    const later = this.allTasks().slice(this.reached().length);
    return newest.concat(later.filter(({ level }) => level === later[0].level));
  });
  protected readonly older = computed(() => this.reached().length - this.mostShown());

  private isShown(task: Task, index: number): boolean {
    return this.view.showOlder() || index < this.mostShown() || task.id === this.chosenId();
  }

  protected tap(task: Task): void {
    if (this.aside()) {
      this.game.toggleSideTask(task);
      return;
    }
    if (!this.queueing()) {
      this.game.toggleTask(task);
      return;
    }
    const loops = this.view.queueLoops();
    const isNumber = loops !== 'all' && loops !== 'full';
    this.game.addToQueue(task, isNumber ? Number(loops) : null, loops === 'full');
  }

  /** How many more levels until a loop carves one more rune, or null at the last one or for other skills. */
  protected levelsToRune(task: Task): number | null {
    const above = this.progress().level - task.level;
    if (task.skill !== 'runecrafting' || above < 0) return null;
    return LEVELS_PER_RUNE - (above % LEVELS_PER_RUNE);
  }

  /** What tapping a task does, for the bottom of its card. */
  protected hint(task: Task): string {
    if (this.aside()) {
      return task.id === this.game.sideTaskId() ? 'Tap to stop' : 'Tap to run on the side';
    }
    if (this.queueing()) {
      return this.game.canQueue(task) ? 'Tap to queue' : 'The queue is full';
    }
    if (task.id === this.game.activeTaskId()) return 'Tap to stop';
    // Once a task is going, the player knows, and the cards are easier to read without it.
    return this.game.activeTaskId() ? '' : 'Tap to start';
  }

  /** A task can always be stopped, but starting needs the level and the materials. */
  protected canTap(task: Task): boolean {
    if (this.aside()) return this.game.isUnlocked(task);
    if (this.queueing()) return this.game.canQueue(task);
    return task.id === this.game.activeTaskId() || this.game.canStart(task);
  }

  protected readonly levelsPerRune = LEVELS_PER_RUNE;
  protected readonly nameFor = nameFor;
  protected readonly floor = Math.floor;
}
