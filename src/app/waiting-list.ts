import { Component, computed, inject, signal } from '@angular/core';
import { WaitingService } from './waiting.service';

/** How many things show at first, so that the goals below them stay in view. */
const SHOWN = 3;

/** What waits for the player, on whichever tab it is. A tap goes there. Shows nothing without any. */
@Component({
  selector: 'app-waiting-list',
  styles: `
    section {
      margin-bottom: 0.75rem;
      padding: 0.5rem 0.625rem 0.25rem;
      border: 1px solid #f4bd5859;
      border-radius: var(--radius);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
      box-shadow: var(--lift);
    }
    button {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: 2rem;
      padding: 0.25rem 0;
      border: none;
      border-radius: 0;
      background: none;
      box-shadow: none;
      font-size: 0.875rem;
      text-align: left;
    }
    button + button {
      border-top: 1px solid var(--line);
    }
    button > :last-child {
      color: var(--accent);
    }
    .more {
      color: var(--muted);
    }
    /* Room for a fingertip, where there is no mouse. */
    @media (max-width: 900px), (pointer: coarse) {
      button {
        min-height: 44px;
      }
    }
  `,
  template: `
    @if (waiting.things().length > 0) {
      <section aria-label="Waiting for you">
        <span class="caption">Waiting for you</span>
        @for (thing of shown(); track thing.id) {
          <button type="button" (click)="waiting.goTo(thing)">
            <span>{{ thing.text }}</span>
            <span aria-hidden="true">›</span>
          </button>
        }
        @if (more(); as count) {
          <button
            type="button"
            class="more"
            [attr.aria-expanded]="isOpen()"
            (click)="isOpen.set(!isOpen())"
          >
            <span>{{ isOpen() ? 'Show fewer' : count + ' more' }}</span>
            <span aria-hidden="true">{{ isOpen() ? '▴' : '▾' }}</span>
          </button>
        }
      </section>
    }
  `,
})
export class WaitingList {
  protected readonly waiting = inject(WaitingService);
  protected readonly isOpen = signal(false);
  /** How many are behind the button. One alone may as well show, because the button is as high. */
  protected readonly more = computed(() => {
    const count = this.waiting.things().length - SHOWN;
    return count > 1 ? count : 0;
  });
  protected readonly shown = computed(() =>
    this.more() && !this.isOpen() ? this.waiting.things().slice(0, SHOWN) : this.waiting.things(),
  );
}
