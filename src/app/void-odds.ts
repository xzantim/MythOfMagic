import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { COLOURS } from './void-boat';
import { BOATS } from './void.data';
import { VoidService } from './void.service';

/** The real chances, for a player who wants to know what they're getting into. */
@Component({
  imports: [DecimalPipe],
  selector: 'app-void-odds',
  styles: `
    summary {
      cursor: pointer;
      min-height: 2.75rem;
      align-content: center;
    }
    ul {
      display: grid;
      gap: 0.5rem;
      margin: 0 0 0.75rem;
      padding: 0;
      list-style: none;
    }
    li {
      padding-left: 0.75rem;
      border-left: 4px solid var(--boat);
    }
    strong {
      color: var(--boat);
    }
    p {
      margin: 0;
    }
  `,
  template: `
    <details>
      <summary>What are the chances?</summary>
      <ul>
        @for (kind of kinds; track kind.tier) {
          <li [style.--boat]="colours[kind.tier]">
            <strong>{{ kind.name }}</strong>:
            {{
              kind.per1000 === 1 ? '1 call in 1,000' : (kind.per1000 / 10 | number) + '% of calls'
            }}.
            @if (kind.push) {
              If you push one back out, there’s a {{ kind.push }}% chance that it comes back as
              {{ kinds[kind.tier + 1].one }}.
            } @else {
              There are three things in it, and you keep one of them.
            }
          </li>
        }
      </ul>
      <p class="hint">
        @for (promise of tide.promises(); track promise.tier) {
          {{ promise.one }} or better comes within {{ promise.calls }}
          {{ promise.calls === 1 ? 'call' : 'calls' }} for certain.
        }
        Nothing makes a first morning more likely. It’s 1 in 1,000 every time.
      </p>
      <p class="hint">
        Once you have a lot of the same lasting bonus, you can get three more of it, at 90%, 80% and
        70% strength. After that, other things come instead.
      </p>
    </details>
  `,
})
export class VoidOdds {
  protected readonly tide = inject(VoidService);
  protected readonly kinds = BOATS;
  protected readonly colours = COLOURS;
}
