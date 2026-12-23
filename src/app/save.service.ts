import { Injectable } from '@angular/core';

/** GitHub Pages games by the same author share one storage area, so the key names this game. */
export const SAVE_KEY = 'myth-of-magic.save';

/** Reads and writes one save in the browser's local storage. It knows nothing about the game. */
@Injectable({ providedIn: 'root' })
export class SaveService {
  /** The saved data, or null if there is none or it can't be read. */
  load(): unknown {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    } catch {
      return null;
    }
  }

  /** Returns false if the browser refused, for example because storage is full or blocked. */
  save(data: unknown): boolean {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
}
