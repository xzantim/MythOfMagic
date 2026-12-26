import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { PictureComponent } from './picture';
import { GIFT_DAYS, MOST_VISIT_BONUS, VisitService } from './visit.service';

/** The days in a row that the player has come back: a lamp for each day of the week, and the bonus. */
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
      max-width: 24rem;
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
      font-size: 0.8125rem;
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
      @for (day of days; track day) {
        <li [class.lit]="day <= visits.dayOfWeek()">
          <app-picture [of]="day === days.length ? 'storage' : 'candles'" />
          {{ firstDay() + day }}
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
      There’s a gift of rare things every {{ days.length }} days. If you miss a day, you start again
      from day 1.
    </p>
  `,
})
export class VisitWeek {
  protected readonly visits = inject(VisitService);
  protected readonly streak = this.visits.streak;
  protected readonly most = MOST_VISIT_BONUS;
  protected readonly days = Array.from({ length: GIFT_DAYS }, (_, index) => index + 1);
  /** The number of the day before this week began. */
  protected readonly firstDay = computed(() => this.streak() - this.visits.dayOfWeek());
}
