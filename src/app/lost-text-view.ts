import { Component, booleanAttribute, inject, input } from '@angular/core';
import { LostText } from './lore.data';
import { LoreService } from './lore.service';

/** One lost text, folded up. Opening it counts as reading it. */
@Component({
  selector: 'app-lost-text',
  styles: `
    :host {
      display: block;
      max-width: 38rem;
    }
    details {
      margin: 0.5rem 0;
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: 4px;
      background: linear-gradient(100deg, #f4bd5814, transparent 60%), var(--surface);
    }
    summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
      padding: 0 0.75rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
      cursor: pointer;
    }
    summary::before {
      content: var(--arrow-right);
    }
    details[open] > summary::before {
      content: var(--arrow-down);
    }
    .new {
      margin-left: auto;
      padding: 0.0625rem 0.5rem;
      border-radius: 999px;
      background: var(--chosen);
      color: var(--bonus);
      font-family: system-ui, sans-serif;
      font-size: 0.8125rem;
    }
    blockquote,
    .thought {
      margin: 0;
      padding: 0.25rem 1rem 0.5rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.55;
    }
    blockquote p {
      margin: 0 0 0.5rem;
      color: var(--paper);
      font-style: italic;
    }
    .thought {
      padding-bottom: 0.875rem;
    }
  `,
  template: `
    <details (toggle)="opened($event)">
      <summary>
        {{ text().title }}
        @if (!isKnown() && lore.isNew(text())) {
          <span class="new">New</span>
        }
      </summary>
      @if (text().lines.length > 0) {
        <blockquote>
          @for (line of text().lines; track $index) {
            <p>{{ line }}</p>
          }
        </blockquote>
      }
      @if (text().note; as note) {
        <p class="thought">{{ note }}</p>
      }
    </details>
  `,
})
export class LostTextView {
  protected readonly lore = inject(LoreService);
  readonly text = input.required<LostText>();
  /** Whether the player has read it somewhere else already, so that it can't be new here. */
  readonly isKnown = input(false, { transform: booleanAttribute });

  protected opened(event: Event): void {
    if (!this.isKnown() && (event.target as HTMLDetailsElement).open)
      this.lore.markRead(this.text());
  }
}
