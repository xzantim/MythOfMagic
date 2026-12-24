import { Component, inject } from '@angular/core';
import { FeedbackService } from './feedback.service';

/** Shows what a tap used and gave, floating up from the button for a moment. */
@Component({
  selector: 'app-floating-notes',
  styles: `
    div {
      position: fixed;
      z-index: 4;
      display: grid;
      justify-items: center;
      padding: 0.125rem 0.5rem;
      border: 1px solid var(--line);
      border-radius: 8px;
      box-shadow: 0 4px 12px #00000080;
      background: color-mix(in srgb, var(--background) 94%, transparent);
      font-size: 0.875rem;
      font-weight: 650;
      line-height: 1.3;
      /* As wide as the words, but a very long name breaks instead of leaving a narrow screen. */
      width: max-content;
      max-width: 11rem;
      box-sizing: border-box;
      text-align: center;
      font-variant-numeric: tabular-nums;
      /* Taps go through to the page. */
      pointer-events: none;
      transform: translate(-50%, -100%);
      animation: float 1.4s ease-out forwards;
    }
    .gained {
      color: var(--accent);
    }
    .used {
      color: var(--warning);
      font-weight: normal;
    }
    @keyframes float {
      0% {
        opacity: 0;
        transform: translate(-50%, -60%);
      }
      15%,
      60% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(-50%, -150%);
      }
    }
    /* Some people get dizzy from movement and tell their device so. The note then stays put. */
    @media (prefers-reduced-motion: reduce) {
      div {
        animation: none;
      }
    }
  `,
  template: `
    @for (note of feedback.notes(); track note.key) {
      <div [style.left.px]="note.x" [style.top.px]="note.y">
        @for (line of note.gained; track $index) {
          <span class="gained">{{ line }}</span>
        }
        @if (note.more > 0) {
          <span class="gained">and {{ note.more }} more</span>
        }
        @for (line of note.used; track $index) {
          <span class="used">{{ line }}</span>
        }
      </div>
    }
  `,
  // Screen readers have the log for this.
  host: { 'aria-hidden': 'true' },
})
export class FloatingNotes {
  protected readonly feedback = inject(FeedbackService);
}
