import { Injectable, computed, signal } from '@angular/core';
import { formatTime } from './time.pipe';

/** What a save holds about the time that the player has played. */
export interface PlayTimeData {
  seconds: number;
  /** When the game began, in milliseconds since 1970, or null if nobody was counting yet. */
  since: number | null;
}

/**
 * Counts how long the player has had the game open in front of them, in all their tellings together.
 * Time away doesn't count. Only the notes from testers use it: see TesterNoteService.
 */
@Injectable({ providedIn: 'root' })
export class PlayTimeService {
  private readonly seconds = signal(0);
  private readonly since = signal<number | null>(Date.now());

  /** The time in words. It changes once a minute, so what shows it doesn't change on every tick. */
  readonly text = computed(() => {
    const time = formatTime(this.seconds());
    const since = this.since();
    if (since === null) return `${time}, and some more before the game kept count`;
    const day = new Date(since).toLocaleDateString('en-GB', { dateStyle: 'long' });
    return `${time} since ${day}`;
  });

  pass(seconds: number): void {
    this.seconds.update((passed) => passed + seconds);
  }

  /** Starts counting for a new game. */
  restart(): void {
    this.seconds.set(0);
    this.since.set(Date.now());
  }

  save(): PlayTimeData {
    return { seconds: this.seconds(), since: this.since() };
  }

  /** Reads a save. One from before this was counted has nothing about it. */
  load(saved: Partial<PlayTimeData> | null | undefined): void {
    this.seconds.set(readTime(saved?.seconds) ?? 0);
    this.since.set(readTime(saved?.since));
  }
}

function readTime(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}
