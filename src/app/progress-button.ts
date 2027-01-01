import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';

/**
 * Opens the goals, where there's no room to show them all the time. It says how far the chapter is and
 * how many things wait. On a phone it goes on the picture at the top, as two short lines.
 */
@Component({
  selector: 'app-progress-button',
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 0;
      border: none;
      border-radius: 0;
      background: none;
      box-shadow: none;
      color: var(--muted);
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }
    .count {
      margin-right: 0.375rem;
      color: var(--accent);
      font-weight: 600;
    }
    /* The picture shines through a little. */
    :host([top]) {
      position: relative;
      margin-left: -0.25rem;
    }
    :host([top]) button {
      display: grid;
      align-content: center;
      padding: 0 0.625rem;
      border: 1px solid #ffffff2e;
      border-radius: var(--radius);
      background: #0a131cb3;
      color: inherit;
      font-size: 0.8125rem;
      line-height: 1.25;
      text-align: left;
    }
    .summary {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
  template: `
    <button
      type="button"
      data-tour="progress"
      [attr.aria-expanded]="view.panelOpen()"
      (click)="view.panelOpen.set(!view.panelOpen())"
    >
      <span class="summary">{{ summary() }}</span>
      <span>
        @if (waiting.things().length; as count) {
          <span class="count">{{ count }} waiting</span>
        } @else if (top()) {
          Goals
        }
        <span aria-hidden="true">{{ view.panelOpen() ? '▴' : '▾' }}</span>
      </span>
    </button>
  `,
})
export class ProgressButton {
  protected readonly view = inject(ViewState);
  protected readonly waiting = inject(WaitingService);
  private readonly story = inject(StoryService);
  private readonly prestige = inject(PrestigeService);
  /** Whether it's on the picture at the top of a phone. */
  readonly top = input(false, { transform: booleanAttribute });

  protected readonly summary = computed(() => {
    const parts: string[] = [];
    const next = this.story.next();
    if (next && next.goal.total !== 'ended') {
      const percent = Math.floor((100 * next.have) / next.goal.amount);
      const isLater = next.waitsFor !== null;
      parts.push(`Chapter ${next.number}: ${isLater ? 'a later telling' : `${percent}%`}`);
    }
    if (this.prestige.hasRituals()) {
      const candles = Math.floor(this.prestige.candles());
      parts.push(`Candles: ${candles}/${this.prestige.maxCandles()}`);
    }
    return parts.join(' · ') || 'Progress';
  });
}
