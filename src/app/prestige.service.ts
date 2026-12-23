import { Injectable, computed, inject, signal } from '@angular/core';
import { CHALLENGES, CHALLENGES_CHAPTER, CHALLENGE_LEVEL, ChallengeId } from './challenges.data';
import { PATHS, PATHS_CHAPTER, PathId, combineEffects } from './paths.data';
import {
  BOOSTS,
  Boost,
  BoostId,
  FIRST_LEVEL_CAP,
  FIRST_MAX_TIER,
  MAX_BOOST_RANK,
  SEALS,
  boostCost,
  glyphsFor,
} from './prestige.data';
import { StoryService } from './story.service';
import { TotalsService } from './totals.service';

/** What a save holds about prestige. */
export interface PrestigeData {
  rewrites: number;
  seals: number;
  glyphsEarned: number;
  boosts: Record<BoostId, number>;
  path: PathId | null;
  pathsDone: PathId[];
  challenge: ChallengeId | null;
  challengesDone: ChallengeId[];
  autoEquip: boolean;
  autoBuy: boolean;
}

const START_BOOSTS: Record<BoostId, number> = { insight: 0, resonance: 0, haste: 0, bounty: 0 };

/**
 * Everything that stays when the player rewrites the myth. GameService holds the run itself, which
 * starts again each time.
 */
@Injectable({ providedIn: 'root' })
export class PrestigeService {
  private readonly totals = inject(TotalsService).totals;
  private readonly story = inject(StoryService);

  /** How many times the player has started again. */
  readonly rewrites = signal(0);
  /** How many seals are open. They open in order. */
  readonly seals = signal(0);
  /** All the glyphs from every rewriting so far, spent or not. */
  readonly glyphsEarned = signal(0);
  /** How many ranks of each boost the player has bought. */
  readonly boosts = signal(START_BOOSTS);

  /** The path of this run, if the player picked one. */
  readonly path = signal<PathId | null>(null);
  /** The paths that have given their lasting reward. */
  readonly pathsDone = signal<PathId[]>([]);
  readonly currentPath = computed(() => PATHS.find(({ id }) => id === this.path()) ?? null);
  readonly canPickPath = computed(() => this.story.finished() >= PATHS_CHAPTER);
  /** The challenge of this run, if the player took one on. */
  readonly challenge = signal<ChallengeId | null>(null);
  readonly challengesDone = signal<ChallengeId[]>([]);
  readonly currentChallenge = computed(
    () => CHALLENGES.find(({ id }) => id === this.challenge()) ?? null,
  );
  readonly canPickChallenge = computed(() => this.story.finished() >= CHALLENGES_CHAPTER);
  /** The player can switch these two rewards off. */
  readonly autoEquip = signal(true);
  readonly autoBuy = signal(true);

  hasFinished(challenge: ChallengeId): boolean {
    return this.challengesDone().includes(challenge);
  }

  /** Everything that this run's path and challenge change, and the finished paths. */
  readonly effects = computed(() =>
    combineEffects([
      this.currentPath()?.effects ?? {},
      this.currentChallenge()?.effects ?? {},
      ...PATHS.filter(({ id }) => this.pathsDone().includes(id)).map(({ reward }) => reward),
    ]),
  );

  readonly glyphs = computed(() => {
    const ranks = this.boosts();
    let spent = 0;
    for (const { id } of BOOSTS) {
      for (let rank = 0; rank < ranks[id]; rank++) spent += boostCost(rank);
    }
    return this.glyphsEarned() - spent;
  });
  /** The glyphs that rewriting now would give. */
  readonly glyphsWaiting = computed(() =>
    Math.max(0, glyphsFor(this.totals().mana) - this.glyphsEarned()),
  );

  /** The last seal that is open, if any. at(-1) would give the last of them all, so check first. */
  private readonly lastSeal = computed(() =>
    this.seals() > 0 ? SEALS.at(this.seals() - 1) : undefined,
  );
  readonly levelCap = computed(() => this.lastSeal()?.levelCap ?? FIRST_LEVEL_CAP);
  readonly maxTier = computed(() => this.lastSeal()?.maxTier ?? FIRST_MAX_TIER);
  /** The next seal, or null once they are all open. */
  readonly nextSeal = computed(() => SEALS.at(this.seals()) ?? null);

  /** What each boost multiplies by now. */
  readonly multipliers = computed(() => {
    const ranks = this.boosts();
    return Object.fromEntries(
      BOOSTS.map(({ id, multiplier }) => [id, multiplier(ranks[id])]),
    ) as Record<BoostId, number>;
  });

  /** How many seals rewriting now would open, for a player whose lowest skill has this level. */
  sealsReady(lowestLevel: number): number {
    const waiting = SEALS.slice(this.seals());
    const missed = waiting.findIndex(
      ({ level, chapter }) => lowestLevel < level || this.story.finished() < chapter,
    );
    return missed === -1 ? waiting.length : missed;
  }

  /** Rewriting is possible from the first seal's goal on, even when it opens no new seal. */
  canRewrite(lowestLevel: number): boolean {
    return lowestLevel >= SEALS[0].level && this.story.finished() >= SEALS[0].chapter;
  }

  /** Gives the player what the run was worth. GameService then starts the next one. */
  collect(lowestLevel: number): void {
    this.seals.update((seals) => seals + this.sealsReady(lowestLevel));
    this.glyphsEarned.update((earned) => earned + this.glyphsWaiting());
    this.rewrites.update((rewrites) => rewrites + 1);
    const path = this.path();
    if (path && !this.pathsDone().includes(path)) this.pathsDone.update((done) => [...done, path]);
    this.path.set(null);
    const challenge = this.challenge();
    if (challenge && lowestLevel >= CHALLENGE_LEVEL && !this.hasFinished(challenge)) {
      this.challengesDone.update((done) => [...done, challenge]);
    }
    this.challenge.set(null);
  }

  /** Sets the challenge for the run that is about to start. */
  pickChallenge(challenge: ChallengeId | null): void {
    if (challenge === null || this.canPickChallenge()) this.challenge.set(challenge);
  }

  /** Sets the path for the run that is about to start. */
  pickPath(path: PathId | null): void {
    if (path === null || this.canPickPath()) this.path.set(path);
  }

  /** The glyphs that the next rank costs, or null after the last one. */
  cost({ id }: Boost): number | null {
    const rank = this.boosts()[id];
    return rank < MAX_BOOST_RANK ? boostCost(rank) : null;
  }

  canBuy(boost: Boost): boolean {
    const cost = this.cost(boost);
    return cost !== null && cost <= this.glyphs();
  }

  buy(boost: Boost): void {
    if (!this.canBuy(boost)) return;
    this.boosts.update((ranks) => ({ ...ranks, [boost.id]: ranks[boost.id] + 1 }));
  }

  /** What to write in the save. */
  save(): PrestigeData {
    return {
      rewrites: this.rewrites(),
      seals: this.seals(),
      glyphsEarned: this.glyphsEarned(),
      boosts: this.boosts(),
      path: this.path(),
      pathsDone: this.pathsDone(),
      challenge: this.challenge(),
      challengesDone: this.challengesDone(),
      autoEquip: this.autoEquip(),
      autoBuy: this.autoBuy(),
    };
  }

  /** Reads a save. Older ones have nothing here, so everything starts at 0. */
  load(saved: Partial<PrestigeData> | null | undefined): void {
    this.rewrites.set(readCount(saved?.rewrites));
    this.seals.set(readCount(saved?.seals, SEALS.length));
    this.glyphsEarned.set(readCount(saved?.glyphsEarned));
    const boosts = { ...START_BOOSTS };
    for (const { id } of BOOSTS) boosts[id] = readCount(saved?.boosts?.[id], MAX_BOOST_RANK);
    this.boosts.set(boosts);
    this.path.set(PATHS.find(({ id }) => id === saved?.path)?.id ?? null);
    this.pathsDone.set(readIds(PATHS, saved?.pathsDone));
    this.challenge.set(CHALLENGES.find(({ id }) => id === saved?.challenge)?.id ?? null);
    this.challengesDone.set(readIds(CHALLENGES, saved?.challengesDone));
    this.autoEquip.set(saved?.autoEquip !== false);
    this.autoBuy.set(saved?.autoBuy !== false);
  }
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && value >= 0 ? Math.min(Math.floor(value), max) : 0;
}

/** Returns the ids of the things in the list that the save also has. */
export function readIds<K extends string>(list: { id: K }[], saved: unknown): K[] {
  if (!Array.isArray(saved)) return [];
  return list.map(({ id }) => id).filter((id) => saved.includes(id));
}
