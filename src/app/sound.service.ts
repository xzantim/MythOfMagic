import { Injectable } from '@angular/core';

/** The short sounds. Their recipes are in sounds.data.ts. */
export type SoundId =
  | 'wisp'
  | 'trowel'
  | 'pick'
  | 'find'
  | 'circle'
  | 'good'
  | 'best'
  | 'buy'
  | 'rewrite'
  | 'warning'
  | 'blow'
  | 'block'
  | 'cast';

/**
 * Where the rest of the game asks for a sound. What makes the sounds is in sound-player.ts, which the
 * page loads late, and only if the player wants to hear anything. Until then nothing listens here.
 */
@Injectable({ providedIn: 'root' })
export class SoundService {
  listener: ((id: SoundId) => void) | null = null;

  play(id: SoundId): void {
    this.listener?.(id);
  }
}
