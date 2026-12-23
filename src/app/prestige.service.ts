import { Injectable, computed, inject, signal } from '@angular/core';
import { CHALLENGES, CHALLENGES_CHAPTER, CHALLENGE_LEVEL, ChallengeId } from './challenges.data';
import { DEEDS, Deed } from './deeds.data';
import { SKILLS, xpForLevel } from './game.data';
import {
  FIRST_VERSES_KEPT,
  GATHERING_PER_ARMS,
  UNLOCKS,
  Unlock,
  UnlockId,
  VERSES_PER_MEMORY,
  wordsFor,
} from './index.data';
import { Effects, PATHS, PATHS_CHAPTER, PathId, combineEffects } from './paths.data';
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
import {
  LEAD_FACTOR,
  REFRAINS,
  REFRAIN_STEP,
  Refrain,
  RefrainId,
  MAX_REFRAIN_LEVEL,
  VOICES,
  VoiceId,
  awakeLevel,
  echoesSpentOn,
  refrainCost,
  wakesAt,
} from './refrains.data';
import { BREATH_SECONDS, FIRST_BREATHS, SONGS, SONG_SECONDS, Song, SongId } from './songs.data';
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
  versesEarned: number;
  echoesEarned: number;
  unlocks: Record<UnlockId, number>;
  runSeconds: number;
  refrains: Record<RefrainId, number>;
  leading: VoiceId[];
  breath: number;
  songSeconds: Record<SongId, number>;
  deedsDone: string[];
  knowsRunStart: boolean;
}

/** What every rank of every unlock costs together. */
const INDEX_COST = UNLOCKS.flatMap(({ costs }) => costs).reduce((sum, cost) => sum + cost, 0);
const START_UNLOCKS = Object.fromEntries(UNLOCKS.map(({ id }) => [id, 0])) as Record<
  UnlockId,
  number
>;
const START_REFRAINS = Object.fromEntries(REFRAINS.map(({ id }) => [id, 0])) as Record<
  RefrainId,
  number
>;
const START_SONGS = Object.fromEntries(SONGS.map(({ id }) => [id, 0])) as Record<SongId, number>;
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

  /** All the verses from every telling so far, spent or not. */
  readonly versesEarned = signal(0);
  /** The words that were too many to keep as verses, spent or not. */
  readonly echoesEarned = signal(0);
  /** How many ranks of each unlock in the Index the player has bought. */
  readonly unlocks = signal(START_UNLOCKS);
  readonly verses = computed(() => {
    const ranks = this.unlocks();
    let spent = 0;
    for (const { id, costs } of UNLOCKS) {
      for (const cost of costs.slice(0, ranks[id])) spent += cost;
    }
    return this.versesEarned() - spent;
  });
  /** The most verses that one telling can keep. */
  readonly versesKept = computed(
    () => FIRST_VERSES_KEPT + VERSES_PER_MEMORY * this.unlocks().memory,
  );

  /** How long this run has lasted, also while the game was closed. */
  readonly runSeconds = signal(0);
  /** Whether runSeconds counts from the start. Not in a run from before the game kept count. */
  readonly knowsRunStart = signal(false);
  /** The ids of the deeds that have given their verses. */
  readonly deedsDone = signal<string[]>([]);
  /** The level of each refrain, awake or not. */
  readonly refrains = signal(START_REFRAINS);
  /** The voices that lead, the newest last. */
  readonly leading = signal<VoiceId[]>([VOICES[0].id]);
  readonly echoes = computed(() => {
    const spent = REFRAINS.map(({ id }) => echoesSpentOn(this.refrains()[id]));
    return this.echoesEarned() - spent.reduce((sum, each) => sum + each, 0);
  });
  private readonly highestRefrain = computed(() => Math.max(...Object.values(this.refrains())));
  /** Refrains work up to this level now. It goes up during the run. */
  readonly awake = computed(() => awakeLevel(this.runSeconds()));
  /** How many songs the player can start. A part of one means that the next is on its way. */
  readonly breath = signal(FIRST_BREATHS);
  readonly maxBreaths = computed(() => FIRST_BREATHS + this.unlocks().deepBreath);
  /** How long until the next breath, or null if the player can't hold more. */
  readonly secondsToBreath = computed(() => {
    const breath = this.breath();
    return breath < this.maxBreaths() ? (1 - (breath % 1)) * BREATH_SECONDS : null;
  });
  /** How much longer each song lasts. */
  readonly songSeconds = signal(START_SONGS);
  /**
   * The songs that are on, as one text. The seconds change ten times a second, but this text stays
   * the same, so Angular doesn't work out everything that depends on it each time.
   */
  private readonly singing = computed(() =>
    SONGS.map(({ id }) => id)
      .filter((id) => this.songSeconds()[id] > 0)
      .join(),
  );
  private readonly songEffects = computed(() =>
    SONGS.filter(({ id }) => this.singing().split(',').includes(id)).map(({ effects }) => effects),
  );

  /** How long until a level that the player has bought wakes up, or Infinity if they all have. */
  readonly secondsToWake = computed(() =>
    this.awake() < this.highestRefrain() ? wakesAt(this.awake() + 1) - this.runSeconds() : Infinity,
  );
  /** How long until a refrain wakes up or a song ends. */
  readonly secondsToChange = computed(() =>
    Math.min(this.secondsToWake(), ...Object.values(this.songSeconds()).filter((left) => left > 0)),
  );
  /** What the refrains that are awake change. */
  private readonly refrainEffects = computed(() => {
    const effects: Partial<Effects> = {};
    for (const refrain of REFRAINS) {
      const factor = 1 + this.refrainBonus(refrain);
      effects[refrain.effect] = refrain.isCost ? 1 / factor : factor;
    }
    return effects;
  });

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
      this.refrainEffects(),
      ...this.songEffects(),
      { gathering: 1 + GATHERING_PER_ARMS * this.unlocks().wideArms },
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

  /** Shares the words of a telling out: verses up to the limit, and echoes for the rest. */
  shareWords(xp: number): { verses: number; echoes: number } {
    const words = wordsFor(xp);
    // Once the player has enough verses for the whole Index, the rest are worth more as echoes.
    const verses = Math.min(
      words,
      this.versesKept(),
      Math.max(0, INDEX_COST - this.versesEarned()),
    );
    return { verses, echoes: words - verses };
  }

  /** Marks a deed as done and gives its verses, or echoes if the Index needs no more verses. */
  finishDeed({ id, verses }: Deed): void {
    if (this.deedsDone().includes(id)) return;
    this.deedsDone.update((done) => [...done, id]);
    const useful = Math.min(verses, Math.max(0, INDEX_COST - this.versesEarned()));
    this.versesEarned.update((earned) => earned + useful);
    this.echoesEarned.update((earned) => earned + verses - useful);
  }

  private earnWords(xp: number): void {
    const { verses, echoes } = this.shareWords(xp);
    this.versesEarned.update((earned) => earned + verses);
    this.echoesEarned.update((earned) => earned + echoes);
  }

  /** Gives the player what the run was worth. GameService then starts the next one. */
  collect(lowestLevel: number, xp: number): void {
    this.earnWords(xp);
    this.seals.update((seals) => seals + this.sealsReady(lowestLevel));
    this.glyphsEarned.update((earned) => earned + this.glyphsWaiting());
    this.rewrites.update((rewrites) => rewrites + 1);
    this.runSeconds.set(0);
    this.knowsRunStart.set(true);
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

  /** Lets some time go by. */
  pass(seconds: number): void {
    this.runSeconds.update((passed) => passed + seconds);
    this.breath.update((breath) => Math.min(this.maxBreaths(), breath + seconds / BREATH_SECONDS));
    if (this.singing()) {
      this.songSeconds.update((songs) => {
        const next = { ...songs };
        for (const { id } of SONGS) next[id] = Math.max(0, songs[id] - seconds);
        return next;
      });
    }
  }

  canSing(): boolean {
    return this.rewrites() > 0 && this.breath() >= 1;
  }

  /** Uses a breath to start a song, or to make it last longer. */
  sing({ id }: Song): void {
    if (!this.canSing()) return;
    this.breath.update((breath) => breath - 1);
    this.songSeconds.update((songs) => ({ ...songs, [id]: songs[id] + SONG_SECONDS }));
  }

  leads(voice: VoiceId): boolean {
    return this.leading().includes(voice);
  }

  /** Lets a voice lead. If that is one too many, the one that has led the longest stops. */
  lead(voice: VoiceId): void {
    if (this.leads(voice)) return;
    const most = 1 + this.unlocks().secondVoice;
    this.leading.update((leading) => [...leading, voice].slice(-most));
  }

  /** How much a refrain adds now: 0.1 means 10% more. */
  refrainBonus({ id, voice }: Refrain): number {
    const level = Math.min(this.refrains()[id], this.awake());
    return REFRAIN_STEP * level * (this.leads(voice) ? LEAD_FACTOR : 1);
  }

  /** The echoes that the next level of a refrain costs, or null after the last one. */
  raiseCost({ id }: Refrain): number | null {
    const level = this.refrains()[id];
    return level < MAX_REFRAIN_LEVEL ? refrainCost(level) : null;
  }

  canRaise(refrain: Refrain): boolean {
    const cost = this.raiseCost(refrain);
    return this.unlocks().refrains > 0 && cost !== null && cost <= this.echoes();
  }

  raise(refrain: Refrain): void {
    if (!this.canRaise(refrain)) return;
    this.refrains.update((levels) => ({ ...levels, [refrain.id]: levels[refrain.id] + 1 }));
  }

  /** The refrain with the lowest level. It is also the cheapest to raise. */
  private lowestRefrain(): Refrain {
    const levels = this.refrains();
    return REFRAINS.reduce((lowest, each) => (levels[each.id] < levels[lowest.id] ? each : lowest));
  }

  canRaiseLowest(): boolean {
    return this.canRaise(this.lowestRefrain());
  }

  /** Spends the echoes on the lowest refrain again and again, until there are too few left. */
  raiseLowest(): void {
    while (this.canRaiseLowest()) this.raise(this.lowestRefrain());
  }

  /** The verses that the next rank of an unlock costs, or null after the last one. */
  unlockCost({ id, costs }: Unlock): number | null {
    return costs.at(this.unlocks()[id]) ?? null;
  }

  canUnlock(unlock: Unlock): boolean {
    const cost = this.unlockCost(unlock);
    return cost !== null && cost <= this.verses();
  }

  unlock(unlock: Unlock): void {
    if (!this.canUnlock(unlock)) return;
    this.unlocks.update((ranks) => ({ ...ranks, [unlock.id]: ranks[unlock.id] + 1 }));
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
      versesEarned: this.versesEarned(),
      echoesEarned: this.echoesEarned(),
      unlocks: this.unlocks(),
      runSeconds: this.runSeconds(),
      refrains: this.refrains(),
      leading: this.leading(),
      breath: this.breath(),
      songSeconds: this.songSeconds(),
      deedsDone: this.deedsDone(),
      knowsRunStart: this.knowsRunStart(),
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
    this.versesEarned.set(readCount(saved?.versesEarned));
    this.echoesEarned.set(readCount(saved?.echoesEarned));
    const unlocks = { ...START_UNLOCKS };
    for (const { id, costs } of UNLOCKS)
      unlocks[id] = readCount(saved?.unlocks?.[id], costs.length);
    this.unlocks.set(unlocks);
    this.runSeconds.set(readSeconds(saved?.runSeconds));
    // Older saves have no breath yet, so they start with as much as they can hold.
    this.breath.set(Math.min(this.maxBreaths(), readSeconds(saved?.breath, this.maxBreaths())));
    const songs = { ...START_SONGS };
    for (const { id } of SONGS) songs[id] = readSeconds(saved?.songSeconds?.[id]);
    this.songSeconds.set(songs);
    this.deedsDone.set(readIds(DEEDS, saved?.deedsDone));
    this.knowsRunStart.set(saved?.knowsRunStart === true);
    const refrains = { ...START_REFRAINS };
    for (const { id } of REFRAINS) {
      refrains[id] = readCount(saved?.refrains?.[id], MAX_REFRAIN_LEVEL);
    }
    this.refrains.set(refrains);
    this.leading.set([VOICES[0].id]);
    for (const id of readIds(VOICES, saved?.leading)) this.lead(id);
    // A save from before verses gets the words for each open seal, as if that run had only just
    // reached the seal's goal.
    if (saved && saved.versesEarned === undefined) {
      for (const { level } of SEALS.slice(0, this.seals())) {
        this.earnWords(SKILLS.length * xpForLevel(level));
      }
    }
  }
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && value >= 0 ? Math.min(Math.floor(value), max) : 0;
}

/** Reads a number that doesn't have to be whole, or the fallback if there is no sensible one. */
function readSeconds(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/** Returns the ids of the things in the list that the save also has. */
export function readIds<K extends string>(list: { id: K }[], saved: unknown): K[] {
  if (!Array.isArray(saved)) return [];
  return list.map(({ id }) => id).filter((id) => saved.includes(id));
}
