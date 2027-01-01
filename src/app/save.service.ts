import { Injectable, signal } from '@angular/core';

/**
 * GitHub Pages games by the same author share one storage area, so the key names this game. The number is
 * the version of the save. It gets a new key each time, because a tab that is still open with an older
 * version of the game goes on from any save that it finds here, and it would ruin one that it doesn't know.
 */
export const SAVE_KEY = 'myth-of-magic.save.6';
/** Where versions 1 to 5 are. It stays as it is once the game has gone on from it. */
export const OLD_SAVE_KEY = 'myth-of-magic.save';
/** Where the earlier copies of the save are. */
export const COPIES_KEY = 'myth-of-magic.copies';
/** Which window the player is playing in, and when it last said so. */
export const PLAYING_KEY = 'myth-of-magic.playing';
/** After this long without a word from it, that window is gone. It says so with every save. */
const PLAYING_MS = 35_000;
/** How many earlier copies there can be. The oldest one makes room. */
export const MOST_COPIES = 4;

/** The save as it was at some point, to go back to if something goes wrong. */
export interface SaveCopy {
  /** When it was put aside, in milliseconds since 1970. */
  at: number;
  /** The save itself, as text. */
  text: string;
}

const dayOf = (time: number): string => new Date(time).toDateString();

/**
 * Reads and writes one save in the browser's local storage, and puts a copy aside on every day that
 * the player plays. It knows nothing about the game.
 */
@Injectable({ providedIn: 'root' })
export class SaveService {
  /** The save as this tab last read or wrote it. */
  private known: string | null = null;
  /** What this window calls itself. */
  private readonly window = Math.random().toString(36).slice(2);
  /** The earlier copies, the newest first. */
  readonly copies = signal<SaveCopy[]>(readCopies());
  /** Whether the save couldn't be read the last time, so that this is an earlier copy. */
  wasDamaged = false;

  /** Whether another tab with the game has saved since this one last did. */
  isChangedElsewhere(): boolean {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      // `known` is null in a tab that opened before there was a save. One that is there now isn't its own.
      return saved !== null && saved !== this.known;
    } catch {
      return false;
    }
  }

  /**
   * Whether the player is playing in another window now. Two can be in view at once, and then only
   * that one may save, or this one would undo what the player does there.
   */
  isPlayedElsewhere(): boolean {
    const [window, time] = this.playing().split(' ');
    return !!time && window !== this.window && Math.abs(Date.now() - Number(time)) < PLAYING_MS;
  }

  /** Says that the player is playing in this window. */
  play(): void {
    this.write(PLAYING_KEY, `${this.window} ${Date.now()}`);
  }

  /** Lets another window save, because the player can't see this one any more. */
  stopPlaying(): void {
    if (!this.playing().startsWith(`${this.window} `)) return;
    try {
      localStorage.removeItem(PLAYING_KEY);
    } catch {
      // Then the other windows wait until its time is over.
    }
  }

  private playing(): string {
    try {
      return localStorage.getItem(PLAYING_KEY) ?? '';
    } catch {
      return '';
    }
  }

  /** The saved data, or null if there is none or it can't be read. */
  load(): unknown {
    this.wasDamaged = false;
    try {
      this.known = localStorage.getItem(SAVE_KEY) ?? localStorage.getItem(OLD_SAVE_KEY);
    } catch {
      return null;
    }
    if (this.known === null) return null;
    const saved = parse(this.known);
    if (saved) return saved;
    for (const { text } of this.copies()) {
      const copy = parse(text);
      if (!copy) continue;
      this.wasDamaged = true;
      return copy;
    }
    return null;
  }

  /** Returns false if the browser refused, for example because storage is full or blocked. */
  save(data: unknown): boolean {
    const text = JSON.stringify(data);
    // The first save of a day puts aside how the game was before that.
    if (this.copies().every(({ at }) => dayOf(at) !== dayOf(Date.now()))) this.putAside();
    if (this.write(SAVE_KEY, text) || this.makeRoom(text)) {
      this.known = text;
      return true;
    }
    return false;
  }

  /** Keeps a copy of the save as it is now. Do this before something replaces the whole game. */
  putAside(): void {
    if (!this.known || !parse(this.known)) return;
    const copy = { at: Date.now(), text: this.known };
    this.keep([copy, ...this.copies()].slice(0, MOST_COPIES));
  }

  /** The game matters more than its copies, so they go if there is no room for both. */
  private makeRoom(text: string): boolean {
    if (this.copies().length === 0) return false;
    this.keep([]);
    return this.write(SAVE_KEY, text);
  }

  private keep(copies: SaveCopy[]): void {
    if (this.write(COPIES_KEY, JSON.stringify(copies))) this.copies.set(copies);
  }

  private write(key: string, text: string): boolean {
    try {
      localStorage.setItem(key, text);
      return true;
    } catch {
      return false;
    }
  }
}

/** Reads a save, or returns null if it's damaged. */
function parse(text: string): object | null {
  try {
    const data: unknown = JSON.parse(text);
    return typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

function readCopies(): SaveCopy[] {
  try {
    const copies: unknown = JSON.parse(localStorage.getItem(COPIES_KEY) ?? '[]');
    if (!Array.isArray(copies)) return [];
    return copies
      .filter((copy) => typeof copy?.at === 'number' && typeof copy.text === 'string')
      .slice(0, MOST_COPIES);
  } catch {
    return [];
  }
}
