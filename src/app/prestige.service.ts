import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { ArchaeologyService } from './archaeology.service';
import { CHALLENGES, CHALLENGES_CHAPTER, CHALLENGE_LEVEL, ChallengeId } from './challenges.data';
import { ChallengeRanks, ChallengeService, SavedChallenges } from './challenge.service';
import { CraftingService } from './crafting.service';
import { DEEDS, Deed } from './deeds.data';
import { BookService } from './book.service';
import { EggService } from './egg.service';
import { GardenService } from './garden.service';
import { MARKED_PAGES } from './divinity.data';
import { DivinityService } from './divinity.service';
import { COMPASS_SPEED, CORNER_FOLIOS, KEEPSAKE_WICK_SECONDS } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { DreamService } from './dream.service';
import { FamiliarService } from './familiar.service';
import { FeedbackService } from './feedback.service';
import { FestivalService } from './festival.service';
import { GuildService } from './guild.service';
import { LoreService } from './lore.service';
import {
  GOOD_PERIOD,
  GOOD_SECONDS,
  GOOD_SPEED,
  MAKERS,
  MAKER_LEVEL,
  MakerId,
  POOR_SPEED,
  SHEPHERD_AWAY,
  SHEPHERD_HERE,
  WEAVER_RITUALS,
} from './makers.data';
import { MomentumService } from './momentum.service';
import { Decoration } from './valley.data';
import { ValleyService } from './valley.service';
import { PerkService } from './perk.service';
import { PotionService } from './potion.service';
import { MOST_PLACES, POTION_PLACES } from './potions.data';
import { QuestChainService } from './quest-chain.service';
import { QuestService } from './quest.service';
import { WAX_FACTOR } from './perks.data';
import { SKILLS, xpForLevel } from './game.data';
import {
  FIRST_FOLIOS_KEPT,
  GATHERING_PER_ARMS,
  UNLOCKS,
  Unlock,
  UnlockId,
  FOLIOS_PER_MEMORY,
  wordsFor,
} from './index.data';
import { InterludeService } from './interlude.service';
import { AWAY_SHARE, Effects, PATHS, PATHS_CHAPTER, PathId, combineEffects } from './paths.data';
import {
  BOOSTS,
  Boost,
  BoostId,
  FIRST_LEVEL_CAP,
  FIRST_MAX_TIER,
  MAX_BOOST_RANK,
  FIRST_SEAL_LEVEL_BEFORE,
  SEALS,
  SEALS_FOR,
  SkillLevels,
  boostCost,
  glyphsFor,
  isStrongEnough,
} from './prestige.data';
import {
  PACT_FACTOR,
  STUDIES,
  STUDY_STEP,
  Study,
  StudyId,
  MAX_STUDY_LEVEL,
  SCHOOLS,
  SchoolId,
  recalledLevel,
  footnotesSpentOn,
  studyCost,
  recalledAt,
} from './studies.data';
import {
  CANDLE_SECONDS,
  FIRST_CANDLES,
  RITUALS,
  RITUAL_PAIRS,
  RitualPair,
  RITUAL_SECONDS,
  Ritual,
  RitualId,
} from './rituals.data';
import {
  CLAMP_SPEED,
  LAMP_SPEED,
  SIGNPOST_XP,
  SPEED_PER_DREAM,
  WICK_SECONDS,
  XP_PER_TITLE,
} from './seal-gifts.data';
import { ShapingService } from './shaping.service';
import { AttributeService } from './attribute.service';
import { DelveService } from './delve.service';
import { ListeningService } from './listening.service';
import { StoryService } from './story.service';
import { TELLINGS, TELLINGS_AT_ONCE, TELLING_LEVEL } from './tellings.data';
import { TitleService } from './title.service';
import { VisitService } from './visit.service';
import { VoidService } from './void.service';
import { TotalsService } from './totals.service';
import { FAMILIARS } from './familiars.data';
import { WAKING_LEVEL } from './waking.data';
import { WakingService } from './waking.service';
import { WayfaringService } from './wayfaring.service';

/** What a save holds about prestige. */
export interface PrestigeData {
  rewrites: number;
  seals: number;
  glyphsEarned: number;
  glyphsGiven: number;
  boosts: Record<BoostId, number>;
  path: PathId | null;
  /** Which of the path's two turns the player took: 0, 1, or null while they haven't. */
  turn: number | null;
  /** Whether the player has changed to the other way in this run, with the perk for that. */
  turnChanged: boolean;
  pathsDone: PathId[];
  maker: MakerId | null;
  makersDone: MakerId[];
  /** The one of Linnet's tellings that this run is, or null. */
  telling: string | null;
  tellingsDone: string[];
  tellingsSeen: number;
  challenge: ChallengeId | null;
  challengeProgress: ChallengeRanks;
  /** The rank that this run is trying, if it has a challenge. */
  challengeRank: number;
  autoEquip: boolean;
  autoBuy: boolean;
  foliosEarned: number;
  footnotesEarned: number;
  unlocks: Record<UnlockId, number>;
  runSeconds: number;
  studies: Record<StudyId, number>;
  pacts: SchoolId[];
  candles: number;
  ritualSeconds: Record<RitualId, number>;
  sharedCandle: RitualId | null;
  pairsFound: string[];
  deedsDone: string[];
  deedsSeen: number;
  knowsRunStart: boolean;
  splits: Splits;
  lastSplits: Splits;
}

/** When a run first reached each tier, in seconds from its start. The names are the tiers. */
export type Splits = Record<number, number>;

/** How long the rituals still burn after a rewrite takes the flame from the void away. */
const FLAME_SECONDS = 3_600;

/** What every rank of every unlock costs together. */
const INDEX_COST = UNLOCKS.flatMap(({ costs }) => costs).reduce((sum, cost) => sum + cost, 0);
const START_UNLOCKS = Object.fromEntries(UNLOCKS.map(({ id }) => [id, 0])) as Record<
  UnlockId,
  number
>;
const START_STUDIES = Object.fromEntries(STUDIES.map(({ id }) => [id, 0])) as Record<
  StudyId,
  number
>;
const START_RITUALS = Object.fromEntries(RITUALS.map(({ id }) => [id, 0])) as Record<
  RitualId,
  number
>;
const START_BOOSTS: Record<BoostId, number> = { insight: 0, resonance: 0, haste: 0, bounty: 0 };

/**
 * Everything that stays when the player rewrites the myth. GameService holds the run itself, which
 * starts again each time.
 */
@Injectable({ providedIn: 'root' })
export class PrestigeService {
  private readonly totals = inject(TotalsService).totals;
  private readonly story = inject(StoryService);
  private readonly familiars = inject(FamiliarService);
  private readonly perks = inject(PerkService);
  private readonly challenges = inject(ChallengeService);
  private readonly feedback = inject(FeedbackService);
  private readonly valley = inject(ValleyService);
  private readonly waking = inject(WakingService);
  private readonly potions = inject(PotionService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly dreams = inject(DreamService);
  private readonly attributes = inject(AttributeService);
  private readonly delve = inject(DelveService);
  private readonly listening = inject(ListeningService);
  private readonly interludes = inject(InterludeService);
  private readonly garden = inject(GardenService);
  private readonly eggs = inject(EggService);
  private readonly book = inject(BookService);
  private readonly festivals = inject(FestivalService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly crafting = inject(CraftingService);
  private readonly momentum = inject(MomentumService);
  private readonly shaping = inject(ShapingService);
  private readonly lore = inject(LoreService);
  private readonly quests = inject(QuestService);
  private readonly chains = inject(QuestChainService);
  private readonly guilds = inject(GuildService);
  private readonly titles = inject(TitleService);
  private readonly visits = inject(VisitService);
  private readonly void = inject(VoidService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);

  /** What the player's research does for potions, words, candles and familiars. GameService sets this. */
  research: Signal<{ name: string; effects: Partial<Effects> }[]> = signal([]);

  /** How many times the player has started again. */
  readonly rewrites = signal(0);
  /** How many seals are open. They open in order. */
  readonly seals = signal(0);
  /** All the glyphs from every rewriting so far, spent or not. */
  readonly glyphsEarned = signal(0);
  /** The glyphs that came from the void. They don't count towards what the next rewrite gives. */
  readonly glyphsGiven = signal(0);
  /** How many ranks of each boost the player has bought. */
  readonly boosts = signal(START_BOOSTS);

  /** All the folios from every telling so far, spent or not. */
  readonly foliosEarned = signal(0);
  /** The words that were too many to keep as folios, spent or not. */
  readonly footnotesEarned = signal(0);
  /** How many ranks of each unlock in the Index the player has bought. */
  readonly unlocks = signal(START_UNLOCKS);
  readonly folios = computed(() => {
    const ranks = this.unlocks();
    let spent = 0;
    for (const { id, costs } of UNLOCKS) {
      for (const cost of costs.slice(0, ranks[id])) spent += cost;
    }
    return this.foliosEarned() - spent;
  });
  /** The most folios that one telling can keep. */
  readonly foliosKept = computed(
    () => FIRST_FOLIOS_KEPT + FOLIOS_PER_MEMORY * this.unlocks().memory,
  );

  /** How long this run has lasted, also while the game was closed. */
  readonly runSeconds = signal(0);
  /** Whether runSeconds counts from the start. Not in a run from before the game kept count. */
  readonly knowsRunStart = signal(false);
  /** The times of this run, and of the last one, to race against. */
  readonly splits = signal<Splits>({});
  readonly lastSplits = signal<Splits>({});
  /** The ids of the deeds that have given their reward. */
  readonly deedsDone = signal<string[]>([]);
  /** How many of them the player has seen on the Story tab. */
  readonly deedsSeen = signal(0);
  readonly hasNewDeeds = computed(() => this.deedsDone().length > this.deedsSeen());
  /** The level of each study, recalled or not. */
  readonly studies = signal(START_STUDIES);
  /** The schools that the player has a pact with, the newest last. */
  readonly pacts = signal<SchoolId[]>([SCHOOLS[0].id]);
  readonly footnotes = computed(() => {
    const spent = STUDIES.map(({ id }) => footnotesSpentOn(this.studies()[id]));
    // Short trips can bring a part of a footnote. It counts once the rest of it is there.
    return Math.floor(this.footnotesEarned() - spent.reduce((sum, each) => sum + each, 0));
  });
  private readonly highestStudy = computed(() => Math.max(...Object.values(this.studies())));
  /** Studies work up to this level now. It goes up during the run. */
  readonly recalled = computed(() => recalledLevel(this.runSeconds()));
  /** How many rituals the player can start. A part of one means that the next is on its way. */
  readonly candles = signal(FIRST_CANDLES);
  readonly maxCandles = computed(() => FIRST_CANDLES + this.unlocks().extraCandle);
  /** How long until the next candle, or null if the player can't hold more. */
  readonly secondsToCandle = computed(() => {
    const candles = this.candles();
    const seconds = CANDLE_SECONDS / this.effects().candles;
    return candles < this.maxCandles() ? (1 - (candles % 1)) * seconds : null;
  });
  /** How much longer each ritual lasts. */
  readonly ritualSeconds = signal(START_RITUALS);
  /** The ritual whose candle is enough for another one too, if that hasn't been used yet. */
  readonly sharedCandle = signal<RitualId | null>(null);
  /**
   * The rituals that are on, as one text. The seconds change ten times a second, but this text stays
   * the same, so Angular doesn't work out everything that depends on it each time.
   */
  private readonly activeRituals = computed(() =>
    RITUALS.map(({ id }) => id)
      .filter((id) => this.ritualSeconds()[id] > 0)
      .join(),
  );
  /** The hidden pairs whose rituals are both on. */
  readonly activePairs = computed(() => {
    const active = this.activeRituals().split(',');
    return RITUAL_PAIRS.filter(({ rituals }) => rituals.every((id) => active.includes(id)));
  });
  /** The pairs that the player has found so far. */
  readonly pairsFound = signal<string[]>([]);
  /** Whether any ritual is on. */
  readonly isRitualOn = computed(() => this.activeRituals() !== '');
  private readonly ritualEffects = computed(() =>
    RITUALS.filter(({ id }) => this.activeRituals().split(',').includes(id)).map(
      ({ name, effects }) => ({ name: `${name} ritual`, effects }),
    ),
  );

  /** How long until the player recalls the next level that they bought, or Infinity if there is none. */
  readonly secondsToRecall = computed(() =>
    this.recalled() < this.highestStudy()
      ? recalledAt(this.recalled() + 1) - this.runSeconds()
      : Infinity,
  );
  /** How long until the player recalls a level or a ritual ends. */
  readonly secondsToChange = computed(() =>
    Math.min(
      this.secondsToRecall(),
      this.secondsToGoodOrPoor(),
      ...Object.values(this.ritualSeconds()).filter((left) => left > 0),
    ),
  );
  /** What the levels that the player recalls change. */
  private readonly studyEffects = computed(() => {
    const effects: Partial<Effects> = {};
    for (const study of STUDIES) {
      const factor = 1 + this.studyBonus(study);
      effects[study.effect] = study.isCost ? 1 / factor : factor;
    }
    return effects;
  });

  /** The path of this run, if the player picked one. */
  readonly path = signal<PathId | null>(null);
  /** The paths that have given their lasting reward. */
  readonly pathsDone = signal<PathId[]>([]);

  /** The earlier maker whose way this telling goes, if the player picked one. */
  readonly maker = signal<MakerId | null>(null);
  readonly currentMaker = computed(() => MAKERS.find(({ id }) => id === this.maker()) ?? null);
  /** The makers whose telling the player has finished. */
  readonly makersDone = signal<MakerId[]>([]);
  /** The ones that the player knows something about, from the ruins. */
  readonly knownMakers = computed(() =>
    MAKERS.filter(({ ruin }) => this.lore.from(ruin).length > 0),
  );
  /** The one of Linnet's tellings that this run is, if any. */
  readonly telling = signal<string | null>(null);
  readonly currentTelling = computed(
    () => TELLINGS.find(({ id }) => id === this.telling()) ?? null,
  );
  /** The ones that the player has finished. Each is a page of Linnet's book. */
  readonly tellingsDone = signal<string[]>([]);
  /** How many tellings the player can choose from, with the ones that they have finished. */
  readonly tellingsOpen = computed(() => {
    if (!this.waking.hasWoken()) return 0;
    const done = this.tellingsDone();
    // The first that isn't finished decides which part of the book the player is in.
    const next = TELLINGS.findIndex(({ id }) => !done.includes(id));
    if (next === -1) return TELLINGS.length;
    return (Math.floor(next / TELLINGS_AT_ONCE) + 1) * TELLINGS_AT_ONCE;
  });
  /** How many pages there were when the player last looked, plus one for having looked at all. */
  readonly tellingsSeen = signal(0);
  readonly hasNewPages = computed(
    () => this.waking.hasWoken() && this.tellingsDone().length + 1 > this.tellingsSeen(),
  );
  /** Whether it's the good part of the hour in Aldous Finch's telling. */
  readonly isGoodTime = computed(
    () => this.maker() === 'astronomer' && this.runSeconds() % GOOD_PERIOD < GOOD_SECONDS,
  );
  /** What the telling changes, also where that depends on the time. */
  private readonly makerEffects = computed<Partial<Effects>>(() => {
    const maker = this.currentMaker();
    if (maker?.id === 'shepherd') {
      return { taskSpeed: this.momentum.isAway() ? SHEPHERD_AWAY : SHEPHERD_HERE };
    }
    if (maker?.id === 'astronomer') {
      return { taskSpeed: this.isGoodTime() ? GOOD_SPEED : POOR_SPEED };
    }
    return maker?.effects ?? {};
  });
  /** The name, in the middle of a sentence. */
  private readonly makerName = computed(() => this.currentMaker()?.name.replace(/^The/, 'the'));
  private readonly secondsToGoodOrPoor = computed(() => {
    if (this.maker() !== 'astronomer') return Infinity;
    const now = this.runSeconds() % GOOD_PERIOD;
    return (now < GOOD_SECONDS ? GOOD_SECONDS : GOOD_PERIOD) - now;
  });
  readonly currentPath = computed(() => PATHS.find(({ id }) => id === this.path()) ?? null);
  /** Which of the path's two turns the player took, or null while they haven't. */
  readonly turn = signal<number | null>(null);
  readonly turnChanged = signal(false);
  /** Whether the player can still change to the other way. With the god of Doors they have both. */
  readonly canChangeTurn = computed(
    () =>
      this.perks.has('secondThoughts') &&
      this.turn() !== null &&
      !this.turnChanged() &&
      !this.divinity.has('doors'),
  );
  /** The turns that work now: the one that the player took, or both with the god of Doors. */
  readonly currentTurns = computed(() => {
    const turn = this.turn();
    if (turn === null) return [];
    const turns = this.currentPath()?.turns ?? [];
    return this.divinity.has('doors') ? turns : turns.slice(turn, turn + 1);
  });
  /** Every skill must reach this level before the path turns: halfway to the next seal, or none with A signpost. */
  readonly turnLevel = computed(() =>
    this.divinity.hasGift('signpost')
      ? 1
      : Math.round((this.nextSeal()?.level ?? WAKING_LEVEL) / 2),
  );
  readonly canPickPath = computed(() => this.story.finished() >= PATHS_CHAPTER);
  /** The challenge of this run, if the player took one on. */
  readonly challenge = signal<ChallengeId | null>(null);
  readonly challengeRank = signal(1);
  readonly currentChallenge = computed(() => {
    const challenge = CHALLENGES.find(({ id }) => id === this.challenge());
    if (!challenge) return null;
    const rank = this.challengeRank();
    return { ...challenge, ...challenge.ranks[rank - 1], rank };
  });
  readonly canPickChallenge = computed(() => this.story.finished() >= CHALLENGES_CHAPTER);
  /** The player can switch these two rewards off. */
  readonly autoEquip = signal(true);
  readonly autoBuy = signal(true);

  /** The small bonuses from the early deeds. */
  private readonly deedEffects = computed(() =>
    combineEffects(
      DEEDS.filter(({ id }) => this.deedsDone().includes(id)).map(({ bonus }) =>
        bonus ? { [bonus.effect]: bonus.factor } : {},
      ),
    ),
  );

  /** The gifts from the seals that work through these. The others are where the game uses them. */
  private readonly giftEffects = computed<Partial<Effects>>(() => {
    const { divinity } = this;
    const isAway = divinity.hasGift('nightLamp') && this.momentum.isAway();
    const dreams = divinity.hasGift('dreamcatcher') ? this.dreams.beatenNow().length : 0;
    const titles = divinity.hasGift('callingCards') ? this.titles.counted() : 0;
    const clamp = divinity.hasGift('clamp') ? CLAMP_SPEED : 1;
    const signpost = divinity.hasGift('signpost') && this.turn() !== null ? SIGNPOST_XP : 1;
    return {
      taskSpeed: clamp * (isAway ? LAMP_SPEED : 1) * (1 + SPEED_PER_DREAM * dreams),
      xp: signpost * (1 + XP_PER_TITLE * titles),
    };
  });

  /** What the keepsake does, with its name for the Character screen. */
  private readonly keepsakeEffects = computed<{ name: string; effects: Partial<Effects> }[]>(() => {
    if (this.keepsake.steps() === 0) return [];
    const name = this.keepsake.name() || 'Your keepsake';
    const effects = this.keepsake.effects();
    const trips = (effects.trips ?? 1) * (this.keepsake.has('compass') ? COMPASS_SPEED : 1);
    return [{ name, effects: { ...effects, trips } }];
  });

  /** The familiars on a trip, as one text. Like activeRituals, it stays the same while they walk. */
  private readonly away = computed(() =>
    this.wayfaring
      .trips()
      .filter(({ secondsLeft }) => secondsLeft > 0)
      .map(({ familiar }) => familiar)
      .join(),
  );
  /** What those do for an Explorer. */
  private readonly awayEffects = computed(() => {
    if (this.path() !== 'explorer') return {};
    const away = this.away().split(',');
    return combineEffects(
      FAMILIARS.filter(({ id }) => away.includes(id)).map((familiar) =>
        this.familiars.effectsOf(familiar, AWAY_SHARE),
      ),
    );
  });

  /**
   * Everything that this run's path and challenge change, and what stays for ever, each with a name
   * for the Character screen. The potions come on top, because some of these make them stronger.
   */
  private readonly sourcesButPotions = computed<{ name: string; effects: Partial<Effects> }[]>(
    () => [
      { name: `${this.currentPath()?.name} path`, effects: this.currentPath()?.effects ?? {} },
      ...this.currentTurns(),
      {
        name: `${this.currentChallenge()?.name} challenge`,
        effects: this.currentChallenge()?.effects ?? {},
      },
      { name: `The way of ${this.makerName()}`, effects: this.makerEffects() },
      { name: 'Studies', effects: this.studyEffects() },
      ...this.research(),
      ...this.ritualEffects(),
      ...this.activePairs(),
      { name: 'Momentum', effects: this.momentum.effects() },
      { name: 'Coming back every day', effects: this.visits.effects() },
      ...this.void.effectSources(),
      ...this.shaping.effectSources(),
      { name: 'Quests', effects: this.quests.effects() },
      { name: 'Thanks from the valleys', effects: this.quests.giftEffects() },
      { name: 'Mementos', effects: this.chains.effects() },
      {
        name: 'Wide arms',
        effects: { gathering: 1 + GATHERING_PER_ARMS * this.unlocks().wideArms },
      },
      { name: 'Deeds', effects: this.deedEffects() },
      { name: 'Titles', effects: this.titles.effects() },
      { name: 'Guilds', effects: this.guilds.effects() },
      { name: `Crafting level ${this.crafting.level()}`, effects: this.crafting.effects() },
      { name: 'Gifts from the seals', effects: this.giftEffects() },
      { name: 'Familiars', effects: this.familiars.effects() },
      { name: 'Familiars on trips', effects: this.awayEffects() },
      ...this.waking.effectSources(),
      ...this.archaeology.effectSources(),
      ...this.dreams.effectSources(),
      ...this.attributes.effectSources(),
      ...this.delve.effectSources(),
      ...this.listening.effectSources(),
      ...this.garden.effectSources(),
      ...this.eggs.effectSources(),
      ...this.book.effectSources(),
      ...this.festivals.effectSources(),
      ...this.divinity.effectSources(),
      ...this.keepsakeEffects(),
      ...PATHS.filter(({ id }) => this.pathsDone().includes(id)).map(({ name, reward }) => ({
        name: `${name} path, finished`,
        effects: reward,
      })),
      ...MAKERS.filter(({ id }) => this.makersDone().includes(id)).map(({ name, reward }) => ({
        name: `The last page of ${name.replace(/^The/, 'the')}`,
        effects: reward,
      })),
    ],
  );
  /** How many potions of each kind can work at once. */
  readonly potionPlaces = computed(() =>
    this.path() === 'alchemist' ? MOST_PLACES : POTION_PLACES,
  );
  readonly effectSources = computed(() => {
    const others = this.sourcesButPotions();
    const strength = combineEffects(others.map(({ effects }) => effects)).potions;
    return [...others, ...this.potions.effectSources(strength)];
  });
  /** All of those multiplied together. */
  readonly effects = computed(() =>
    combineEffects(this.effectSources().map(({ effects }) => effects)),
  );

  readonly glyphs = computed(() => {
    const ranks = this.boosts();
    let spent = 0;
    for (const { id } of BOOSTS) {
      for (let rank = 0; rank < ranks[id]; rank++) spent += boostCost(rank);
    }
    // What the valley cost in an earlier book was paid for there.
    const all = this.glyphsEarned() + this.glyphsGiven();
    return all - spent - (this.valley.spent() - this.divinity.start().valley);
  });
  private readonly boostsFull = computed(() =>
    BOOSTS.every(({ id }) => this.boosts()[id] >= MAX_BOOST_RANK),
  );
  /** The valley can only have glyphs once there is no boost left to buy, so nobody misses out. */
  readonly valleyOpen = computed(() => this.valley.owned().length > 0 || this.boostsFull());
  /** The glyphs that rewriting now would give. */
  readonly glyphsWaiting = computed(() =>
    Math.max(0, glyphsFor(this.totals().mana - this.divinity.start().mana) - this.glyphsEarned()),
  );

  /** Whether one of the rules that the seals change works for the player already. */
  hasRule(rule: keyof typeof SEALS_FOR): boolean {
    if (this.seals() >= SEALS_FOR[rule] || this.divinity.has('breath')) return true;
    // Whoever passes the book on can still run two tasks at once.
    return rule === 'sideTask' && this.divinity.isLater();
  }

  /** The last seal that is open, if any. at(-1) would give the last of them all, so check first. */
  private readonly lastSeal = computed(() =>
    this.seals() > 0 ? SEALS.at(this.seals() - 1) : undefined,
  );
  /** The average level that the last open seal asked for, or 0 while none is open. */
  readonly sealLevel = computed(() => this.lastSeal()?.level ?? 0);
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

  /** How many seals rewriting now would open, for a player with these skill levels. */
  sealsReady(levels: SkillLevels): number {
    const waiting = SEALS.slice(this.seals());
    const missed = waiting.findIndex(
      (seal) => !isStrongEnough(levels, seal) || this.story.finished() < seal.chapter,
    );
    return missed === -1 ? waiting.length : missed;
  }

  /** Rewriting is possible from the first seal's goal on, even when it opens no new seal. */
  canRewrite(levels: SkillLevels): boolean {
    return isStrongEnough(levels, SEALS[0]) && this.story.finished() >= SEALS[0].chapter;
  }

  /** Shares the words of a telling out: folios up to the limit, and footnotes for the rest. */
  shareWords(xp: number): { folios: number; footnotes: number } {
    const factor = this.divinity.has('names') ? MARKED_PAGES : 1;
    const corner = this.keepsake.has('corner') ? CORNER_FOLIOS : 0;
    const words = factor * wordsFor(xp, SKILLS.length * xpForLevel(this.levelCap())) + corner;
    // Once the player has enough folios for the whole Index, the rest are worth more as footnotes.
    const folios = Math.min(
      words,
      factor * this.foliosKept() + corner,
      Math.max(0, INDEX_COST - this.foliosEarned()),
    );
    return { folios, footnotes: words - folios };
  }

  /** Marks a deed as done, which gives its bonus. It also gives its folios, or footnotes if the Index needs no more folios. */
  finishDeed({ id, folios }: Deed): void {
    if (this.deedsDone().includes(id)) return;
    this.deedsDone.update((done) => [...done, id]);
    const useful = Math.min(folios, Math.max(0, INDEX_COST - this.foliosEarned()));
    this.foliosEarned.update((earned) => earned + useful);
    this.footnotesEarned.update((earned) => earned + folios - useful);
  }

  private earnWords(xp: number): void {
    const { folios, footnotes } = this.shareWords(xp);
    this.foliosEarned.update((earned) => earned + folios);
    this.footnotesEarned.update((earned) => earned + footnotes);
  }

  /** What ends with this run if the player rewrites now, and counts for the book that they are in. */
  finishingFeats(lowestLevel: number): number {
    const challenge = this.challenge() !== null && lowestLevel >= CHALLENGE_LEVEL;
    const maker = this.maker() !== null && lowestLevel >= MAKER_LEVEL;
    return Number(challenge) + Number(maker);
  }

  /**
   * Takes back everything that a rewrite keeps, but a new book has to earn. The
   * paths, deeds, tellings and the like stay.
   */
  startBook(): void {
    this.load({
      ...this.save(),
      seals: 0,
      glyphsEarned: 0,
      glyphsGiven: 0,
      boosts: START_BOOSTS,
      path: null,
      maker: null,
      telling: null,
      challenge: null,
      foliosEarned: 0,
      footnotesEarned: 0,
      unlocks: START_UNLOCKS,
      studies: START_STUDIES,
      pacts: [],
      candles: FIRST_CANDLES,
      ritualSeconds: START_RITUALS,
      sharedCandle: null,
      runSeconds: 0,
      knowsRunStart: true,
      splits: {},
      lastSplits: {},
    });
  }

  /**
   * For a short time, the god of Bones gave the first ranks of every boost. A save from then can have
   * more ranks than the player's glyphs pay for, so this takes the dearest ones off again.
   */
  settleBoosts(): void {
    while (this.divinity.has('bones') && this.glyphs() < 0) {
      const ranks = this.boosts();
      const { id } = BOOSTS.reduce((most, each) => (ranks[each.id] > ranks[most.id] ? each : most));
      if (ranks[id] === 0) return;
      this.boosts.set({ ...ranks, [id]: ranks[id] - 1 });
    }
  }

  /** Gives the player what the run was worth. GameService then starts the next one. */
  collect(levels: SkillLevels, xp: number): void {
    const lowestLevel = levels.lowest;
    this.divinity.finishTelling(this.finishingFeats(lowestLevel));
    this.earnWords(xp);
    this.seals.update((seals) => seals + this.sealsReady(levels));
    this.glyphsEarned.update((earned) => earned + this.glyphsWaiting());
    this.divinity.drawGifts(this.seals());
    this.rewrites.update((rewrites) => rewrites + 1);
    this.lastSplits.set(this.splits());
    this.splits.set({});
    this.runSeconds.set(0);
    this.knowsRunStart.set(true);
    const path = this.path();
    if (path && !this.pathsDone().includes(path)) this.pathsDone.update((done) => [...done, path]);
    this.path.set(null);
    this.turn.set(null);
    this.turnChanged.set(false);
    const challenge = this.challenge();
    if (challenge && lowestLevel >= CHALLENGE_LEVEL) {
      this.challenges.finish(challenge, this.challengeRank());
    }
    this.challenge.set(null);
    const maker = this.maker();
    if (maker && lowestLevel >= MAKER_LEVEL && !this.makersDone().includes(maker)) {
      this.makersDone.update((done) => [...done, maker]);
    }
    this.pickMaker(null);
    const telling = this.telling();
    if (telling && lowestLevel >= TELLING_LEVEL && !this.tellingsDone().includes(telling)) {
      this.tellingsDone.update((done) => [...done, telling]);
    }
    this.telling.set(null);
  }

  /** Remembers that the player has looked at Linnet's book. */
  seePages(): void {
    this.tellingsSeen.set(this.tellingsDone().length + 1);
  }

  /**
   * Makes the run that is about to start one of Linnet's tellings. It brings its own path, challenge
   * and maker, which don't go together otherwise. They count as usual at the end of the run.
   */
  pickTelling(id: string): void {
    const telling = TELLINGS.slice(0, this.tellingsOpen()).find((each) => each.id === id);
    if (!telling || !this.canTell()) return;
    this.telling.set(telling.id);
    this.path.set(telling.path);
    this.maker.set(telling.maker);
    this.familiars.resting.set(telling.maker === 'beekeeper');
    this.challenge.set(telling.challenge);
    this.challengeRank.set(telling.rank);
  }

  /** Whether levels can go high enough for one of Linnet's tellings. In a new book they can't at first. */
  canTell(seals = this.seals()): boolean {
    return (SEALS.at(seals - 1)?.levelCap ?? 0) >= TELLING_LEVEL && seals > 0;
  }

  /** Sets whose way the run that is about to start goes. It can't have a challenge as well. */
  pickMaker(maker: MakerId | null): void {
    if (maker && (this.challenge() || !this.knownMakers().some(({ id }) => id === maker))) return;
    this.maker.set(maker);
    this.familiars.resting.set(maker === 'beekeeper');
  }

  /**
   * Remembers when this run got to a tier. Returns how many seconds that was ahead of the last run,
   * or null if there is nothing to compare with. A negative number is behind.
   */
  reachTier(tier: number, seconds: number): number | null {
    if (!this.knowsRunStart() && this.rewrites() > 0) return null; // a run from an old save
    if (this.splits()[tier] !== undefined) return null;
    this.splits.update((splits) => ({ ...splits, [tier]: seconds }));
    const last = this.lastSplits()[tier];
    return last === undefined ? null : last - seconds;
  }

  /** Sets the challenge for the run that is about to start. */
  pickChallenge(challenge: ChallengeId | null): void {
    if (challenge !== null && !this.canPickChallenge()) return;
    this.challenge.set(challenge);
    this.challengeRank.set(challenge ? this.challenges.nextRank(challenge) : 1);
  }

  /** Sets the path for the run that is about to start. */
  pickPath(path: PathId | null): void {
    if (path === null || this.canPickPath()) this.path.set(path);
  }

  /** Whether the player can choose how their path goes on. They choose once in each run. */
  canTurn(lowestLevel: number): boolean {
    return !!this.currentPath() && this.turn() === null && lowestLevel >= this.turnLevel();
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
    this.feedback.usedUp(countOf(this.cost(boost), 'glyph'));
    this.feedback.gained(boost.name);
    this.boosts.update((ranks) => ({ ...ranks, [boost.id]: ranks[boost.id] + 1 }));
  }

  /** Whether the player can buy something for the picture of their valley. */
  canDecorate({ id, cost, pages = 0 }: Decoration): boolean {
    return (
      this.boostsFull() &&
      !this.valley.owned().includes(id) &&
      this.tellingsDone().length >= pages &&
      cost <= this.glyphs()
    );
  }

  decorate(decoration: Decoration, name: string): void {
    if (!this.canDecorate(decoration)) return;
    this.feedback.usedUp(countOf(decoration.cost, 'glyph'));
    this.feedback.gained(name);
    this.valley.add(decoration);
  }

  /** Lets some time go by. */
  pass(seconds: number, candleSpeed = 1): void {
    const perSecond = (candleSpeed * this.effects().candles) / CANDLE_SECONDS;
    this.runSeconds.update((passed) => passed + seconds);
    // Trips can bring more than the player can hold. Those stay, but no new ones come until then.
    this.candles.update((candles) =>
      Math.max(candles, Math.min(this.maxCandles(), candles + seconds * perSecond)),
    );
    if (this.activeRituals()) {
      this.ritualSeconds.update((rituals) => {
        const next = { ...rituals };
        // The flame from the void keeps them all alight. Without it, they have an hour left.
        const least = this.void.hasFlame() ? FLAME_SECONDS : 0;
        for (const { id } of RITUALS) next[id] = Math.max(least, rituals[id] - seconds);
        return next;
      });
    }
  }

  /** Adds a part of a candle, up to what the player can hold. */
  addCandle(share: number): void {
    this.candles.update((candles) =>
      Math.max(candles, Math.min(this.maxCandles(), candles + share)),
    );
  }

  /** Adds candles from a trip, also past what the player can hold. */
  bringCandles(candles: number): void {
    this.candles.update((have) => have + candles);
  }

  /** Adds folios, or footnotes for what the Index doesn't need any more. Says what it was. */
  bringFolios(words: number): string {
    const folios = Math.min(words, Math.max(0, INDEX_COST - this.foliosEarned()));
    this.foliosEarned.update((earned) => earned + folios);
    this.bringFootnotes(words - folios);
    return [
      folios > 0 ? `+${countOf(folios, 'folio')}` : '',
      words > folios ? `+${countOf(words - folios, 'footnote')}` : '',
    ]
      .filter(Boolean)
      .join(', ');
  }

  /** Lets a ritual burn for a while without a candle. */
  burnFor(id: RitualId, seconds: number): void {
    this.ritualSeconds.update((rituals) => ({ ...rituals, [id]: rituals[id] + seconds }));
  }

  bringFootnotes(footnotes: number): void {
    this.footnotesEarned.update((earned) => earned + footnotes);
  }

  /** Whether the player knows the rituals. A scene in the first telling brings them. */
  readonly hasRituals = computed(() => this.rewrites() > 0 || this.interludes.has('candles'));

  /** Whether the candle that lit another ritual is enough for this one too, with the god of Sleep. */
  isShared(id: RitualId): boolean {
    const lit = this.sharedCandle();
    return this.divinity.has('sleep') && lit !== null && lit !== id;
  }

  canPerform(id: RitualId): boolean {
    return this.hasRituals() && (this.candles() >= 1 || this.isShared(id));
  }

  /** How long one candle makes a ritual last. */
  readonly ritualLength = computed(
    () =>
      RITUAL_SECONDS *
        (this.perks.has('slowWax') ? WAX_FACTOR : 1) *
        (this.maker() === 'weaver' ? WEAVER_RITUALS : 1) +
      (this.keepsake.has('wick') ? KEEPSAKE_WICK_SECONDS : 0) +
      this.delve.note('wicks'),
  );

  burnCandle(): void {
    this.candles.update((candles) => candles - 1);
    this.feedback.usedUp('1 candle');
  }

  /**
   * Burns a candle to start a ritual, or to make it last longer. With the god of Sleep, a different
   * ritual after it needs no candle.
   */
  perform({ id }: Ritual): void {
    if (!this.canPerform(id)) return;
    if (this.isShared(id)) {
      this.sharedCandle.set(null);
    } else {
      this.burnCandle();
      this.sharedCandle.set(this.divinity.has('sleep') ? id : null);
    }
    const seconds = this.ritualLength();
    const more = this.divinity.hasGift('wicks') ? WICK_SECONDS : 0;
    this.ritualSeconds.update((rituals) => {
      const next = { ...rituals, [id]: rituals[id] + seconds };
      for (const other of RITUALS) {
        if (other.id !== id && rituals[other.id] > 0) next[other.id] += more;
      }
      return next;
    });
  }

  /** Notes down the pairs that are on. Returns the ones that the player hadn't found before. */
  findPairs(): RitualPair[] {
    const found = this.pairsFound();
    const added = this.activePairs().filter(({ id }) => !found.includes(id));
    if (added.length > 0) this.pairsFound.set([...found, ...added.map(({ id }) => id)]);
    return added;
  }

  hasPact(school: SchoolId): boolean {
    return this.pacts().includes(school);
  }

  /** Makes a pact with a school. If that is one too many, the oldest pact ends. */
  makePact(school: SchoolId): void {
    if (this.hasPact(school)) return;
    const most = 1 + this.unlocks().secondPact;
    this.pacts.update((pacts) => [...pacts, school].slice(-most));
  }

  /** How much a study adds now: 0.1 means 10% more. */
  studyBonus({ id, school }: Study): number {
    const level = Math.min(this.studies()[id], this.recalled());
    return STUDY_STEP * level * (this.hasPact(school) ? PACT_FACTOR : 1);
  }

  /** The footnotes that the next level of a study costs, or null after the last one. */
  raiseCost({ id }: Study): number | null {
    const level = this.studies()[id];
    return level < MAX_STUDY_LEVEL ? studyCost(level) : null;
  }

  canRaise(study: Study): boolean {
    const cost = this.raiseCost(study);
    return this.unlocks().studies > 0 && cost !== null && cost <= this.footnotes();
  }

  raise(study: Study): void {
    if (!this.canRaise(study)) return;
    this.feedback.usedUp(countOf(this.raiseCost(study), 'footnote'));
    this.feedback.gained(study.name);
    this.addLevel(study);
  }

  private addLevel(study: Study): void {
    this.studies.update((levels) => ({ ...levels, [study.id]: levels[study.id] + 1 }));
  }

  /** The study with the lowest level. It is also the cheapest to raise. */
  private lowestStudy(): Study {
    const levels = this.studies();
    return STUDIES.reduce((lowest, each) => (levels[each.id] < levels[lowest.id] ? each : lowest));
  }

  canRaiseLowest(): boolean {
    return this.canRaise(this.lowestStudy());
  }

  /** Spends the footnotes on the lowest study again and again, until there are too few left. */
  raiseLowest(): void {
    const before = this.footnotes();
    let levels = 0;
    for (; this.canRaiseLowest(); levels++) this.addLevel(this.lowestStudy());
    if (levels === 0) return;
    this.feedback.usedUp(countOf(before - this.footnotes(), 'footnote'));
    this.feedback.gained(`+${levels} ${levels === 1 ? 'level' : 'levels'}`);
  }

  /** The folios that the next rank of an unlock costs, or null after the last one. */
  unlockCost({ id, costs }: Unlock): number | null {
    return costs.at(this.unlocks()[id]) ?? null;
  }

  canUnlock(unlock: Unlock): boolean {
    const cost = this.unlockCost(unlock);
    return cost !== null && cost <= this.folios();
  }

  unlock(unlock: Unlock): void {
    if (!this.canUnlock(unlock)) return;
    this.feedback.usedUp(countOf(this.unlockCost(unlock), 'folio'));
    this.feedback.gained(unlock.name);
    this.unlocks.update((ranks) => ({ ...ranks, [unlock.id]: ranks[unlock.id] + 1 }));
  }

  /** What to write in the save. */
  save(): PrestigeData {
    return {
      rewrites: this.rewrites(),
      seals: this.seals(),
      glyphsEarned: this.glyphsEarned(),
      glyphsGiven: this.glyphsGiven(),
      boosts: this.boosts(),
      path: this.path(),
      turn: this.turn(),
      turnChanged: this.turnChanged(),
      pathsDone: this.pathsDone(),
      maker: this.maker(),
      makersDone: this.makersDone(),
      telling: this.telling(),
      tellingsDone: this.tellingsDone(),
      tellingsSeen: this.tellingsSeen(),
      challenge: this.challenge(),
      challengeProgress: this.challenges.ranks(),
      challengeRank: this.challengeRank(),
      autoEquip: this.autoEquip(),
      autoBuy: this.autoBuy(),
      foliosEarned: this.foliosEarned(),
      footnotesEarned: this.footnotesEarned(),
      unlocks: this.unlocks(),
      runSeconds: this.runSeconds(),
      studies: this.studies(),
      pacts: this.pacts(),
      candles: this.candles(),
      ritualSeconds: this.ritualSeconds(),
      sharedCandle: this.sharedCandle(),
      pairsFound: this.pairsFound(),
      deedsDone: this.deedsDone(),
      deedsSeen: this.deedsSeen(),
      knowsRunStart: this.knowsRunStart(),
      splits: this.splits(),
      lastSplits: this.lastSplits(),
    };
  }

  /** Reads a save. Older ones have nothing here, so everything starts at 0. */
  load(saved: (Partial<PrestigeData> & SavedChallenges) | null | undefined): void {
    this.rewrites.set(readCount(saved?.rewrites));
    this.seals.set(readCount(saved?.seals, SEALS.length));
    this.glyphsEarned.set(readCount(saved?.glyphsEarned));
    this.glyphsGiven.set(readCount(saved?.glyphsGiven));
    const boosts = { ...START_BOOSTS };
    for (const { id } of BOOSTS) boosts[id] = readCount(saved?.boosts?.[id], MAX_BOOST_RANK);
    this.boosts.set(boosts);
    this.path.set(PATHS.find(({ id }) => id === saved?.path)?.id ?? null);
    const turn = saved?.turn;
    this.turn.set(this.path() && (turn === 0 || turn === 1) ? turn : null);
    this.turnChanged.set(this.turn() !== null && saved?.turnChanged === true);
    this.pathsDone.set(readIds(PATHS, saved?.pathsDone));
    this.maker.set(MAKERS.find(({ id }) => id === saved?.maker)?.id ?? null);
    this.familiars.resting.set(this.maker() === 'beekeeper');
    this.makersDone.set(readIds(MAKERS, saved?.makersDone));
    this.telling.set(TELLINGS.find(({ id }) => id === saved?.telling)?.id ?? null);
    this.tellingsDone.set(readIdsInOrder(TELLINGS, saved?.tellingsDone));
    this.tellingsSeen.set(readCount(saved?.tellingsSeen, TELLINGS.length + 1));
    this.challenge.set(CHALLENGES.find(({ id }) => id === saved?.challenge)?.id ?? null);
    this.challenges.load(saved);
    const challenge = this.challenge();
    this.challengeRank.set(challenge ? this.challenges.loadTrying(saved, challenge) : 1);
    this.autoEquip.set(saved?.autoEquip !== false);
    this.autoBuy.set(saved?.autoBuy !== false);
    this.foliosEarned.set(readCount(saved?.foliosEarned));
    this.footnotesEarned.set(readSeconds(saved?.footnotesEarned));
    const unlocks = { ...START_UNLOCKS };
    for (const { id, costs } of UNLOCKS)
      unlocks[id] = readCount(saved?.unlocks?.[id], costs.length);
    this.unlocks.set(unlocks);
    this.runSeconds.set(readSeconds(saved?.runSeconds));
    // Older saves have no candles yet, so they start with as much as they can hold.
    this.candles.set(readSeconds(saved?.candles, this.maxCandles()));
    const rituals = { ...START_RITUALS };
    for (const { id } of RITUALS) rituals[id] = readSeconds(saved?.ritualSeconds?.[id]);
    this.ritualSeconds.set(rituals);
    this.sharedCandle.set(RITUALS.find(({ id }) => id === saved?.sharedCandle)?.id ?? null);
    this.pairsFound.set(readIds(RITUAL_PAIRS, saved?.pairsFound));
    this.deedsDone.set(readIdsInOrder(DEEDS, saved?.deedsDone));
    // Older saves didn't keep this, so there it counts every deed as seen.
    this.deedsSeen.set(readCount(saved?.deedsSeen ?? this.deedsDone().length));
    this.knowsRunStart.set(saved?.knowsRunStart === true);
    this.splits.set(readSplits(saved?.splits));
    this.lastSplits.set(readSplits(saved?.lastSplits));
    const studies = { ...START_STUDIES };
    for (const { id } of STUDIES) {
      studies[id] = readCount(saved?.studies?.[id], MAX_STUDY_LEVEL);
    }
    this.studies.set(studies);
    // The order matters, because a new pact ends the oldest one. readIds() would sort them.
    const made: SchoolId[] = Array.isArray(saved?.pacts) ? saved.pacts : [];
    const pacts = [...new Set(made)].filter((id) => SCHOOLS.some((school) => school.id === id));
    const most = 1 + this.unlocks().secondPact;
    this.pacts.set(pacts.length > 0 ? pacts.slice(-most) : [SCHOOLS[0].id]);
    // A save from before folios existed gets the words for each open seal, as if that run had only just
    // reached the seal's goal.
    if (saved && saved.foliosEarned === undefined) {
      for (const { level } of SEALS.slice(0, this.seals())) {
        this.earnWords(SKILLS.length * xpForLevel(Math.max(level, FIRST_SEAL_LEVEL_BEFORE)));
      }
    }
  }
}

/** Describes a price such as "1 glyph" or "3 folios". */
export function countOf(amount: number | null, name: string): string {
  const text = formatAmount(amount ?? 0);
  return `${text} ${name}${text === '1' ? '' : 's'}`;
}

/** Reads the times of a run from a save. Older ones have none. */
function readSplits(saved: unknown): Splits {
  const splits: Splits = {};
  for (const [tier, seconds] of Object.entries(saved ?? {})) {
    if (Number(tier) >= 1 && readSeconds(seconds, -1) >= 0)
      splits[Number(tier)] = seconds as number;
  }
  return splits;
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

/** The same, but in the order of the save, for lists where the newest one comes last. */
function readIdsInOrder<K extends string>(list: { id: K }[], saved: unknown): K[] {
  const known = readIds(list, saved);
  return Array.isArray(saved) ? [...new Set<K>(saved)].filter((id) => known.includes(id)) : [];
}
