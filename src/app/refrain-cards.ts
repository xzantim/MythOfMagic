import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { PrestigeService } from './prestige.service';
import { MAX_REFRAIN_LEVEL, REFRAINS, VOICES } from './refrains.data';

/** The Refrains area: levels to buy with echoes, and the voice that leads. */
@Component({
  imports: [AmountPipe, DecimalPipe, PercentPipe],
  selector: 'app-refrain-cards',
  styles: `
    .buttons,
    .voice {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
    }
    .buttons {
      margin-bottom: 1.5rem;
    }
    h3 {
      margin: 0;
      font-size: 1rem;
    }
    .voice {
      margin: 1.5rem 0 0.75rem;
    }
    .voice button.active {
      border-color: var(--accent);
      background: var(--chosen);
    }
  `,
  template: `
    <h2>Refrains: {{ prestige.echoes() | amount }} echoes</h2>
    @if (prestige.unlocks().refrains === 0) {
      <p class="hint">
        Echoes are the words that a telling is worth beyond its verses. Buy Refrains in the Index to
        use them.
      </p>
    } @else {
      <p class="hint">
        Levels last for ever, but they fall asleep when you rewrite the myth and wake up one at a
        time. Awake now: up to level {{ prestige.awake() }}.
        @if (minutesToWake(); as minutes) {
          Level {{ prestige.awake() + 1 }} wakes in {{ minutes | number: '1.0-0' }} min.
        }
        The voice that leads counts double. You can change it whenever you like.
      </p>
      <div class="buttons">
        <button
          type="button"
          [disabled]="!prestige.canRaiseLowest()"
          (click)="prestige.raiseLowest()"
        >
          Share the echoes out evenly
        </button>
      </div>
      @for (voice of voices(); track voice.id) {
        @let leads = prestige.leads(voice.id);
        <div class="voice">
          <h3>{{ voice.name }}</h3>
          <button
            type="button"
            [class.active]="leads"
            [attr.aria-label]="'Let ' + voice.name + ' lead'"
            [attr.aria-pressed]="leads"
            (click)="prestige.lead(voice.id)"
          >
            {{ leads ? 'Leads' : 'Let it lead' }}
          </button>
        </div>
        <div class="cards">
          @for (refrain of voice.refrains; track refrain.id) {
            @let cost = prestige.raiseCost(refrain);
            <button
              type="button"
              class="card"
              [class.active]="cost === null"
              [disabled]="!prestige.canRaise(refrain)"
              (click)="prestige.raise(refrain)"
            >
              <span class="card-name">
                {{ refrain.name }} ({{ prestige.refrains()[refrain.id] }}/{{ maxLevel }})
              </span>
              <span>Now +{{ prestige.refrainBonus(refrain) | percent }} {{ refrain.text }}</span>
              <span>
                {{ cost === null ? 'Finished' : cost + (cost === 1 ? ' echo' : ' echoes') }}
              </span>
            </button>
          }
        </div>
      }
    }
  `,
})
export class RefrainCards {
  protected readonly prestige = inject(PrestigeService);
  protected readonly maxLevel = MAX_REFRAIN_LEVEL;
  /** The voices, each with its refrains. */
  protected readonly voices = computed(() =>
    VOICES.map((voice) => ({
      ...voice,
      refrains: REFRAINS.filter((refrain) => refrain.voice === voice.id),
    })),
  );
  /** Whole minutes until the next level wakes up, or null when all the bought ones are awake. */
  protected readonly minutesToWake = computed(() => {
    const seconds = this.prestige.secondsToWake();
    return seconds === Infinity ? null : Math.ceil(seconds / 60);
  });
}
