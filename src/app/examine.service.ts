import { Injectable, signal } from '@angular/core';
import type { ResourceId } from './game.data';

/** Something that the player looks at closely: a resource, or an artefact from a ruin. */
export interface Examined {
  /** The id of a resource or of an artefact. */
  id: ResourceId | string;
  name: string;
  /** What the player knew about it already, to show above the closer look. */
  text?: string;
}

/** Remembers what the player is examining, so that any screen can open the card. */
@Injectable({ providedIn: 'root' })
export class ExamineService {
  readonly shown = signal<Examined | null>(null);

  show({ id, name, text }: Examined): void {
    this.shown.set({ id, name, text });
  }

  close(): void {
    this.shown.set(null);
  }
}
