import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MOMENTUM, MomentumService } from './momentum.service';

/** How much momentum the player has, and what keeps it up. Shows nothing without any. */
@Component({
  imports: [PercentPipe],
  selector: 'app-momentum-line',
  styles: `
    p {
      margin: 0 0 0.75rem;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }
    small {
      display: block;
      color: var(--muted);
      font-size: 0.75rem;
    }
  `,
  template: `
    @if (momentum.bonus(); as bonus) {
      <p>
        Momentum: <span class="bonus">+{{ bonus | percent }} task speed and skill XP</span>
        <small>{{ running() }}</small>
        @if (bonus < momentum.most()) {
          <small
            >Each different thing you do adds {{ momentum.step() | percent }}, up to
            {{ momentum.most() | percent }}.</small
          >
        }
      </p>
    }
  `,
})
export class MomentumLine {
  protected readonly momentum = inject(MomentumService);
  protected readonly running = computed(() =>
    MOMENTUM.filter(({ id }) => this.momentum.left()[id])
      .map(({ id, name }) => `${name} ${Math.ceil(this.momentum.left()[id]! / 60)}m`)
      .join(' · '),
  );
}
