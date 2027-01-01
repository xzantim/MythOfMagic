import { Component, inject } from '@angular/core';
import { GameService } from './game.service';
import { PictureComponent } from './picture';

/** A thin line under the active task for each task that runs beside it. */
@Component({
  imports: [PictureComponent],
  selector: 'app-side-task',
  styles: `
    section {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding-left: 1rem;
      border-top: 1px solid var(--line);
      color: var(--muted);
      font-size: 0.8125rem;
    }
    app-picture {
      width: 1.5rem;
      height: 1.5rem;
    }
    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    progress {
      flex: 1;
      min-width: 3rem;
      color: var(--bonus);
    }
    button {
      flex: none;
      width: 44px;
      margin-right: 1rem;
      padding: 0;
      border: none;
      background: none;
      box-shadow: none;
    }
  `,
  template: `
    @for (task of game.sideTasks(); track task.id) {
      <section aria-label="Side task">
        <app-picture [of]="task.produces" />
        <span
          >{{ game.canWork(task) ? 'Also' : game.canStart(task) ? '⏸ No room, no XP' : 'Waiting' }}:
          {{ task.name }}</span
        >
        <progress
          aria-label="Side task progress"
          [value]="game.sideElapsed()[task.id] ?? 0"
          [max]="task.seconds"
        ></progress>
        <button
          type="button"
          [attr.aria-label]="'Stop on the side: ' + task.name"
          (click)="game.toggleSideTask(task)"
        >
          ✕
        </button>
      </section>
    }
  `,
})
export class SideTask {
  protected readonly game = inject(GameService);
}
