import { Component, computed, inject } from '@angular/core';
import { formatRate } from './amount.pipe';
import { TOOL_NAMES } from './animation.data';
import { AnimatedTool, AnimationService } from './animation.service';
import { GameService, ToolProblem } from './game.service';
import { PictureComponent } from './picture';
import { TOOL_DRAWINGS } from './tool-drawings.data';
import { ViewState } from './view-state';

/** Why a tool stands still, in a few words. */
export const PROBLEMS: Record<ToolProblem, string> = {
  resting: 'Resting',
  place: 'Too much for your mana now',
  level: 'Needs a higher level',
  income: 'Needs more mana from Magic upgrades and towers',
  full: 'Store full',
  materials: 'Waiting for materials',
  kept: 'Waiting: the rest is set aside',
  mana: 'Waiting for mana',
};

/**
 * One thin line under the active task for all the animated tools together, however many there are. It
 * has no stop button, so nobody stops one by accident: a tap goes to the Tools area.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-tool-line',
  styles: `
    button {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      width: 100%;
      padding: 0 1rem;
      border: none;
      border-top: 1px solid var(--line);
      border-radius: 0;
      background: none;
      box-shadow: none;
      color: var(--muted);
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
      text-align: left;
    }
    .tool {
      display: grid;
      flex: none;
      gap: 0.125rem;
      width: 1.75rem;
    }
    app-picture {
      justify-self: center;
      width: 1.375rem;
      height: 1.375rem;
    }
    .still app-picture {
      filter: grayscale(1);
      opacity: 0.55;
    }
    progress {
      width: 100%;
      height: 3px;
      color: var(--mana);
    }
    .what {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .rate {
      flex: none;
      color: var(--mana);
    }
  `,
  template: `
    @if (animation.isOpen() && animation.tools().length > 0) {
      <button type="button" [attr.aria-label]="label()" (click)="open()">
        @for (tool of animation.tools(); track tool.id) {
          <span class="tool" [class.still]="problem(tool)" aria-hidden="true">
            <app-picture [of]="drawings[tool.task.family]" />
            <progress
              [value]="animation.elapsed()[tool.id] ?? 0"
              [max]="tool.task.seconds"
            ></progress>
          </span>
        }
        <span class="what">{{ what() }}</span>
        @if (game.toolDrain(); as drain) {
          <span class="rate">{{ formatRate(-drain) }} mana</span>
        }
      </button>
    }
  `,
})
export class ToolLine {
  protected readonly game = inject(GameService);
  protected readonly animation = inject(AnimationService);
  private readonly view = inject(ViewState);
  protected readonly drawings = TOOL_DRAWINGS;
  protected readonly formatRate = formatRate;

  protected problem(tool: AnimatedTool): ToolProblem | null {
    return this.game.toolProblem(tool);
  }

  /** With one tool there's room to say what it does. */
  protected readonly what = computed(() => {
    const tools = this.animation.tools();
    if (tools.length > 1) return '';
    const problem = this.problem(tools[0]);
    return problem ? PROBLEMS[problem] : tools[0].task.name;
  });

  protected readonly label = computed(() => {
    const parts = this.animation.tools().map((tool) => {
      const problem = this.problem(tool);
      return `${TOOL_NAMES[tool.task.family]}: ${problem ? PROBLEMS[problem].toLowerCase() : tool.task.name}`;
    });
    return `Your tools. ${parts.join('. ')}`;
  });

  protected open(): void {
    this.view.craftingArea.set('processing');
    this.view.processingArea.set('tools');
    this.view.activeTab.set('Crafting');
  }
}
