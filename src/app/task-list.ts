import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe, formatRate } from './amount.pipe';
import { AnimationService } from './animation.service';
import { Cost } from './cost';
import { Examined } from './examine.service';
import { FullNote } from './full-note';
import {
  FAMILIES,
  LEVELS_PER_RUNE,
  RESOURCE_NAMES,
  ResourceId,
  SkillId,
  Task,
  listAmounts,
  nameFor,
} from './game.data';
import { GameService } from './game.service';
import { InfoButton } from './info-button';
import { JumpDown } from './jump-down';
import { KindButtons } from './kind-buttons';
import { MAX_MASTERY, materialOf } from './mastery.data';
import { MasteryService } from './mastery.service';
import { PictureComponent } from './picture';
import { ScreenService } from './screen.service';
import { Stock } from './stock';
import { Switch } from './switch';
import { LOOP_CHOICES, readChoice } from './queue-entries';
import { TapGuard } from './tap-guard';
import { ViewState } from './view-state';

/** The areas that have tasks. Concentrating potions has its own component. */
export type TaskArea = 'gather' | 'process' | 'refine' | 'brew' | 'carve';

/** The skill and the task cards of one area. The Gather and Crafting tabs both use this. */
@Component({
  imports: [
    AmountPipe,
    Cost,
    DecimalPipe,
    FullNote,
    InfoButton,
    JumpDown,
    KindButtons,
    PercentPipe,
    PictureComponent,
    Stock,
    Switch,
  ],
  selector: 'app-task-list',
  // With room to spare, the choice of material goes beside the skill.
  styles: `
    @media (min-width: 1200px) {
      :host {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        gap: 0 0.75rem;
        align-items: center;
        max-width: var(--game-width);
      }
      :host > * {
        grid-column: 1 / -1;
      }
      :host > app-switch:first-child {
        grid-column: 1;
      }
      app-switch:first-child + .skill {
        grid-column: 2;
        max-width: none;
      }
    }

    /* The skill of a task that waits learns nothing. */
    .skill.waiting progress {
      filter: grayscale(1);
      opacity: 0.6;
    }
    app-full-note {
      margin-bottom: 0.75rem;
    }

    /* A card with the button for the queue right below it, so that they look like one thing. */
    .task {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .task .card {
      flex: 1;
      border-end-start-radius: 0;
      border-end-end-radius: 0;
    }
    /* The queue takes the space that the "i" leaves over. Without it, the "i" has the whole row. */
    .foot {
      display: flex;
    }
    .queue {
      flex: 1;
      min-width: 0;
      padding: 0.25rem;
      border-top: none;
      border-radius: 0 0 0 var(--radius);
      font-size: 0.875rem;
    }
    app-info-button {
      flex: 1;
      border-radius: 0 0 var(--radius) var(--radius);
    }
    .queue + app-info-button {
      flex: none;
      border-radius: 0 0 var(--radius) 0;
    }

    /* On a phone every task is a row, with its two buttons at the end. */
    @media (max-width: 600px) {
      .cards {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.375rem;
      }
      .task {
        flex-direction: row;
      }
      .task .card.row {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        gap: 0.0625rem 0.625rem;
        align-content: center;
        padding: 0.4375rem 0.625rem;
        border-radius: var(--radius) 0 0 var(--radius);
        font-size: 0.8125rem;
      }
      .row .well {
        grid-row: 1 / span 3;
        align-self: center;
        width: 2.5rem;
        height: 2.5rem;
      }
      .row .have {
        align-self: center;
      }
      .row .facts,
      .row .costs {
        grid-column: 2 / 4;
      }
      .costs > span {
        margin-right: 0.375rem;
      }
      .costs app-picture {
        display: inline-block;
        width: 1rem;
        height: 1rem;
        vertical-align: -0.1875rem;
      }
      .queue {
        flex: none;
        width: 3.75rem;
        padding-inline: 0.125rem;
        border-top: 1px solid var(--edge);
        border-left: none;
        border-radius: 0;
        font-size: 0.75rem;
      }
      app-info-button,
      .queue + app-info-button {
        border-radius: 0 var(--radius) var(--radius) 0;
      }
    }
  `,
  templateUrl: './task-list.html',
})
export class TaskList {
  /** Which tasks to show. The tab that uses this component says so, with [area]. */
  readonly area = input.required<TaskArea>();
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly screen = inject(ScreenService);
  protected readonly mastery = inject(MasteryService);
  protected readonly animation = inject(AnimationService);
  protected readonly formatRate = formatRate;
  protected readonly maxMastery = MAX_MASTERY;
  protected readonly materialOf = materialOf;
  protected readonly names = RESOURCE_NAMES;
  protected readonly families = FAMILIES;

  /** Whether tapping a task makes it a side task. That needs the first seal. */
  protected readonly aside = computed(
    () => this.view.tapMode() === 'side' && this.game.sidePlaces() > 0,
  );
  /** Whether tapping a task gives it to one of the player's tools. They only do what Process makes. */
  protected readonly forTool = computed(
    () => this.view.tapMode() === 'tool' && this.area() === 'process' && this.animation.isOpen(),
  );
  /** Whether a task's card stands out: a tap would stop it. */
  protected isChosen({ id }: Task): boolean {
    if (this.forTool()) return this.game.isAnimated(id);
    return this.aside() ? this.game.isAside(id) : id === this.game.activeTaskId();
  }

  /** How many times a task is done if the player adds it to the queue, for the buttons that do that. */
  protected readonly loopsName = computed(
    () => LOOP_CHOICES.find(({ id }) => id === this.view.queueLoops())!.name,
  );

  protected readonly family = computed(
    () => FAMILIES.find(({ id }) => id === this.view.family()) ?? FAMILIES[0],
  );
  /** The skill that the open area trains. */
  protected readonly skill = computed(() => {
    const skills: Record<TaskArea, SkillId> = {
      gather: this.family().skill,
      refine: 'refining',
      process: 'processing',
      brew: 'alchemy',
      carve: 'runecrafting',
    };
    return this.game.skills.find(({ id }) => id === skills[this.area()])!;
  });
  /** What there's no room for, if that keeps this skill waiting. */
  protected readonly full = computed(() => {
    const task = this.game.activeTask();
    return this.game.isWaiting() && task?.skill === this.skill().id ? task.produces : null;
  });
  protected readonly progress = computed(() => this.game.levels()[this.skill().id]);

  /** Whether plants, wood and metals share one list here, so that there is nothing to switch. */
  protected readonly isPooled = computed(() =>
    ['alchemy', 'runecrafting'].includes(this.skill().id),
  );

  /** All tasks for this skill and family, the lowest level first. */
  private readonly allTasks = computed(
    () =>
      this.game.tasks
        .filter(({ skill }) => skill === this.skill().id)
        .filter(({ family }) => this.isPooled() || family === this.family().id)
        .sort((a, b) => a.level - b.level), // each tier's second material comes after its first
  );
  protected readonly reached = computed(() =>
    this.allTasks().filter((task) => this.game.isUnlocked(task)),
  );
  /** The tasks that the player has, the lowest level first, and then the next tier to reach. */
  protected readonly tasks = computed(() => {
    const later = this.allTasks().slice(this.reached().length);
    return this.reached().concat(later.filter(({ level }) => level === later[0].level));
  });
  protected readonly newest = computed(() => this.reached().at(-1));

  private readonly guard = new TapGuard();

  protected tap(event: Event, task: Task): void {
    if (this.guard.isDouble(event, task.id)) return;
    if (this.forTool()) {
      this.game.toggleTool(task);
      this.view.tapMode.set('start'); // only for one task, as below
      return;
    }
    if (this.aside()) {
      this.game.toggleSideTask(task);
      // Only for one task. Players forgot that it was on, and then their main task never started.
      this.view.tapMode.set('start');
      return;
    }
    this.game.toggleTask(task);
  }

  protected addToQueue(task: Task): void {
    const { loops, untilFull } = readChoice(this.view.queueLoops());
    this.game.addToQueue(task, loops, untilFull);
  }

  /** What a task makes, for the examine card. */
  protected result(task: Task): Examined {
    const { produces: id, rare } = task;
    const nameOf = (id: ResourceId) => ({ id, name: RESOURCE_NAMES[id] });
    return { ...nameOf(id), also: rare && nameOf(rare.id), facts: this.factsOf(task) };
  }

  /** What a phone has no room for on the row of a task. */
  private factsOf(task: Task): string[] {
    if (!this.screen.phone() || !this.game.isUnlocked(task)) return [];
    const facts = [`Mastery: level ${this.mastery.level(materialOf(task))} of ${MAX_MASTERY}`];
    if (task.rare) {
      const percent = Math.round(this.game.rareChance(task) * 1000) / 10;
      const amount = this.game.rareAmount() > 1 ? `${this.game.rareAmount()} ` : '';
      facts.push(`${percent}% chance of ${amount}${RESOURCE_NAMES[task.rare.id]} each time`);
    }
    const levels = this.levelsToRune(task);
    if (levels) facts.push(`One more rune in ${levels} ${levels === 1 ? 'level' : 'levels'}`);
    return facts;
  }

  /** How many more levels until a loop carves one more rune, or null at the last one or for other skills. */
  protected levelsToRune(task: Task): number | null {
    const above = this.progress().level - task.level;
    if (task.skill !== 'runecrafting' || above < 0) return null;
    return LEVELS_PER_RUNE - (above % LEVELS_PER_RUNE);
  }

  /** What tapping a task does, for the bottom of its card. */
  protected hint(task: Task): string {
    if (this.forTool()) {
      return this.game.isAnimated(task.id) ? 'Tap to hang the tool up' : 'Tap to give to a tool';
    }
    if (this.aside()) {
      return this.game.isAside(task.id) ? 'Tap to stop' : 'Tap to run on the side';
    }
    if (task.id === this.game.activeTaskId()) return 'Tap to stop';
    // Once a task is going, the player knows, and the cards are easier to read without it.
    return this.game.activeTaskId() ? '' : 'Tap to start';
  }

  /** A task can always be stopped, but starting needs the level and the materials. */
  protected canTap(task: Task): boolean {
    if (this.aside() || this.forTool()) return this.game.isUnlocked(task);
    return task.id === this.game.activeTaskId() || this.game.canStart(task);
  }

  protected readonly levelsPerRune = LEVELS_PER_RUNE;
  protected readonly nameFor = nameFor;
  protected readonly listAmounts = listAmounts;
  protected readonly floor = Math.floor;
}
