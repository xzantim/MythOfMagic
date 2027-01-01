import { Component, inject } from '@angular/core';
import { GameService } from './game.service';
import { ViewState } from './view-state';

/** How many lines of the log are at the bottom of the page. The Log screen has them all. */
const LINES_SHOWN = 20;

/** The latest news at the bottom of the page, with a button to the whole log. */
@Component({
  selector: 'app-news-line',
  styles: `
    footer {
      display: flex;
      gap: 1rem;
      align-items: center;
      box-sizing: border-box;
      padding: 0 1rem;
      border-top: 1px solid var(--line);
      background: var(--well);
      color: var(--muted);
    }
    button {
      flex: none;
      border-color: transparent;
      background: none;
      box-shadow: none;
    }
    button::first-letter {
      text-transform: uppercase;
    }
    /* One line, with the newest first. */
    .lines {
      display: flex;
      flex: 1;
      gap: 1.5rem;
      overflow: auto hidden;
      scrollbar-width: none;
      white-space: nowrap;
    }
    p {
      margin: 0;
    }
    /* Without a mark between them, two messages side by side read like one. */
    p + p::before {
      margin-right: 1.5rem;
      color: var(--muted);
      content: '◆' / '';
      font-size: 0.625rem;
      vertical-align: 0.125rem;
    }
    /* What happened last is the brightest. */
    p:first-child {
      color: var(--text);
    }

    /* One or two lines below each other are enough on a phone. Drag them to read the rest. */
    @media (max-width: 600px) {
      footer {
        gap: 0.5rem;
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
      }
      button {
        padding-inline: 0.625rem;
      }
      .full {
        display: none;
      }
      /* Two whole lines. With a little more, the tops of the next letters show. */
      .lines {
        display: block;
        height: 2.7875rem;
        overflow: hidden auto;
        white-space: normal;
      }
      p {
        margin-bottom: 0.25rem;
      }
      p + p::before {
        content: none;
      }
    }
  `,
  template: `
    <footer>
      <!-- On the left, because news pops up on the right. -->
      <button type="button" (click)="view.activeTab.set('Log')">
        <span class="full">Full </span>log
      </button>
      <div class="lines" role="region" aria-label="Latest news" tabindex="0">
        @for (entry of game.logEntries().slice(0, linesShown); track entry) {
          <p>{{ entry.text }}{{ entry.count > 1 ? ' ×' + entry.count : '' }}</p>
        }
      </div>
    </footer>
  `,
})
export class NewsLine {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly linesShown = LINES_SHOWN;
}
