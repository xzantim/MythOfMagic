import { Injectable, computed, signal } from '@angular/core';

/** How many there are. The secrets themselves load later, so that the game starts quickly. */
export const SECRET_COUNT = 30;

/** What a save holds about the secrets. */
export interface SecretData {
  found: string[];
  read: string[];
}

/** The secrets that the player has stumbled on. They stay when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class SecretService {
  /** The ids, the newest last. */
  readonly found = signal<string[]>([]);
  private readonly read = signal<string[]>([]);
  readonly hasNew = computed(() => this.found().some((id) => this.isNew(id)));

  isNew(id: string): boolean {
    return !this.read().includes(id);
  }

  find(id: string): void {
    if (!this.found().includes(id)) this.found.update((ids) => [...ids, id]);
  }

  markRead(id: string): void {
    if (this.found().includes(id) && this.isNew(id)) this.read.update((ids) => [...ids, id]);
  }

  save(): SecretData {
    return { found: this.found(), read: this.read() };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<SecretData> | null | undefined): void {
    const list = (ids: unknown) =>
      Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === 'string'))] : [];
    this.found.set(list(saved?.found).slice(0, SECRET_COUNT));
    this.read.set(list(saved?.read).filter((id) => this.found().includes(id)));
  }
}
