import { Injectable } from '@angular/core';

/** The short sounds. Their recipes are in sounds.data.ts. */
export type SoundId =
  | 'tap'
  | 'tab'
  | 'buy'
  | 'wisp'
  | 'trowel'
  | 'pick'
  | 'find'
  | 'good'
  | 'best'
  | 'level'
  | 'chapter'
  | 'quest'
  | 'secret'
  | 'craft'
  | 'egg'
  | 'plant'
  | 'festival'
  | 'road'
  | 'seal'
  | 'ritual'
  | 'potion'
  | 'moment'
  | 'lamp'
  | 'circle'
  | 'rewrite'
  | 'warning'
  | 'blow'
  | 'block'
  | 'cast'
  | 'won'
  | 'lost'
  | StarSound
  | 'aligned'
  | 'faded';

/** The tone of each section of the star chart. */
export type StarSound = `star${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`;

/** Whoever makes the sounds. */
export interface SoundListener {
  play(id: SoundId): void;
  /** `key` is the key of a celebration, such as 'level.mining'. */
  news(key: string, big: boolean): void;
}

/**
 * Where the rest of the game asks for a sound. What makes the sounds is in sound-player.ts, which the
 * page loads late, and only if the player wants to hear anything. Until then nothing listens here.
 */
@Injectable({ providedIn: 'root' })
export class SoundService {
  listener: SoundListener | null = null;

  play(id: SoundId): void {
    this.listener?.play(id);
  }

  /** Something good has happened. sounds.data.ts says how that sounds. */
  news(key: string, big: boolean): void {
    this.listener?.news(key, big);
  }
}
