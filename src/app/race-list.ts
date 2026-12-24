import { Component, computed, inject } from '@angular/core';
import { PrestigeService } from './prestige.service';
import { formatTime } from './time.pipe';

const minutes = (seconds: number): number =>
  seconds < 60 ? seconds : Math.floor(seconds / 60) * 60;

/** How this telling is doing against the last one, tier by tier. Shows nothing in the first. */
@Component({
  selector: 'app-race-list',
  styles: `
    h2 {
      margin-top: 1.5rem;
    }
    table {
      width: 100%;
      max-width: 38rem;
      margin-bottom: 1rem;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }
    th,
    td {
      padding: 0.375rem 0.5rem;
      border-bottom: 1px solid var(--line);
      text-align: right;
    }
    th {
      color: var(--muted);
      font-size: 0.875rem;
      font-weight: 400;
    }
    :is(th, td):first-child {
      text-align: left;
    }
  `,
  template: `
    @if (rows().length > 0) {
      <h2>The race with your last telling</h2>
      <p class="hint">How long it took your first skill to reach each tier.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Tier</th>
            <th scope="col">Last time</th>
            <th scope="col">Now</th>
            <th scope="col">Difference</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.tier) {
            <tr>
              <td>{{ row.tier }}</td>
              <td>{{ row.last }}</td>
              <td>{{ row.now }}</td>
              <td [class.bonus]="row.isAhead" [class.risky]="row.isAhead === false">
                {{ row.difference }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class RaceList {
  private readonly prestige = inject(PrestigeService);
  /** The tiers from the last telling, and the ones that only this one has reached. */
  protected readonly rows = computed(() => {
    const last = this.prestige.lastSplits();
    const now = this.prestige.splits();
    if (Object.keys(last).length === 0) return [];
    const tiers = [...new Set([...Object.keys(last), ...Object.keys(now)].map(Number))];
    return tiers
      .sort((a, b) => a - b)
      .map((tier) => {
        const both = last[tier] !== undefined && now[tier] !== undefined;
        // From the same whole minutes that the player sees, so that the sum adds up.
        const ahead = minutes(last[tier]) - minutes(now[tier]);
        return {
          tier,
          last: last[tier] === undefined ? '' : formatTime(last[tier]),
          now: now[tier] === undefined ? '' : formatTime(now[tier]),
          isAhead: both ? ahead >= 0 : null,
          difference: both
            ? ahead === 0
              ? 'Same'
              : `${formatTime(Math.abs(ahead))} ${ahead > 0 ? 'ahead' : 'behind'}`
            : '',
        };
      });
  });
}
