import { Component, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { SONGS } from './songs.data';

/** The songs, on every tab once the player has rewritten the myth. Tapping one uses a breath. */
@Component({
  selector: 'app-song-bar',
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
      font-size: 0.6875rem;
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
        Songs: {{ breaths() }} of {{ prestige.maxBreaths() }} breaths{{
          minutesToBreath() === null ? '' : ', next in ' + minutesToBreath() + 'm'
        }}
      </p>
      <div role="group" aria-label="Songs">
        @for (song of songs; track song.id) {
          @let left = prestige.songSeconds()[song.id];
          <button
            type="button"
            [class.active]="left > 0"
            [disabled]="!prestige.canSing()"
            (click)="game.sing(song)"
          >
            {{ song.name }}
            <small>{{ left > 0 ? minutes(left) + 'm left' : song.text }}</small>
          </button>
        }
      </div>
    }
  `,
})
export class SongBar {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly songs = SONGS;
  protected readonly breaths = computed(() => Math.floor(this.prestige.breath()));
  /** Whole minutes until the next breath, or null if the player can't hold more. */
  protected readonly minutesToBreath = computed(() => {
    const seconds = this.prestige.secondsToBreath();
    return seconds === null ? null : this.minutes(seconds);
  });

  protected minutes(seconds: number): number {
    return Math.ceil(seconds / 60);
  }
}
