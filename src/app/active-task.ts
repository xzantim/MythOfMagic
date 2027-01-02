import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { AnimationService } from './animation.service';
import { EggService } from './egg.service';
import { FamiliarService } from './familiar.service';
import { RESOURCE_NAMES, Task } from './game.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { ScreenService } from './screen.service';
import { TapGuard } from './tap-guard';
import { TimePipe } from './time.pipe';
import { ViewState } from './view-state';

/** What the player is doing now, with how far it is and a button to stop. It's on every tab. */
@Component({
  imports: [AmountPipe, PictureComponent, TimePipe],
  selector: 'app-active-task',
  styles: `
    :host {
      display: grid;
    }

    /* The picture, then the name with the reward below it, then Stop, and the progress bar along the
       bottom edge. */
    section {
      position: relative;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 0 0.75rem;
      align-items: center;
      /* The same height with and without a task, so the page doesn't jump. */
      min-height: 2.75rem;
      padding: 0.25rem 1rem 0.375rem;
      border-top: 1px solid var(--line);
      font-variant-numeric: tabular-nums;
    }

    /* What the task makes. It jumps each time that a loop is done. */
    .well {
      grid-row: 1 / 3;
      width: 2.75rem;
      height: 2.75rem;
      padding: 0.25rem;
      animation: jump 0.45s ease-out;
    }

    @keyframes jump {
      35% {
        transform: translateY(-0.375rem) scale(1.12);
      }
    }

    .task-name,
    .task-reward {
      grid-column: 2;
    }

    .task-name {
      align-self: end;
      font-weight: 600;
      line-height: 1.3;
    }

    /* The familiars that came along, in front of the name of the task. */
    .companion {
      display: inline-block;
      width: 1.5rem;
      height: 1.5rem;
      margin: -0.25rem 0.125rem -0.25rem 0;
      vertical-align: middle;
    }

    /* One line, so a long result can't make the bar taller. */
    .task-reward {
      align-self: start;
      font-size: 0.875rem;
      line-height: 1.3;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .task-reward,
    .idle {
      color: var(--muted);
    }

    progress {
      position: absolute;
      inset: auto 0 0;
      width: 100%;
      height: 0.25rem;
      border-radius: 0;
    }

    .idle {
      grid-row: 1 / 3;
      grid-column: 1 / 3;
    }

    .buttons {
      display: flex;
      gap: 0.5rem;
      grid-row: 1 / 3;
      grid-column: 3;
    }

    .narrow,
    .on-phone {
      display: none;
    }

    /* The side tasks, the tools and the queue, which have no lines of their own on a small screen. */
    .others {
      min-width: 44px;
      padding: 0 0.5rem;
      color: var(--bonus);
      font-size: 0.875rem;
      white-space: nowrap;
    }

    /* A task that waits stands still, and looks like it. */
    progress.waiting {
      filter: grayscale(1);
      opacity: 0.6;
    }

    /* Beside the tabs, where there is less room. */
    @media (min-width: 1280px) and (min-height: 501px) {
      section {
        border-top: none;
        border-left: 1px solid var(--line);
      }

      .task-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    @media (max-width: 600px) {
      section {
        column-gap: 0.625rem;
        padding: 0.125rem 0.75rem 0.375rem;
        border-top: none;
      }
      .on-computer {
        display: none;
      }
      .on-phone {
        display: inline;
      }
      .buttons {
        gap: 0.375rem;
      }
      .stop,
      .buttons .special {
        padding-inline: 0.75rem;
      }
      /* Three buttons leave little room, and the name matters most. */
      .crowded .companion {
        display: none;
      }
      /* One line, so that the bar stays low. The picture says the rest. */
      .task-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    /* Words that there is no room for beside two buttons, on a phone or next to the tabs. */
    @media (max-width: 600px), (min-width: 1280px) and (max-width: 1599px) {
      .wide {
        display: none;
      }
      .narrow {
        display: inline;
      }
    }

    @media (max-width: 385px) {
      .crowded .well {
        display: none;
      }
      .crowded .task-name,
      .crowded .task-reward {
        grid-column: 1 / 3;
      }
    }

    /* On the narrowest phones the name of the task needs all the room. */
    @media (max-width: 350px) {
      .well {
        display: none;
      }

      .task-name,
      .task-reward {
        grid-column: 1 / 3;
      }
    }

    /* On a phone held sideways it shares a row with the inventory. */
    @media (max-height: 500px) {
      section {
        column-gap: 0.5rem;
        height: 100%;
        box-sizing: border-box;
        padding: 0.125rem 0.75rem 0.25rem 0.25rem;
        border-top: none;
      }
      .task-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .companion {
        display: none;
      }
      /* Bigger text mustn't push Stop off the screen. */
      .buttons {
        gap: 0.25rem;
      }
      .buttons button {
        padding-inline: 0.5rem;
      }
      .wide {
        display: none;
      }
      .narrow {
        display: inline;
      }
    }
    @media (max-height: 500px) and (max-width: 760px) {
      section {
        column-gap: 0.25rem;
      }
      .well {
        display: none;
      }
      .task-name,
      .task-reward {
        grid-column: 1 / 3;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .well {
        animation: none;
      }
    }
  `,
  template: `
    <section
      class="active-task"
      [class.crowded]="canSend()"
      data-tour="active-task"
      aria-label="Active task"
    >
      @if (game.activeTask(); as task) {
        <!-- Each finished loop makes a new picture, which starts its little jump again. -->
        @for (loop of [game.loopsDone()]; track loop) {
          <app-picture class="well" [of]="task.produces" />
        }
        <span class="task-name">
          @for (each of familiars.party(); track each.familiar.id) {
            <app-picture
              class="companion"
              [of]="eggs.look(each.familiar.id)"
              [title]="each.familiar.name"
            />
          }
          {{ task.name }}
          <span class="on-computer">
            @if (game.loopsLeft(); as left) {
              ({{ left | amount }} left)
            } @else if (game.untilFull()) {
              (until full)
            }
          </span>
        </span>
        <span class="task-reward">
          @if (!game.isWaiting()) {
            <span class="on-phone">
              @if (game.loopsLeft(); as left) {
                {{ left | amount }} left ·
              } @else if (game.untilFull()) {
                Until full ·
              }
            </span>
          }
          @if (game.isWaiting()) {
            <span class="risky wide">
              ⏸ No room for more {{ names[task.produces].toLowerCase() }}: no XP
            </span>
            <span class="risky narrow">⏸ Full: no XP</span>
            @if (game.waitingAtStep(task.produces); as waiting) {
              · {{ waiting | amount }} more waiting<span class="wide">&nbsp;at the step</span>
            }
          } @else if (game.secondsToFull(); as seconds) {
            {{ secondsLeft() }}s ·
            <span class="risky">{{ names[task.produces] }}: full in {{ seconds | time }}</span>
          } @else if (game.lastResult(); as result) {
            <span [class.risky]="result === 'failed'">{{ result }}</span>
          } @else {
            {{ names[task.produces] }}
          }
        </span>
        <progress
          [class.waiting]="game.isWaiting()"
          aria-label="Active task progress"
          [value]="game.taskElapsed()"
          [max]="task.seconds"
        ></progress>
        <span class="buttons">
          @if (canSend()) {
            <button
              type="button"
              class="special"
              data-tour="valley"
              [attr.aria-label]="
                'Send half of your ' +
                names[task.produces].toLowerCase() +
                (game.waitingAtStep(task.produces) ? ' and what’s waiting' : '') +
                ' to the valley'
              "
              (click)="game.sendToValley(task.produces)"
            >
              Send half<span class="wide"
                >&nbsp;{{
                  game.waitingAtStep(task.produces) ? 'and what’s waiting' : 'to the valley'
                }}</span
              >
            </button>
          }
          @if (hasOthers()) {
            <button
              type="button"
              class="others"
              data-tour="queue"
              [class.risky]="hasTrouble()"
              [attr.aria-expanded]="view.queueOpen()"
              [attr.aria-label]="
                others() ? 'Side tasks, tools and the queue: ' + others() + ' more' : 'Queue'
              "
              (click)="view.queueOpen.set(!view.queueOpen())"
            >
              {{ others() ? '+' + others() : 'Queue' }} {{ view.queueOpen() ? '▴' : '▾' }}
            </button>
          }
          <button type="button" class="stop" (click)="stop($event, task)">Stop</button>
        </span>
      } @else {
        @let last = game.lastTask();
        <span class="idle">
          @if (last && game.isUnlocked(last) && game.shortOf(last)) {
            {{ last.name }}: out of {{ shortName(last) }}.
          } @else {
            No active task.
          }
        </span>
        @if (last && game.canStart(last)) {
          <button type="button" (click)="again($event)">{{ last.name }} again</button>
        } @else if (last && game.shortOf(last) === 'mana') {
          <button type="button" (click)="goMagic()">Make mana</button>
        } @else if (view.activeTab() !== 'Gather') {
          <button type="button" (click)="goGather()">Go to Gather</button>
        }
      }
    </section>
  `,
})
export class ActiveTask {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly familiars = inject(FamiliarService);
  protected readonly eggs = inject(EggService);
  protected readonly names = RESOURCE_NAMES;

  private readonly animation = inject(AnimationService);
  private readonly screen = inject(ScreenService);

  /** Whether the task waits for room that the valley can make. */
  protected readonly canSend = computed(() => {
    const task = this.game.activeTask();
    return !!task && this.game.isWaiting() && !!this.game.valleyWorkFor(task.produces);
  });

  /** How many other things are going on or lined up: side tasks, tools and the queue. */
  protected readonly others = computed(
    () => this.game.sideTasks().length + this.tools().length + this.game.linedUp().length,
  );
  private readonly tools = computed(() => (this.animation.isOpen() ? this.animation.tools() : []));
  /** Whether the button that opens them is there. A screen with room for them always shows them. */
  protected readonly hasOthers = computed(
    () =>
      !this.screen.wide() &&
      (this.others() > 0 || this.game.queue().length > 0 || !this.game.isActiveEndless()),
  );
  /** Whether a side task or a tool stands still, which the player can't see while they're folded. */
  protected readonly hasTrouble = computed(
    () =>
      this.game.sideTasks().some((task) => !this.game.canWork(task)) ||
      this.tools().some((tool) => this.game.toolProblem(tool)),
  );

  private readonly guard = new TapGuard();

  // These two buttons are in the same place, so a double tap would press both.
  protected stop(event: Event, task: Task): void {
    if (!this.guard.isDouble(event)) this.game.toggleTask(task);
  }

  protected again(event: Event): void {
    if (!this.guard.isDouble(event)) this.game.startAgain();
  }

  /** What the player has run out of. */
  protected shortName(task: Task): string {
    const id = this.game.shortOf(task);
    return id ? RESOURCE_NAMES[id].toLowerCase() : '';
  }

  /** Whole seconds until the active task pays out. */
  protected readonly secondsLeft = computed(() => {
    const task = this.game.activeTask();
    if (!task) return 0;
    const left = 1 - this.game.taskElapsed() / task.seconds;
    return Math.ceil(left * this.game.loopSeconds(task));
  });

  protected goMagic(): void {
    this.view.magicArea.set('actions');
    this.view.activeTab.set('Magic');
  }

  /** Shows the tasks, also when the player last looked at the garden. */
  protected goGather(): void {
    this.view.gatherArea.set('gather');
    this.view.activeTab.set('Gather');
  }
}
