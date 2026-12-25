import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { ViewState } from './view-state';

/** Apart from the game's own save, because it says something about this device. */
export const BACKUP_KEY = 'myth-of-magic.backup';

const DAY_MS = 24 * 3_600_000;
/** How long after the last backup the game asks for another one. */
const REMINDER_MS = { week: 7 * DAY_MS, month: 30 * DAY_MS, off: Infinity };
/** Nobody needs a backup of a game that has only just begun. */
const FIRST_LEVEL = 15;
const LOOK_MS = 60_000;

interface BackupTimes {
  /** When the player last made a backup here, or null if they never have. */
  made: number | null;
  /** When the game last asked. A new player counts from their first visit. */
  asked: number;
}

/** Makes backups of the game, and reminds the player of them now and then. */
@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly game = inject(GameService);
  private readonly view = inject(ViewState);
  private readonly times = signal(readTimes());
  /** The time, but only once a minute, because nothing here is in a hurry. */
  private readonly now = signal(Date.now());

  readonly lastMade = computed(() => this.times().made);
  readonly isDue = computed(() => {
    const { made, asked } = this.times();
    const wait = REMINDER_MS[this.view.backupReminder()];
    const isWorthIt =
      this.game.deedState().highestLevel >= FIRST_LEVEL || this.game.deedState().rewrites > 0;
    return isWorthIt && this.now() - Math.max(made ?? 0, asked) >= wait;
  });

  constructor() {
    this.remember({});
    const timer = setInterval(() => this.now.set(Date.now()), LOOK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Gives the browser a file to download, through a link that is clicked straight away. */
  download(): void {
    const url = URL.createObjectURL(this.file('json'));
    const link = document.createElement('a');
    link.href = url;
    link.download = this.nameOf('json');
    link.click();
    // Some phones start the download a moment later, so keep the file until then.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    this.remember({ made: Date.now() });
  }

  /** Whether this device can pass a file on to another app, as most phones can. */
  canSend(): boolean {
    try {
      return navigator.canShare?.({ files: [new File([''], this.nameOf('txt'), TEXT)] }) ?? false;
    } catch {
      return false;
    }
  }

  /** Opens the phone's own list of apps to send the backup to. Returns whether the player sent it. */
  async send(): Promise<boolean> {
    try {
      await navigator.share({ files: [this.file('txt')] });
    } catch {
      return false; // the player closed the list
    }
    this.remember({ made: Date.now() });
    return true;
  }

  /** Asks again after another week or month. */
  notNow(): void {
    this.remember({ asked: Date.now() });
  }

  /** Browsers only pass on some kinds of files, and a text file is one of them. */
  private file(ending: 'json' | 'txt'): File {
    const type = ending === 'json' ? { type: 'application/json' } : TEXT;
    return new File([this.game.backup()], this.nameOf(ending), type);
  }

  private nameOf(ending: string): string {
    return `myth-of-magic-${new Date().toISOString().slice(0, 10)}.${ending}`;
  }

  private remember(change: Partial<BackupTimes>): void {
    this.times.update((times) => ({ ...times, ...change }));
    this.now.set(Date.now());
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(this.times()));
    } catch {
      // The browser blocks saving. The Settings tab says so.
    }
  }
}

const TEXT = { type: 'text/plain' };

function readTimes(): BackupTimes {
  const now = Date.now();
  // A clock that was wrong once must not put the reminder off for years.
  const read = (time: unknown) =>
    typeof time === 'number' && time > 0 && time <= now ? time : null;
  try {
    const saved = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? '{}');
    return { made: read(saved?.made), asked: read(saved?.asked) ?? now };
  } catch {
    return { made: null, asked: now };
  }
}
