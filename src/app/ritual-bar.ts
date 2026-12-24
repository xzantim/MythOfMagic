import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { RITUALS } from './rituals.data';

/** The rituals, on every tab once the player has rewritten the myth. Tapping one burns a candle. */
@Component({
  selector: 'app-ritual-bar',
  styles: `
    p {
      margin: 0 0 0.375rem;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }
    div {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.375rem;
      margin-bottom: 0.75rem;
    }
    button {
      display: grid;
      justify-items: center;
      padding: 0.375rem 0;
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
    }
    small {
      color: var(--muted);
      font-size: 0.75rem;
      white-space: nowrap;
    }
    .active {
      border-color: var(--accent);
      background: var(--chosen);
    }
    /* The list of resources is narrow beside the tab's content, so use two rows there. */
    @media (min-width: 901px) {
      div {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
  template: `
    @if (prestige.rewrites() > 0) {
      <p>
        Rituals: {{ candles() }} of {{ prestige.maxCandles() }} candles{{
          minutesToCandle() === null ? '' : ', next in ' + minutesToCandle() + 'm'
        }}
      </p>
      <div role="group" aria-label="Rituals">
        @for (ritual of rituals; track ritual.id) {
          @let left = prestige.ritualSeconds()[ritual.id];
          <button
            type="button"
            [class.active]="left > 0"
            [disabled]="!prestige.canPerform()"
            (click)="game.perform(ritual)"
          >
            {{ ritual.name }}
            <small>{{ left > 0 ? minutes(left) + 'm left' : ritual.text }}</small>
          </button>
        }
      </div>
    }
  `,
})
export class RitualBar {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly rituals = RITUALS;
  protected readonly candles = computed(() => Math.floor(this.prestige.candles()));
  /** Whole minutes until the next candle, or null if the player can't hold more. */
  protected readonly minutesToCandle = computed(() => {
    const seconds = this.prestige.secondsToCandle();
    return seconds === null ? null : this.minutes(seconds);
  });

  protected minutes(seconds: number): number {
    return Math.ceil(seconds / 60);
  }
}
