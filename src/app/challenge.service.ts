import { Injectable, computed, signal } from '@angular/core';
import {
  CHALLENGES,
  Challenge,
  ChallengeId,
  MAX_CHALLENGE_RANK,
  RANKS_PER_OLD_RANK,
  REWARD_RANKS,
  WISDOM_PER_RANK,
} from './challenges.data';

/** The parts of a save that are about challenges. */
export interface SavedChallenges {
  challengeProgress?: Partial<ChallengeRanks>;
  /** The rank that this run is trying. */
  challengeRank?: number;
  /** Older saves have one of these instead: ranks from 1 to 5, or only a list of what is finished. */
  challengeRanks?: Partial<ChallengeRanks>;
  challengesDone?: ChallengeId[];
}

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
  /** The challenges that have given all of their lasting reward. */
  readonly done = computed(() =>
    CHALLENGES.map(({ id }) => id).filter((id) => this.ranks()[id] >= REWARD_RANKS),
  );
  /** All the ranks of all the challenges together. */
  readonly total = computed(() => Object.values(this.ranks()).reduce((sum, rank) => sum + rank, 0));
  /** The wisdom that the later ranks have given. It can end in a half. */
  readonly wisdom = computed(
    () =>
      Object.values(this.ranks()).reduce((sum, rank) => sum + Math.max(0, rank - REWARD_RANKS), 0) *
      WISDOM_PER_RANK,
  );

  /** How much of the lasting reward the player has: 0, 1 for the first half, or 2 for all of it. */
  rewardRank(id: ChallengeId): number {
    return Math.min(REWARD_RANKS, this.ranks()[id]);
  }

  /** The rank that the player would try now. The last one can be played again, for fun. */
  nextRank(id: ChallengeId): number {
    return Math.min(MAX_CHALLENGE_RANK, this.ranks()[id] + 1);
  }

  isMastered(id: ChallengeId): boolean {
    return this.ranks()[id] === MAX_CHALLENGE_RANK;
  }

  /** Describes what the player would get for finishing a rank now. */
  rewardText({ id, rewardTexts }: Challenge, rank: number): string {
    const have = this.ranks()[id];
    const parts: string[] = [];
    if (have < REWARD_RANKS) parts.push(rewardTexts[Math.min(rank, REWARD_RANKS) - 1]);
    const wisdom = Math.max(0, rank - Math.max(have, REWARD_RANKS)) * WISDOM_PER_RANK;
    if (wisdom > 0) parts.push(wisdom < 1 ? 'Half a point of wisdom' : 'A point of wisdom');
    return parts.join('. ');
  }

  /** Marks a rank as finished. */
  finish(id: ChallengeId, rank: number): void {
    this.ranks.update((ranks) => ({ ...ranks, [id]: Math.max(ranks[id], rank) }));
  }

  load(saved: SavedChallenges | null | undefined): void {
    const ranks = { ...NO_RANKS };
    for (const { id } of CHALLENGES) {
      const rank = saved?.challengeProgress
        ? readRank(saved.challengeProgress[id])
        : oldRank(saved, id) * RANKS_PER_OLD_RANK;
      ranks[id] = Math.min(MAX_CHALLENGE_RANK, rank);
    }
    this.ranks.set(ranks);
  }

  /** The rank that a saved run is trying. An older run keeps its handicap, and gives as much as it would have. */
  loadTrying(saved: SavedChallenges | null | undefined, id: ChallengeId): number {
    const rank = saved?.challengeProgress
      ? readRank(saved.challengeRank)
      : (oldRank(saved, id) + 1) * RANKS_PER_OLD_RANK;
    return Math.min(MAX_CHALLENGE_RANK, Math.max(1, rank));
  }
}

function readRank(value: unknown): number {
  return typeof value === 'number' && value >= 0 ? Math.floor(value) : 0;
}

/** The rank in a save from when there were five. */
function oldRank(saved: SavedChallenges | null | undefined, id: ChallengeId): number {
  const done = Array.isArray(saved?.challengesDone) && saved.challengesDone.includes(id);
  return Math.max(readRank(saved?.challengeRanks?.[id]), done ? 1 : 0);
}
