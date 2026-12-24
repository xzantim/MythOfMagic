import { Component, input } from '@angular/core';
import { Tool } from './dig';

/** A drawing of a trowel or a pickaxe. Its point is at the bottom left, where it hits the ground. */
@Component({
  selector: 'app-tool-icon',
  styles: `
    svg {
      display: block;
      width: 1.5rem;
      height: 1.5rem;
    }
    .handle {
      fill: none;
      stroke: var(--wood);
      stroke-width: 3.5;
      stroke-linecap: round;
    }
    .metal {
      fill: var(--stone-light);
    }
    .shine {
      fill: var(--text);
    }
  `,
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      @if (tool() === 'pick') {
        <path class="handle" d="M8.5 8.5L21 21" />
        <path class="metal" d="M1 17C1 8 8 1 17 1l1 2C11 5 5 11 3 18z" />
        <path class="shine" d="M1 17C1 8 8 1 17 1 9 3 3 9 1 17z" />
      } @else {
        <path class="handle" d="M15 9l6-6" />
        <path class="metal" d="M2 22L5 9l10 10z" />
        <path class="metal" d="M9 13l5-5 2 2-5 5z" />
        <path class="shine" d="M2 22L5 9l5 5z" />
      }
    </svg>
  `,
})
export class ToolIcon {
  readonly tool = input.required<Tool>();
}
