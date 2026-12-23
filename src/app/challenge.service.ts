import { Injectable, computed, signal } from '@angular/core';
import { CHALLENGES, ChallengeId, MAX_CHALLENGE_RANK, WISDOM_PER_RANK } from './challenges.data';

/** The highest rank that the player has finished of each challenge, or 0. */
export type ChallengeRanks = Record<ChallengeId, number>;

const NO_RANKS: ChallengeRanks = { bareHands: 0, silentTower: 0, wildLands: 0, brittleGlass: 0 };

/**
 * How far the player is with each challenge. This is a service of its own because PrestigeService
 * and PerkService both need it, and PrestigeService already uses PerkService.
 */
@Injectable({ providedIn: 'root' })
export class ChallengeService {
  readonly ranks = signal<ChallengeRanks>(NO_RANKS);
  /** The challenges that have given their lasting reward, at rank 1. */
  readonly done = computed(() =>
    CHALLENGES.map(({ id }) => id).filter((id) => this.ranks()[id] > 0),
  );
  /** All the ranks of all the challenges together. */
  readonly total = computed(() => Object.values(this.ranks()).reduce((sum, rank) => sum + rank, 0));
  /** The wisdom that the ranks after the first have given. */
  readonly wisdom = computed(() => (this.total() - this.done().length) * WISDOM_PER_RANK);

  /** The rank that the player would try now. The last one can be played again, for fun. */
  nextRank(id: ChallengeId): number {
    return Math.min(MAX_CHALLENGE_RANK, this.ranks()[id] + 1);
  }

  isMastered(id: ChallengeId): boolean {
    return this.ranks()[id] === MAX_CHALLENGE_RANK;
  }

  /** Marks the rank that the player was trying as finished. */
  finish(id: ChallengeId): void {
    this.ranks.update((ranks) => ({ ...ranks, [id]: this.nextRank(id) }));
  }

  /** Reads a save. Older ones only have a list of finished challenges, which is rank 1 here. */
  load(saved: Partial<ChallengeRanks> | undefined, finished: ChallengeId[]): void {
    const ranks = { ...NO_RANKS };
    for (const { id } of CHALLENGES) {
      const rank = saved?.[id];
      const known = typeof rank === 'number' && rank >= 0 ? Math.floor(rank) : 0;
      ranks[id] = Math.min(MAX_CHALLENGE_RANK, Math.max(known, finished.includes(id) ? 1 : 0));
    }
    this.ranks.set(ranks);
  }
}
