import { Injectable, signal } from '@angular/core';
import type { ResourceId } from './game.data';

/** Something that the player looks at closely: a resource, a reward or an artefact. */
export interface Examined {
  /** The id of a resource, a reward or an artefact. */
  id: ResourceId | string;
  name: string;
  /** What the player knew about it already, to show above the closer look. */
  text?: string;
  /** What it does for the player, for something that no other list explains, such as an artefact. */
  bonus?: string;
  /** A few more lines about the task that makes it. */
  facts?: string[];
  /** Something else that the player can get along with it, now and then. */
  also?: { id: ResourceId; name: string };
}

/** Remembers what the player is examining, so that any screen can open the card. */
@Injectable({ providedIn: 'root' })
export class ExamineService {
  readonly shown = signal<Examined | null>(null);

  show({ id, name, text, bonus, facts, also }: Examined): void {
    this.shown.set({ id, name, text, bonus, facts, also });
  }

  close(): void {
    this.shown.set(null);
  }
}
