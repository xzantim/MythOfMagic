import { Injectable } from '@angular/core';

/** GitHub Pages games by the same author share one storage area, so the key names this game. */
export const SAVE_KEY = 'myth-of-magic.save';

/** Reads and writes one save in the browser's local storage. It knows nothing about the game. */
@Injectable({ providedIn: 'root' })
export class SaveService {
  /** The save as this tab last read or wrote it. */
  private known: string | null = null;

  /** Whether another tab with the game has saved since this one last did. */
  isChangedElsewhere(): boolean {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      return saved !== null && this.known !== null && saved !== this.known;
    } catch {
      return false;
    }
  }

  /** The saved data, or null if there is none or it can't be read. */
  load(): unknown {
    try {
      this.known = localStorage.getItem(SAVE_KEY);
      return JSON.parse(this.known ?? 'null');
    } catch {
      return null;
    }
  }

  /** Returns false if the browser refused, for example because storage is full or blocked. */
  save(data: unknown): boolean {
    try {
      const text = JSON.stringify(data);
      localStorage.setItem(SAVE_KEY, text);
      this.known = text;
      return true;
    } catch {
      return false;
    }
  }
}
