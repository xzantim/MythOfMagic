import { Component, computed, inject } from '@angular/core';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { RITUALS, RITUAL_PAIRS, RitualPair } from './rituals.data';
import { PictureComponent } from './picture';
import { shapingText } from './shaping.data';
import { ActiveShaping, ShapingService } from './shaping.service';
import { VoidService } from './void.service';

/** The rituals, on every tab once the player knows them. Tapping one burns a candle. */
@Component({
  imports: [PictureComponent],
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
      align-content: start;
      justify-items: center;
      padding: 0.375rem 0;
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
    }
    app-picture {
      width: 1.75rem;
      height: 1.75rem;
      margin-bottom: 0.125rem;
    }
    button:disabled:not(.active) app-picture {
      filter: saturate(0.3) brightness(0.7);
    }
    small {
      color: var(--muted);
      font-size: 0.75rem;
      white-space: nowrap;
    }
    .active {
      border-color: var(--accent);
      background: var(--chosen);
      box-shadow: 0 0 14px #f4bd584d;
    }
    summary {
      min-height: 44px;
      align-content: center;
      font-size: 0.875rem;
      cursor: pointer;
    }
    /* The list of resources is narrow beside the tab's content, so use two rows there. */
    @media (min-width: 901px) and (max-width: 1399px) {
      div {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
  template: `
    <!-- What the player has shaped helps on every tab, so it says so on every tab. -->
    @if (shaping.active(); as active) {
      <p class="bonus">
        {{ active.shaping.name }}: {{ describe(active) }}, {{ minutes(shaping.secondsLeft()) }}m
        left
      </p>
    }
    @if (prestige.hasRituals()) {
      <p>
        Rituals: {{ candles() }} of {{ prestige.maxCandles() }} candles{{
          minutesToCandle() === null ? '' : ', next in ' + minutesToCandle() + 'm'
        }}
        <small>
          @if (divinity.has('sleep')) {
            One candle for two different rituals,
          } @else {
            One candle each,
          }
          for {{ minutes(prestige.ritualLength()) }} minutes.
        </small>
      </p>
      <div role="group" aria-label="Rituals">
        @for (ritual of rituals; track ritual.id) {
          @let left = prestige.ritualSeconds()[ritual.id];
          <button
            type="button"
            [class.active]="left > 0"
            [disabled]="!prestige.canPerform(ritual.id)"
            (click)="game.perform(ritual)"
          >
            <app-picture [of]="ritual.id" />
            {{ ritual.name }}
            <small>{{
              isAlwaysLit()
                ? 'Lit until you rewrite'
                : left > 0
                  ? minutes(left) + 'm left'
                  : ritual.text
            }}</small>
            @if (ritual.also) {
              <small>{{ ritual.also }}</small>
            }
            @if (prestige.isShared(ritual.id)) {
              <small class="bonus">Free now</small>
            }
          </button>
        }
      </div>
      @for (pair of prestige.activePairs(); track pair.id) {
        <p class="bonus">{{ pair.name }}: {{ pair.text }}</p>
      }
      @if (prestige.pairsFound().length > 0) {
        <details>
          <summary>
            Pairs of rituals: {{ prestige.pairsFound().length }} of {{ pairs.length }}
          </summary>
          @for (pair of found(); track pair.id) {
            <p>
              <strong>{{ pair.name }}</strong> ({{ namesOf(pair) }}): {{ pair.text }}
            </p>
          }
        </details>
      }
    }
  `,
})
export class RitualBar {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly divinity = inject(DivinityService);
  protected readonly shaping = inject(ShapingService);
  /** With the flame from the void, none of them goes out. */
  protected readonly isAlwaysLit = inject(VoidService).hasFlame;
  protected describe({ shaping, rounds }: ActiveShaping): string {
    return shapingText(shaping, rounds, this.shaping.strength());
  }
  protected readonly rituals = RITUALS;
  protected readonly candles = computed(() => Math.floor(this.prestige.candles()));
  /** Whole minutes until the next candle, or null if the player can't hold more. */
  protected readonly minutesToCandle = computed(() => {
    const seconds = this.prestige.secondsToCandle();
    return seconds === null ? null : this.minutes(seconds);
  });

  protected readonly pairs = RITUAL_PAIRS;
  protected readonly found = computed(() =>
    RITUAL_PAIRS.filter(({ id }) => this.prestige.pairsFound().includes(id)),
  );

  protected namesOf({ rituals }: RitualPair): string {
    return rituals.map((id) => RITUALS.find((each) => each.id === id)!.name).join(' and ');
  }

  protected minutes(seconds: number): number {
    return Math.ceil(seconds / 60);
  }
}
