import { PercentPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PictureComponent } from './picture';
import { MOST_VISIT_BONUS, VisitService } from './visit.service';
import { DAY_REWARDS } from './void.data';
import { VoidService } from './void.service';

/** The days in a row that the player has come back: what each day of the week brings, and the bonus. */
@Component({
  imports: [PercentPipe, PictureComponent],
  selector: 'app-visit-week',
  styles: `
    :host {
      display: grid;
      gap: 0.5rem;
      font-variant-numeric: tabular-nums;
    }
    strong {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    p {
      margin: 0;
    }
    ol {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 0.25rem;
      max-width: 36rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      gap: 0.125rem;
      justify-items: center;
      padding: 0.375rem 0 0.25rem;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--well);
      color: var(--muted);
      font-size: 0.75rem;
    }
    @media (max-width: 30rem) {
      ol {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }
    li app-picture {
      width: 1.75rem;
      height: 1.75rem;
      filter: grayscale(1);
      opacity: 0.4;
    }
    .lit {
      border-color: #f4bd5880;
      background: radial-gradient(#f4bd5840, transparent 75%), var(--well);
      color: var(--accent);
    }
    .lit app-picture {
      filter: none;
      opacity: 1;
    }
  `,
  template: `
    <strong>{{ streak() === 1 ? 'Day 1' : 'Day ' + streak() + ' in a row' }}</strong>
    <ol [attr.aria-label]="visits.dayOfWeek() + ' of 7 days until the next gift'">
      @for (day of days; track $index) {
        <li [class.lit]="$index < visits.dayOfWeek()">
          <app-picture [of]="day.picture" />
          {{ day.name }}
        </li>
      }
    </ol>
    <p>
      @if (visits.bonus(); as bonus) {
        <span class="bonus">+{{ bonus | percent }} task speed</span> for coming back every day.
      }
      @if (visits.bonus() < most) {
        Come back tomorrow for +{{ visits.nextBonus() | percent }} task speed.
      } @else {
        That’s the most you can get.
      }
    </p>
    <p class="hint">
      Each day brings a reward, and the seventh brings a gift of rare things{{
        tide.isOpen() ? ' and a page for the void' : ''
      }}. If you miss a day, only the extra task speed starts again.
    </p>
  `,
})
export class VisitWeek {
  protected readonly visits = inject(VisitService);
  protected readonly streak = this.visits.streak;
  protected readonly most = MOST_VISIT_BONUS;
  protected readonly days = DAY_REWARDS;
  protected readonly tide = inject(VoidService);
}
