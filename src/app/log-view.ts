import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { GameService } from './game.service';

/** The Log screen: everything that has happened since the page opened, with the time. */
@Component({
  imports: [DatePipe],
  selector: 'app-log-view',
  styles: `
    ol {
      max-width: 45rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 4.5rem minmax(0, 1fr);
      padding: 0.5rem 0;
      border-bottom: 1px solid var(--line);
    }
    time {
      color: var(--muted);
      font-size: 0.875rem;
      line-height: 1.6;
      font-variant-numeric: tabular-nums;
    }
    .count {
      color: var(--accent);
      font-variant-numeric: tabular-nums;
    }
  `,
  template: `
    <h2>Log</h2>
    <p class="hint">The newest is at the top. The log starts afresh each time you open the game.</p>
    <ol>
      @for (entry of game.logEntries(); track entry) {
        <li>
          <time>{{ entry.at | date: 'HH:mm:ss' }}</time>
          <span>
            {{ entry.text }}
            @if (entry.count > 1) {
              <span class="count">×{{ entry.count }}</span>
            }
          </span>
        </li>
      }
    </ol>
  `,
})
export class LogView {
  protected readonly game = inject(GameService);
}
