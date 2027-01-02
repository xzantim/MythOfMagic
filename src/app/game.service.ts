import { DestroyRef, Injectable, computed, inject, signal, untracked } from '@angular/core';
import { formatAmount } from './amount.pipe';
import {
  CACHE_HOURS,
  DEVICE_RANKS,
  Device,
  LEAD_CACHE_HOURS,
  RUINS,
  Ruin,
  WISPS_PER_TRAIL,
  deviceCost,
  isAncientLine,
  potShards,
} from './archaeology.data';
import { KEPT_BACK, KeepBack, TOOL_SPEED, TOOL_STEP, canAnimate, toolName } from './animation.data';
import { AnimatedTool, AnimationData, AnimationService } from './animation.service';
import { ApprenticeData, ApprenticeService } from './apprentice.service';
import { ArchaeologyData, ArchaeologyService, Haul, inText } from './archaeology.service';
import { AttributeData, AttributeService } from './attribute.service';
import {
  ATTRIBUTE_FROM,
  ATTRIBUTE_OF,
  Attribute,
  HOURGLASS_TRAINING,
  LUCKY_KINDS,
  LUCK_FOR_WONDERS,
  POINTS_PER_TIER,
} from './attributes.data';
import { MAP_CHAPTER, HOURS_PER_SCOUT, scoutedLampblack } from './delve.data';
import { DelveData, DelveService } from './delve.service';
import { ListeningData, ListeningService } from './listening.service';
import { CelebrationService } from './celebration.service';
import { ChallengeService } from './challenge.service';
import {
  AUTO_BUY_SHARE,
  BEST_REFINE_SUCCESS,
  ChallengeId,
  EXTRA_QUEUE_PLACES,
} from './challenges.data';
import { DEEDS, DeedState } from './deeds.data';
import { Helper, Tool } from './dig';
import { AWAY_SECONDS, AWAY_SPEED, AWAY_STEP, MOST_AWAY_SECONDS } from './away.data';
import { REFILL_SECONDS, SWEEP_CANDLE, SkillLevels } from './prestige.data';
import { FamiliarData, FamiliarService } from './familiar.service';
import { craftingXp, enchantingXp, xpFromBefore } from './crafting.data';
import { CraftingData, CraftingService } from './crafting.service';
import { DreamData, DreamService, Fight } from './dream.service';
import { InterludeData, InterludeService } from './interlude.service';
import { GiftSceneId, INTERLUDES, Interlude, InterludeId } from './interludes.data';
import { MURMUR_WAIT, pickMurmur } from './murmurs.data';
import {
  BookProgress,
  DEEP_SHELVES,
  EXTRA_HANDS,
  STRONG_WALLS,
  SeatId,
  grown,
  scoreOf,
  SEAT_IDS,
} from './divinity.data';
import { DivinityData, DivinityService } from './divinity.service';
import {
  DREAMS,
  DREAM_BOTTLES,
  FIRST_DREAM,
  TIER_STRENGTH,
  isValleyDream,
  keepsakeText,
} from './dreams.data';
import { FeedbackService } from './feedback.service';
import { FestivalData, FestivalService } from './festival.service';
import { GuildData, GuildService } from './guild.service';
import {
  FormId,
  HAND_SPEED,
  MOST_STEPS,
  MarkId,
  NEST_SPEED,
  POCKET_SPACE,
  SATCHEL,
  stepCost,
  SIGN_AWAY_SECONDS,
  signCost,
} from './keepsake.data';
import { KeepsakeData, KeepsakeService } from './keepsake.service';
import { StrayText } from './lore.data';
import { JournalData, JournalService } from './journal.service';
import { LoreData, LoreService } from './lore.service';
import {
  FAMILIARS,
  Familiar,
  FamiliarId,
  MAX_FAMILIAR_LEVEL,
  SECOND_TRAIT_LEVEL,
  familiarInText,
} from './familiars.data';
import {
  FOURTH_RUNES,
  FamilyId,
  fourthCost,
  Action,
  Amounts,
  BUILDING_LINES,
  Bonus,
  BonusId,
  EMPOWERMENTS,
  ENCHANTMENTS,
  FAMILIES,
  Family,
  Enchanted,
  Enchantment,
  EXTRA_PER_PROCESSING_LEVEL,
  FAILED_XP,
  IMPROVEMENT_COST,
  IMPROVEMENT_COST_GROWTH,
  IMPROVEMENT_SECONDS,
  IMPROVEMENT_STEP,
  LEVELS_PER_RUNE,
  ITEMS,
  FAMILIAR_LINES,
  ITEM_LINES,
  SPARE_LINES,
  Item,
  ItemId,
  ItemLineId,
  LevelProgress,
  MAGIC_ACTIONS,
  MAGIC_UPGRADES,
  MAX_DISCOUNT,
  MOST_PUSHES,
  PUSH_SHARDS,
  MAX_IMPROVEMENTS,
  REFINE_SUCCESS_PER_LEVEL,
  RESEARCH,
  STUDIED_EFFECTS,
  RESOURCES,
  RESOURCE_NAMES,
  Research,
  ResearchId,
  Resource,
  ResourceId,
  SKILLS,
  RING_ENCHANTMENT,
  RING_FINGERS,
  SLOTS,
  SPEED_PER_LEVEL,
  SUCCESS_PER_LEVEL,
  SkillId,
  SlotId,
  TASKS,
  TIERS,
  TIER_LEVELS,
  Task,
  TaskId,
  Tier,
  UPGRADES,
  Upgrade,
  UpgradeId,
  WORDS,
  Word,
  WordId,
  essenceId,
  levelProgress,
  nameFor,
  processedId,
  xpForLevel,
  xpForLevels,
  MOST_LEVELS,
  listAmounts,
  scaleAmounts,
  wordCost,
} from './game.data';
import { LEVELS_PER_HEAD_START, Unlock } from './index.data';
import { LEARNED_FROM_DIG } from './knacks.data';
import { MASTERY_STEPS, MAX_MASTERY, MaterialId, materialOf } from './mastery.data';
import { MATERIALS, MasteryData, MasteryService } from './mastery.service';
import {
  BUILDINGS_PER_PERCENT,
  CARVING_CANDLES,
  MOST_BUILDING_SPEED,
  PICKED_MANA,
  PathId,
} from './paths.data';
import { countOf, PrestigeData, PrestigeService, readIds } from './prestige.service';
import { PerkData, PerkService } from './perk.service';
import {
  BOOKMARK_MOST,
  BOOKMARK_SHARE,
  LEVELS_PER_WISDOM,
  MORE_WORD_USES,
  PERKS,
  PerkId,
  SHELF_AMOUNT,
  SHELF_MASTERY,
  SIDE_SPEED,
  SIDE_WORK_SPEED,
  TEACHING_SHARE,
  WASTE_RETURNED,
  WORD_USES,
} from './perks.data';
import { PotionData, PotionService } from './potion.service';
import {
  Potion,
  Step,
  oilTiles,
  potionName,
  tonicBottles,
  tonicSaves,
  weakerBottles,
} from './potions.data';
import {
  LEGENDARY_NAMES,
  QUALITIES,
  Qualities,
  Quality,
  QualityId,
  inSentence,
  pickQuality,
} from './qualities.data';
import { convertSave } from './save-conversion';
import { SaveService } from './save.service';
import { QuestChainService } from './quest-chain.service';
import { Doing, OldRequestData, QuestData, QuestService } from './quest.service';
import { MOONWELL_TRIPS, RITUALS, Ritual, RitualId, THIRD_EYE_TILES } from './rituals.data';
import {
  LEVELS_PER_FOUNDATION,
  NEARLY_FULL,
  PLACES_FOR,
  SHELF_SPACE,
  SPACE_PER_MASTERY,
  STORES,
  Store,
  StoreId,
  WARD_ESSENCE,
  WARD_SECONDS,
  levelToHold,
  storePrice,
  storeSpace,
} from './storage.data';
import { NO_STORES, StorageData, StorageService } from './storage.service';
import {
  CART_SEALS,
  CART_SHARE,
  LEVELS_PER_MARK,
  MARK_MANA_SECONDS,
  WORKS,
  WORK_FOR,
  Work,
} from './works.data';
import { WorksData, WorksService } from './works.service';
import { CHAPTERS } from './story.data';
import { StoryService, placeAmongAll } from './story.service';
import { formatTime } from './time.pipe';
import {
  WISP_CANDLE,
  WISP_GATHER_SECONDS,
  WISP_LEAST_MANA,
  WISP_MANA_SECONDS,
  WispData,
  WispGift,
  WispService,
} from './wisp.service';
import { SWAP_FULL, SWAP_PRICE, SWAP_SECONDS, SWAP_SHARE, swapsFor } from './swap.data';
import {
  CANDLES_PER_HOUR,
  FOOTNOTES_PER_HOUR,
  MANA_SHARE,
  Place,
  PLACES,
  RARE_SHARE,
  TRIP_SHARE,
  SCRAP_SHARE,
  describeHours,
  leadChance,
} from './wayfaring.data';
import { Trip, WayfaringData, WayfaringService } from './wayfaring.service';
import {
  GIFTS,
  GIFT_SEALS,
  AWAKE,
  DOORS,
  DRAUGHT_LEVEL,
  Gift,
  OMENS,
  TENTH_CIRCLE,
  WAKING_COST,
  WAKING_LEVEL,
} from './waking.data';
import { WakingData, WakingService } from './waking.service';
import { BY_HAND, MILL_SIDE_SPEED, MakerId } from './makers.data';
import { Outfit, OutfitData, OutfitService, kindOf } from './outfit.service';
import { Egg, EggData, EggService, Hatched } from './egg.service';
import { YOUNG_LEARNING, eggChance } from './eggs.data';
import { GardenData, GardenNews, GardenService } from './garden.service';
import { CROSSES, Plant, SEEDS, SEED_LEVEL, plantText } from './garden.data';
import { MomentumData, MomentumService } from './momentum.service';
import { MOMENT_LUCK, MOMENT_SECONDS, Moment, MomentChoice, MomentReward } from './moments.data';
import { MomentData, MomentService } from './moment.service';
import { TitleData, TitleService } from './title.service';
import { TitleState, VISIT_TITLES } from './titles.data';
import { BookState } from './book.data';
import { BookData, BookService } from './book.service';
import { PlayTimeData, PlayTimeService } from './play-time.service';
import { ValleyData, ValleyService } from './valley.service';
import {
  CELLAR_LEVELS,
  GLOVES_SPEED,
  LEVELS_PER_CANDLE,
  LOWEST_XP,
  MAGPIE_FINDS,
  SURE_LEAD_HOURS,
  SealGiftId,
} from './seal-gifts.data';
import { SecretData, SecretService } from './secret.service';
import { shapingSeconds, shapingText } from './shaping.data';
import { ShapingData, ShapingRun, ShapingService } from './shaping.service';
import { SpellData, SpellService } from './spell.service';
import { START_TOTALS, TotalId, Totals, TotalsService, totalOf } from './totals.service';
import { VisitData, VisitService, dayNumber } from './visit.service';
import { DAY_REWARDS, PageSource, REFINING_MINUTES } from './void.data';
import { VoidData, VoidService } from './void.service';

/** The level that opens the second tier of materials. The list of first things to do ends with it. */
export const STARTER_LEVEL = TASKS.find(({ id }) => id === 'gather.log2')!.level;
/** Whoever has finished this chapter is ready for a tool, even without the rest of that list. */
const TOOLS_CHAPTER = 4;
/** Whoever has finished this one, or has rewritten the myth, gets the tools without a wait. */
const LATE_TOOLS_CHAPTER = 9;

/** Why an animated tool stands still. */
export type ToolProblem =
  'resting' | 'place' | 'level' | 'income' | 'full' | 'materials' | 'kept' | 'mana';

/** What is written to local storage. */
interface SaveData {
  /**
   * Goes up when old saves need converting, which save-conversion.ts does. Adding a field doesn't
   * need that: load() uses the start value for anything that an older save doesn't have. SAVE_KEY has
   * to change with it.
   */
  version: 6;
  /** The moment the game had reached, in milliseconds since 1970. */
  savedAt: number;
  amounts: Record<ResourceId, number>;
  owned: Record<UpgradeId, number>;
  empowered: Record<UpgradeId, number>;
  activeTaskId: TaskId | null;
  taskElapsed: number;
  xp: Record<SkillId, number>;
  research: Record<ResearchId, number>;
  crafted: ItemId[];
  qualities: Qualities;
  equipped: Equipped;
  rings: ItemId[];
  improvements: Record<ItemId, number>;
  enchanted: EnchantedItems;
  pushed: Pushed | null;
  words: WrittenItems;
  potions: PotionData;
  totals: Totals;
  chaptersRead: number;
  chaptersFinished: number;
  waking: WakingData;
  activeLoops: number | null;
  untilFull: boolean;
  loopsDone: number;
  queue: QueuedTask[];
  repeatQueue: boolean;
  queuePaused: boolean;
  prestige: PrestigeData;
  wisps: WispData;
  moments: MomentData;
  mastery: MasteryData;
  familiars: FamiliarData;
  perks: PerkData;
  wayfaring: WayfaringData;
  crafting: CraftingData;
  quests: QuestData;
  guilds: GuildData;
  spells: SpellData;
  shaping: ShapingData;
  dreams: DreamData;
  attributes: AttributeData;
  delve: DelveData;
  listening: ListeningData;
  divinity: DivinityData;
  keepsake: KeepsakeData;
  interludes: InterludeData;
  animation: AnimationData;
  apprentice: ApprenticeData;
  outfits: OutfitData;
  garden: GardenData;
  eggs: EggData;
  secrets: SecretData;
  book: BookData;
  valley: ValleyData;
  festivals: FestivalData;
  playTime: PlayTimeData;
  titles: TitleData;
  visits: VisitData;
  void: VoidData;
  /** From before there were quests. */
  requests?: OldRequestData;
  momentum: MomentumData;
  archaeology: ArchaeologyData;
  /** From before there was a journal, a save has none. Then the ranks in it count. */
  journal?: JournalData;
  lore: LoreData;
  storage: StorageData;
  works: WorksData;
  sides: { taskId: TaskId; elapsed: number }[];
  /** Older saves have one side task, in these two instead. */
  sideTaskId?: TaskId | null;
  sideElapsed?: number;
}

/** A task that waits for its turn, and how many loops to do. See isEndless() for null. */
export interface QueuedTask {
  taskId: TaskId;
  loops: number | null;
  /** Whether it ends once the store of what it makes is full. */
  untilFull?: boolean;
}

/** What the first visit of a day brings, besides more speed. */
export interface Visit {
  /** The gift at the end of a week of rewards, in words. */
  gift: string | null;
  /** What this day of the week of rewards brings, in words, if it isn't the gift. */
  reward: string | null;
  /** The title for this many days in a row, the first time that the player gets that far. */
  title: { name: string; rewardText: string } | null;
}

/** What the player gained while they were away. */
export interface AwayReport {
  seconds: number;
  mana: number;
  /** The other resources, the most valuable first. */
  materials: { name: string; gained: number; full: boolean }[];
  /** Whether the player came back to a full mana cistern. */
  manaFull: boolean;
  levels: { name: string; from: number; to: number }[];
  chapters: number;
  /** The names of the familiars that the player found. */
  familiars: string[];
  /** The names of the plants that turned out to be something new. */
  plants: string[];
  /** How many eggs became ready to hatch. */
  eggs: number;
  /** The names of the familiars that came home from a trip. */
  travellers: string[];
  /** Whether a side task was going when the player left. */
  hadSideTask: boolean;
  /** What the player's tools made. */
  tools: { name: string; made: number }[];
  /** How many loads the carts took to the valley. */
  cartLoads: number;
  /** What the active task had no room for, and for how long it waited, if it did. */
  waited: { id: ResourceId; seconds: number } | null;
  /** What today's visit brings, if this is the first one today. */
  visit: Visit | null;
  /** The active task when the player left, if any, and how it went. */
  task: { name: string; stillWorking: boolean; idleSeconds: number } | null;
  /** Whether the game was closed for so long that all the work stopped. */
  hasStopped: boolean;
}

/** How things stood when the player left, to compare with when they come back. */
interface Departure {
  at: number;
  amounts: Record<ResourceId, number>;
  manaMade: number;
  levels: Record<SkillId, LevelProgress>;
  chapters: number;
  familiars: number;
  plants: Plant[];
  readyEggs: number;
  waiting: number;
  task: Task | null;
  hadSideTask: boolean;
}

/** Something that happened, for the log. */
export interface LogEntry {
  text: string;
  /** When, in milliseconds since 1970. The last time, if it happened more than once. */
  at: number;
  /** How many times it has happened. */
  count: number;
}

/** A bonus and what gives it, such as "Herb lore 2". */
export interface BonusSource {
  name: string;
  bonus: Bonus;
}

/** Several of the same thing, bought at once. */
export interface Purchase {
  count: number;
  cost: Amounts;
}

/** The item in each slot, or null if the slot is empty. */
type Equipped = Record<SlotId, ItemId | null>;

/** The enchantment on each item that has one. */
type EnchantedItems = Partial<Record<ItemId, Enchanted>>;

/** The word on an item, and the tier of the runes that it is written in. */
export interface Written {
  id: WordId;
  tier: Tier;
  /** The kind of the fourth rune, which only the god of Names can add. */
  fourth?: FamilyId;
}
/** The same with the word itself, for the screens. */
export interface WordOnItem {
  word: Word;
  tier: Tier;
  fourth?: FamilyId;
}
type WrittenItems = Partial<Record<ItemId, Written>>;

/** The one enchantment that ancient shards push past its limit, and by how many levels. */
export interface Pushed {
  item: ItemId;
  levels: number;
}

const TICK_MS = 100;
const AUTOSAVE_MS = 10_000;
const MAX_LOG_LINES = 200;
/** News that is already on one of this many newest lines counts up there instead of on a new line. */
const SAME_NEWS_LINES = 3;
/** The welcome-back dialog is only for a time away of at least this. The log has shorter ones. */
const REPORT_SECONDS = 60 * 60;
/**
 * After this many milliseconds of adding up a long time away, the page gets a turn. A queue ends a
 * task every few seconds, so days with one take so much work that the page would freeze.
 */
const CATCH_UP_MS = 150;
const QUEUE_PLACES = 3;
/** After this many loops, a task without a limit looks whether something in the queue can start. */
const LOOPS_TO_QUEUE = 10;
/** The buttons that do many things at once come after this many upgrades, or the first rewrite. */
const SHORTCUTS_BOUGHT = 60;
/** One tap never does more than this, so that the page can't freeze. */
const MOST_AT_ONCE = 1_000;
const MAX_DEED_LINES = 3;
/** What a whole week of visits brings: the rare materials of a trip of this many hours... */
const GIFT_HOURS = 24;
/** ...the shards of this many pots from the newest ruin, and some leads. */
const GIFT_POTS = 10;
const GIFT_LEADS = 5;

/** A save from before stores existed gets a cistern that takes at least this long to fill. */
const FIRST_CISTERN_SECONDS = 4 * 3_600;

const START_AMOUNTS = zeroForEach(RESOURCES);
const START_OWNED = zeroForEach(UPGRADES);
const BUILDINGS = BUILDING_LINES.flatMap(({ tiers }) => tiers);
/** With this many gardens, camps or mines, the player sees the work that goes with them. */
const BUILDINGS_FOR_WORK = 5;

/** Only the buildings out of a list of all upgrades. */
const pickBuildings = (counts: Record<UpgradeId, number>): Partial<Record<UpgradeId, number>> =>
  Object.fromEntries(BUILDINGS.map(({ id }) => [id, counts[id]]));
const START_XP = zeroForEach(SKILLS);
const START_RANKS = zeroForEach(RESEARCH);
const isStudied = (id: BonusId): boolean => STUDIED_EFFECTS.some((each) => each === id);
const START_EQUIPPED: Equipped = {
  back: null,
  hand: null,
  head: null,
  body: null,
  feet: null,
  charm: null,
};
const START_IMPROVEMENTS = zeroForEach(ITEMS);
/** What a wisp's part of a candle is called: a quarter, or more if something doubles its gifts. */
const CANDLE_SHARES: Record<number, string> = {
  0.25: 'a quarter of a candle',
  0.5: 'half a candle',
  1: 'a whole candle',
};
/** To look up a task at once. The game does that for every loop. */
const TASK_BY_ID = new Map(TASKS.map((task) => [task.id, task]));
/** The materials of one kind have the same id but for the tier: plant1, plant2 and so on. */
const KIND_OF = new Map(MATERIALS.map((id) => [id, id.replace(/\d+$/, '')]));
const START_LOG = 'A wisp drifts in from the dark…';
/** The scenes that belong to the first morning of a telling. */
const TELLING_SCENES = INTERLUDES.filter(({ id }) => id.startsWith('telling.'));

/** The first seal comes after the Circle of Shadow, so the player's shadow can help by then. */
const SIDE_TASK_NEWS =
  'Your shadow can work without you now, so you can run a second task alongside the first. Tap Side on the Gather tab.';

/** XP that the player gets as a reward, and the mana that makes up for what would be too much of it. */
export interface Lesson {
  skill: SkillId;
  xp: number;
  mana: number;
}

/** Holds all the game's state. Components read the signals and call methods such as buy(). */
@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly saves = inject(SaveService);
  private readonly totals = inject(TotalsService);
  private readonly story = inject(StoryService);
  private readonly prestige = inject(PrestigeService);
  private readonly wisps = inject(WispService);
  private readonly mastery = inject(MasteryService);
  private readonly familiars = inject(FamiliarService);
  private readonly perks = inject(PerkService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly crafting = inject(CraftingService);
  private readonly quests = inject(QuestService);
  private readonly guilds = inject(GuildService);
  private readonly titles = inject(TitleService);
  private readonly visits = inject(VisitService);
  private readonly void = inject(VoidService);
  private readonly momentum = inject(MomentumService);
  private readonly storage = inject(StorageService);
  private readonly works = inject(WorksService);
  private readonly challenges = inject(ChallengeService);
  private readonly celebrations = inject(CelebrationService);
  private readonly feedback = inject(FeedbackService);
  private readonly waking = inject(WakingService);
  private readonly potions = inject(PotionService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly journal = inject(JournalService);
  private readonly chains = inject(QuestChainService);
  private readonly lore = inject(LoreService);
  private readonly moments = inject(MomentService);
  private readonly spells = inject(SpellService);
  private readonly shaping = inject(ShapingService);
  private readonly dreams = inject(DreamService);
  private readonly attributes = inject(AttributeService);
  private readonly delve = inject(DelveService);
  private readonly listening = inject(ListeningService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly interludes = inject(InterludeService);
  private readonly animation = inject(AnimationService);
  private readonly apprentice = inject(ApprenticeService);
  private readonly outfits = inject(OutfitService);
  private readonly garden = inject(GardenService);
  private readonly eggs = inject(EggService);
  private readonly secrets = inject(SecretService);
  private readonly book = inject(BookService);
  private readonly valley = inject(ValleyService);
  private readonly festivals = inject(FestivalService);
  private readonly playTime = inject(PlayTimeService);

  /** Whether anyone has ever had the player's help, or been promised it. */
  readonly hasTakenQuest = computed(() => this.quests.active().length + this.quests.finished() > 0);

  readonly resources = RESOURCES;
  readonly skills = SKILLS;
  readonly upgrades = MAGIC_UPGRADES;
  readonly buildingLines = BUILDING_LINES;
  readonly actions = MAGIC_ACTIONS;
  readonly tasks = TASKS;
  readonly research = RESEARCH;
  readonly slots = SLOTS;
  readonly items = ITEMS;
  readonly enchantments = ENCHANTMENTS;
  readonly words = WORDS;

  // The player starts with nothing, so foraging is the only way to begin.
  readonly amounts = signal(START_AMOUNTS);
  readonly owned = signal(START_OWNED);
  /** How many times the player has empowered each upgrade and building. */
  readonly empowered = signal(START_OWNED);
  readonly activeTaskId = signal<TaskId | null>(null);
  /** The active task's details. Angular works this out again whenever activeTaskId changes. */
  readonly activeTask = computed(() => {
    const id = this.activeTaskId();
    return id ? TASK_BY_ID.get(id)! : null;
  });
  /** The task that ended or was stopped last, to start again with one tap. */
  readonly lastTask = signal<Task | null>(null);
  /** Whether lastTask came from the queue. The rest of it then waits there, at the front. */
  private lastHasRest = false;
  /** How much of the active task's current loop is done, from 0 up to the task's `seconds`. */
  readonly taskElapsed = signal(0);
  /** How many loops the active task should do, or null if there is no limit. */
  private readonly activeLoops = signal<number | null>(null);
  readonly loopsDone = signal(0);
  /** Whether the active task ends once its store is full. */
  readonly untilFull = signal(false);
  /** How many loops the active task still has to do, or null if there is no limit. */
  readonly loopsLeft = computed(() => {
    const loops = this.activeLoops();
    return loops === null ? null : loops - this.loopsDone();
  });
  /**
   * The tasks that start by themselves, one after another. A task that the player starts by hand has
   * no limit, so it would never end. It lets the others go first instead, waits at the end of this
   * list, and carries on when they are done.
   */
  readonly queue = signal<QueuedTask[]>([]);
  /** The tasks that the player has lined up, so without the one that carries on afterwards. */
  readonly linedUp = computed(() => this.queue().filter((entry) => !isEndless(entry)));
  readonly queuePlaces = computed(
    () => QUEUE_PLACES + EXTRA_QUEUE_PLACES[this.challenges.rewardRank('wildLands')],
  );
  /** Whether a task goes back to the end of the queue when it is done. */
  readonly repeatQueue = signal(false);
  /** True after the player stops a task, or starts one by hand while others wait. */
  readonly queuePaused = signal(false);
  /** The next task to start, for the page. */
  readonly nextInQueue = computed(() => this.findNext());
  /** How many tasks can run beside the active one. The first seal gives one, and there is a secret. */
  readonly sidePlaces = computed(
    () =>
      (this.prestige.hasRule('sideTask') ? 1 : 0) +
      (this.waking.thirdSide() ? 1 : 0) +
      (this.prestige.maker() === 'surveyor' ? 1 : 0) +
      this.void.hands(),
  );
  private readonly chosenSideIds = signal<TaskId[]>([]);
  /** The tasks beside the active one. Each waits when it has to. */
  readonly sideTasks = computed(() =>
    this.chosenSideIds()
      .slice(0, this.sidePlaces())
      .map((id) => TASK_BY_ID.get(id)!),
  );
  /** How much of each side task's current loop is done, from 0 up to the task's `seconds`. */
  readonly sideElapsed = signal<Partial<Record<TaskId, number>>>({});
  /** What the last finished loop gave, such as "+1 Herbs" or "failed". */
  readonly lastResult = signal<string | null>(null);

  /** The lowest of the three gathering levels. */
  readonly gatheringLevel = computed(() =>
    Math.min(...FAMILIES.map(({ skill }) => this.levels()[skill].level)),
  );
  /** Which of the first things to do after the tutorial the player has done. */
  readonly starterGoals = computed(() => {
    const { crafted, empowered, helped, researched } = this.totals.totals();
    return {
      empowered: empowered > 0,
      researched: researched > 0,
      helped: helped > 0,
      camp: this.owned().camp1 > 0,
      crafted: crafted > 0,
      level: this.gatheringLevel() >= STARTER_LEVEL,
    };
  });
  /** The seconds of play until the player may notice something small, and what they noticed last. */
  private murmurWait = MURMUR_WAIT;
  private lastMurmur: string | null = null;
  /** What the tools have made since the player left, for the welcome-back dialog. */
  private madeByTools: Amounts = {};
  /** How many loads the carts have taken since the player left. */
  private cartLoads = 0;
  /** How long the player's task has waited for room since they left, for each thing that was full. */
  private waited: Amounts = {};
  /** Total experience in each skill. */
  readonly xp = signal(START_XP);
  /** How many ranks of each research the player has finished. */
  readonly ranks = signal(START_RANKS);
  readonly crafted = signal<ItemId[]>([]);
  /** The items that turned out better than usual. */
  readonly qualities = signal<Qualities>({});
  readonly equipped = signal(START_EQUIPPED);
  /** The rings that the player wears, up to one for each finger. */
  readonly rings = signal<ItemId[]>([]);
  /** How many times each item has been improved. */
  readonly improvements = signal(START_IMPROVEMENTS);
  readonly enchanted = signal<EnchantedItems>({});
  readonly pushed = signal<Pushed | null>(null);
  readonly written = signal<WrittenItems>({});
  /** What has happened since the page opened, the newest first. */
  readonly logEntries = signal<LogEntry[]>([logEntry(START_LOG)]);
  /** Only the texts of the log. */
  readonly log = computed(() => this.logEntries().map(({ text }) => text));

  /** Each skill's level, and how far it is towards the next one. */
  readonly levels = computed(() => {
    const xp = this.xp();
    const cap = this.prestige.levelCap();
    return Object.fromEntries(
      this.skills.map(({ id }) => [id, levelProgress(xp[id], cap)]),
    ) as Record<SkillId, LevelProgress>;
  });
  readonly lowestLevel = computed(() =>
    Math.min(...this.skills.map(({ id }) => this.levels()[id].level)),
  );
  /** The levels of all skills together. */
  readonly totalLevel = computed(() =>
    this.skills.reduce((sum, { id }) => sum + this.levels()[id].level, 0),
  );

  /** What a rewrite looks at. The deeds, circles and challenges only look at the lowest. */
  readonly skillLevels = computed<SkillLevels>(() => ({
    average: this.totalLevel() / this.skills.length,
    lowest: this.lowestLevel(),
  }));

  /** How many seals rewriting the myth now would open. */
  readonly sealsReady = computed(() => this.prestige.sealsReady(this.skillLevels()));
  /** The highest tier that the seals allow. */
  readonly maxTier = this.prestige.maxTier;
  /** Whether there are seals left, so levels can still go higher in a later run. */
  readonly moreSeals = computed(() => this.prestige.nextSeal() !== null);
  /** The XP that every skill has at the start of a run. */
  private readonly startXp = computed(() =>
    xpForLevel(LEVELS_PER_HEAD_START * this.prestige.unlocks().headStart),
  );
  /** The XP that the player has earned in this run. What Head start gave doesn't count. */
  private readonly runXp = computed(() => {
    const start = this.startXp();
    const earned = this.skills.map(({ id }) => Math.max(0, this.xp()[id] - start));
    return earned.reduce((sum, xp) => sum + xp, 0);
  });
  /** What rewriting the myth now would give in folios and footnotes. */
  readonly wordsWaiting = computed(() => this.prestige.shareWords(this.runXp()));
  /** Whether an item is improved and enchanted as far as it goes. Pushing it with shards isn't needed. */
  private isFinished({ id }: Item): boolean {
    const level = this.enchanted()[id]?.level ?? 0;
    return this.improvements()[id] >= MAX_IMPROVEMENTS && level >= this.maxTier();
  }
  /** What the deeds look at on the player's items. */
  private readonly itemState = computed(() => {
    const worn = this.wornInSlots();
    const rings = this.wornRings().map(({ tier }) => tier);
    const enchanted = Object.values(this.enchanted()).map(({ id }) => id);
    return {
      bestImprovement: Math.max(...Object.values(this.improvements())),
      enchantmentKinds: new Set(enchanted).size,
      slotsFilled: worn.length,
      outfitTier: worn.length === this.slots.length ? Math.min(...worn.map(({ tier }) => tier)) : 0,
      wordsWorn: this.workingWords().length,
      newLinesWorn: worn.filter(({ line }) => SPARE_LINES.includes(line)).length,
      finishedItems: worn.filter((item) => this.isFinished(item)).length,
      ringsWorn: rings.length,
      ringTier: rings.length === RING_FINGERS ? Math.min(...rings) : 0,
    };
  });
  /** What the deeds look at. */
  readonly deedState = computed<DeedState>(() => {
    const { rewrites, pathsDone, boosts, studies } = this.prestige;
    const sum = (values: Record<string, number>) =>
      Object.values(values).reduce((total, each) => total + each, 0);
    const { feyDew, amber, roughGems } = this.amounts();
    const rares = [feyDew, amber, roughGems];
    return {
      totals: this.totals.totals(),
      rewrites: rewrites(),
      pathsDone: pathsDone().length,
      makersDone: this.prestige.makersDone().length,
      spellsKnown: this.spells.known().length,
      dreamsBeaten: this.dreams.beaten().length,
      plantsCrossed: this.garden.crosses(),
      eggsHatched: this.eggs.hatched(),
      rareColours: this.eggs.rare().length,
      challengesDone: this.challenges.done().length,
      challengeRanks: this.challenges.total(),
      boostRanks: sum(boosts()),
      studyLevels: sum(studies()),
      lowestLevel: this.lowestLevel(),
      highestLevel: Math.max(...this.skills.map(({ id }) => this.levels()[id].level)),
      mostRare: Math.max(...rares),
      leastRare: Math.min(...rares),
      ...this.itemState(),
      masteryLevels: this.mastery.total(),
      familiars: this.familiars.found().length,
      familiarLevel: this.familiars.highestLevel(),
      notes: this.wayfaring.noteCount(),
      artefacts: this.archaeology.artefactCount(),
      blueprints: this.archaeology.blueprintCount(),
      wonders: this.archaeology.wonders().length,
      sweeps: this.archaeology.sweeps(),
      circles: this.waking.drawn(),
      woken: this.waking.hasWoken() ? 1 : 0,
      stairFloor: this.delve.best(),
      monstersKnown: this.delve.wellKnown(),
      cleanLandings: this.delve.hasCleanLanding() ? 1 : 0,
      stairEnded: this.delve.ending() ? 1 : 0,
      laurels: this.delve.laurels().length,
      voidCalls: this.void.calls(),
      storiesTold: this.chains.finished().length,
      bestWork: Math.max(...Object.values(this.works.levels())),
      craftingLevel: this.crafting.level(),
      journalPages: this.journal.pages().length,
      texts: this.lore.count(),
      festivalFinds: this.festivals.finds().length,
      mastered: this.mastery.countForSpeed(),
      gods: this.divinity.gods().length,
      runSeconds: this.prestige.knowsRunStart() ? this.prestige.runSeconds() : Infinity,
    };
  });
  /** What the titles look at. */
  readonly titleState = computed<TitleState>(() => ({
    ...this.deedState(),
    deeds: this.prestige.deedsDone().length,
    guildLines: this.guilds.lines(),
    mostDays: this.visits.best(),
    endings: this.waking.endings(),
    templeStages: this.listening.finished(),
  }));
  /** What the collection book looks at. */
  readonly bookState = computed<BookState>(() => ({
    ...this.titleState(),
    plants: this.garden.known().length,
    words: this.book.words().length,
    legends: this.book.legends().length,
    pairs: this.prestige.pairsFound().length,
    titles: this.titles.counted(),
    secrets: this.secrets.found().length,
    tellings: this.prestige.tellingsDone().length,
  }));

  readonly canRewrite = computed(() => this.prestige.canRewrite(this.skillLevels()));

  /** How many artefacts the player has from each ruin, in all their books together. */
  private readonly artefactsFrom = computed(() => {
    const copies = this.archaeology.copies();
    return Object.fromEntries(
      RUINS.map(({ id, artefacts }) => [
        id,
        artefacts.reduce((sum, artefact) => sum + (copies[artefact.id] ?? 0), 0),
      ]),
    );
  });
  /** What the player has finished in this book, with what ends when they pass it on now. */
  readonly bookProgress = computed<BookProgress>(() => {
    const start = this.divinity.start();
    const feats = this.canRewrite() ? this.prestige.finishingFeats(this.lowestLevel()) : 0;
    return {
      woken: this.waking.woken(),
      dreams: this.dreams.beatenNow().length,
      feats: this.divinity.feats() + feats,
      ruins: grown(this.artefactsFrom(), start.ruins),
      guilds: grown(this.guilds.lines(), start.guilds),
    };
  });

  /** On how many items the same word works at a time. */
  readonly wordUses = computed(
    () =>
      (this.perks.has('doubleMeaning') ? MORE_WORD_USES : WORD_USES) +
      (this.prestige.path() === 'enchanter' ? 1 : 0) +
      (this.divinity.hasGift('blottingPaper') ? 1 : 0),
  );

  /**
   * The words on the items that the player wears, the best first. The same word works only so many
   * times, so a copy that is too many is left out.
   */
  readonly workingWords = computed<(WordOnItem & { item: Item })[]>(() => {
    const uses = this.wordUses();
    const worn = this.items
      .filter((item) => item.slot !== 'finger' && this.isEquipped(item))
      .flatMap((item) => {
        const written = this.wordOn(item);
        return written ? [{ item, ...written }] : [];
      })
      .sort((a, b) => b.tier - a.tier);
    return worn.filter(
      ({ word }, index) => worn.slice(0, index).filter((each) => each.word === word).length < uses,
    );
  });

  /** The bonuses from finished research, equipped items, their enchantments and their words. They add together. */
  readonly bonusSources = computed<BonusSource[]>(() => {
    const strength = this.prestige.effects().equipment;
    const research = this.research
      // What research does for potions, words, candles and familiars goes through the prestige effects.
      .filter(({ id, bonus }) => this.ranks()[id] > 0 && !isStudied(bonus.id))
      .map((each) => ({
        name: `${each.name} ${this.ranks()[each.id]}`,
        bonus: this.researchBonus(each),
      }));
    const items = this.items
      .filter((item) => this.isEquipped(item))
      .flatMap((item) => {
        const name = this.itemName(item);
        const sources = [{ name, bonus: this.itemBonus(item) }];
        const second = this.itemSecondBonus(item);
        if (second) sources.push({ name, bonus: second });
        const extra = this.enchantmentBonus(item);
        if (extra) {
          sources.push({
            name: `${this.enchantmentName(item)} on ${this.shortName(item)}`,
            bonus: extra,
          });
        }
        for (const { word, tier, fourth } of this.workingWords().filter(
          (each) => each.item === item,
        )) {
          for (const bonus of this.wordBonuses(word, tier, fourth)) {
            sources.push({ name: `${word.name} on ${this.shortName(item)}`, bonus });
          }
        }
        return sources;
      })
      .map(({ name, bonus }) => ({ name, bonus: { ...bonus, amount: bonus.amount * strength } }));
    return [...research, ...items];
  });

  /** How many buildings the player owns. */
  private readonly buildingCount = computed(() =>
    BUILDINGS.reduce((sum, { id }) => sum + this.owned()[id], 0),
  );
  /** What the buildings do for the task speed of a Builder, and with the god of Bones. Both add up. */
  readonly buildingSpeed = computed(() => {
    const share = Math.floor(this.buildingCount() / BUILDINGS_PER_PERCENT) / 100;
    const builder = this.prestige.path() === 'forester' ? MOST_BUILDING_SPEED : 0;
    const bones = this.divinity.has('bones') ? STRONG_WALLS : 0;
    return 1 + Math.min(share, builder) + Math.min(share, bones);
  });

  /**
   * What each kind of output is multiplied by: 1 plus the bonuses from finished research,
   * equipped items and their enchantments. The boosts from glyphs and the player's path then
   * multiply that sum, so they stay useful however large it gets. Angular works this out again only when one of those changes.
   */
  readonly multipliers = computed(() => {
    const totals: Record<BonusId, number> = {
      magic: 1,
      herbalism: 1,
      buildings: 1,
      taskSpeed: 1,
      xp: 1,
      rareFinds: 1,
      gathering: 1,
      foraging: 1,
      woodcutting: 1,
      mining: 1,
      refining: 1,
      processing: 1,
      alchemy: 1,
      runecrafting: 1,
      refineSuccess: 1,
      steadiness: 1,
      itemDiscount: 1,
      researchDiscount: 1,
      storage: 1,
      attributes: 1,
      toolUpkeep: 1,
      trips: 1,
      digLuck: 1,
      potions: 1,
      words: 1,
      candles: 1,
      learning: 1,
    };
    for (const { bonus } of this.bonusSources()) totals[bonus.id] += bonus.amount;
    for (const ring of this.wornRings()) {
      if (ring.drawback) totals[ring.drawback.id] *= 1 + ring.drawback.amount;
    }
    const boosts = this.prestige.multipliers();
    totals.xp *= boosts.insight;
    totals.taskSpeed *= boosts.haste;
    totals.magic *= boosts.resonance;
    totals.herbalism *= boosts.resonance;
    totals.buildings *= boosts.resonance;
    const effects = this.prestige.effects();
    totals.xp *= effects.xp;
    totals.rareFinds *= effects.rareFinds;
    totals.taskSpeed *= effects.taskSpeed;
    totals.xp *= this.mastery.xpBonus();
    totals.taskSpeed *= this.mastery.speedBonus();
    totals.taskSpeed *= this.buildingSpeed();
    totals.magic *= effects.magic;
    totals.herbalism *= effects.herbalism;
    totals.buildings *= effects.buildings;
    const works = this.works.levels();
    for (const { id, bonus } of WORKS) totals[bonus.id] *= 1 + bonus.amount * works[id];
    return totals;
  });

  /** How much more every store holds with research, enchantments and the Full shelves perk. */
  readonly spaceBonus = computed(
    () =>
      this.multipliers().storage *
      (this.perks.has('fullShelves') ? SHELF_SPACE : 1) *
      (this.divinity.has('hearth') ? DEEP_SHELVES : 1) *
      (this.keepsake.has('pocket') ? POCKET_SPACE : 1) *
      this.void.space(),
  );
  /**
   * The most of each resource that fits. Nothing that the player makes, finds or is given goes over
   * this. They only have more after it has gone down, such as when a ward ends, and they keep that.
   */
  readonly caps = computed(() => {
    const spaces = Object.fromEntries(
      STORES.map((store) => [store.id, this.space(store)]),
    ) as Record<StoreId, number>;
    const kept = this.resources.filter(({ isKept }) => isKept).map(({ id }) => id);
    return Object.fromEntries(
      PLACES_FOR.map(({ id, store, material }) => {
        if (kept.includes(id)) return [id, Infinity];
        const mastery = material ? this.mastery.level(material) : 0;
        return [id, Math.floor(spaces[store] * (1 + SPACE_PER_MASTERY * mastery))];
      }),
    ) as Record<ResourceId, number>;
  });

  /** How much of each resource the player's upgrades and buildings produce each second. */
  private readonly upgradeRates = computed(() => {
    const rates: Amounts = {};
    for (const upgrade of UPGRADES) {
      const owned = this.owned()[upgrade.id];
      if (owned === 0) continue;
      rates[upgrade.produces] = (rates[upgrade.produces] ?? 0) + this.output(upgrade) * owned;
    }
    return rates;
  });

  /** What came out of the last egg, in words. */
  readonly lastHatched = signal<(Hatched & { title: string; reward: string }) | null>(null);
  /** What the last familiar brought home, to show on the Familiars screen. */
  readonly lastTrip = signal<{
    name: string;
    finds: string;
    /** The lead or the scrap of map that it found as well, in a sentence. */
    extra: string | null;
    note: string | null;
  } | null>(null);

  /** The dig that the player is busy with, or the last one. */
  readonly dig = this.archaeology.dig;
  /** What the last dig, or the crew, brought home, to show on the Dig screen. */
  readonly lastHaul = signal<{ haul: Haul; materials: string; byCrew: boolean } | null>(null);

  /** When the game last saved, in milliseconds since 1970. */
  readonly lastSaved = signal<number | null>(null);
  readonly saveFailed = signal(false);

  /** What to tell the player after a while away, until they close it. */
  readonly awayReport = signal<AwayReport | null>(null);
  /** How far the game is with adding up a long time away: the seconds in all, and those left. */
  readonly catchUp = signal<{ seconds: number; left: number } | null>(null);
  /** The time that the game is adding up, if that takes more than one tick. */
  private unfinished: {
    /** What the clock said when it started. */
    now: number;
    steps: Generator<number>;
    wasForaging: boolean;
  } | null = null;
  /** Set while the player is away. */
  private departure: Departure | null = null;
  /** How long there has been nothing to do since the active task ended. */
  private idleSeconds = 0;
  /** The full store that the player has been told about, until it has room again. */
  private toldFull: ResourceId | null = null;
  /** Whether the work stopped because the game was closed for too long. */
  private hasStopped = false;

  /** The moment the game has been played up to. */
  private lastTick = Date.now();
  /** How many finished chapters the log has mentioned. */
  private chaptersLogged = 0;
  /** How many pages of the research journal the log has mentioned. */
  private journalLogged = 0;
  /** The lost texts outside the ruins that the player has heard about. */
  private straysLogged: StrayText[] = [];
  /** The loops that finish now belong to a step of this many seconds, for the race. */
  private stepSeconds = 0;
  /** How fast the work goes in this step: slower while the game is closed. */
  private workSpeed = 1;
  /** Whether the player's path had come to its turn when the game last looked. */
  private turnSeen = false;
  /** How many seals were ready when the game last looked. */
  private sealsSeen = 0;
  /** The Crafting level when the game last looked. */
  private craftingSeen = 1;
  /** True inside advance(). Then everything writes in one copy of the amounts: see changeAmounts(). */
  private isAdvancing = false;
  private draft: Record<ResourceId, number> | null = null;
  /** True while the game catches up on time that the player didn't see. */
  private catchingUp = false;
  /** How many times another game has taken the place of this one, such as from a backup. */
  readonly loads = signal(0);

  constructor() {
    this.potions.alchemyLevel = computed(() => this.levels().alchemy.level);
    this.attributes.seals = this.prestige.seals;
    this.attributes.worn = computed(() => {
      const points = { might: 0, grit: 0, wits: 0, will: 0, grace: 0 };
      for (const item of this.fightClothes()) {
        const id = ATTRIBUTE_OF[item.line];
        if (id)
          points[id] +=
            Math.ceil(POINTS_PER_TIER * this.strengthInFight(item)) * this.depthOf(item);
      }
      return points;
    });
    this.attributes.others = computed(() =>
      [
        ...(this.delve.isThere() && this.delve.isBare() ? [] : this.workingWords()).map(
          ({ word }) => word,
        ),
        ...this.waking.effectSources(),
      ].flatMap(({ name }) => (ATTRIBUTE_FROM[name] ? [{ name, id: ATTRIBUTE_FROM[name] }] : [])),
    );
    this.attributes.wornStrength = computed(() => {
      const sum = this.fightClothes().reduce(
        (total, item) => total + this.strengthInFight(item),
        0,
      );
      return (TIER_STRENGTH * sum) / this.slots.length;
    });
    this.prestige.research = computed(() =>
      this.research
        .filter(({ id, bonus }) => this.ranks()[id] > 0 && isStudied(bonus.id))
        .map((each) => ({
          name: `${each.name} ${this.ranks()[each.id]}`,
          effects: { [each.bonus.id]: 1 + this.researchBonus(each).amount },
        })),
    );
    this.animation.research = computed(() => this.multipliers().toolUpkeep - 1);
    this.load();

    const ticker = setInterval(() => this.tick(), TICK_MS);
    // A tab in the background has saved already, and must not get in the way of one that is in use.
    const autosave = setInterval(() => {
      if (document.visibilityState === 'visible') this.save();
    }, AUTOSAVE_MS);
    // Runs when the player closes the page or switches away from it. Phones often close a page in
    // the background without warning, so this is the last safe moment to save.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        this.save();
        this.saves.stopPlaying();
        this.leave();
      } else {
        this.playHere();
        this.tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    // Two windows can be in view at once. The one that the player turns to goes on from the other.
    const playHere = () => this.playHere();
    const onBlur = () => this.save();
    window.addEventListener('focus', playHere);
    window.addEventListener('blur', onBlur);
    document.addEventListener('pointerdown', playHere, { capture: true });
    if (document.visibilityState === 'visible') this.saves.play();

    inject(DestroyRef).onDestroy(() => {
      clearInterval(ticker);
      clearInterval(autosave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', playHere);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerdown', playHere, { capture: true });
      this.saves.stopPlaying();
    });
  }

  /** What the player wears, without the rings. */
  private readonly wornInSlots = computed(() =>
    this.items.filter((item) => item.slot !== 'finger' && this.isEquipped(item)),
  );
  /** An outfit, and what the player has on where it has nothing. */
  clothesFor(outfit: Outfit | null): Item[] {
    const chosen = outfit ? this.outfitItems(outfit) : [];
    const isIn = (slot: SlotId) => (item: Item) => item.slot === slot;
    return this.slots.flatMap(
      ({ id }) => chosen.find(isIn(id)) ?? this.wornInSlots().find(isIn(id)) ?? [],
    );
  }
  /** What counts for the attributes: on the Long Stair, that is the outfit for it, or nothing at all. */
  private readonly fightClothes = computed(() => {
    if (!this.delve.isThere()) return this.wornInSlots();
    return this.delve.isBare() ? [] : this.clothesFor(this.outfits.forStair());
  });
  /** How much more an item adds to its attribute with an enchantment for that. */
  private depthOf(item: Item): number {
    // Look at the kind first: how strong the other enchantments are depends on the attributes.
    if (this.enchanted()[item.id]?.id !== 'depth') return 1;
    return 1 + this.enchantmentBonus(item)!.amount;
  }
  /** What an item is worth on the Long Stair: its tier, and more for a better quality. */
  private strengthInFight(item: Item): number {
    return item.tier * (this.itemQuality(item)?.strength ?? 1);
  }

  /** Everything that a save holds. */
  private saveData(): SaveData {
    return {
      version: 6,
      savedAt: this.lastTick,
      amounts: this.amounts(),
      owned: this.owned(),
      empowered: this.empowered(),
      activeTaskId: this.activeTaskId(),
      taskElapsed: this.taskElapsed(),
      xp: this.xp(),
      research: this.ranks(),
      crafted: this.crafted(),
      qualities: this.qualities(),
      equipped: this.equipped(),
      rings: this.rings(),
      improvements: this.improvements(),
      enchanted: this.enchanted(),
      pushed: this.pushed(),
      words: this.written(),
      potions: this.potions.save(),
      totals: this.totals.totals(),
      chaptersRead: this.story.read(),
      chaptersFinished: this.story.finished(),
      waking: this.waking.save(),
      activeLoops: this.activeLoops(),
      untilFull: this.untilFull(),
      loopsDone: this.loopsDone(),
      queue: this.queue(),
      repeatQueue: this.repeatQueue(),
      queuePaused: this.queuePaused(),
      prestige: this.prestige.save(),
      wisps: this.wisps.save(),
      moments: this.moments.save(),
      mastery: this.mastery.save(),
      familiars: this.familiars.save(),
      perks: this.perks.save(),
      wayfaring: this.wayfaring.save(),
      crafting: this.crafting.save(),
      archaeology: this.archaeology.save(),
      journal: this.journal.save(),
      lore: this.lore.save(),
      storage: this.storage.save(),
      works: this.works.save(),
      quests: this.quests.save(),
      guilds: this.guilds.save(),
      titles: this.titles.save(),
      visits: this.visits.save(),
      void: this.void.save(),
      momentum: this.momentum.left(),
      spells: this.spells.save(),
      shaping: this.shaping.save(),
      dreams: this.dreams.save(),
      attributes: this.attributes.save(),
      delve: this.delve.save(),
      listening: this.listening.save(),
      divinity: this.divinity.save(),
      keepsake: this.keepsake.save(),
      interludes: this.interludes.save(),
      animation: this.animation.save(),
      apprentice: this.apprentice.save(),
      outfits: this.outfits.save(),
      garden: this.garden.save(),
      eggs: this.eggs.save(),
      secrets: this.secrets.save(),
      book: this.book.save(),
      valley: this.valley.save(),
      festivals: this.festivals.save(),
      playTime: this.playTime.save(),
      sides: this.chosenSideIds().map((taskId) => ({
        taskId,
        elapsed: this.sideElapsed()[taskId] ?? 0,
      })),
    };
  }

  save(): void {
    if (this.followOtherTab() || this.saves.isPlayedElsewhere()) return;
    // Half of a time away is no good to anyone. If the player closes the page now, the last save is
    // still there, and the game starts again from that.
    if (this.unfinished) return;
    const saved = this.saves.save(this.saveData());
    this.saveFailed.set(!saved);
    if (saved) this.lastSaved.set(Date.now());
    if (document.visibilityState === 'visible') this.saves.play();
  }

  /** The player has turned to this window, so from now on this is the one that saves. */
  private playHere(): void {
    this.followOtherTab();
    this.saves.play();
  }

  /**
   * Goes on from where another tab got to, if the player has played there since. Without this, an old
   * tab would write its own older game over the newer one. Returns whether it did.
   */
  private followOtherTab(): boolean {
    if (!this.saves.isChangedElsewhere()) return false;
    this.clear();
    this.load();
    this.addLog('You played in another tab, so this one has caught up with it.');
    return true;
  }

  /** The whole game as text, for the player to keep in a file. */
  backup(): string {
    this.save();
    return JSON.stringify(this.saveData());
  }

  /**
   * Replaces the game with one from a backup or an earlier copy, and puts the old one aside. Returns
   * false, and changes nothing, if it isn't one.
   */
  restore(text: string): boolean {
    const data = parseBackup(text);
    if (!data) return false;
    this.save();
    this.saves.putAside();
    if (!this.saves.save(data)) return false;
    this.clear();
    this.load();
    return true;
  }

  /** Starts a new game. The old one is put aside with the earlier copies. */
  reset(): void {
    if (this.saves.isChangedElsewhere())
      this.saves.load(); // or save() would bring that game back
    else this.save();
    this.saves.putAside();
    this.clear();
    this.save();
  }

  /**
   * Ends the run, collects what it was worth, and starts the next one on a path, with a challenge, or
   * neither. One of Linnet's tellings takes the place of all of those.
   */
  rewrite(
    path: PathId | null = null,
    challenge: ChallengeId | null = null,
    heirloom: ItemId | null = null,
    maker: MakerId | null = null,
    telling: string | null = null,
  ): void {
    if (!this.canRewrite()) return;
    const toldLinnets = this.prestige.currentTelling();
    const pagesBefore = this.prestige.tellingsDone().length;
    const told = this.prestige.currentMaker();
    const makersBefore = this.prestige.makersDone().length;

    const sealsBefore = this.prestige.seals();
    const glyphs = this.prestige.glyphsWaiting();
    const { folios, footnotes } = this.wordsWaiting();
    const tried = this.prestige.currentChallenge();
    const ranksBefore = this.challenges.total();
    const wisdomBefore = this.perks.wisdom();
    const challengeReward = tried ? this.challenges.rewardText(tried, tried.rank) : '';
    this.prestige.collect(this.skillLevels(), this.runXp());
    this.totals.count('rewritten');
    this.prestige.pickPath(path);
    this.prestige.pickChallenge(challenge);
    this.prestige.pickMaker(maker);
    if (telling) this.prestige.pickTelling(telling);
    const keep = this.pickKept(heirloom);
    const keepSafe = this.pickSafe();
    const keepMarked = this.pickMarked();
    this.startTelling();
    const hasPage = this.void.rewrite(dayNumber(Date.now()));
    keep();
    keepSafe();
    keepMarked();
    const opened = this.prestige.seals() - sealsBefore;
    const gained = [
      countOf(glyphs, 'glyph'),
      countOf(folios, 'folio'),
      countOf(footnotes, 'footnote'),
    ];
    if (opened > 0) gained.push(opened === 1 ? 'a seal' : `${opened} seals`);
    const gains = `${gained.slice(0, -1).join(', ')} and ${gained.at(-1)}`;
    this.addLog(`You rewrite the myth and gain ${gains}.`);
    if (hasPage) this.addLog('A page has come loose from one of the almanacs.');
    this.celebrate('rewrite', 'You rewrite the myth', `You gain ${gains}.`, true);
    if (tried && this.challenges.total() > ranksBefore) {
      const title = `${tried.name}: rank ${tried.rank} done`;
      const wisdom = this.perks.wisdom();
      const more = wisdom > wisdomBefore ? ` You have ${wisdom} wisdom to spend on perks.` : '';
      this.addLog(`${title}. ${challengeReward}.${more}`);
      this.celebrate('challenge', title, `${challengeReward}.${more}`, true);
    }
    if (told && this.prestige.makersDone().length > makersBefore) {
      const title = `A last page for ${inText(told.name)}`;
      this.addLog(`${title}. ${told.rewardText}. Read it under Lost texts on the Story tab.`);
      this.celebrate('maker', title, `${told.rewardText}. Read it on the Story tab.`, true);
    }
    if (toldLinnets && this.prestige.tellingsDone().length > pagesBefore) {
      const title = 'A page in Linnet’s book';
      this.addLog(`${title}: ${toldLinnets.name}. Read it under Linnet on the Story tab.`);
      this.celebrate('telling', title, `${toldLinnets.name}. Read it on the Story tab.`, true);
    }
    // In a later book the player has had both of those from the start.
    if (!this.divinity.isLater()) {
      if (sealsBefore === 0 && this.sidePlaces() > 0) this.tellOfSideTask();
      if (sealsBefore === 0 && opened > 0) this.tellOfStick();
      if (opened > 0) this.tellOfApprentice(sealsBefore === 0);
    } else if (opened > 0) {
      const title = opened === 1 ? 'The seal has a gift for you' : 'The seals have gifts for you';
      const text = 'Choose one under Lodge on the Story tab.';
      this.addLog(`${title}. ${text}`);
      this.celebrate('sealGift', title, text, true);
    }
    const mornings = TELLING_SCENES.map(({ id }) => id);
    this.tellOfScenes(this.interludes.notice(this.story.finished(), this.totalLevel(), mornings));
    this.save();
  }

  /**
   * Remembers part of the store with the bookmark in it, and returns a function that puts it in the new
   * one. That leaves half of it empty, because nobody learns anything from a task with no room.
   */
  private pickMarked(): () => void {
    const { store } = this.perks.settings();
    if (!store || !this.perks.has('bookmark')) return () => {};
    const ids = this.resources.filter(({ group }) => group === store).map(({ id }) => id);
    const before = this.amounts();
    return () => {
      const caps = this.caps();
      const now = this.amounts();
      const kept: Amounts = {};
      for (const id of ids) {
        const part = Math.min(before[id] * BOOKMARK_SHARE, caps[id] * BOOKMARK_MOST);
        const more = Math.floor(part) - now[id];
        if (more > 0) kept[id] = more;
      }
      this.add(kept);
    };
  }

  /** Clears the run, and tells everything that goes by tellings that a new one starts. */
  private startTelling(): void {
    this.clearRun();
    this.shaping.startTelling();
    this.attributes.startTelling();
    this.delve.leave();
    this.dreams.leave();
    this.quests.startTelling();
    this.guilds.startTelling();
    this.festivals.startTelling();
    this.apprentice.startTelling();
    this.outfits.startTelling();
    this.keepsake.startTelling();
    this.listening.startTelling();
    this.perks.canForget.set(true);
  }

  /**
   * Passes the book on, once the player has performed the Waking in it. It goes back to the day that
   * they found it, and they begin again there. The god that they were in this book takes a seat in the
   * lodge, and is as strong as what they finished. How the game was before goes with the earlier copies.
   */
  passOn(seat: SeatId | null = null, name = ''): void {
    if (!this.waking.woken()) return;
    this.save();
    if (!this.waking.woken()) return; // the save came from another tab, which has done it already
    this.saves.putAside();

    const chapters = this.story.finished();
    const score = scoreOf(this.bookProgress());
    if (this.canRewrite()) {
      this.prestige.collect(this.skillLevels(), this.runXp());
      this.totals.count('rewritten');
    }
    this.divinity.passOn(
      { name: name.trim(), score, seat },
      {
        mana: this.totals.totals().mana,
        valley: this.valley.spent(),
        dreams: this.dreams.wins(),
        ruins: this.artefactsFrom(),
        guilds: this.guilds.lines(),
      },
    );
    this.prestige.startBook();
    this.waking.startBook();
    this.story.load(chapters); // the Waking is to do again, but its chapters are written
    const { shards } = this.amounts();
    this.startTelling();
    if (this.void.rewrite(dayNumber(Date.now()))) {
      this.addLog('A page has come loose from one of the almanacs.');
    }
    this.void.keepsafe.set(null); // a new book can't hold equipment of that tier yet
    this.keepsake.startBook();
    this.attributes.startBook();
    this.add({ shards });
    const text = `Your pantheon has ${countOf(this.divinity.gods().length, 'god')} now.`;
    this.addLog(
      `You leave the book in the crate of almanacs, on the day you found it, and begin again. ${text}`,
    );
    this.celebrate('book', 'You pass the book on', text, true);
    this.save();
  }

  /** Gives a seat in the lodge to a self from before there were seats. */
  takeSeat(seat: SeatId, name: string): void {
    if (!this.divinity.takeSeat(seat, name.trim())) return;
    this.divinity.drawGifts(this.prestige.seals());
    this.addLog('One of your older selves takes a seat in the lodge.');
    this.save();
  }

  /** Takes one of the gifts that a seal has brought. If another seal still has one, that comes next. */
  chooseGift(id: SealGiftId, name: string, gives: string): void {
    if (!this.divinity.chooseGift(id)) return;
    this.divinity.drawGifts(this.prestige.seals());
    this.feedback.gained(name);
    this.addLog(`A gift from a seal: ${name}. ${gives}.`);
    this.save();
  }

  /** How many times the player may have worked on the keepsake by now: once for each seal, for good. */
  readonly keepsakeSteps = computed(() =>
    this.waking.hasWoken() ? MOST_STEPS : Math.min(this.prestige.seals(), MOST_STEPS),
  );
  /** What working on the keepsake costs, or null while there is nothing to do on it. */
  readonly keepsakeCost = computed(() => {
    const steps = this.keepsake.steps();
    return steps < this.keepsakeSteps() ? stepCost(steps) : null;
  });

  /** Works on the keepsake with some of the best materials, which makes it stronger. */
  workOnKeepsake(): void {
    const cost = this.keepsakeCost();
    if (!cost || !this.pay(cost)) return;
    this.keepsake.workOn();
    this.feedback.gained('Stronger');
    this.addLog(`You work on ${this.keepsake.called()}. All your work gets a little better.`);
    this.save();
  }

  /**
   * Ends the shaping that the player is busy with, and gives them what it's worth. Returns how it
   * went, or null if there was none.
   */
  settleShaping(): ShapingRun | null {
    const run = this.shaping.settle();
    if (!run || run.rounds === 0) return run;
    const { shaping, rounds } = run;
    const time = formatTime(shapingSeconds(rounds));
    this.addLog(
      `You shape your mana into ${shaping.name}: ${shapingText(shaping, rounds, this.shaping.strength())} for ${time}.`,
    );
    this.save();
    return run;
  }

  /** Gives the keepsake a form. `text` says what it is now, for the log. */
  shapeKeepsake(form: FormId, text: string): void {
    if (!this.keepsake.shape(form)) return;
    this.feedback.gained(text);
    this.addLog(`You make ${text} out of ${this.keepsake.called()}.`);
    this.save();
  }

  /** Puts one of the marks on offer on the keepsake. */
  markKeepsake(id: MarkId, name: string, gives: string): void {
    if (!this.keepsake.choose(id)) return;
    this.feedback.gained(name);
    this.addLog(`A new mark on ${this.keepsake.called()}: ${name}. ${gives}.`);
    this.save();
  }

  /** The gods whose sign isn't on the keepsake yet. */
  readonly newSigns = computed<SeatId[]>(() =>
    this.keepsake.form()
      ? this.divinity.joined().filter((seat) => !this.keepsake.signs().includes(seat))
      : [],
  );
  /** What the next sign costs, or null while no god has one for the player. */
  readonly signCost = computed(() =>
    this.newSigns().length > 0 ? signCost(this.keepsake.signs().length) : null,
  );

  /** Puts the sign of a god on the keepsake, which makes everything faster and adds its power. */
  addSign(seat: SeatId, name: string, gives: string): void {
    const cost = this.signCost();
    if (!cost || !this.newSigns().includes(seat) || !this.pay(cost)) return;
    this.keepsake.addSign(seat);
    this.feedback.gained(name);
    this.addLog(`${name} is on ${this.keepsake.called()} now. ${gives}.`);
    this.save();
  }

  /** Takes the marks off the keepsake, so that the player can choose them again. */
  clearKeepsakeMarks(): void {
    if (!this.keepsake.clearMarks()) return;
    this.addLog(`You rub the marks off ${this.keepsake.called()}, to choose them again.`);
    this.save();
  }

  /** Brings a wisp for a quest that the player has just finished, if they have the gift for that. */
  thankWithWisp(): void {
    if (!this.divinity.hasGift('openDoor') || !this.wisps.hasRoom()) return;
    this.wisps.call();
    this.addLog('A wandering wisp comes in through the open door.');
  }

  /** Tells the player that they can do two things at once now. */
  private tellOfSideTask(): void {
    this.addLog(SIDE_TASK_NEWS);
    this.celebrate('side', 'Two tasks at once', SIDE_TASK_NEWS, true);
  }

  /** Tells the player about the two pairs of hands from the void. */
  tellOfHands(): void {
    const text = 'You can run two more tasks alongside your own now. Tap Side on the Gather tab.';
    this.addLog(text);
    this.celebrate('side', 'Two more pairs of hands', text, true);
  }

  /** Tells the player that the burnt stick from the first circle has stayed. */
  private tellOfStick(): void {
    const text = 'You can’t explain why it hasn’t gone. See Keepsake on the Character tab.';
    this.addLog(`The burnt stick from your first circle is still here. ${text}`);
    this.celebrate('keepsake', 'The burnt stick is still here', text, true);
  }

  /** Tells the player that the apprentice is there, or can do another job. */
  private tellOfApprentice(isFirst: boolean): void {
    const where = 'See Apprentice on the Research tab.';
    const text = isFirst
      ? `You have an apprentice now, who can do some of the buying for you. ${where}`
      : `Your apprentice can do another job now. ${where}`;
    this.addLog(text);
    if (isFirst) this.celebrate('apprentice', 'You have an apprentice', text, true);
  }

  /** Whether the Circle of Doors has a way out that nobody has told the player about. */
  readonly hasDraught = computed(
    () =>
      this.waking.drawn() > DOORS &&
      !this.waking.thirdSide() &&
      (OMENS[this.waking.omens() - 1]?.level ?? 0) >= DRAUGHT_LEVEL,
  );

  /** The secret: one of the player's selves stays behind and works on a third task. */
  leaveByThirdSide(): void {
    if (!this.hasDraught()) return;
    this.waking.thirdSide.set(true);
    const text = 'One of you stays behind to work, so you can run a third task at the same time.';
    this.addLog(`You leave the Circle of Doors by the third side. ${text}`);
    this.celebrate('third', 'You leave by the third side', text, true);
    this.save();
  }

  /** Chooses how the player's path goes on from halfway. */
  takeTurn(index: 0 | 1): void {
    if (!this.prestige.canTurn(this.lowestLevel())) return;
    this.prestige.turn.set(index);
    const { name, text } = this.prestige.currentPath()!.turns[index];
    this.feedback.gained(name);
    this.addLog(`You choose ${name}. ${text}.`);
    this.save();
  }

  /** Changes to the other way where the path has split, with the perk Second thoughts. */
  changeTurn(): void {
    if (!this.prestige.canChangeTurn()) return;
    const index = this.prestige.turn() === 0 ? 1 : 0;
    this.prestige.turn.set(index);
    this.prestige.turnChanged.set(true);
    const { name, text } = this.prestige.currentPath()!.turns[index];
    this.feedback.gained(name);
    this.addLog(`You go back to where your path splits, and choose ${name}. ${text}.`);
    this.save();
  }

  /** Takes one of the new perks that are free. */
  choosePerk(id: PerkId): void {
    if (!this.perks.choose(id)) return;
    const { name, description } = PERKS.find((perk) => perk.id === id)!;
    this.feedback.gained(name);
    this.addLog(`You learn ${name}. ${description}.`);
    this.save();
  }

  /** Takes both ways where the player's path splits, for whoever has that from the lodge. */
  private takeBothTurns(): void {
    this.prestige.turn.set(0);
    const [left, right] = this.prestige.currentTurns();
    const text = `${left.name}: ${left.text}. ${right.name}: ${right.text}.`;
    this.addLog(`Your path splits, and you go both ways. ${text}`);
    this.celebrate('turn', 'Your path goes both ways', text, true);
  }

  /** Remembers what perks and gods keep through a rewrite. Returns a function that gives it back. */
  private pickKept(heirloom: ItemId | null): () => void {
    const item = this.items.find((each) => each.id === heirloom && this.isCrafted(each));
    const improvements = item ? this.improvements()[item.id] : 0;
    const quality = item && this.qualities()[item.id];
    const enchanted = item && this.enchanted()[item.id];
    const written = item && this.written()[item.id];
    const activeId = this.activeTaskId();
    const active = activeId ? [queued(activeId, this.loopsLeft(), this.untilFull())] : [];
    const queue = [...active, ...this.queue()];
    const repeat = this.repeatQueue();
    const sideIds = this.chosenSideIds();
    const tools = this.animation.tools();
    const { shards } = this.amounts();
    const owned = this.owned();
    const empowered = this.empowered();
    const stores = this.storage.levels();

    return () => {
      if (this.divinity.has('bones')) {
        this.owned.update((all) => ({ ...all, ...pickBuildings(owned) }));
        this.empowered.update((all) => ({ ...all, ...pickBuildings(empowered) }));
        this.storage.raiseTo(stores);
      }
      this.add({ shards });
      if (item && this.perks.has('heirloom')) {
        this.crafted.set([item.id]);
        if (quality) this.qualities.set({ [item.id]: quality });
        this.putOn(item);
        this.improvements.update((all) => ({
          ...all,
          [item.id]: Math.min(improvements, this.maxImprovements()),
        }));
        if (enchanted) this.enchanted.set({ [item.id]: enchanted });
        if (written) this.written.set({ [item.id]: written });
      }
      if (this.perks.has('standingOrders')) {
        this.queue.set(this.tidyQueue(queue)); // the active task has a place too
        this.repeatQueue.set(repeat);
        this.chosenSideIds.set(sideIds);
        this.animation.tools.set(tools);
      }
      if (this.perks.has('fullShelves')) {
        const known = MATERIALS.filter((id) => this.mastery.level(id) >= SHELF_MASTERY);
        this.add(Object.fromEntries(known.map((id) => [id, SHELF_AMOUNT])));
      }
      if (this.keepsake.has('satchel')) this.receive(SATCHEL);
      if (this.keepsake.signs().includes('breath')) this.receive({ mana: this.caps().mana });
    };
  }

  /** Sets everything back to how a new game starts, for ever. */
  private clear(): void {
    this.loads.update((loads) => loads + 1);
    this.void.load(null);
    this.divinity.load(null);
    this.keepsake.load(null);
    this.prestige.load(null); // before the run, because it decides what that starts with
    this.mastery.load(null);
    this.perks.load(null);
    this.wisps.load(null);
    this.moments.load(null);
    this.familiars.load(null);
    this.wayfaring.load(null);
    this.crafting.load(null);
    this.craftingSeen = 1;
    this.quests.load(null);
    this.guilds.load(null);
    this.titles.load(null);
    this.visits.load(null);
    this.momentum.load(null);
    this.spells.load(null);
    this.shaping.load(null);
    this.dreams.load(null);
    this.attributes.load(null);
    this.delve.load(null);
    this.listening.load(null);
    this.interludes.load(null);
    this.animation.load(null);
    this.apprentice.load(null);
    this.outfits.load(null);
    this.garden.load(null);
    this.eggs.load(null);
    this.secrets.load(null);
    this.book.load(null);
    this.valley.load(null);
    this.festivals.load(null);
    this.playTime.restart();
    this.lastHatched.set(null);
    this.unfinished = null;
    this.catchUp.set(null);
    this.waking.load(null);
    this.archaeology.load(null);
    this.lore.load(null);
    this.journal.load(null);
    this.lastTrip.set(null);
    this.lastHaul.set(null);
    this.clearRun();
    this.totals.totals.set(START_TOTALS);
    this.story.load(0);
    this.story.read.set(0);
    this.chaptersLogged = 0;
    this.journalLogged = 0;
    this.straysLogged = [];
  }

  /** Buys something from the Index. */
  unlock(unlock: Unlock): void {
    this.prestige.unlock(unlock);
    this.applyUnlocks();
  }

  /** What the god is worth that the player is in this book, or 0 before the Waking. */
  readonly ownStrength = computed(() => (this.waking.woken() ? scoreOf(this.bookProgress()) : 0));
  /** The circle to draw next: one of the nine, or the tenth once the pantheon is strong enough. */
  readonly toDraw = computed(() => {
    const canGoOn =
      this.waking.woken() &&
      this.waking.circlesDone() &&
      !this.waking.tenth() &&
      this.divinity.isStrongEnough(this.ownStrength());
    return this.waking.nextCircle() ?? (canGoOn ? TENTH_CIRCLE : null);
  });

  /** Whether there is a god on the seat of the next circle, who brings everything that it takes. */
  readonly godDraws = computed(() => {
    const seat = SEAT_IDS[this.waking.drawn()];
    return !!seat && this.divinity.has(seat);
  });
  /** What the player still has to bring for the next circle. */
  readonly circleCost = computed<Amounts>(() =>
    this.godDraws() ? {} : (this.toDraw()?.cost ?? {}),
  );
  /** What the player has to bring for a gift. Each god in the lodge brings one of the nine, in their order. */
  giftCost(gift: Gift): Amounts {
    return GIFTS.indexOf(gift) < this.divinity.gods().length ? {} : gift.cost;
  }

  /** The mana that the next circle costs, or 0 if there isn't one in this telling. */
  readonly circleMana = computed(() => {
    const circle = this.toDraw();
    return circle && this.prestige.seals() >= circle.seals ? (this.circleCost().mana ?? 0) : 0;
  });

  /** Whether the player can draw the next circle of the Waking now. */
  readonly canDraw = computed(() => {
    const circle = this.toDraw();
    return (
      !!circle &&
      this.prestige.seals() >= circle.seals &&
      this.lowestLevel() >= circle.level &&
      this.canAfford(this.circleCost())
    );
  });

  /** Draws the next circle of the Waking, or the tenth. Returns false if the player can't, or can't any more. */
  drawCircle(): boolean {
    const circle = this.toDraw();
    if (!circle || !this.canDraw() || !this.pay(this.circleCost())) return false;
    if (circle === TENTH_CIRCLE) this.waking.tenth.set(true);
    else this.waking.drawn.update((drawn) => drawn + 1);
    this.feedback.gained(circle.name);
    this.addLog(`You draw the ${circle.name}. ${circle.sign} ${circle.rewardText}.`);
    this.celebrate('circle', circle.name, circle.sign, true);
    this.save();
    return true;
  }

  /** Whether the player can give a gift now. That starts after the last circle. */
  canGive(gift: Gift): boolean {
    return (
      this.waking.circlesDone() &&
      this.prestige.seals() >= GIFT_SEALS &&
      !this.waking.given().includes(gift.id) &&
      this.canAfford(this.giftCost(gift))
    );
  }

  /** Gives one of the nine gifts. It stays given through every rewrite. */
  give(gift: Gift): void {
    if (!this.canGive(gift) || !this.pay(this.giftCost(gift))) return;
    this.waking.given.update((given) => [...given, gift.id]);
    this.feedback.gained(gift.name);
    this.addLog(`You give a gift for the Waking: ${gift.name}. ${gift.text}`);
    this.celebrate('gift', gift.name, gift.text, true);
    this.save();
  }

  readonly canWake = computed(
    () =>
      this.waking.giftsDone() &&
      !this.waking.woken() &&
      this.lowestLevel() >= WAKING_LEVEL &&
      this.canAfford(WAKING_COST),
  );

  /** Performs the Waking, the end of the main story. */
  wake(): void {
    if (!this.canWake() || !this.pay(WAKING_COST)) return;
    const isFirst = !this.waking.hasWoken();
    this.waking.wake();
    this.keepsake.isAwake.set(true);
    this.addLog(`You perform the Waking. ${AWAKE.rewardText}.`);
    if (isFirst) {
      if (this.keepsake.steps() > 0) {
        const name = this.keepsake.called();
        this.addLog(`${name[0].toUpperCase()}${name.slice(1)} wakes up too, and gets stronger.`);
      }
      this.addLog('There’s a lodge at the top of the hill. See Lodge on the Story tab.');
    }
    this.save();
  }

  /** What the player's own hands bring is worth more in Nan Aldery's telling. */
  private readonly byHand = computed(() => (this.prestige.maker() === 'beekeeper' ? BY_HAND : 1));

  /** Starts a ritual, or makes it last longer. */
  perform(ritual: Ritual): void {
    if (!this.prestige.canPerform(ritual.id)) return;
    this.prestige.perform(ritual);
    // A dig that has started already gets its hints now.
    if (ritual.id === 'thirdEye') this.archaeology.showFinds(THIRD_EYE_TILES);
    this.totals.count('performed');
    this.note({ kind: 'ritual', ritual: ritual.id });
    this.momentum.add('ritual');
    this.feedback.gained(ritual.text, 'ritual');
    this.addLog(`You perform the ${ritual.name} ritual. ${ritual.text}.`);
    this.tellOfPairs();
  }

  /** Tells the player about two rituals that do something more together. */
  private tellOfPairs(): void {
    for (const { name, text } of this.prestige.findPairs()) {
      this.addLog(`Your two rituals run together: ${name}. ${text} while both are on.`);
      this.celebrate('pair', name, `${text} while both rituals are on.`, true);
    }
  }

  /** Catches a wandering wisp. Returns what it brought, in words, or null if there was none. */
  catchWisp(): string | null {
    if (!this.wisps.take()) return null;
    this.totals.count('caught');
    this.note({ kind: 'wisps' });
    const gifts = this.pickGifts();
    // One after another, because the first can take the last of the room.
    const text = gifts.map((gift) => this.takeGift(gift)).join(', ');
    this.addLog(`A wandering wisp brings you ${text}.`);
    this.momentum.add('wisp');
    this.leaveTrail();
    this.lookForPage('wisp');
    return text;
  }

  /** Now and then a wisp leads somewhere. A familiar has to follow it before the player can dig there. */
  private leaveTrail(): void {
    const canFollow = this.familiars.found().length > 0 && this.totals.totals().dug > 0;
    if (!canFollow || this.archaeology.trail() || Math.random() >= 1 / WISPS_PER_TRAIL) return;
    this.archaeology.trail.set('lost');
    const text = 'The next familiar that comes home from a trip can tell you where it goes.';
    this.addLog(`Another wisp gets away, and it leaves a trail. ${text}`);
    this.celebrate('trail', 'A wisp leaves a trail', text, true);
  }

  private followTrail({ name }: Familiar): void {
    if (this.archaeology.trail() !== 'lost') return;
    this.archaeology.trail.set('found');
    const text = 'You can dig there without a lead, on the Explore tab.';
    this.addLog(`${name} has seen where the wisp went. ${text}`);
    this.celebrate('trail', `${name} has seen where the wisp went`, text, true);
  }

  /** Takes one thing from a wisp, and describes it. */
  private takeGift(gift: WispGift): string {
    const factor = this.wisps.giftFactor() * this.byHand();
    if (gift.kind === 'candle') {
      this.prestige.addCandle(gift.amount * factor);
      return CANDLE_SHARES[gift.amount * factor] ?? 'some of a candle';
    }
    const id = gift.kind === 'mana' ? 'mana' : gift.produces;
    const made = { [id]: gift.amount * factor };
    const text = `+${describeAmounts(made)}${this.roomNote(made)}`;
    this.receive(made);
    return text;
  }

  /**
   * Chooses what a wisp brings: one thing, or all of them with the last seal. It grows with what the
   * player makes, so it stays worth a tap. If there is no room for the mana that it would bring, it
   * brings materials, and the other way round.
   */
  private pickGifts(): WispGift[] {
    const gifts: WispGift[] = [
      {
        kind: 'mana',
        amount: Math.ceil(Math.max(WISP_LEAST_MANA, this.rate('mana') * WISP_MANA_SECONDS)),
      },
    ];
    // The task that the player is gathering with, or else the one with the highest level.
    const active = this.activeTask();
    const gathering = this.tasks.filter((task) => !task.cost && this.isUnlocked(task));
    const best = gathering.reduce((best, task) => (task.level > best.level ? task : best));
    const task = active && !active.cost ? active : best;
    const loops = WISP_GATHER_SECONDS / this.loopSeconds(task);
    gifts.push({
      kind: 'materials',
      produces: task.produces,
      amount: Math.ceil(loops * this.taskYield(task)),
    });
    if (this.prestige.hasRituals() && this.prestige.secondsToCandle() !== null) {
      gifts.push({ kind: 'candle', amount: WISP_CANDLE });
    }
    if (this.prestige.hasRule('fullWisps')) return gifts;
    const gift = gifts[Math.floor(Math.random() * gifts.length)];
    if (gift.kind === 'candle' || !this.isGiftFull(gift)) return [gift];
    // Never a candle instead, or full stores would be a way to get more of those.
    const other = gifts.find((each) => each.kind !== 'candle' && !this.isGiftFull(each));
    return [other ?? gift];
  }

  private isGiftFull(gift: WispGift): boolean {
    return gift.kind !== 'candle' && this.isFull(gift.kind === 'mana' ? 'mana' : gift.produces);
  }

  /** The work that a moment is about: the active task, or else the best one for the same skill. */
  private momentTask(moment: Moment): Task {
    const active = this.activeTask();
    if (active && (!moment.skill || active.skill === moment.skill)) return active;
    const skill = moment.skill ?? 'foraging';
    return this.tasks
      .filter((task) => task.skill === skill && this.isUnlocked(task))
      .reduce((best, task) => (task.level > best.level ? task : best));
  }

  /** What a choice gives now. A familiar with nothing left to learn teaches the player instead. */
  private momentReward({ familiar }: Moment, { reward }: MomentChoice): MomentReward {
    const isTaught = !familiar || this.familiars.level(familiar) === MAX_FAMILIAR_LEVEL;
    return reward === 'learn' && isTaught ? 'xp' : reward;
  }

  /** What a choice in a moment is worth now: some resources, some XP, or neither. */
  private momentGains(
    moment: Moment,
    choice: MomentChoice,
  ): { made: Amounts; lesson: Lesson | null } {
    const reward = this.momentReward(moment, choice);
    if (reward === 'lead' || reward === 'learn') return { made: {}, lesson: null };
    const seconds = MOMENT_SECONDS[reward] * this.byHand();
    if (reward === 'mana') {
      const mana = Math.ceil(Math.max(WISP_LEAST_MANA, this.rate('mana') * seconds));
      return { made: { mana }, lesson: null };
    }
    const task = this.momentTask(moment);
    const loops = Math.max(1, (seconds / this.loopSeconds(task)) * this.successChance(task));
    if (reward === 'xp') {
      const xp = Math.ceil(loops * this.taskXp(task));
      return { made: {}, lesson: this.lessonFor(task.skill, xp, seconds) };
    }
    if (reward === 'rare' && task.rare) {
      const rares = loops * this.rareChance(task) * this.rareAmount();
      return { made: { [task.rare.id]: Math.ceil(rares) }, lesson: null };
    }
    return { made: { [task.produces]: Math.ceil(loops * this.taskYield(task)) }, lesson: null };
  }

  /** What a choice gives, in words, for its button. */
  momentText(moment: Moment, choice: MomentChoice): string {
    const reward = this.momentReward(moment, choice);
    if (reward === 'lead') return 'A lead, for digging';
    if (reward === 'learn') {
      const minutes = MOMENT_SECONDS.learn / 60;
      return `${minutes} minutes’ worth of experience for ${familiarInText(moment.familiar!)}`;
    }
    const { made, lesson } = this.momentGains(moment, choice);
    if (lesson) return this.lessonText(lesson);
    const goods = describeAmounts(made);
    const note = this.roomNote(made);
    return choice.reward === 'luck'
      ? `50/50 chance: ${goods}${note}, or nothing`
      : `+${goods}${note}`;
  }

  /**
   * Makes one of the two choices in the moment that is waiting. Returns what happened, and what the
   * player got, or null for that if they were unlucky.
   */
  chooseMoment(index: number): { text: string; gained: string | null } | null {
    const moment = this.moments.waiting();
    const choice = moment?.choices[index];
    if (!moment || !choice) return null;
    this.moments.finish();
    const { text, gained } = this.makeChoice(moment, choice);
    const other = this.prestige.hasRule('bothChoices')
      ? this.makeChoice(moment, moment.choices[1 - index])
      : null;
    // Only now, so that the player gets what the buttons said.
    this.momentum.add('moment');
    this.note({ kind: 'events' });
    this.lookForPage('moment');
    if (!other) return { text, gained };
    return { text, gained: [gained, other.gained].filter(Boolean).join(', ') || null };
  }

  /** Gives the player what one choice brings. */
  private makeChoice(
    moment: Moment,
    choice: MomentChoice,
  ): { text: string; gained: string | null } {
    const reward = this.momentReward(moment, choice);
    const { made, lesson } = this.momentGains(moment, choice);
    const gained = this.momentText(moment, choice);
    if (choice.reward === 'luck' && Math.random() >= MOMENT_LUCK) {
      this.addLog(`${moment.title}. ${choice.badLuck}`);
      return { text: choice.badLuck!, gained: null };
    }
    if (reward === 'lead') this.archaeology.bringLead();
    if (reward === 'learn') this.familiars.learn(moment.familiar!, MOMENT_SECONDS.learn);
    if (lesson) this.teach(lesson);
    const text =
      choice.reward === 'luck' ? `+${describeAmounts(made)}${this.roomNote(made)}` : gained;
    this.receive(made);
    this.addLog(`${moment.title}. ${text}.`);
    return { text: choice.text, gained: text };
  }

  skillName(skill: SkillId): string {
    return this.skills.find(({ id }) => id === skill)!.name;
  }

  /** Whether familiars can go to a place yet. */
  canVisit({ level, needsRewrite, needsStair }: Place): boolean {
    return (
      this.wayfaring.level() >= level &&
      (!needsRewrite || this.prestige.rewrites() > 0) &&
      (!needsStair || this.delve.best() > 0)
    );
  }

  /** How many times as fast as usual familiars travel now. */
  readonly tripSpeed = computed(
    () =>
      this.prestige.effects().trips *
      this.multipliers().trips *
      (this.prestige.ritualSeconds().moonwell > 0 ? MOONWELL_TRIPS : 1),
  );

  /** What everything together does for the luck in digs. */
  private digLuck(): number {
    return this.prestige.effects().digLuck * this.multipliers().digLuck * this.attributes.luck();
  }

  /** Sends a familiar on a trip. A tonic, if the player gives it one, makes it quicker. */
  sendOnTrip(familiar: Familiar, place: Place, hours: number, tonic: Potion | null = null): void {
    if (!this.canVisit(place) || !this.wayfaring.canSend(familiar, place)) return;
    if (tonic && !this.pay({ [tonic.id]: tonicBottles(hours) })) return;
    const saved = tonic ? tonicSaves(tonic.tier) : 0;
    this.wayfaring.send(familiar, place, hours, saved);
    const speed = (1 - saved) / this.tripSpeed();
    const time = speed === 1 ? describeHours(hours) : formatTime(hours * 3_600 * speed);
    this.addLog(`${familiar.name} sets off on a trip, and will be back in ${time}.`);
  }

  /** Calls a familiar back from a trip, for a player who has changed their mind. It brings nothing. */
  callBack(trip: Trip): void {
    if (!this.wayfaring.callBack(trip)) return;
    const { name } = FAMILIARS.find(({ id }) => id === trip.familiar)!;
    this.addLog(`${name} has turned round and come home with nothing.`);
  }

  /** How likely a trip is to find a lead or a scrap of map as well, from 0 to 1. */
  leadChance(familiar: Familiar, place: Place, hours: number): number {
    if (this.divinity.hasGift('oldStones') && hours >= SURE_LEAD_HOURS) return 1;
    return leadChance(hours * this.wayfaring.bonus(familiar, place));
  }

  /** Lets a trip find something for the digs, with some luck. Returns that in a sentence, or null. */
  private findOnTheWay(chance: number): string | null {
    if (Math.random() >= chance) return null;
    const ruin = this.archaeology.hidden();
    if (ruin && this.archaeology.canUseScrap() && Math.random() < SCRAP_SHARE) {
      this.archaeology.bringScrap();
      const left = this.archaeology.leadsToHidden();
      const now =
        left === 0
          ? 'You don’t need any more leads to find it.'
          : `Finding it now takes ${left === 1 ? '1 lead' : `${left} leads`}.`;
      return `It found a scrap of map to a hidden ruin as well. ${now}`;
    }
    this.archaeology.bringLead();
    return 'It found a lead as well, for your next dig.';
  }

  /** Lets a trip bring an egg, with some luck and room in the nest. Returns that in a sentence, or null. */
  private findEgg({ place, hours }: Trip): string | null {
    if (!this.eggs.hasRoom() || Math.random() >= eggChance(hours)) return null;
    this.eggs.add(place);
    return 'It carried an egg home too, and put it in the nest above your familiars.';
  }

  /** Opens an egg that is ready to hatch. */
  hatchEgg(egg: Egg): void {
    const hatched = this.eggs.hatch(egg);
    if (!hatched) return;
    const { familiar, rare } = hatched;
    const name = FAMILIARS.find(({ id }) => id === familiar)!.name.toLowerCase();
    const title = rare ? rare.name : `A young ${name}`;
    const reward = rare ? `${rare.rewardText}, permanently` : this.learnFromYoung(familiar);
    this.lastHatched.set({ ...hatched, title, reward });
    this.addLog(`Hatched: ${rare ? rare.name : `a young ${name}`}. ${reward}.`);
    if (rare) this.celebrate('egg', rare.name, `${reward}.`, true);
    this.save();
  }

  /** What a familiar gets from looking after a young one. If it can't learn any more, it finds a lead. */
  private learnFromYoung(id: FamiliarId): string {
    const before = this.familiars.level(id);
    if (before === MAX_FAMILIAR_LEVEL) {
      this.archaeology.bringLead();
      return 'Yours showed it a good place to dig, so you have a new lead';
    }
    this.familiars.learn(id, YOUNG_LEARNING);
    const level = this.familiars.level(id);
    const text = 'Yours learned as much as on 45 minutes of travelling';
    return level > before ? `${text}, and is now level ${level}` : text;
  }

  /** Lets a familiar in that is back from a trip, and takes what it found. */
  welcomeHome(trip: Trip): void {
    if (trip.secondsLeft > 0 || !this.wayfaring.trips().includes(trip)) return;
    const familiar = FAMILIARS.find(({ id }) => id === trip.familiar)!;
    const place = PLACES.find(({ id }) => id === trip.place)!;
    const finds = this.takeFinds(place, trip.hours * this.wayfaring.bonus(familiar, place));
    const extras = [
      this.findOnTheWay(this.leadChance(familiar, place, trip.hours)),
      this.findEgg(trip),
    ];
    const extra = extras.filter(Boolean).join(' ') || null;
    if (this.prestige.hasRule('refills')) this.potions.extend(trip.hours * REFILL_SECONDS);
    const levelBefore = this.wayfaring.level();
    const note = this.wayfaring.welcomeHome(trip);
    this.totals.count('trips');
    this.note({ kind: 'trip', place: place.id });
    this.momentum.add('trip');
    this.lookForPage('trip');
    this.followTrail(familiar);
    this.lastTrip.set({ name: familiar.name, finds, extra, note });
    this.addLog([`${familiar.name} brought ${finds}.`, extra].filter(Boolean).join(' '));
    const level = this.wayfaring.level();
    if (level > levelBefore) {
      this.addLog(`Wayfaring is now level ${level}.`);
      const opened = PLACES.filter((each) => each.level > levelBefore && each.level <= level);
      const names = opened.map(({ name }) => name).join(', ');
      const text = names && `New: ${names}`;
      this.celebrate('wayfaring', `Wayfaring level ${level}`, text, opened.length > 0);
    }
  }

  /** Follows some leads to a ruin that nobody has found yet. */
  findRuin(): void {
    const ruin = this.archaeology.search();
    if (!ruin) return;
    this.addLog(`You’ve found ${inText(ruin.name)}. ${ruin.description}`);
    this.celebrate('ruin', ruin.name, 'You’ve found a hidden ruin.', true);
    this.save();
  }

  /**
   * Starts a dig in a ruin. With a lead it holds more, and luck is better. The player can take any
   * familiar that isn't on a trip, and use a bottle of oil to see more.
   */
  startDig(
    ruin: Ruin,
    withLead: boolean,
    familiar: Familiar | null = null,
    oil: Potion | null = null,
    second: Familiar | null = null,
    onTrail = false,
  ): void {
    if (!this.archaeology.canStart(ruin, withLead && !onTrail)) return;
    if (onTrail && this.archaeology.trail() !== 'found') return;
    this.archaeology.extraLuck.set(this.digLuck());
    if (oil && !this.pay({ [oil.id]: 1 })) return;
    const helper = this.asHelper(familiar);
    const isPair = this.prestige.hasRule('secondHelper') && second !== familiar;
    const help = {
      helper,
      second: helper && isPair ? this.asHelper(second) : null,
      lit: oil ? oilTiles(oil.tier) : 0,
      shown: this.prestige.ritualSeconds().thirdEye > 0 ? THIRD_EYE_TILES : 0,
    };
    if (onTrail) this.archaeology.startTrail(ruin, help);
    else this.archaeology.start(ruin, withLead, help);
    this.lastHaul.set(null);
  }

  /** A familiar as it is in a dig, or null if it can't come. */
  private asHelper(familiar: Familiar | null): Helper | null {
    const comes =
      familiar &&
      !this.familiars.resting() &&
      this.familiars.found().includes(familiar.id) &&
      !this.wayfaring.isAway(familiar.id);
    return comes ? { id: familiar.id, level: this.familiars.level(familiar.id) } : null;
  }

  /** Uses a tool on a tile of the dig. */
  strikeAt(tool: Tool, tile: number): void {
    const dig = this.dig();
    const levelBefore = this.archaeology.level();
    const found = this.archaeology.strike(tool, tile);
    if (!found) return;
    const twice = this.byHand();
    const haul = { ...found, shards: found.shards * twice, caches: found.caches * twice };
    for (const each of [dig?.helper, dig?.second]) {
      if (each) this.familiars.learn(each.id, LEARNED_FROM_DIG);
    }
    if (dig?.rich && haul.swept && this.prestige.hasRule('sweepCandles')) {
      this.prestige.addCandle(SWEEP_CANDLE);
      this.addLog('You found everything, and a quarter of a candle with it.');
    }
    this.bringHome(haul, levelBefore, dig?.rich ? LEAD_CACHE_HOURS : CACHE_HOURS, false);
    this.momentum.add('dig');
    this.lookForPage('dig');
    if (dig) this.note({ kind: 'dig', ruin: dig.ruin });
    if (haul.swept) this.note({ kind: 'sweep' });
    if (dig?.rich && this.prestige.path() === 'archaeologist') this.buildFromFinds();
  }

  /** The building that the player has fewest of, or null if they have none at all. */
  fewestBuilding(most: Tier = TIERS.at(-1)!): Upgrade | null {
    const owned = this.owned();
    return BUILDING_LINES.flatMap(({ tiers }) => tiers)
      .filter(({ id, tier }) => owned[id] > 0 && tier <= most)
      .reduce<Upgrade | null>((a, b) => (a && owned[a.id] < owned[b.id] ? a : b), null);
  }

  /** Gives the player one more of a building. */
  addBuilding({ id }: Upgrade): void {
    this.owned.update((all) => ({ ...all, [id]: all[id] + 1 }));
  }

  /** Gives an Archaeologist one more of the building that they have fewest of. */
  private buildFromFinds(): void {
    const building = this.fewestBuilding();
    if (!building) return;
    this.addBuilding(building);
    this.feedback.gained(`+1 ${building.name}`);
    this.addLog(`You build with what you dug up: +1 ${building.name}.`);
  }

  /** Lets the crew dig up every lead that the player has. */
  sendCrew(ruin: Ruin): void {
    const levelBefore = this.archaeology.level();
    const haul = this.archaeology.sendCrew(ruin);
    if (!haul) return;
    this.bringHome(haul, levelBefore, LEAD_CACHE_HOURS, true);
    this.note({ kind: 'dig', ruin: ruin.id }, haul.digs);
  }

  /** Gives the player what a dig brought, and tells them about the best of it. */
  private bringHome(haul: Haul, levelBefore: number, cacheHours: number, byCrew: boolean): void {
    this.totals.count('dug', haul.digs);
    this.findMap();
    this.receive({ shards: haul.shards });
    const family = FAMILIES[Math.floor(Math.random() * FAMILIES.length)].id;
    const materials =
      haul.caches > 0
        ? this.takeFinds({ goal: { kind: 'materials', family } }, haul.caches * cacheHours)
        : '';
    this.lastHaul.set({ haul, materials, byCrew });

    // The very first one is lucky.
    if (haul.wonders.length > 0 && this.archaeology.wonders().length === haul.wonders.length) {
      this.attributes.bringLuck(LUCK_FOR_WONDERS);
    }
    for (const { wonder } of haul.wonders) {
      this.addLog(`A wonder! ${wonder.name}: ${wonder.rewardText}, permanently.`);
      this.celebrate('wonder', wonder.name, `${wonder.rewardText}, permanently.`, true);
    }
    for (const { title } of haul.texts) this.tellOfText(title);
    for (const ruin of haul.blueprints) {
      this.addLog(`You have every page of the blueprint from ${inText(ruin.name)}.`);
      this.celebrate(
        'blueprint',
        'A blueprint is complete',
        'See Blueprints, under Dig on the Explore tab.',
        true,
      );
    }
    const level = this.archaeology.level();
    if (level > levelBefore) {
      this.addLog(`Archaeology is now level ${level}.`);
      const { hidden } = this.archaeology;
      const isOpen = hidden() && !this.archaeology.waitsForChapter();
      const near = isOpen && hidden()!.level > levelBefore && hidden()!.level <= level;
      const text = near ? 'You could find another ruin now.' : '';
      this.celebrate('archaeology', `Archaeology level ${level}`, text, !!near);
    }
    this.save();
  }

  /** Mends an ancient device by one more rank. */
  mend(device: Device): void {
    if (!this.archaeology.canMend(device)) return;
    if (!this.pay({ shards: deviceCost(this.archaeology.rank(device)) })) return;
    this.archaeology.mend(device);
    const rank = this.archaeology.rank(device);
    this.feedback.gained(`${device.name} ${rank}`);
    this.addLog(`Mended: ${device.name}, ${rank} of ${DEVICE_RANKS}.`);
  }

  /**
   * Gives the player what a trip found, and describes it. `hours` has the bonuses in it already.
   * Like the gifts of wisps, it grows with what the player can do now.
   */
  takeFinds(place: Pick<Place, 'goal'>, hours: number): string {
    const { kind } = place.goal;
    if (kind === 'candles') this.prestige.bringCandles(hours * CANDLES_PER_HOUR);
    if (kind === 'footnotes') this.prestige.bringFootnotes(hours * FOOTNOTES_PER_HOUR);
    if (kind === 'scouting') {
      const lampblack = scoutedLampblack(this.delve.best(), hours);
      this.delve.lampblack.update((had) => had + lampblack);
      this.delve.scouts.update((news) => news + Math.ceil(hours / HOURS_PER_SCOUT));
    }
    const finds = this.findsOf(place, hours);
    const text = this.describeFinds(place, hours) + this.roomNote(finds);
    this.receive(finds);
    return text;
  }

  /** What a trip would bring if the familiar came home now, for the form that sends it. */
  expectedFinds(familiar: Familiar, place: Place, hours: number): string {
    return this.describeFinds(place, hours * this.wayfaring.bonus(familiar, place));
  }

  private describeFinds(place: Pick<Place, 'goal'>, hours: number): string {
    const { kind } = place.goal;
    if (kind === 'candles') {
      const candles = hours * CANDLES_PER_HOUR;
      return `${formatAmount(candles)} ${candles === 1 ? 'candle' : 'candles'}`;
    }
    if (kind === 'scouting') {
      return `${scoutedLampblack(this.delve.best(), hours)} lampblack`;
    }
    if (kind === 'footnotes') {
      const footnotes = hours * FOOTNOTES_PER_HOUR;
      if (footnotes < 1) return 'part of a footnote';
      return `${formatAmount(footnotes)} ${footnotes === 1 ? 'footnote' : 'footnotes'}`;
    }
    return describeAmounts(this.findsOf(place, hours)) || 'nothing but a story';
  }

  /** The mana or the materials from a trip. It has nothing in it for candles and footnotes. */
  findsOf({ goal }: Pick<Place, 'goal'>, hours: number): Amounts {
    const seconds = hours * 3_600;
    if (['candles', 'footnotes', 'scouting'].includes(goal.kind)) return {};
    if (goal.kind === 'herbsAndMana') {
      return {
        ...this.findsOf({ goal: { kind: 'mana' } }, hours / 2),
        ...this.findsOf({ goal: { kind: 'materials', family: 'plants' } }, hours / 2),
      };
    }
    if (goal.kind === 'mana') return { mana: Math.ceil(this.rate('mana') * seconds * MANA_SHARE) };

    // The best four tasks of a family, or for the market the best one of each family.
    const gathering = this.tasks
      .filter((task) => !task.cost && this.isUnlocked(task))
      .sort((a, b) => b.level - a.level);
    const tasks =
      goal.kind === 'materials'
        ? gathering.filter(({ family }) => family === goal.family).slice(0, 4)
        : FAMILIES.map(({ id }) => gathering.find(({ family }) => family === id)!);
    const share = goal.kind === 'materials' ? TRIP_SHARE : RARE_SHARE;
    const finds: Amounts = {};
    for (const task of tasks) {
      const loops =
        ((seconds * share) / tasks.length / this.loopSeconds(task)) * this.successChance(task);
      if (goal.kind === 'materials') {
        finds[task.produces] = Math.ceil(loops * this.taskYield(task));
      } else if (task.rare) {
        finds[task.rare.id] = Math.ceil(loops * this.rareChance(task) * this.rareAmount());
      }
    }
    return finds;
  }

  /** Gives the player what the Index says every run has at least. */
  private applyUnlocks(): void {
    this.xp.update((xp) => atLeast(xp, this.startXp()));
    this.ranks.update((ranks) => atLeast(ranks, this.prestige.unlocks().keptNotes));
    this.journal.note(this.ranks());
    const foundations = LEVELS_PER_FOUNDATION * this.prestige.unlocks().foundations;
    this.storage.raiseTo(atLeast(NO_STORES, foundations));
  }

  /** Sets back only what belongs to one run. */
  private clearRun(): void {
    this.amounts.set(START_AMOUNTS);
    this.owned.set(START_OWNED);
    this.empowered.set(START_OWNED);
    this.storage.load(null);
    this.works.startTelling();
    this.setActive(null);
    this.lastTask.set(null);
    this.chosenSideIds.set([]);
    this.sideElapsed.set({});
    this.animation.clear();
    this.queue.set([]);
    this.repeatQueue.set(false);
    this.queuePaused.set(false);
    this.departure = null;
    this.awayReport.set(null);
    this.celebrations.clear();
    this.sealsSeen = 0;
    this.xp.set(START_XP);
    this.ranks.set(START_RANKS);
    this.applyUnlocks();
    this.crafted.set([]);
    this.qualities.set({});
    this.equipped.set(START_EQUIPPED);
    this.rings.set([]);
    this.improvements.set(START_IMPROVEMENTS);
    this.enchanted.set({});
    this.pushed.set(null);
    this.written.set({});
    this.potions.load(null);
    this.logEntries.set([logEntry(START_LOG)]);
  }

  /** How much of a resource the player makes each second on average, whatever their tasks use. */
  rate(id: ResourceId): number {
    const active = this.activeTask();
    let rate = this.upgradeRates()[id] ?? 0;
    if (active?.produces === id && !this.isWaiting()) rate += this.taskRate(active);
    this.sideTasks().forEach((side, place) => {
      if (side.produces === id && this.canWork(side)) {
        rate += this.taskRate(side) * this.sideSpeed(place);
      }
    });
    for (const { task } of this.workingTools()) {
      if (task.produces === id) rate += this.taskRate(task) * this.toolShare(task);
    }
    return rate;
  }

  /** How much of a resource the player gains or loses each second on average, after what tasks use. */
  balance(id: ResourceId): number {
    let balance = this.rate(id);
    const active = this.activeTask();
    if (active && !this.isWaiting()) balance -= this.taskUse(active, id);
    this.sideTasks().forEach((side, place) => {
      if (this.canWork(side)) balance -= this.taskUse(side, id) * this.sideSpeed(place);
    });
    for (const { task } of this.workingTools()) {
      balance -= this.taskUse(task, id) * this.toolShare(task);
      if (id === 'mana') balance -= this.toolUpkeep();
    }
    return balance;
  }

  /** The mana that Magic and towers make each second, which is what the tools take a share of. */
  readonly manaIncome = computed(() => this.upgradeRates().mana ?? 0);
  /** The mana that one tool takes each second while it works. */
  readonly toolUpkeep = computed(() => this.manaIncome() * this.animation.upkeep());

  /** How much mana the loops of a task cost a tool each second. */
  toolLoopMana(task: Task): number {
    return this.taskUse(task, 'mana') * this.toolShare(task);
  }

  /** The mana that all the tools that work now take together each second. */
  readonly toolDrain = computed(() =>
    this.workingTools().reduce(
      (sum, { task }) => sum + this.toolUpkeep() + this.toolLoopMana(task),
      0,
    ),
  );

  /** How long one loop of a task takes a tool. */
  toolSeconds(task: Task): number {
    return task.seconds / this.toolSpeed(task);
  }

  /** A tool copies the player, but it has no gloves on: two tasks at once don't make it quicker. */
  private toolSpeed(task: Task): number {
    return this.bareSpeed(task) * TOOL_SPEED;
  }

  /** How fast a tool does a task, next to the player at the same moment. */
  private toolShare(task: Task): number {
    return this.toolSpeed(task) / this.taskSpeed(task);
  }

  /** The tools that are really working now, and not waiting for something. */
  workingTools(): AnimatedTool[] {
    return this.animation.awake().filter((tool) => this.toolProblem(tool) === null);
  }

  /** Why a tool stands still, or null if it works. */
  toolProblem(tool: AnimatedTool): ToolProblem | null {
    if (tool.isResting) return 'resting';
    if (!this.animation.awake().some(({ id }) => id === tool.id)) return 'place';
    if (!this.isUnlocked(tool.task)) return 'level';
    if (this.manaIncome() <= 0) return 'income';
    if (tool.waitsWhenFull && this.isFull(tool.task.produces)) return 'full';
    if (this.toolTimes(tool) > 0) return null;
    const short = this.shortOf(tool.task);
    // With enough of everything, it can only be the part that the tool has to leave alone.
    if (!short) return 'kept';
    return short === 'mana' ? 'mana' : 'materials';
  }

  /** How much of a resource a tool leaves in the store. It never saves mana. */
  keptBack(id: ResourceId, keep: KeepBack): number {
    if (id === 'mana' || keep === 'nothing') return 0;
    return keep === 'half' ? this.caps()[id] / 2 : KEPT_BACK;
  }

  /** How many loops a tool has materials for, without what it keeps back. */
  private toolTimes({ task, keep }: AnimatedTool): number {
    const spare = listAmounts(task.cost ?? {}).map(({ id, amount }) => {
      return Math.floor(Math.max(0, this.amounts()[id] - this.keptBack(id, keep)) / amount);
    });
    return Math.min(...spare);
  }

  /** How much of a resource a task uses each second on average. */
  private taskUse(task: Task, id: ResourceId): number {
    const amount = task.cost?.[id] ?? 0;
    if (amount === 0) return 0;
    const failing = this.perks.has('nothingWasted') ? 1 - this.successChance(task) : 0;
    const spared = id === 'mana' ? 0 : this.mastery.spared(task);
    return (amount * (1 - spared) * (1 - failing * WASTE_RETURNED)) / this.loopSeconds(task);
  }

  /** How much a task makes each second on average, without the side task's slowness. */
  private taskRate(task: Task): number {
    return (this.successChance(task) * this.taskYield(task)) / this.loopSeconds(task);
  }

  /** How much one of these produces each second, with bonuses. */
  output(upgrade: Upgrade): number {
    return (
      upgrade.perSecond * 2 ** this.empowered()[upgrade.id] * this.multipliers()[upgrade.boostedBy]
    );
  }

  /** The next empowerment: how many the player must own and what it costs, or null at the last. */
  nextEmpowerment({ id, baseCost }: Upgrade): { owned: number; cost: Amounts } | null {
    const next = EMPOWERMENTS.at(this.empowered()[id]);
    if (!next) return null;
    if (this.divinity.hasGift('oldFavour')) return { owned: next.owned, cost: {} };
    const cost = scaleAmounts(baseCost, next.materials);
    cost.mana = (baseCost.mana ?? 0) * next.mana;
    return { owned: next.owned, cost };
  }

  /** Whether the player owns enough of an upgrade to empower it now. */
  canEmpower(upgrade: Upgrade): boolean {
    const next = this.nextEmpowerment(upgrade);
    return !!next && upgrade.tier <= this.maxTier() && this.owned()[upgrade.id] >= next.owned;
  }

  /** Empowers everything in a list that the player can pay for. */
  empowerAll(upgrades: Upgrade[]): void {
    const names: string[] = [];
    let first: Upgrade | null = null;
    this.feedback.together(() => {
      for (const upgrade of upgrades) {
        let factor = 1;
        while (this.canEmpower(upgrade) && this.canAfford(this.nextEmpowerment(upgrade)!.cost)) {
          this.empower(upgrade, false);
          factor *= 2;
        }
        if (factor === 1) continue;
        names.push(`${upgrade.name} ×${factor}`);
        first ??= upgrade;
      }
    });
    if (!first) return;
    names.forEach((name) => this.feedback.gained(name));
    this.addLog(`Empowered: ${names.join(', ')}.`);
    const title = names.length === 1 ? names[0] : `${names.length} empowered`;
    this.celebrate(`empower.${(first as Upgrade).id}`, title, 'They make much more now.');
  }

  /** Doubles what every one of an upgrade makes. With `tell` off, nothing on the screen says so. */
  empower(upgrade: Upgrade, tell = true): void {
    const next = this.nextEmpowerment(upgrade);
    if (!next || this.owned()[upgrade.id] < next.owned || !this.pay(next.cost)) return;

    this.empowered.update((all) => ({ ...all, [upgrade.id]: all[upgrade.id] + 1 }));
    this.totals.count('empowered');
    this.note({ kind: 'empower' });
    if (!tell) return;
    this.feedback.gained(`${upgrade.name} ×2`);
    this.addLog(`Empowered: ${upgrade.name}. Output doubled.`);
    this.celebrate(`empower.${upgrade.id}`, `${upgrade.name} ×2`, 'Output doubled.');
  }

  /** The cost of the next one. */
  cost(upgrade: Upgrade): Amounts {
    return scaleAmounts(upgrade.baseCost, upgrade.costGrowth ** this.owned()[upgrade.id]);
  }

  canAfford(cost: Amounts): boolean {
    return listAmounts(cost).every(({ id, amount }) => this.amounts()[id] >= amount);
  }

  /** What a store holds, with bonuses, now or after some more levels. Mastery comes on top. */
  space(store: Store, more = 0): number {
    const level = this.storage.levels()[store.id] + more;
    return storeSpace(store, level) * this.spaceBonus() * this.storage.wardFactor();
  }

  /** Whether no more of a resource fits. */
  isFull(id: ResourceId): boolean {
    return this.amounts()[id] >= this.caps()[id];
  }

  /** The highest tier of a family that the player can both gather and use another skill on. */
  bestTier(family: Family, skill: SkillId): Tier {
    const level = Math.min(this.levels()[family.skill].level, this.levels()[skill].level);
    const reached = TIERS.filter(
      (tier) => tier <= this.maxTier() && TIER_LEVELS[tier - 1] <= level,
    );
    return reached.at(-1) ?? 1;
  }

  /**
   * What the next level of a store costs. Every store is built from what it holds, so the price
   * always fits in it. Each level asks for a higher tier, as far as the player can process it.
   */
  storeCost(store: Store): Amounts {
    const level = this.storage.levels()[store.id];
    const price = storePrice(store, level);
    if (store.id === 'mana') return { mana: price };
    const family = FAMILIES.find(({ id }) => id === store.id);
    if (!family) return { feyDew: price, amber: price, roughGems: price };
    const tier = Math.min(level + 1, this.bestTier(family, 'processing')) as Tier;
    return { [processedId(family, tier)]: price };
  }

  /** How many levels a store gets for the price of one. */
  readonly storeStep = computed(() => (this.divinity.hasGift('cellar') ? CELLAR_LEVELS : 1));

  /** Makes a store one level bigger, or two with A spare key. */
  expand(store: Store, tell = true): void {
    const cost = this.storeCost(store);
    if (!this.pay(cost)) return;
    this.storage.raise(store.id, this.storeStep());
    this.totals.count('bought');
    this.note({ kind: 'store' });
    if (!tell) return;
    const level = this.storage.levels()[store.id];
    this.feedback.gained(`${store.name} ${level}`);
    this.addLog(`Built: ${store.name} ${level} for ${describeAmounts(cost)}.`);
  }

  readonly wardCost = computed<Amounts>(() => {
    const wood = FAMILIES.find(({ id }) => id === 'wood')!;
    return { [essenceId(wood, this.bestTier(wood, 'refining'))]: WARD_ESSENCE };
  });

  /** Makes every store hold more for a while. */
  wardStores(): void {
    if (!this.storage.canWard() || !this.pay(this.wardCost())) return;
    this.storage.ward();
    this.feedback.gained('Stores ×2');
    this.addLog(`You ward the stores. They hold twice as much for ${WARD_SECONDS / 3_600} hours.`);
  }

  /**
   * Gives a save from before stores existed some that suit how far the player is: big enough for
   * the next of everything that they already buy.
   */
  private buildFirstStores(): void {
    const needs: Amounts = { mana: (this.upgradeRates().mana ?? 0) * FIRST_CISTERN_SECONDS };
    const costs = [
      ...UPGRADES.filter(({ id }) => this.owned()[id] > 0).map((upgrade) => this.cost(upgrade)),
      ...this.research.map((research) => this.researchCost(research) ?? {}),
      ...this.nextItems().map((item) => this.craftCost(item)),
    ];
    for (const { id, amount } of costs.flatMap(listAmounts)) {
      needs[id] = Math.max(needs[id] ?? 0, amount);
    }
    const levels = { ...NO_STORES };
    for (const { id, store: storeId } of PLACES_FOR) {
      const store = STORES.find((each) => each.id === storeId)!;
      levels[storeId] = Math.max(levels[storeId], levelToHold(store, needs[id] ?? 0));
    }
    // One level for each tier, like the price asks for.
    for (const family of FAMILIES) {
      levels[family.id] = Math.max(levels[family.id], this.bestTier(family, 'processing') - 1);
    }
    this.storage.raiseTo(levels);
  }

  /** Buys Magic upgrades by itself, once the player has earned that, when they are cheap. */
  private autoBuy(): void {
    const { autoBuy, effects } = this.prestige;
    const share = AUTO_BUY_SHARE[this.challenges.rewardRank('silentTower')];
    if (share === 0 || !autoBuy() || effects().magic === 0) return;
    for (const upgrade of this.upgrades) {
      // Each one costs more than the last, so this stops by itself.
      while (
        upgrade.tier <= this.maxTier() &&
        (this.cost(upgrade).mana ?? 0) <= this.amounts().mana * share
      ) {
        this.buy(upgrade, 1, false);
      }
    }
  }

  /**
   * Adds up the prices of the next few, as far as the player can pay for them. It always has at
   * least the first one, so that the player can see its price. Returns null if there is no next one.
   */
  private planPurchase(wanted: number, costOf: (index: number) => Amounts | null): Purchase | null {
    const first = costOf(0);
    if (!first) return null;
    const purchase = { count: 1, cost: first };
    while (purchase.count < wanted) {
      const next = costOf(purchase.count);
      if (!next) break;
      const cost = { ...purchase.cost };
      for (const { id, amount } of listAmounts(next)) cost[id] = (cost[id] ?? 0) + amount;
      if (!this.canAfford(cost)) break;
      purchase.count++;
      purchase.cost = cost;
    }
    return purchase;
  }

  /** What the player gets if they ask for this many of an upgrade. It can be fewer. */
  planUpgrade(upgrade: Upgrade, wanted: number): Purchase {
    const owned = this.owned()[upgrade.id];
    return this.planPurchase(wanted, (index) =>
      scaleAmounts(upgrade.baseCost, upgrade.costGrowth ** (owned + index)),
    )!; // never null, because there is always a next one
  }

  /** What this many more of an upgrade cost together, whether or not the player can pay for them. */
  costOfSeveral(upgrade: Upgrade, count: number): Amounts {
    const owned = this.owned()[upgrade.id];
    const total: Amounts = {};
    for (let index = 0; index < count; index++) {
      const cost = scaleAmounts(upgrade.baseCost, upgrade.costGrowth ** (owned + index));
      for (const { id, amount } of listAmounts(cost)) total[id] = (total[id] ?? 0) + amount;
    }
    return total;
  }

  /** How many more the player needs before they can empower this again, or null after the last time. */
  untilEmpowerment({ id }: Upgrade): number | null {
    const owned = this.owned()[id];
    const next = EMPOWERMENTS.find((each) => each.owned > owned);
    return next ? next.owned - owned : null;
  }

  buy(upgrade: Upgrade, wanted = 1, tell = true): void {
    const { count, cost } = this.planUpgrade(upgrade, wanted);
    if (upgrade.tier > this.maxTier() || !this.pay(cost)) return;

    this.owned.update((owned) => ({ ...owned, [upgrade.id]: owned[upgrade.id] + count }));
    this.totals.count('bought', count);
    this.note({ kind: 'buy' }, count);
    if (!tell) return;
    this.feedback.gained(`+${count} ${upgrade.name}`);
    const times = count > 1 ? `${count} × ` : '';
    this.addLog(`Bought: ${times}${upgrade.name} for ${describeAmounts(cost)}.`);
  }

  /**
   * Whether to offer the buttons that do many things in one tap. A new player gets to know each
   * thing first, and has too few of them to need the help.
   */
  readonly knowsShortcuts = computed(
    () => this.prestige.rewrites() > 0 || this.totals.totals().bought >= SHORTCUTS_BOUGHT,
  );

  /**
   * The one from a list that makes the most for its price, of those whose price is allowed. Tiers
   * that make different things can't be compared, so then the highest tier goes first.
   */
  bestBuy(upgrades: Upgrade[], isAllowed: (cost: Amounts) => boolean): Upgrade | null {
    const open = upgrades.filter(({ tier }) => tier <= this.maxTier());
    const same = new Set(open.map(({ produces }) => produces)).size === 1;
    const worth = (upgrade: Upgrade) =>
      same ? this.output(upgrade) / (this.cost(upgrade).mana ?? 1) : upgrade.tier;
    return open
      .filter((upgrade) => isAllowed(this.cost(upgrade)))
      .reduce<Upgrade | null>((a, b) => (a && worth(a) >= worth(b) ? a : b), null);
  }

  /** Buys as many as it can from a list, always the best one first. */
  buyAll(upgrades: Upgrade[]): void {
    const bought: Record<string, number> = {};
    this.feedback.together(() => {
      for (let count = 0; count < MOST_AT_ONCE; count++) {
        const next = this.bestBuy(upgrades, (cost) => this.canAfford(cost));
        if (!next) break;
        this.buy(next, 1, false);
        bought[next.name] = (bought[next.name] ?? 0) + 1;
      }
    });
    const list = Object.entries(bought);
    if (list.length === 0) return;
    for (const [name, count] of list) this.feedback.gained(`+${count} ${name}`);
    this.addLog(`Bought: ${list.map(([name, count]) => `${count} × ${name}`).join(', ')}.`);
  }

  /** How much one click of an action produces, with bonuses. */
  actionOutput(action: Action): number {
    return action.producesAmount * (action.boostedBy ? this.multipliers()[action.boostedBy] : 1);
  }

  /** How many times an action can go on: fewer than asked when the materials or the room run out. */
  private possibleTimes(action: Action, times: number): number {
    const { produces } = action;
    const room = Math.max(0, this.caps()[produces] - this.amounts()[produces]);
    const useful = Math.ceil(room / this.actionOutput(action));
    return Math.min(times, this.affordableTimes(action.cost), useful);
  }

  /** What a tap on an action uses and makes. It is at least for one time, so that there is a price. */
  planAction(action: Action, times: number): Purchase & { output: number } {
    const count = Math.max(1, this.possibleTimes(action, times));
    return {
      count,
      cost: scaleAmounts(action.cost, count),
      output: this.actionOutput(action) * count,
    };
  }

  /**
   * Does an action a number of times. It stops when the player can't afford more, or when the store
   * is full, so that no herbs go to waste.
   */
  do(action: Action, times = 1): void {
    const count = this.possibleTimes(action, times);
    if (count === 0) return;

    const cost = scaleAmounts(action.cost, count);
    this.pay(cost);
    const produced = this.actionOutput(action) * count;
    this.receive({ [action.produces]: produced });
    this.feedback.made({ [action.produces]: produced });
    this.feedback.gained(`+${describeAmounts({ [action.produces]: produced })}`);
    this.addLog(
      `${action.name}: used ${describeAmounts(cost)}, made ${describeAmounts({ [action.produces]: produced })}.`,
    );
  }

  /** How many bottles of a potion the player has, concentrated this far or as it was brewed. */
  potionStock(potion: Potion, step: Step): number {
    return step === 0 ? Math.floor(this.amounts()[potion.id]) : this.potions.count(potion, step);
  }

  /** How many bottles a tap uses: fewer than asked if the player has no more, or has enough for hours. */
  bottlesToUse(potion: Potion, step: Step, wanted: number): number {
    return Math.min(wanted, this.potionStock(potion, step), this.potions.room(potion, step));
  }

  /** Uses some bottles of a potion. */
  usePotion(potion: Potion, step: Step = 0, bottles = 1): void {
    const count = this.bottlesToUse(potion, step, bottles);
    if (count < 1) return;
    if (step > 0) this.potions.change(potion, step, -count);
    else if (!this.pay({ [potion.id]: count })) return;
    this.potions.drink(potion, step, count, this.prestige.potionPlaces());
    this.note({ kind: 'drink' }, count);
    const name = potionName(potion, step);
    this.feedback.gained(name, 'potion');
    this.addLog(`Used: ${count} ${name}.`);
  }

  /** How many bottles a tap concentrates: fewer than asked if the player is short of something. */
  bottlesToMake(potion: Potion, step: Step, wanted: number): number {
    const affordable = this.affordableTimes(this.potions.cost(potion, step));
    const weaker = weakerBottles(step);
    const fromShelf = weaker ? this.potionStock(potion, (step - 1) as Step) / weaker : Infinity;
    return Math.min(wanted, affordable, Math.floor(fromShelf), this.potions.space(potion, step));
  }

  /** Boils bottles of a potion down into stronger ones, each step from the one before it. */
  concentrate(potion: Potion, step: Step, bottles = 1): void {
    if (step === 0 || !this.potions.canReach(potion, step)) return;
    const count = this.bottlesToMake(potion, step, bottles);
    if (count < 1) return;
    const cost = scaleAmounts(this.potions.cost(potion, step), count);
    if (!this.pay(cost)) return;
    const before = (step - 1) as Step;
    const weaker = weakerBottles(step) * count;
    if (weaker) this.potions.change(potion, before, -weaker);
    this.potions.change(potion, step, count);
    const made = `${count} ${potionName(potion, step)}`;
    this.feedback.gained(`+${made}`);
    const used = weaker ? `${weaker} ${potionName(potion, before)}, ` : '';
    this.addLog(`Concentrated: used ${used}${describeAmounts(cost)}, made ${made}.`);
  }

  /** Whether the player's skill is high enough to gather this resource. */
  isMet(id: ResourceId): boolean {
    const unlock = this.resources.find((resource) => resource.id === id)?.unlock;
    return !!unlock && this.levels()[unlock.skill].level >= unlock.level;
  }

  /** The resource list shows what the player can get by now, even at 0, and whatever they have. */
  isShown({ id }: Pick<Resource, 'id'>): boolean {
    // The quickest question first, because the inventory asks this for everything ten times a second.
    if (this.withinReach().has(id) || this.amounts()[id] >= 1) return true;
    if (this.upgradeRates()[id]) return true;
    return id === 'shards' && this.totals.totals().dug > 0;
  }

  /** The levels of all skills in one text, such as "12,9,15". Unlike levels(), it seldom changes. */
  private readonly levelText = computed(() =>
    this.skills.map(({ id }) => this.levels()[id].level).join(),
  );
  /** Everything that a task can make at the player's levels, rare materials included. */
  private readonly withinReach = computed(() => {
    this.levelText(); // work it out again when a level changes, and not whenever some XP comes in
    const open = untracked(() => this.tasks.filter((task) => this.isUnlocked(task)));
    return new Set(open.flatMap(({ produces, rare }) => (rare ? [produces, rare.id] : [produces])));
  });

  isUnlocked(task: Task): boolean {
    return this.levels()[task.skill].level >= task.level;
  }

  /** Whether the player has the level and the materials for one loop of a task. */
  canStart(task: Task): boolean {
    return this.isUnlocked(task) && this.canAfford(task.cost ?? {});
  }

  /** Whether a task can go on now: it needs room for what it makes as well. */
  canWork(task: Task): boolean {
    return this.canStart(task) && !this.isFull(task.produces);
  }

  /**
   * Whether the active task stands still because its store is full. It uses nothing then, and teaches
   * nothing. One that goes on "until full" ends instead.
   */
  readonly isWaiting = computed(() => {
    const task = this.activeTask();
    return !!task && !this.untilFull() && this.isFull(task.produces) && this.canStart(task);
  });

  /** How long until the store of what the active task makes is full, or null if it isn't close. */
  readonly secondsToFull = computed(() => {
    const task = this.activeTask();
    if (!task) return null;
    const cap = this.caps()[task.produces];
    const amount = this.amounts()[task.produces];
    if (amount >= cap || amount < cap * NEARLY_FULL) return null;
    const gain = this.balance(task.produces);
    return gain > 0 ? (cap - amount) / gain : null;
  });

  /** The first thing that the player doesn't have enough of for one loop of a task, or null. */
  shortOf({ cost = {} }: Task): ResourceId | null {
    const ids = Object.keys(cost) as ResourceId[];
    return ids.find((id) => this.amounts()[id] < cost[id]!) ?? null;
  }

  /** How many levels the player is above what a task needs. */
  private levelsAbove(task: Task): number {
    return Math.max(0, this.levels()[task.skill].level - task.level);
  }

  /** How much quicker a task goes than its basic time. */
  private taskSpeed(task: Task): number {
    return this.bareSpeed(task) * (this.wearsGloves(task) ? GLOVES_SPEED : 1);
  }

  private bareSpeed(task: Task): number {
    const fromLevel = task.cost ? 1 + SPEED_PER_LEVEL * this.levelsAbove(task) : 1;
    return fromLevel * this.multipliers().taskSpeed * this.mastery.quickness(task);
  }

  /** Whether a task goes faster because another one trains the same skill at the same time. */
  private wearsGloves(task: Task): boolean {
    if (!this.divinity.hasGift('gloves')) return false;
    const running = [this.activeTask(), ...this.sideTasks().filter((side) => this.canStart(side))];
    return (
      running.includes(task) && running.filter((each) => each?.skill === task.skill).length > 1
    );
  }

  /** How long one loop of a task takes, with bonuses. */
  loopSeconds(task: Task): number {
    return task.seconds / this.taskSpeed(task);
  }

  /** The chance that a loop works. It rises with the player's level and with bonuses. */
  successChance(task: Task): number {
    if (this.prestige.maker() === 'potter') return 1;
    if (task.successChance === undefined) return 1;
    if (this.divinity.hasGift('clamp') && task.skill !== 'refining') return 1;
    if (this.perks.has('secondNature') && this.mastery.level(materialOf(task)) === MAX_MASTERY) {
      // The Brittle glass challenge still makes refining harder.
      return task.skill === 'refining' ? Math.min(1, this.prestige.effects().refineSuccess) : 1;
    }
    const chance = task.successChance + SUCCESS_PER_LEVEL * this.levelsAbove(task);
    if (task.skill === 'refining') {
      const fromLevel = REFINE_SUCCESS_PER_LEVEL * (this.levels().refining.level - 1);
      const bare = Math.min(1, (chance + fromLevel) * this.multipliers().refineSuccess);
      // Mastery comes before the limit, so that the limit stays worth raising.
      const total = 1 - (1 - bare) * this.mastery.failures(task);
      const best = BEST_REFINE_SUCCESS[this.challenges.rewardRank('brittleGlass')];
      return Math.min(1, Math.min(best, total) * this.prestige.effects().refineSuccess);
    }
    // Steadiness makes failing rarer: at +100%, half as many loops fail.
    const failing = Math.max(0, 1 - chance) / this.multipliers().steadiness;
    return 1 - failing * this.mastery.failures(task);
  }

  /** How much a loop that works makes on average. 1.35 means a 35% chance of an extra one. */
  taskYield(task: Task): number {
    return this.baseYield(task) * this.prestige.multipliers().bounty * this.mastery.extra(task);
  }

  /** The same, before the boosts from glyphs and mastery. */
  private baseYield(task: Task): number {
    const { skill } = task;
    const bonuses = this.multipliers();
    const effects = this.prestige.effects();
    if (skill === 'refining') return bonuses.refining * effects.refining;
    if (skill === 'processing') {
      const fromLevel = EXTRA_PER_PROCESSING_LEVEL * (this.levels().processing.level - 1);
      return (bonuses.processing + fromLevel) * effects.processing;
    }
    if (skill === 'alchemy') return bonuses.alchemy * effects.alchemy;
    if (skill === 'runecrafting') {
      const fromLevel = Math.floor(this.levelsAbove(task) / LEVELS_PER_RUNE);
      return (bonuses.runecrafting + fromLevel) * effects.runecrafting;
    }
    // Both start at 1, so count that once.
    const base = (bonuses[skill] + bonuses.gathering - 1) * effects.gathering;
    return base * this.divinity.weatherFor(skill);
  }

  /** The experience for a loop that works, with bonuses. */
  taskXp(task: Task): number {
    return task.xp * this.skillXp(task.skill);
  }

  /** What the experience in a skill is multiplied by. */
  private skillXp(skill: SkillId): number {
    const isLowest = this.levels()[skill].level === this.lowestLevel();
    const patience = isLowest && this.divinity.hasGift('patience') ? LOWEST_XP : 1;
    return this.multipliers().xp * patience * this.divinity.weatherFor(skill);
  }

  /** The chance of a rare material in each loop that works. It can't pass 100%. */
  rareChance({ rare }: Task): number {
    const chance = this.multipliers().rareFinds * this.attributes.luck();
    return rare ? Math.min(1, rare.chance * chance) : 0;
  }

  /** How many of a rare material the player finds at a time. */
  readonly rareAmount = computed(() => (this.divinity.hasGift('magpie') ? MAGPIE_FINDS : 1));

  /** What the finished ranks of a research add together. */
  researchBonus({ id, bonus }: Research): Bonus {
    // Shaping leaves the stores alone, or what is in them wouldn't fit any more once it ends. The
    // tools have a shaping of their own.
    const isFixed = bonus.id === 'storage' || bonus.id === 'toolUpkeep';
    const strength = isFixed ? 1 : this.shaping.extra('research');
    return { ...bonus, amount: bonus.amount * this.ranks()[id] * strength };
  }

  /** The cost of the next rank, or null if there are no more or a seal is still in the way. */
  researchCost({ id, costs }: Research): Amounts | null {
    const cost = costs.slice(0, this.maxTier()).at(this.ranks()[id]);
    return cost ? this.discounted(cost, 'researchDiscount') : null;
  }

  /** The totals change ten times a second, but this changes once. */
  private readonly hasDug = computed(() => this.totals.totals().dug > 0);

  /** The research that the player knows about. Some of it waits until they have what it helps with. */
  readonly openResearch = computed(() => {
    const isOpen: Partial<Record<ResearchId, boolean>> = {
      lightHands: this.animation.isOpen(),
      wayfinding: this.familiars.found().length > 0,
      fieldwork: this.hasDug(),
      chandlery: this.prestige.hasRituals(),
      fireside: this.familiars.found().length > 0,
    };
    return this.research.filter(({ id }) => isOpen[id] ?? true);
  });

  /** The research that the player can pay for now, the one with the fewest ranks first. */
  readonly learnable = computed(() =>
    this.openResearch()
      .filter((research) => {
        const cost = this.researchCost(research);
        return cost && this.canAfford(cost);
      })
      .sort((a, b) => this.ranks()[a.id] - this.ranks()[b.id]),
  );

  /** Learns ranks until the player can't pay for any more. The lowest ones go first. */
  learnAll(): void {
    let count = 0;
    this.feedback.together(() => {
      for (; this.learnable().length > 0 && count < MOST_AT_ONCE; count++) {
        this.learn(this.learnable()[0], false);
      }
    });
    if (count === 0) return;
    const ranks = `${count} ${count === 1 ? 'rank' : 'ranks'}`;
    this.feedback.gained(`+${ranks}`);
    this.addLog(`Researched: ${ranks}.`);
  }

  learn(research: Research, tell = true): void {
    const cost = this.researchCost(research);
    if (!cost || !this.pay(cost)) return;

    this.ranks.update((ranks) => ({ ...ranks, [research.id]: ranks[research.id] + 1 }));
    this.journal.note(this.ranks());
    this.totals.count('researched');
    this.note({ kind: 'research' });
    if (!tell) return;
    this.feedback.gained(`${research.name} ${this.ranks()[research.id]}`);
    this.addLog(`Researched: ${research.name} ${this.ranks()[research.id]}.`);
  }

  /** Takes a discount off a cost. */
  private discounted(cost: Amounts, discount: 'itemDiscount' | 'researchDiscount'): Amounts {
    const { itemCost, researchCost } = this.prestige.effects();
    const factor = discount === 'itemDiscount' ? itemCost : researchCost;
    const share = 1 - Math.min(MAX_DISCOUNT, this.multipliers()[discount] - 1);
    return scaleAmounts(cost, share * factor);
  }

  isCrafted(item: Item): boolean {
    return this.crafted().includes(item.id);
  }

  isEquipped(item: Item): boolean {
    return item.slot === 'finger'
      ? this.rings().includes(item.id)
      : this.equipped()[item.slot] === item.id;
  }

  /** The rings on the player's fingers, lowest tier first within each kind. */
  readonly wornRings = computed(() =>
    this.items.filter((item) => item.slot === 'finger' && this.isEquipped(item)),
  );

  /** Whether the item can go on without the player choosing what to take off. */
  hasRoomFor(item: Item): boolean {
    return item.slot === 'finger'
      ? this.rings().length < RING_FINGERS
      : this.equipped()[item.slot] === null;
  }

  craftCost(item: Item): Amounts {
    return this.discounted(item.cost, 'itemDiscount');
  }

  /** Makes an item, and equips it if its slot is empty or, for a ring, a finger is free. */
  craft(item: Item, tell = true): void {
    if (this.isCrafted(item) || item.tier > this.maxTier() || !this.isKnown(item.line)) return;
    if (!this.pay(this.craftCost(item))) return;

    this.crafted.update((ids) => [...ids, item.id]);
    this.totals.count('crafted');
    this.rollQuality(item);
    this.crafting.learn(craftingXp(item.tier));
    this.note({ kind: 'craft' });
    const isRoom = this.hasRoomFor(item);
    const older = isRoom ? null : this.weakerThan(item);
    if (older) this.takeOff(older);
    if (isRoom || older) this.putOn(item);
    if (!tell) return;
    const name = this.itemName(item);
    this.feedback.gained(name);
    this.addLog(`Crafted: ${name}.`);
    if (isRoom) this.addLog(`Equipped: ${name}.`);
    if (older) this.addLog(`Equipped: ${name}, in place of ${this.itemName(older)}.`);
  }

  /** Tells the player about the pages of the collection book that have just become full. */
  private fillBook(): void {
    const pages = this.book.fill(this.bookState());
    for (const { name, rewardText } of pages) {
      this.addLog(
        `A page of your collection book is full: ${name} (${rewardText ?? 'every one'}).`,
      );
    }
    if (pages.length === 0) return;
    const title =
      pages.length === 1 ? `${pages[0].name}: a full page` : `${pages.length} full pages`;
    const isComplete = this.book.isComplete();
    if (isComplete) {
      this.addLog('Your collection book is full. There’s one more page, at the back.');
    }
    this.celebrate(
      'book',
      isComplete ? 'Your collection book is full' : title,
      isComplete
        ? 'There’s one more page, at the back. Find it on the Character screen.'
        : 'See your collection book on the Character screen.',
      true,
    );
  }

  /** Decides by chance whether an item that the player has just made is better than usual. */
  private rollQuality(item: Item): void {
    const quality = pickQuality(Math.random(), this.crafting.luck());
    if (this.divinity.hasGift('pencil') && (!quality || quality.id === 'fine')) {
      // Every item gets this, so it isn't news, and it doesn't count towards deeds and titles.
      this.qualities.update((all) => ({ ...all, [item.id]: 'superb' }));
      return;
    }
    if (!quality) return;
    this.qualities.update((all) => ({ ...all, [item.id]: quality.id }));
    if (quality.id === 'fine') return; // there are too many of these to stop for each one
    this.totals.count(quality.id);
    const isLegendary = quality.id === 'legendary';
    const text = isLegendary
      ? `You’ve made a legendary ${inSentence(item.name)}. It’s ${quality.text}.`
      : `This one is ${quality.text}.`;
    this.celebrate(`craft.${item.id}`, this.itemName(item), text, isLegendary);
    if (!isLegendary) return;
    this.book.addLegend(item.line);
    this.addLog(text);
  }

  /** The item's quality, or null if there is nothing special about it. */
  itemQuality({ id }: Item): Quality | null {
    const quality = this.qualities()[id];
    return quality ? QUALITIES[quality] : null;
  }

  /** Makes everything that the player can pay for. */
  craftAll(): void {
    const made: Item[] = [];
    this.feedback.together(() => {
      for (let count = 0; count < MOST_AT_ONCE; count++) {
        const next = this.nextItems().find((item) => this.canAfford(this.craftCost(item)));
        if (!next) return;
        this.craft(next, false);
        made.push(next);
      }
    });
    if (made.length === 0) return;
    const names = (items: Item[]) => items.map((item) => this.itemName(item)).join(', ');
    made.forEach((item) => this.feedback.gained(this.itemName(item)));
    this.addLog(`Crafted: ${names(made)}.`);
    const worn = made.filter((item) => this.isEquipped(item));
    if (worn.length > 0) this.addLog(`Equipped: ${names(worn)}.`);
  }

  /**
   * What the player can take off for a new item: an older one of the same kind that is weaker. One
   * that is enchanted or written on stays on, because the player has put work into it.
   */
  private weakerThan(item: Item): Item | null {
    return (
      this.items.find(
        (each) =>
          each.line === item.line &&
          each.tier < item.tier &&
          this.isEquipped(each) &&
          !this.enchanted()[each.id] &&
          !this.written()[each.id] &&
          this.itemBonus(each).amount < this.itemBonus(item).amount,
      ) ?? null
    );
  }

  /**
   * Whether the player knows how to make a kind of item. Ancient ones take a blueprint, and some are
   * only of use with a familiar.
   */
  private isKnown(line: ItemLineId): boolean {
    if (FAMILIAR_LINES.includes(line)) return this.familiars.found().length > 0;
    return !isAncientLine(line) || this.archaeology.knows(line);
  }

  /**
   * The highest tier that the player's skills reached, on average, in an earlier telling. The player remembers
   * how to make those items, so they don't have to go through the tiers one by one again.
   */
  readonly knownTier = computed(
    () => TIER_LEVELS.filter((level) => level <= this.prestige.sealLevel()).length,
  );

  /**
   * The next item to make of each kind: one tier above the best that the player has made. If they
   * know better ones from an earlier telling, it is the best of those that they can pay for.
   */
  readonly nextItems = computed(() => this.nextItemsWithin((cost) => this.canAfford(cost)));

  /** The same, for somebody who may not spend everything that the player has. */
  nextItemsWithin(isAllowed: (cost: Amounts) => boolean): Item[] {
    return ITEM_LINES.filter((line) => this.isKnown(line)).flatMap((line) => {
      const tiers = this.items.filter((item) => item.line === line);
      const best = tiers.map((item) => this.isCrafted(item)).lastIndexOf(true);
      const open = tiers.slice(0, this.maxTier()).slice(best + 1);
      if (open.length === 0) return [];
      // Every ring has a finger to go on, so with rings no tier is worth skipping.
      const known = open.filter(({ slot, tier }) => slot !== 'finger' && tier <= this.knownTier());
      return [known.filter((item) => isAllowed(this.craftCost(item))).at(-1) ?? open[0]];
    });
  }

  /**
   * The two best items of each kind, and whatever is equipped or legendary. Other old ones only add
   * clutter.
   */
  readonly usefulItems = computed(() => {
    const best = ITEM_LINES.flatMap((line) =>
      this.items.filter((item) => item.line === line && this.isCrafted(item)).slice(-2),
    );
    return this.items.filter(
      (item) =>
        best.includes(item) || this.isEquipped(item) || this.qualities()[item.id] === 'legendary',
    );
  });

  /** How many times as strong an item is as a plain one, now or after some more improvements. */
  private itemStrength(item: Item, more: number): number {
    const quality = this.itemQuality(item)?.strength ?? 1;
    return quality * (1 + IMPROVEMENT_STEP * (this.improvements()[item.id] + more));
  }

  /** The item's base trait, with its quality and improvements, now or after some more of them. */
  itemBonus(item: Item, more = 0): Bonus {
    return { ...item.bonus, amount: item.bonus.amount * this.itemStrength(item, more) };
  }

  /** The second trait of ancient equipment, in the same way, or null for anything else. */
  itemSecondBonus(item: Item, more = 0): Bonus | null {
    const { secondBonus } = item;
    if (!secondBonus) return null;
    return { ...secondBonus, amount: secondBonus.amount * this.itemStrength(item, more) };
  }

  /** What a signet takes away, or null. The amount is negative, such as -0.05 for 5% less. */
  itemDrawback({ drawback }: Item): Bonus | null {
    return drawback ?? null;
  }

  /** The item's name with its improvements, such as "Fine oak staff +3". */
  itemName(item: Item): string {
    const level = this.improvements()[item.id];
    const name = this.shortName(item);
    return level > 0 ? `${name} +${level}` : name;
  }

  /** The same without its improvements. A legendary item has a name of its own. */
  shortName({ id, line, name }: Item): string {
    const quality = this.qualities()[id];
    if (!quality) return name;
    if (quality === 'legendary') return LEGENDARY_NAMES[line];
    return `${QUALITIES[quality].name} ${inSentence(name)}`;
  }

  readonly maxImprovements = computed(
    () => this.prestige.currentPath()?.maxImprovements ?? MAX_IMPROVEMENTS,
  );

  /** The cost of one improvement for an item that already has this many, or null if there is none. */
  private improvementCost(item: Item, level: number): Amounts | null {
    if (level >= this.maxImprovements()) return null;
    const growth = IMPROVEMENT_COST_GROWTH ** level;
    const cost = scaleAmounts(item.cost, IMPROVEMENT_COST * growth);
    cost[item.improvedWith] = Math.ceil(IMPROVEMENT_SECONDS * (item.tier + 2) * growth);
    return this.discounted(cost, 'itemDiscount');
  }

  /** What the player gets if they ask for this many improvements, or null if it can't get better. */
  planImprovement(item: Item, wanted = 1): Purchase | null {
    const level = this.improvements()[item.id];
    return this.planPurchase(wanted, (index) => this.improvementCost(item, level + index));
  }

  improve(item: Item, wanted = 1, tell = true): void {
    const plan = this.planImprovement(item, wanted);
    if (!this.isCrafted(item) || !plan || !this.pay(plan.cost)) return;

    this.improvements.update((levels) => ({
      ...levels,
      [item.id]: levels[item.id] + plan.count,
    }));
    this.totals.count('improved', plan.count);
    this.note({ kind: 'improve' }, plan.count);
    if (!tell) return;
    this.feedback.gained(this.itemName(item));
    this.addLog(`Improved: ${this.itemName(item)}.`);
  }

  /** What the player wears, rings included. */
  private readonly wornItems = computed(() => this.items.filter((item) => this.isEquipped(item)));

  /** The worn items that the player can pay to improve now, the least improved first. */
  readonly improvable = computed(() =>
    this.wornItems()
      .filter((item) => {
        const plan = this.planImprovement(item);
        return plan && this.canAfford(plan.cost);
      })
      .sort((a, b) => this.improvements()[a.id] - this.improvements()[b.id]),
  );

  /** Improves everything that the player wears as far as they can pay for it, evenly. */
  improveAll(): void {
    // A set holds each item once, however many times it gets better.
    const better = new Set<Item>();
    this.feedback.together(() => {
      for (let count = 0; count < MOST_AT_ONCE && this.improvable().length > 0; count++) {
        const item = this.improvable()[0];
        this.improve(item, 1, false);
        better.add(item);
      }
    });
    if (better.size === 0) return;
    const names = [...better].map((item) => this.itemName(item));
    names.forEach((name) => this.feedback.gained(name));
    this.addLog(`Improved: ${names.join(', ')}.`);
  }

  /** The extra bonus from the item's enchantment, or null if it has none. */
  enchantmentBonus(item: Item): Bonus | null {
    const current = this.enchanted()[item.id];
    const enchantment = this.enchantments.find(({ id }) => id === current?.id);
    if (!current || !enchantment) return null;
    return {
      ...enchantment.bonus,
      amount: this.enchantmentAmount(item, enchantment, current.level + this.pushLevels(item)),
    };
  }

  /** How strong an enchantment is on this item at a level. Rings hold only a part of it. */
  enchantmentAmount({ slot }: Item, { bonus }: Enchantment, level: number): number {
    const share = slot === 'finger' ? RING_ENCHANTMENT : 1;
    // The attributes are part of the effects themselves, so nothing else can make this one stronger.
    const factor = bonus.id === 'attributes' ? 1 : this.prestige.effects().enchanting;
    return bonus.amount * level * share * factor;
  }

  /** The name and level of the item's enchantment, such as "Power 2", or null if it has none. */
  enchantmentName(item: Item): string | null {
    const current = this.enchanted()[item.id];
    const enchantment = this.enchantments.find(({ id }) => id === current?.id);
    if (!current || !enchantment) return null;
    const levels = this.pushLevels(item);
    return `${enchantment.name} ${current.level}${levels > 0 ? ` +${levels}` : ''}`;
  }

  /**
   * The level that an item would get from this enchantment. Using the same one again raises its
   * level, and a different one starts again from level 1.
   */
  nextEnchantmentLevel(item: Item, enchantment: Enchantment): number {
    const current = this.enchanted()[item.id];
    return current?.id === enchantment.id ? current.level + 1 : 1;
  }

  /**
   * What the player gets if they ask for this many levels, or null if there are no more or a seal
   * is still in the way.
   */
  planEnchantment(item: Item, enchantment: Enchantment, wanted = 1): Purchase | null {
    const costs = enchantment.costs.slice(0, this.maxTier());
    const next = this.nextEnchantmentLevel(item, enchantment) - 1;
    return this.planPurchase(wanted, (index) => costs[next + index] ?? null);
  }

  /** Puts an enchantment on an item. An item holds one, so a different one replaces the old one. */
  enchant(item: Item, enchantment: Enchantment, wanted = 1, tell = true): void {
    const plan = this.planEnchantment(item, enchantment, wanted);
    if (!this.isCrafted(item) || !plan || !this.pay(plan.cost)) return;

    const first = this.nextEnchantmentLevel(item, enchantment);
    const level = first + plan.count - 1;
    this.enchanted.update((all) => ({ ...all, [item.id]: { id: enchantment.id, level } }));
    if (this.pushed()?.item === item.id) this.pushed.set(null);
    this.totals.count('enchanted', plan.count);
    this.crafting.learn(enchantingXp(first, level));
    this.note({ kind: 'enchant' }, plan.count);
    if (!tell) return;
    this.feedback.gained(`${enchantment.name} ${level}`);
    this.addLog(`Enchanted: ${this.shortName(item)} with ${enchantment.name} ${level}.`);
  }

  /** How many levels past its limit the item's enchantment is. */
  pushLevels(item: Item): number {
    const pushed = this.pushed();
    return pushed?.item === item.id ? pushed.levels : 0;
  }

  /**
   * What the next push past the limit costs, or null if the item's enchantment isn't at its limit
   * yet or can't go any further.
   */
  pushCost(item: Item): Amounts | null {
    const current = this.enchanted()[item.id];
    const enchantment = this.enchantments.find(({ id }) => id === current?.id);
    const levels = this.pushLevels(item);
    if (!enchantment || this.planEnchantment(item, enchantment) || levels >= MOST_PUSHES) {
      return null;
    }
    return { shards: PUSH_SHARDS * (levels + 1) };
  }

  /** Pushes an item's enchantment one level past its limit. Only one can be, so another one goes back. */
  push(item: Item): void {
    const cost = this.pushCost(item);
    if (!this.isCrafted(item) || !cost || !this.pay(cost)) return;
    this.pushed.set({ item: item.id, levels: this.pushLevels(item) + 1 });
    this.feedback.gained(this.enchantmentName(item)!);
    this.addLog(`Pushed past its limit: ${this.enchantmentName(item)} on ${this.shortName(item)}.`);
  }

  /** The enchantments on worn items that the player can pay to raise now, the lowest first. */
  readonly raisable = computed(() =>
    this.wornItems()
      .flatMap((item) => {
        const current = this.enchanted()[item.id];
        const enchantment = this.enchantments.find(({ id }) => id === current?.id);
        const plan = enchantment && this.planEnchantment(item, enchantment);
        if (!current || !plan || !this.canAfford(plan.cost)) return [];
        return [{ item, enchantment, level: current.level }];
      })
      .sort((a, b) => a.level - b.level),
  );

  /** Raises the enchantments on everything that the player wears, evenly. */
  raiseAll(): void {
    const stronger = new Set<Item>();
    this.feedback.together(() => {
      for (let count = 0; count < MOST_AT_ONCE && this.raisable().length > 0; count++) {
        const { item, enchantment } = this.raisable()[0];
        this.enchant(item, enchantment, 1, false);
        stronger.add(item);
      }
    });
    if (stronger.size === 0) return;
    for (const item of stronger) this.feedback.gained(this.enchantmentName(item)!);
    const list = [...stronger].map(
      (item) => `${this.shortName(item)} with ${this.enchantmentName(item)}`,
    );
    this.addLog(`Enchanted: ${list.join(', ')}.`);
  }

  /** The word on an item, or null if it has none. */
  wordOn(item: Item): WordOnItem | null {
    const current = this.written()[item.id];
    const word = this.words.find(({ id }) => id === current?.id);
    return current && word ? { word, tier: current.tier, fourth: current.fourth } : null;
  }

  /** What a word adds when it is written in runes of some tier, with a fourth rune if it has one. */
  wordBonuses({ bonuses }: Word, tier: Tier, fourth?: FamilyId): Bonus[] {
    const strength = tier * this.prestige.effects().words;
    const extra = fourth && FOURTH_RUNES[fourth];
    const all = bonuses.map(({ id, amount }) => ({
      id,
      amount: (amount + (extra?.id === id ? extra.amount : 0)) * strength,
    }));
    if (extra && !bonuses.some(({ id }) => id === extra.id)) {
      all.push({ id: extra.id, amount: extra.amount * strength });
    }
    return all;
  }

  /** Whether the player can add this rune to the word on an item. */
  canAddFourth(item: Item, fourth: FamilyId): boolean {
    const current = this.written()[item.id];
    return (
      this.divinity.has('names') &&
      !!current &&
      current.fourth !== fourth &&
      this.canAfford(fourthCost(fourth, current.tier))
    );
  }

  /** Adds a fourth rune to the word on an item, in place of the one that it has. */
  addFourth(item: Item, fourth: FamilyId): void {
    const current = this.written()[item.id];
    if (!current || !this.canAddFourth(item, fourth)) return;
    if (!this.pay(fourthCost(fourth, current.tier))) return;
    this.written.update((all) => ({ ...all, [item.id]: { ...current, fourth } }));
    const { name } = this.words.find(({ id }) => id === current.id)!;
    this.feedback.gained('A fourth rune');
    this.addLog(`Added a fourth rune to ${name} on ${this.shortName(item)}.`);
  }

  /** The highest tier of runes for an item: its own, or the best that the player can carve if that is lower. */
  wordTier(item: Item): Tier {
    const { level } = this.levels().runecrafting;
    const reached = TIERS.filter((tier) => tier <= item.tier && TIER_LEVELS[tier - 1] <= level);
    return reached.at(-1) ?? 1;
  }

  /**
   * The tier to write a word in: the one that the player chose, as far as the item takes it. Without
   * a choice it's the best that they have the runes for, or the highest if they have too few of all.
   */
  tierToWrite(item: Item, word: Word, chosen: Tier | null = null): Tier {
    const most = this.wordTier(item);
    if (chosen) return Math.min(chosen, most) as Tier;
    const current = this.written()[item.id];
    // The same word again only makes sense in better runes.
    const least = current?.id === word.id ? current.tier : 0;
    const paid = TIERS.filter(
      (tier) => tier > least && tier <= most && this.canAfford(this.writeCost(item, word, tier)),
    );
    return paid.at(-1) ?? most;
  }

  /** The fourth rune that stays when the player writes this word, which is the one on the same word. */
  keptFourth(item: Item, word: Word): FamilyId | undefined {
    const current = this.written()[item.id];
    return current?.id === word.id ? current.fourth : undefined;
  }

  /** What it costs to write a word on an item. The same word in better runes brings its fourth along. */
  writeCost(item: Item, word: Word, tier: Tier): Amounts {
    const cost = { ...wordCost(word, tier) };
    const fourth = this.keptFourth(item, word);
    for (const { id, amount } of fourth ? listAmounts(fourthCost(fourth, tier)) : []) {
      cost[id] = (cost[id] ?? 0) + amount;
    }
    return cost;
  }

  /** Whether the player can write this, and whether it would change anything. */
  canWrite(item: Item, word: Word, chosen: Tier | null = null): boolean {
    const current = this.written()[item.id];
    const tier = this.tierToWrite(item, word, chosen);
    const isNew = current?.id !== word.id || current.tier < tier;
    return this.isCrafted(item) && isNew && this.canAfford(this.writeCost(item, word, tier));
  }

  /** Writes a word on an item. An item holds one, so it replaces the word that was there. */
  write(item: Item, word: Word, chosen: Tier | null = null): void {
    if (item.slot === 'finger' || !this.canWrite(item, word, chosen)) return;
    const tier = this.tierToWrite(item, word, chosen);
    const fourth = this.keptFourth(item, word);
    if (!this.pay(this.writeCost(item, word, tier))) return;
    const written = { id: word.id, tier, ...(fourth && { fourth }) };
    this.written.update((all) => ({ ...all, [item.id]: written }));
    this.book.addWord(word.id);
    this.totals.count('inscribed');
    this.note({ kind: 'write' });
    this.feedback.gained(word.name);
    this.addLog(`Wrote ${word.name} on ${this.shortName(item)}, in runes of tier ${tier}.`);
  }

  /**
   * Equips a crafted item in place of whatever is in its slot, or takes it off if it is equipped.
   * A ring needs a free finger, because the game can't know which of ten rings to take off.
   */
  toggleEquipped(item: Item): void {
    if (!this.isCrafted(item)) return;

    const removing = this.isEquipped(item);
    if (removing) this.takeOff(item);
    else if (item.slot === 'finger' && !this.hasRoomFor(item)) return;
    else this.putOn(item);
    this.addLog(`${removing ? 'Took off' : 'Equipped'}: ${this.shortName(item)}.`);
  }

  private putOn({ id, slot }: Item): void {
    if (slot === 'finger') this.rings.update((rings) => [...rings, id]);
    else this.equipped.update((equipped) => ({ ...equipped, [slot]: id }));
  }

  private takeOff({ id, slot }: Item): void {
    if (slot === 'finger') this.rings.update((rings) => rings.filter((each) => each !== id));
    else this.equipped.update((equipped) => ({ ...equipped, [slot]: null }));
  }

  /** What the player is wearing, rings included. */
  readonly wornIds = computed(() => this.wornItems().map(({ id }) => id));

  itemOf(id: ItemId): Item {
    return this.items.find((item) => item.id === id)!;
  }

  /** The items that each outfit means at the moment. Only works them out again if something changed. */
  private readonly itemsByOutfit = computed(
    () => new Map(this.outfits.outfits().map((outfit) => [outfit.id, this.findItems(outfit)])),
  );

  outfitItems({ id }: Outfit): Item[] {
    return this.itemsByOutfit().get(id) ?? [];
  }

  /**
   * For each item in an outfit, the strongest one of its kind that the player has made. One that is
   * enchanted or written on is still the right one, because the player has put work into it.
   */
  private findItems({ items, isFresh }: Outfit): Item[] {
    const saved = items.map((id) => this.itemOf(id));
    const made = this.items.filter((item) => this.isCrafted(item));
    const isKept = (item: Item) =>
      isFresh && made.includes(item) && !!(this.enchanted()[item.id] || this.written()[item.id]);
    const found = new Set(saved.filter(isKept));
    for (const item of saved) {
      if (isKept(item)) continue;
      const best = made
        .filter((each) => kindOf(each) === kindOf(item) && !found.has(each))
        .reduce<Item | null>(
          (a, b) => (a && this.itemBonus(a).amount > this.itemBonus(b).amount ? a : b),
          null,
        );
      if (best) found.add(best);
    }
    return this.items.filter((item) => found.has(item));
  }

  /** The rings for an outfit. Fingers that it leaves free keep any ring that does no harm. */
  private outfitRings(items: Item[]): ItemId[] {
    const rings = items.filter(({ slot }) => slot === 'finger');
    const others = this.wornRings().filter((ring) => !ring.drawback && !rings.includes(ring));
    return [...rings, ...others].slice(0, RING_FINGERS).map(({ id }) => id);
  }

  isOutfitOn(outfit: Outfit): boolean {
    const items = this.outfitItems(outfit);
    if (items.length === 0 || !items.every((item) => this.isEquipped(item))) return false;
    return this.outfitRings(items).length === this.rings().length;
  }

  /** Changes everything at once. A slot that the outfit has nothing for stays as it is. */
  wearOutfit(outfit: Outfit, tell = true): void {
    if (this.isOutfitOn(outfit)) return;
    const items = this.outfitItems(outfit);
    if (items.length === 0) return;
    const rings = this.outfitRings(items);
    const clothes = items.filter(({ slot }) => slot !== 'finger');
    this.equipped.update((equipped) => ({
      ...equipped,
      ...Object.fromEntries(clothes.map(({ id, slot }) => [slot, id])),
    }));
    this.rings.set(rings);
    if (tell) this.addLog(`Changed into: ${outfit.name}.`);
  }

  /** Puts on the outfit that the player linked to the active task. Returns false if there is none. */
  private wearLinkedOutfit(): boolean {
    const skill = this.activeTask()?.skill;
    const outfit = skill && this.outfits.forSkill(skill);
    if (!outfit || this.outfitItems(outfit).length === 0) return false;
    this.wearOutfit(outfit, false);
    return true;
  }

  /** Starts a task, or stops it if it is active. Stopping loses the current loop's progress. */
  toggleTask(task: Task): void {
    const stopping = this.activeTaskId() === task.id;
    if (!stopping && !this.canStart(task)) return;

    const rest = this.restOfActive();
    this.setActive(stopping ? null : task.id);
    // This is now the task that carries on after the queue, so an older one doesn't come back.
    if (!stopping) this.queue.set(this.linedUp());
    this.putBack(rest);
    this.lastHasRest = stopping && rest !== null;
    // The player wants this now, so the queue waits until they say so, or until this ends.
    this.queuePaused.set(stopping || this.queue().length > 0);
    this.addLog(`${stopping ? 'Stopped' : 'Started'}: ${task.name}.`);
  }

  /** Starts the task that the player has just stopped again. One from the queue goes on where it was. */
  startAgain(): void {
    const last = this.lastTask();
    const first = this.linedUp().at(0);
    const isRest = this.lastHasRest && first?.taskId === last?.id;
    if (first && isRest && this.queueProblem(first) === null) this.startQueue();
    else if (last) this.toggleTask(last);
  }

  isAside(id: TaskId): boolean {
    return this.sideTasks().some((task) => task.id === id);
  }

  /** How fast a side task goes. Only the first one gets quicker with the perk. */
  private sideSpeed(place: number): number {
    // The hands from the void take the first places, because they're the fastest.
    if (place < this.void.hands()) return 1;
    place -= this.void.hands();
    const extra =
      (this.divinity.has('shadow') ? EXTRA_HANDS : 0) +
      (this.keepsake.has('hand') ? HAND_SPEED : 0);
    if (this.prestige.maker() === 'mill') return MILL_SIDE_SPEED + extra;
    return (place === 0 && this.perks.has('sideWork') ? SIDE_WORK_SPEED : SIDE_SPEED) + extra;
  }

  /**
   * Makes a task a side task, or stops it. It needs no materials yet, because it can wait. With no
   * place left it takes that of the oldest one.
   */
  toggleSideTask(task: Task): void {
    const stopping = this.isAside(task.id);
    if (this.sidePlaces() === 0 || (!stopping && !this.isUnlocked(task))) return;
    const others = this.sideTasks()
      .map(({ id }) => id)
      .filter((id) => id !== task.id);
    this.chosenSideIds.set(stopping ? others : [...others, task.id].slice(-this.sidePlaces()));
    this.sideElapsed.update((all) => ({ ...all, [task.id]: 0 }));
    this.addLog(`${stopping ? 'Stopped' : 'Started'} on the side: ${task.name}.`);
  }

  /** Whether one of the player's tools does this task. */
  isAnimated(id: TaskId): boolean {
    return this.animation.tools().some(({ task }) => task.id === id);
  }

  /**
   * Gives a task to a tool, or stops the tool that does it. With no place left it goes to the oldest
   * tool. It needs no materials yet, because a tool can wait.
   */
  toggleTool(task: Task): void {
    const tools = this.animation.tools();
    const own = tools.find((tool) => tool.task.id === task.id);
    if (own) this.removeTool(own);
    else if (tools.length < this.animation.places()) this.wakeTool(task);
    else if (tools.length > 0) this.giveTool(tools[0], task);
  }

  /** Wakes one more tool for a task, if the player's mana can carry it. */
  wakeTool(task: Task): void {
    if (!this.isUnlocked(task) || !this.animation.add(task)) return;
    this.addLog(`You wake ${toolName(task)}: ${task.name}.`);
    if (this.animation.tools().length === 2) {
      this.addLog('You wake a second tool, and have to sit down for a moment.');
    }
  }

  /** Gives a tool something else to do, and wakes it if it was resting. */
  giveTool(tool: AnimatedTool, task: Task): void {
    if (!canAnimate(task) || !this.isUnlocked(task)) return;
    if (tool.task.id === task.id) {
      // The same task again: the loop that it's in the middle of goes on.
      if (!tool.isResting) return;
      this.animation.change(tool.id, { isResting: false });
    } else {
      this.animation.change(tool.id, { task, isResting: false });
    }
    this.addLog(`You wake ${toolName(task)}: ${task.name}.`);
  }

  /** Lets all the tools rest at once, or wakes them again. */
  restTools(isResting: boolean): void {
    for (const { id } of this.animation.tools()) this.animation.change(id, { isResting });
    if (isResting) {
      this.addLog('All your tools are resting. You feel as if you’d slept for a week.');
    }
  }

  removeTool(tool: AnimatedTool): void {
    this.animation.remove(tool.id);
    this.addLog(`You hang ${toolName(tool.task)} back on its hook.`);
  }

  /** Makes a task the active one, from its first loop. */
  private setActive(id: TaskId | null, loops: number | null = null, untilFull = false): void {
    if (!id) this.lastTask.set(this.activeTask());
    this.activeTaskId.set(id);
    this.activeLoops.set(loops);
    this.untilFull.set(untilFull);
    this.loopsDone.set(0);
    this.taskElapsed.set(0);
    this.lastResult.set(null);
    if (!this.wearLinkedOutfit()) this.autoEquip();
  }

  /** Puts on the best items for the active task, once the player has earned that. */
  private autoEquip(): void {
    const reward = this.challenges.rewardRank('bareHands');
    if (reward === 0 || !this.prestige.autoEquip()) return;
    // The first half of the reward only looks after the hands.
    const slots = reward === 1 ? this.slots.filter(({ id }) => id === 'hand') : this.slots;
    const skill = this.activeTask()?.skill;
    const lines: Partial<Record<SlotId, ItemLineId>> = {
      hand: skill ? 'tools' : 'staff',
      head: skill === 'refining' ? 'circlet' : skill === 'alchemy' ? 'mask' : 'hood',
      body: skill === 'processing' ? 'apron' : 'robe',
      feet: this.activeTask() && !this.activeTask()?.cost ? 'boots' : 'sandals',
      charm: skill === 'runecrafting' ? 'talisman' : 'amulet',
    };
    this.equipped.update((equipped) => {
      const next = { ...equipped };
      let hasChanged = false;
      for (const { id } of slots) {
        // The player chose to wear something ancient, which has traits for every kind of work, or
        // something for another purpose than a task. What is on their back stays there too.
        const worn = this.items.find((item) => item.id === equipped[id]);
        if (!lines[id]) continue;
        if (worn && (isAncientLine(worn.line) || SPARE_LINES.includes(worn.line))) continue;
        const made = this.items.filter((item) => item.line === lines[id] && this.isCrafted(item));
        next[id] = made.at(-1)?.id ?? equipped[id];
        hasChanged ||= next[id] !== equipped[id];
      }
      // With the same object, Angular sees that nothing has changed, and doesn't work out every
      // bonus again. A queue of short tasks comes through here all the time.
      return hasChanged ? next : equipped;
    });
    if (reward > 1) {
      const best = this.bestRings(skill);
      this.rings.update((rings) =>
        best.length === rings.length && best.every((id) => rings.includes(id)) ? rings : best,
      );
    }
  }

  /** The best ten rings for a task, or for making mana if there is no task. */
  private bestRings(skill: SkillId | undefined): ItemId[] {
    const wanted: BonusId[] = skill
      ? ['taskSpeed', 'xp', skill, skill === 'refining' ? 'refineSuccess' : 'rareFinds']
      : ['magic', 'herbalism', 'buildings'];
    if (FAMILIES.some((family) => family.skill === skill)) wanted.push('gathering');
    // A ring that helps comes first, then one that at least does no harm. Higher tiers break ties.
    const worth = ({ bonus, drawback, tier }: Item) =>
      (wanted.includes(bonus.id) ? 200 : 0) -
      (drawback && wanted.includes(drawback.id) ? 100 : 0) +
      tier;
    return this.items
      .filter((item) => item.slot === 'finger' && this.isCrafted(item))
      .sort((a, b) => worth(b) - worth(a))
      .slice(0, RING_FINGERS)
      .map(({ id }) => id);
  }

  /** The materials can still arrive before the task's turn, so only the level matters here. */
  canQueue(task: Task): boolean {
    return this.isUnlocked(task) && this.linedUp().length < this.queuePlaces();
  }

  /**
   * Adds a task to the queue, and lets the queue go on if it was paused. If nothing else is going on,
   * the task starts straight away.
   */
  addToQueue(task: Task, loops: number | null, untilFull = false): void {
    if (!this.canQueue(task)) return;

    const isEmpty = !this.activeTask() && this.queue().length === 0;
    this.enqueue(queued(task.id, loops, untilFull));
    this.addLog(`Added to the queue: ${task.name}.`);
    this.feedback.gained(isEmpty && this.canStart(task) ? 'Started' : 'Added to the queue');
    this.startQueue();
  }

  /** Puts a task at the end of the queue, but before the endless one. */
  private enqueue(entry: QueuedTask): void {
    this.queue.update((queue) => this.tidyQueue([...queue, entry]));
  }

  /**
   * Puts the endless task last and drops what there is no place for. There can only be one endless
   * task, because a second one would never get its turn. The others end when their store is full.
   */
  private tidyQueue(queue: QueuedTask[]): QueuedTask[] {
    const endless = this.isActiveEndless() ? undefined : queue.find(isEndless);
    const others = queue
      .filter((entry) => entry !== endless)
      .map((entry) => (isEndless(entry) ? queued(entry.taskId, null, true) : entry))
      // One more than the player can add: the active task waits here too when a repeating queue
      // stands still.
      .slice(0, this.queuePlaces() + 1);
    return endless ? [...others, endless] : others;
  }

  /**
   * What the active task still has to do, if it came from the queue. In a queue that repeats it's the
   * whole task, or it would get shorter every time.
   */
  private restOfActive(): QueuedTask | null {
    const task = this.activeTask();
    const loops = this.repeatQueue() ? this.activeLoops() : this.loopsLeft();
    if (!task || this.isActiveEndless() || loops === 0) return null;
    return queued(task.id, loops, this.untilFull());
  }

  /** Puts the rest of a task at the front of the queue, so that the player doesn't lose it. */
  private putBack(rest: QueuedTask | null): void {
    if (rest) this.queue.update((queue) => this.tidyQueue([rest, ...queue]));
  }

  removeFromQueue(index: number): void {
    this.queue.update((queue) => queue.filter((_, each) => each !== index));
  }

  /** Drops the active task, with whatever is left of it, and goes on with the queue. */
  dropActive(): void {
    const task = this.activeTask();
    if (!task) return;
    this.setActive(null);
    this.lastHasRest = false;
    this.addLog(`Stopped: ${task.name}.`);
    this.startQueue();
  }

  /** Changes how many loops a task in the queue does. */
  changeQueued(index: number, loops: number | null, untilFull = false): void {
    this.queue.update((queue) =>
      queue.map((entry, each) => (each === index ? queued(entry.taskId, loops, untilFull) : entry)),
    );
  }

  /** Lets the queue go on after a pause. */
  startQueue(): void {
    this.queuePaused.set(false);
    if (!this.activeTask()) this.startNext();
  }

  /** Why a task in the queue can't start yet, or null if it can. */
  queueProblem({ taskId }: QueuedTask): 'level' | 'materials' | 'full' | null {
    const task = TASK_BY_ID.get(taskId);
    if (!task || !this.isUnlocked(task)) return 'level';
    if (!this.canStart(task)) return 'materials';
    return this.isFull(task.produces) ? 'full' : null;
  }

  /**
   * The first task lined up that can start now, or else the endless one. The work itself has to ask
   * this and not the computed signal, which doesn't see the amounts change: see changeAmounts().
   */
  private findNext(): QueuedTask | null {
    const canStart = (entry: QueuedTask) => this.queueProblem(entry) === null;
    return this.linedUp().find(canStart) ?? this.queue().find(canStart) ?? null;
  }

  /**
   * Starts the first task in the queue that can start. If all that they lack is room, the first of
   * those becomes the active one and waits, so that the player sees what is the matter. Returns false
   * if there is none.
   */
  private startNext(): boolean {
    const next =
      this.findNext() ??
      this.queue().find((entry) => !entry.untilFull && this.queueProblem(entry) === 'full');
    if (!next) return false;
    this.startQueued(next);
    return true;
  }

  private startQueued(next: QueuedTask): void {
    // The ones before it have no materials, or no room. They keep their places and get another chance later.
    this.queue.update((queue) => queue.filter((entry) => entry !== next));
    this.setActive(next.taskId, next.loops, next.untilFull);
  }

  /** Whether the active task has no limit, so that it goes on until the player stops it. */
  readonly isActiveEndless = computed(
    () => !!this.activeTask() && this.loopsLeft() === null && !this.untilFull(),
  );

  /** Whether the active task should let the queue go first, as soon as its loop is done. */
  private givesWay(): boolean {
    if (!this.isActiveEndless() || this.queuePaused()) return false;
    const next = this.findNext();
    return next !== null && !isEndless(next);
  }

  /** How many loops the active task may do before it looks at the queue again. */
  private loopsToQueue(): number {
    if (!this.isActiveEndless()) return this.loopsLeft() ?? Infinity;
    // It may be making what the queue waits for, also in the hours that the player was away.
    return this.queuePaused() || this.linedUp().length === 0 ? Infinity : LOOPS_TO_QUEUE;
  }

  /** Loads the saved game, if there is one, then plays through the time the player was away. */
  private load(): void {
    // A save can be damaged or from an older version, so check each value before using it.
    const saved = this.saves.load() as Partial<SaveData> | null;
    if (typeof saved !== 'object' || saved === null) return;
    const data: Partial<SaveData> = convertSave({ ...saved });
    const welcome = this.saves.wasDamaged
      ? 'Your save was damaged, so this is the copy from the last day before that.'
      : Number(saved.version) >= 5
        ? 'Welcome back.'
        : 'Welcome back. The game has grown, and a few things have new names. Nothing of yours was lost.';

    this.prestige.load(data.prestige); // first, because it decides how high levels can go
    this.waking.load(data.waking, this.prestige.sealLevel());
    const feats = this.challenges.total() + this.prestige.makersDone().length;
    this.void.load(data.void);
    this.divinity.load(data.divinity, feats);
    this.prestige.settleBoosts();
    this.divinity.drawGifts(this.prestige.seals());
    this.keepsake.load(data.keepsake, {
      steps: this.keepsakeSteps(),
      isAwake: this.waking.hasWoken(),
      signs: this.divinity.joined(),
    });
    this.mastery.load(data.mastery);
    this.perks.load(data.perks); // mastery pays for them, so after that
    this.wisps.load(data.wisps);
    this.moments.load(data.moments);
    this.familiars.load(data.familiars);
    this.archaeology.load(data.archaeology);
    // Only familiars that the player has can travel, and not the one that is digging.
    this.wayfaring.load(data.wayfaring);
    this.crafting.load(data.crafting);
    this.quests.load(data.quests, data.requests);
    this.guilds.load(data.guilds);
    this.titles.load(data.titles);
    this.visits.load(data.visits);
    this.momentum.load(data.momentum);
    this.spells.load(data.spells);
    this.shaping.load(data.shaping);
    this.dreams.load(data.dreams);
    this.attributes.load(data.attributes);
    this.delve.load(data.delve);
    this.listening.load(data.listening);
    // There used to be one ending, which was most like the good one of the four.
    if (data.waking && !data.waking.endings && this.dreams.isFirstBeaten()) {
      this.waking.endings.set(['good']);
      this.waking.epilogue.set(true);
      this.waking.settled.set(this.dreams.isBeatenNow(FIRST_DREAM));
    }
    this.interludes.load(data.interludes);
    this.animation.load(data.animation);
    this.apprentice.load(data.apprentice);
    this.outfits.load(data.outfits);
    this.garden.load(data.garden);
    this.eggs.load(data.eggs);
    this.secrets.load(data.secrets);
    this.book.load(data.book);
    this.valley.load(data.valley);
    this.festivals.load(data.festivals);
    this.playTime.load(data.playTime);
    this.lastHatched.set(null);
    this.lore.load(data.lore);
    this.amounts.set(readNumbers(START_AMOUNTS, data.amounts));
    this.owned.set(readNumbers(START_OWNED, data.owned));
    const empowered = readNumbers(START_OWNED, data.empowered);
    for (const { id } of UPGRADES) {
      empowered[id] = Math.min(Math.floor(empowered[id]), EMPOWERMENTS.length);
    }
    this.empowered.set(empowered);
    this.xp.set(readXp(data.xp));
    const ranks = readNumbers(START_RANKS, data.research);
    for (const { id, costs } of this.research) {
      ranks[id] = Math.min(Math.floor(ranks[id]), costs.length);
    }
    this.ranks.set(ranks);
    this.journal.load(data.journal, ranks);
    this.crafted.set(readIds(this.items, data.crafted));
    const qualities: Qualities = {};
    for (const id of this.crafted()) {
      const quality = data.qualities?.[id];
      if (quality && Object.hasOwn(QUALITIES, quality)) qualities[id] = quality;
    }
    this.qualities.set(qualities);
    const equipped = { ...START_EQUIPPED };
    for (const item of this.items) {
      if (item.slot === 'finger' || !this.isCrafted(item)) continue;
      if (data.equipped?.[item.slot] === item.id) equipped[item.slot] = item.id;
    }
    this.equipped.set(equipped);
    // The player could wear one ring before there were ten fingers, so fill the rest with the best.
    const made = this.items.filter((item) => item.slot === 'finger' && this.isCrafted(item));
    const { rings } = data;
    const worn = Array.isArray(rings)
      ? made.filter(({ id }) => rings.includes(id))
      : made.sort((a, b) => b.tier - a.tier);
    this.rings.set(worn.slice(0, RING_FINGERS).map(({ id }) => id));
    const improvements = readNumbers(START_IMPROVEMENTS, data.improvements);
    const enchanted: EnchantedItems = {};
    for (const { id } of this.items) {
      improvements[id] = Math.min(Math.floor(improvements[id]), this.maxImprovements());
      const current = data.enchanted?.[id];
      const enchantment = this.enchantments.find((each) => each.id === current?.id);
      if (!enchantment) continue;
      const level = Math.min(Math.floor(readNumber(current?.level, 0)), enchantment.costs.length);
      if (level > 0) enchanted[id] = { id: enchantment.id, level };
    }
    this.improvements.set(improvements);
    this.enchanted.set(enchanted);
    const pushedItem = this.items.find(({ id }) => id === data.pushed?.item);
    if (pushedItem && this.isCrafted(pushedItem) && this.pushCost(pushedItem)) {
      const levels = Math.min(Math.floor(readNumber(data.pushed?.levels, 0)), MOST_PUSHES);
      if (levels > 0) this.pushed.set({ item: pushedItem.id, levels });
    }
    const written: WrittenItems = {};
    for (const item of this.items) {
      const current = data.words?.[item.id];
      const word = this.words.find(({ id }) => id === current?.id);
      const tier = TIERS.find((each) => each === current?.tier);
      if (word && tier && tier <= item.tier && item.slot !== 'finger') {
        const fourth = FAMILIES.find(({ id }) => id === current?.fourth)?.id;
        written[item.id] = fourth ? { id: word.id, tier, fourth } : { id: word.id, tier };
      }
    }
    this.written.set(written);
    // Older saves don't have a book, but the items show some of what belongs in it.
    for (const written of Object.values(this.written())) if (written) this.book.addWord(written.id);
    for (const { id, line } of ITEMS) {
      if (this.qualities()[id] === 'legendary') this.book.addLegend(line);
    }
    this.potions.load(data.potions);
    const task = this.tasks.find(({ id }) => id === data.activeTaskId);
    if (task && this.isUnlocked(task)) {
      this.activeTaskId.set(task.id);
      this.taskElapsed.set(readNumber(data.taskElapsed, 0) % task.seconds);
      this.activeLoops.set(readLoops(data.activeLoops));
      this.untilFull.set(data.untilFull === true);
      this.loopsDone.set(Math.floor(readNumber(data.loopsDone, 0)));
    }
    const oldSide = { taskId: data.sideTaskId, elapsed: data.sideElapsed };
    const sides = (Array.isArray(data.sides) ? data.sides : [oldSide]).flatMap((side) => {
      const task = this.tasks.find(({ id }) => id === side?.taskId);
      return task ? [{ id: task.id, elapsed: readNumber(side.elapsed, 0) % task.seconds }] : [];
    });
    this.chosenSideIds.set([...new Set(sides.map(({ id }) => id))].slice(0, this.sidePlaces()));
    this.sideElapsed.set(Object.fromEntries(sides.map(({ id, elapsed }) => [id, elapsed])));
    const waiting = (Array.isArray(data.queue) ? data.queue : [])
      .filter((entry) => this.tasks.some(({ id }) => id === entry?.taskId))
      .map(({ taskId, loops, untilFull }) => queued(taskId, readLoops(loops), untilFull === true));
    this.queue.set(this.tidyQueue(waiting));
    this.repeatQueue.set(data.repeatQueue === true);
    this.queuePaused.set(data.queuePaused === true);

    this.storage.load(data.storage);
    this.works.load(data.works);
    if (!data.storage) this.buildFirstStores();

    // Saves from before the game kept totals start from what they must have made, at least.
    this.totals.totals.set(
      data.totals ? readNumbers(START_TOTALS, data.totals) : this.estimateTotals(),
    );

    if (!data.crafting) {
      const { crafted, enchanted } = this.totals.totals();
      this.crafting.learn(xpFromBefore(crafted + enchanted, this.maxTier()));
    }
    this.craftingSeen = this.crafting.level();

    // Some skills came later, with chapters of their own. Whoever is past those keeps their place.
    const hasNewSkills = data.totals?.brewed !== undefined;
    const added = (['brewed', 'carved', 'dug'] as const).filter(
      (id) => data.totals?.[id] === undefined,
    );
    for (const goal of this.story.missedChapters(added)) {
      const total = goal.total as TotalId;
      this.totals.count(total, goal.amount - this.totals.totals()[total]);
    }
    if (data.totals?.rewritten === undefined) {
      this.totals.count('rewritten', this.prestige.rewrites());
    }
    const { chaptersFinished } = data;
    this.story.load(chaptersFinished === undefined ? undefined : readNumber(chaptersFinished, 0));

    // A save from before the Waking has read another story, so all of this one is new.
    let chaptersRead = data.waking ? readNumber(data.chaptersRead, 0) : 0;
    chaptersRead = placeAmongAll(chaptersRead, added);
    this.story.read.set(Math.min(chaptersRead, this.story.finished()));
    this.straysLogged = this.lore.strays();
    this.chaptersLogged = this.story.finished();
    this.journalLogged = this.journal.pages().length;
    this.sealsSeen = this.sealsReady();
    this.turnSeen = this.prestige.canTurn(this.lowestLevel());

    this.lastTick = readNumber(data.savedAt, Date.now());
    this.lastSaved.set(this.lastTick);
    this.leave();
    const news = 'You can wear ten rings at once now, so your best ones are on your fingers.';
    const text = !data.rings && worn.length > 0 ? `${welcome} ${news}` : welcome;
    this.logEntries.set([logEntry(text)]);
    if (!data.sides && this.sidePlaces() > 0) {
      this.addLog(SIDE_TASK_NEWS);
      this.celebrations.celebrate('side', 'Two tasks at once', SIDE_TASK_NEWS, true);
    }
    if (!hasNewSkills && this.lowestLevel() > 1) {
      const text =
        'There are two new skills, Alchemy and Runecrafting. You start both at the level of your weakest skill.';
      this.addLog(`${text} See Alchemy and Runecrafting on the Crafting tab.`);
      this.celebrations.celebrate('skills', 'Two new skills', text, true);
    }
    if (!data.archaeology && this.totals.totals().bought > 0) {
      const text =
        'The hump behind your kiln is an old house. There’s a new skill, Archaeology: see Dig on the Explore tab.';
      this.addLog(text);
      this.celebrations.celebrate('dig', 'Something is buried here', text, true);
    }
    if (!data.crafting && this.totals.totals().crafted > 0) {
      const text = `You get better at making things now. For all your work so far, you start at Crafting level ${this.crafting.level()}, and you keep it when you rewrite.`;
      this.addLog(`${text} See Equipment on the Crafting tab.`);
      this.celebrations.celebrate('crafting', 'A new skill: Crafting', text, true);
    }
    if (!data.journal && this.journalLogged > 0) {
      const text =
        'You’ve been writing down what you learn, and there’s a lot of it by now. See Journal on the Research tab.';
      this.addLog(text);
      this.celebrations.celebrate('journal', 'Your research journal', text, true);
    }
    if (!data.lore && this.lore.hasNew()) {
      const text =
        'Some old writing has turned up among your runes and bottles. See Lost texts on the Story tab.';
      this.addLog(text);
      this.celebrations.celebrate('lore', 'Someone was here before you', text, true);
    }
    // What an older player should have noticed by now comes without a fuss.
    if (!data.waking) this.waking.notice(this.lowestLevel());
    if (!data.waking && this.story.finished() > 0) {
      const drawn = this.waking.drawn();
      const kept = drawn > 0 ? ` You have ${drawn} of its nine circles already.` : '';
      this.addLog(
        `The story has a new beginning, about a great ritual in your book.${kept} See the Story tab.`,
      );
      this.celebrations.celebrate(
        'story',
        'The story has a new beginning',
        'To read it, open “The book in the crate” under “Earlier” on the Story tab.',
        true,
      );
    }
    this.tick();
  }

  /** Remembers how things stand, so that the player can see what changed when they come back. */
  private leave(): void {
    if (this.departure) return;
    this.departure = {
      at: this.lastTick,
      amounts: this.amounts(),
      manaMade: this.totals.totals().mana,
      levels: this.levels(),
      chapters: this.story.finished(),
      familiars: this.familiars.found().length,
      plants: this.garden.known(),
      readyEggs: this.eggs.ready(),
      waiting: this.wayfaring.waiting().length,
      task: this.activeTask(),
      hadSideTask: this.sideTasks().length > 0,
    };
    this.madeByTools = {};
    this.cartLoads = 0;
    this.waited = {};
    this.idleSeconds = 0;
    this.hasStopped = false;
  }

  /**
   * Tells the player what they gained while they were away, and what today's first visit brings.
   * Returns false, and leaves it to the log, if they weren't away for long enough.
   */
  private comeBack(visit: Visit | null): boolean {
    const left = this.departure;
    this.departure = null;
    if (!left) return false;
    const seconds = (this.lastTick - left.at) / 1000;
    if (seconds < AWAY_SECONDS) return false;
    this.addLog(`You were away for ${formatTime(seconds)}.`);
    if (seconds < REPORT_SECONDS) return false;

    // The highest tiers are worth the most. Rare materials have no tier, and are worth more still.
    const materials = this.resources
      .filter(({ id }) => id !== 'mana')
      .sort((a, b) => (b.tier ?? Infinity) - (a.tier ?? Infinity) || 0)
      .map(({ id, name }) => ({
        name,
        full: this.isFull(id),
        gained: Math.floor(this.amounts()[id]) - Math.floor(left.amounts[id]),
      }))
      .filter(({ gained }) => gained > 0);
    this.awayReport.set({
      seconds,
      mana: Math.floor(this.totals.totals().mana - left.manaMade),
      manaFull: this.isFull('mana'),
      materials,
      levels: this.skills
        .map(({ id, name }) => ({
          name,
          from: left.levels[id].level,
          to: this.levels()[id].level,
        }))
        .filter(({ from, to }) => to > from),
      chapters: this.story.finished() - left.chapters,
      familiars: this.familiars
        .found()
        .slice(left.familiars)
        .map((id) => FAMILIARS.find((each) => each.id === id)!.name),
      plants: this.garden
        .known()
        .filter((plant) => plant.parents && !left.plants.includes(plant))
        .map(({ name }) => name),
      eggs: this.eggs.ready() - left.readyEggs,
      travellers:
        this.wayfaring.waiting().length > left.waiting
          ? this.wayfaring
              .waiting()
              .map(({ familiar }) => FAMILIARS.find(({ id }) => id === familiar)!.name)
          : [],
      hadSideTask: left.hadSideTask,
      cartLoads: this.cartLoads,
      waited: this.longestWait(),
      tools: listAmounts(this.madeByTools).map(({ id, amount }) => ({
        name: RESOURCE_NAMES[id],
        made: amount,
      })),
      visit,
      task: left.task && {
        name: left.task.name,
        stillWorking: this.activeTask() !== null,
        idleSeconds: this.idleSeconds,
      },
      hasStopped: this.hasStopped,
    });
    return true;
  }

  /** Counts today if this is the player's first visit, and gives them what that brings. */
  private checkIn(): Visit | null {
    const bestBefore = this.visits.best();
    if (!this.visits.checkIn(Date.now())) return null;
    const days = this.visits.streak();
    const isRecord = days > bestBefore;
    const title = (isRecord && VISIT_TITLES.find(({ goal }) => goal === days)) || null;
    // Nobody needs a reward for opening a new game.
    const today = this.visits.days() > 1 ? DAY_REWARDS[this.visits.dayOfWeek() - 1] : null;
    const gift = today?.gives === 'gift' ? this.takeWeekGift() : null;
    const reward = today && !gift ? this.takeDayReward(today.gives) : null;
    if (days > 1) this.addLog(`Day ${days} in a row: ${this.visitBonusText()}.`);
    if (gift) this.addLog(`A gift for coming back seven times: ${gift}.`);
    if (reward) this.addLog(`For coming back today: ${reward}.`);
    return { gift, reward, title };
  }

  /** Shows a new day to someone who was playing already when it began. */
  private celebrateVisit({ gift, reward }: Visit): void {
    const days = this.visits.streak();
    if (days === 1 && !gift && !reward) return; // nothing to celebrate yet
    const bonus = days > 1 ? `${this.visitBonusText()}. ` : '';
    const text = gift ? `Your gift: ${gift}.` : `${bonus}Today’s reward: ${reward}.`;
    this.celebrate('visit', days === 1 ? 'A new day' : `Day ${days} in a row`, text, !!gift);
  }

  private visitBonusText(): string {
    return `+${Math.round(this.visits.bonus() * 100)}% task speed`;
  }

  /** Gives the player rare things for coming back a whole week, and describes them. */
  private takeWeekGift(): string {
    const newest = this.archaeology.ruins().length - 1;
    const goods = {
      ...this.findsOf({ goal: { kind: 'rares' } }, GIFT_HOURS),
      shards: GIFT_POTS * potShards(newest),
    };
    const text = describeAmounts(goods) + this.roomNote(goods);
    this.receiveGift(goods);
    this.void.addPages(1);
    for (let count = 0; count < GIFT_LEADS; count++) this.archaeology.bringLead();
    const page = this.void.isOpen() ? ' and a loose page for the void' : '';
    return `${text}${page ? ',' : ' and'} ${GIFT_LEADS} leads${page}`;
  }

  /** The away dialog names a gift, so it shouldn't count it again as something the player made. */
  private receiveGift(goods: Amounts): void {
    const kept = this.receive(goods);
    if (!this.departure) return;
    const amounts = { ...this.departure.amounts };
    for (const { id, amount } of listAmounts(kept)) amounts[id] += amount;
    this.departure.amounts = amounts;
  }

  /** Gives the player what a day of the week brings, and describes it. */
  private takeDayReward(gives: (typeof DAY_REWARDS)[number]['gives']): string | null {
    if (gives === 'gift') return null;
    if (gives !== 'refining' && gives.kind === 'xp') {
      return this.teachLowest(gives.skills, gives.minutes * 60);
    }
    const minutes = gives === 'refining' ? REFINING_MINUTES : gives.minutes;
    const skills: SkillId[] =
      gives === 'refining'
        ? ['refining']
        : gives.in === 'processing'
          ? ['processing']
          : ['foraging', 'woodcutting', 'mining'];
    const goods: Amounts = {};
    for (const skill of skills) {
      const { made } = this.workFor(skill, (minutes * 60) / skills.length);
      for (const { id, amount } of listAmounts(made)) goods[id] = (goods[id] ?? 0) + amount;
    }
    const text = `+${describeAmounts(goods)}${this.roomNote(goods)}`;
    this.receiveGift(goods);
    return text;
  }

  /** What some work is worth without doing it: the goods and the XP, but no costs. */
  workFor(skill: SkillId | null, seconds: number): { made: Amounts; xp: number; skill: SkillId } {
    const known = this.tasks.filter((task) => this.isUnlocked(task));
    const best = (tasks: Task[]) => tasks.reduce((a, b) => (b.level > a.level ? b : a));
    const task = skill
      ? best(known.filter((each) => each.skill === skill))
      : (this.activeTask() ?? this.lastTask() ?? best(known.filter(({ cost }) => !cost)));
    const loops = Math.max(1, (seconds / this.loopSeconds(task)) * this.successChance(task));
    const made: Amounts = { [task.produces]: Math.ceil(loops * this.taskYield(task)) };
    const rares = Math.floor(loops * this.rareChance(task) * this.rareAmount());
    if (task.rare && rares > 0) made[task.rare.id] = rares;
    return { made, xp: Math.ceil(loops * this.taskXp(task)), skill: task.skill };
  }

  /**
   * What is left of some XP for a skill, when it can't bring more than some levels. If that leaves out
   * more than half, the rest of the time brings mana instead, so that the reward is still worth having.
   */
  lessonFor(skill: SkillId, xp: number, seconds: number, mostLevels = MOST_LEVELS): Lesson {
    const most = mostLevels === Infinity ? Infinity : xpForLevels(this.xp()[skill], mostLevels);
    const kept = Math.min(xp, most);
    const left = xp > 0 ? 1 - kept / xp : 0;
    return {
      skill,
      xp: kept,
      mana: left > 0.5 ? Math.ceil(this.rate('mana') * seconds * left) : 0,
    };
  }

  lessonText({ skill, xp, mana }: Lesson): string {
    const text = `+${formatAmount(xp)} ${this.skillName(skill)} XP`;
    return mana > 0 ? `${text} and ${formatAmount(mana)} mana${this.roomNote({ mana })}` : text;
  }

  teach({ skill, xp, mana }: Lesson): void {
    this.addXp(skill, xp);
    if (mana > 0) this.receive({ mana });
  }

  /** Gives some time's worth of XP to each of the skills with the lowest levels. Says how much. */
  teachLowest(count: number, seconds: number, mostLevels = MOST_LEVELS): string {
    const levels = this.levels();
    const lowest = [...this.skills]
      .sort((a, b) => levels[a.id].level - levels[b.id].level)
      .slice(0, count);
    return lowest
      .map(({ id }) => {
        const lesson = this.lessonFor(id, this.workFor(id, seconds).xp, seconds, mostLevels);
        const text = this.lessonText(lesson);
        this.teach(lesson);
        return text;
      })
      .join(', ');
  }

  /** The skill with the lowest level, or the first of them. */
  lowestSkill(): SkillId {
    return this.skills.find(({ id }) => this.levels()[id].level === this.lowestLevel())!.id;
  }

  /** Raises a skill to a level, if it isn't there yet. */
  raiseTo(skill: SkillId, level: number): void {
    const missing = xpForLevel(level) - this.xp()[skill];
    if (missing > 0) this.addXp(skill, missing);
  }

  /** Takes in as much of a gift as fits, and leaves the rest at the step. Returns what fitted. */
  receiveOrMoor(goods: Amounts): Amounts {
    const kept = this.receive(this.fitting(goods));
    const rest: Amounts = {};
    for (const { id, amount } of listAmounts(goods)) rest[id] = amount - (kept[id] ?? 0);
    this.void.moor(rest);
    return kept;
  }

  /** Carries in what's moored at the step, as far as there's room now. */
  private unload(): void {
    if (!this.void.hasMoored()) return;
    const goods = this.fitting(this.void.moored());
    if (listAmounts(goods).every(({ amount }) => amount < 1)) return;
    this.receive(goods);
    this.void.unmoor(goods);
  }

  /** Lets a loose page turn up by chance, and tells the player. */
  private lookForPage(source: PageSource): void {
    if (!this.void.findPage(source, this.attributes.luckShare())) return;
    this.addLog('A loose page from one of the almanacs turns up. It’s good for one more call.');
    this.celebrate('page', 'A loose page', 'It’s good for one more call to the void.', true);
  }

  /** Lets a ritual burn for a while without a candle. */
  burnFor(id: RitualId, seconds: number): void {
    this.prestige.burnFor(id, seconds);
    if (id === 'thirdEye') this.archaeology.showFinds(THIRD_EYE_TILES);
    this.tellOfPairs();
  }

  /** Lights every ritual at once. The flame from the void keeps them burning. */
  lightAll(): void {
    for (const { id } of RITUALS) this.burnFor(id, 3_600);
  }

  /** Gives the player wonders that they haven't dug up. Says which. */
  bringWonders(count: number): string {
    const ruins = this.archaeology.missingWonders().slice(0, count);
    for (const ruin of ruins) {
      const { wonder } = ruin;
      this.archaeology.bringWonder(ruin);
      this.addLog(`A wonder! ${wonder.name}: ${wonder.rewardText}, permanently.`);
    }
    return ruins.map(({ wonder }) => `${wonder.name} (${wonder.rewardText})`).join(' and ');
  }

  /** Makes an item better than it turned out. Says what it is now. */
  improveQuality(item: Item, toLegendary = false): string {
    const now = this.qualities()[item.id];
    const next: QualityId = toLegendary || now === 'superb' ? 'legendary' : now ? 'superb' : 'fine';
    this.qualities.update((all) => ({ ...all, [item.id]: next }));
    if (next === 'legendary') this.book.addLegend(item.line);
    return `${this.itemName(item)} is ${QUALITIES[next].text} now`;
  }

  /** Remembers the item that stays with the player for good. Returns a function that gives it back. */
  private pickSafe(): () => void {
    const item = this.items.find(({ id }) => id === this.void.keepsafe());
    if (!item || !this.isCrafted(item)) return () => {};
    const improvements = this.improvements()[item.id];
    const enchanted = this.enchanted()[item.id];
    const written = this.written()[item.id];
    return () => {
      if (!this.isCrafted(item)) this.crafted.update((ids) => [...ids, item.id]);
      this.qualities.update((all) => ({ ...all, [item.id]: 'legendary' }));
      if (!this.isEquipped(item) && this.hasRoomFor(item)) this.putOn(item);
      this.improvements.update((all) => ({
        ...all,
        [item.id]: Math.min(improvements, this.maxImprovements()),
      }));
      if (enchanted) this.enchanted.update((all) => ({ ...all, [item.id]: enchanted }));
      if (written) this.written.update((all) => ({ ...all, [item.id]: written }));
    };
  }

  /**
   * Works out the totals from what the player owns now. The counts are exact. For materials and
   * mana it can only add what the player holds to what they must have spent, so the real totals
   * were higher.
   */
  private estimateTotals(): Totals {
    const totals = { ...START_TOTALS };
    const addMaterials = (amounts: Amounts) => {
      for (const { id, amount } of listAmounts(amounts)) {
        const total = totalOf(id);
        if (total) totals[total] += amount;
      }
    };
    addMaterials(this.amounts());
    for (const upgrade of UPGRADES) {
      const owned = Math.floor(this.owned()[upgrade.id]);
      const empowered = this.empowered()[upgrade.id];
      totals.bought += owned;
      totals.empowered += empowered;
      // The price of each one goes up by the same share, so this adds up all of them at once.
      const growth = upgrade.costGrowth;
      addMaterials(scaleAmounts(upgrade.baseCost, (growth ** owned - 1) / (growth - 1)));
      for (const { mana, materials } of EMPOWERMENTS.slice(0, empowered)) {
        const spent = scaleAmounts(upgrade.baseCost, materials);
        addMaterials({ ...spent, mana: (upgrade.baseCost.mana ?? 0) * mana });
      }
    }
    for (const { id, costs } of this.research) {
      totals.researched += this.ranks()[id];
      costs.slice(0, this.ranks()[id]).forEach(addMaterials);
    }
    for (const item of this.items.filter((item) => this.isCrafted(item))) {
      const improvements = this.improvements()[item.id];
      totals.crafted += 1;
      totals.improved += improvements;
      addMaterials(item.cost);
      for (let level = 0; level < improvements; level++) {
        addMaterials(scaleAmounts(item.cost, IMPROVEMENT_COST * IMPROVEMENT_COST_GROWTH ** level));
      }
      const current = this.enchanted()[item.id];
      const enchantment = this.enchantments.find(({ id }) => id === current?.id);
      if (!current || !enchantment) continue;
      totals.enchanted += current.level;
      enchantment.costs.slice(0, current.level).forEach(addMaterials);
    }
    return totals;
  }

  /** Moves the game on to the present. */
  private tick(): void {
    // Use the real time passed, because browsers slow or pause timers in background tabs.
    // The clock can also be set back, and time must never run backwards.
    const now = this.unfinished?.now ?? Date.now();
    const seconds = Math.max(0, now - this.lastTick) / 1000;
    // A computer that sleeps stops the page without hiding it first.
    if (seconds >= AWAY_SECONDS) this.leave();
    // The welcome-back dialog or the log tells the player about this time, so don't celebrate it.
    this.catchingUp = seconds >= AWAY_SECONDS || document.visibilityState === 'hidden';
    this.momentum.isAway.set(this.catchingUp);
    this.unfinished ??= {
      now,
      steps: this.advance(seconds, seconds >= AWAY_SECONDS),
      wasForaging:
        this.activeTask()?.skill === 'foraging' && this.levels().foraging.level >= SEED_LEVEL,
    };
    // Less than an hour is quick to add up, so do that in one go. It has no dialog to wait in.
    const limit = seconds < REPORT_SECONDS ? Infinity : CATCH_UP_MS;
    const left = this.goOn(this.unfinished.steps, limit);
    if (left !== null) {
      // The next tick goes on with it. The rest of this one has to wait until that is done.
      this.catchUp.set({ seconds, left });
      return;
    }
    const { wasForaging } = this.unfinished;
    this.unfinished = null;
    this.catchUp.set(null);
    this.tellOfGarden(this.garden.pass(seconds, wasForaging));
    if (this.eggs.pass(seconds * (this.keepsake.has('nest') ? NEST_SPEED : 1)) > 0) {
      this.addLog('An egg is ready to hatch. See Familiars on the Equipment tab.');
      this.celebrate('egg', 'An egg is ready to hatch', 'See Familiars on the Equipment tab.');
    }
    this.tellOfFestival(this.festivals.pass(seconds));
    if (!this.catchingUp) {
      this.momentum.pass(seconds);
      this.playTime.pass(seconds);
      if (this.isReadyForTools()) this.animation.passWait(seconds);
      this.murmur(seconds);
      // A fight stands still while nobody is looking.
      const ended = this.dreams.pass(seconds);
      if (ended) this.endFight(ended);
      this.delve.pass(seconds);
      if (Object.keys(this.momentum.left()).length >= LUCKY_KINDS) {
        this.attributes.bringLuck(seconds);
      }
    }
    // While the page is hidden each tick counts as away, so leave it on until the player looks.
    if (document.visibilityState === 'visible') this.momentum.isAway.set(false);
    this.autoBuy();
    const working = this.activeTask();
    if (working && !this.catchingUp && !this.isWaiting()) this.moments.pass(seconds, working.skill);
    this.greet(this.familiars.welcome(this.deedState()));
    this.noticeOmens();
    // Before the titles, because some of those are for coming back.
    const visit = document.visibilityState === 'visible' ? this.checkIn() : null;
    this.finishDeeds();
    this.awardTitles();
    this.fillBook();
    this.lastTick = now;
    if (this.story.finished() > this.chaptersLogged) {
      // The goals count over the player's whole life, so several chapters can be done at once.
      const first = this.chaptersLogged + 1;
      const last = this.story.finished();
      for (let chapter = first; chapter <= last; chapter++) {
        this.addLog(`Chapter ${chapter} is written. Read it on the Story tab.`);
      }
      this.chaptersLogged = last;
      const title =
        first === last
          ? `Chapter ${last} is written`
          : `Chapters ${first} ${last - first === 1 ? 'and' : 'to'} ${last} are written`;
      const text =
        first === last
          ? `${CHAPTERS[last - 1].title}. Read it on the Story tab.`
          : 'Read them on the Story tab.';
      this.celebrate('chapter', title, text, true);
    }
    this.tellOfJournal();
    this.tellInterludes();
    if (this.void.pass(dayNumber(now))) {
      const text = 'See The void on the Magic tab.';
      this.addLog('It’s very dark outside your door tonight.');
      this.celebrate('void', 'Something is out there', text, true);
    }
    this.unload();
    this.findStrays();
    if (this.crafting.level() > this.craftingSeen) {
      this.craftingSeen = this.crafting.level();
      this.addLog(`Crafting is now level ${this.craftingSeen}.`);
      const text = 'Items cost a little less, and turn out well more often.';
      this.celebrate('crafting', `Crafting level ${this.craftingSeen}`, text);
    }
    if (this.sealsReady() > this.sealsSeen) {
      this.celebrate('seal', 'A seal is ready to open', 'Rewrite the myth to open it.', true);
    }
    this.sealsSeen = this.sealsReady();
    if (this.divinity.has('doors') && this.prestige.canTurn(this.lowestLevel()))
      this.takeBothTurns();
    const canTurn = this.prestige.canTurn(this.lowestLevel());
    if (canTurn && !this.turnSeen) {
      this.addLog('Your path splits. Choose how it goes on under Rewrite on the Story tab.');
      this.celebrate('turn', 'Your path splits', 'Choose under Rewrite on the Story tab.', true);
    }
    this.turnSeen = canTurn;
    if (this.perks.offer(this.prestige.seals(), this.totalLevel(), this.divinity.isLater())) {
      const text = 'Choose one under Rewrite on the Story tab. It’s free.';
      this.addLog(`There’s a new perk for you. ${text}`);
      this.celebrate('perk', 'A new perk for you', text, true);
    }
    this.catchingUp = false;
    const isTold = document.visibilityState === 'visible' && this.comeBack(visit);
    if (visit && !isTold) this.celebrateVisit(visit);
  }

  /** Tells the player about new seeds, and about plants that turned out to be something new. */
  private tellOfGarden({ found, crossed }: GardenNews): void {
    if (found.length > 0) {
      const seeds = found.map(({ name }) => name.toLowerCase()).join(' and ');
      const isFirst = found.includes(SEEDS[0]);
      const text = isFirst
        ? `You found some seeds while foraging: ${seeds}. You can plant them under Garden on the Gather tab.`
        : `You found some new seeds while foraging: ${seeds}.`;
      this.addLog(text);
      this.celebrate('seeds', isFirst ? 'You have a garden now' : 'New seeds', text, isFirst);
    }
    for (const plant of crossed) {
      const count = `That makes ${this.garden.crosses()} of ${CROSSES.length} crosses`;
      this.addLog(`Something new in your garden: ${plant.name}. ${count}.`);
      this.celebrate('plant', `New in your garden: ${plant.name}`, `${plantText(plant)}.`);
    }
  }

  /** Tells the player how a fight against a bad dream ended. The bottles are only used up if they won. */
  private endFight({ dream, potion, outcome }: Fight): void {
    if (outcome === 'lost') {
      this.addLog(`${dream.name} got the better of you. You haven’t lost anything.`);
      return;
    }
    if (potion) this.pay({ [potion]: DREAM_BOTTLES });
    this.momentum.add('dream');
    if (!isValleyDream(dream)) {
      this.addLog(`You’ve seen off ${dream.name}. Now you can open the gate.`);
      this.celebrate('dream', `You’ve seen off ${dream.name}`, 'You can open the gate.', true);
      return;
    }
    const { name } = dream.keepsake;
    const reward = keepsakeText(dream, this.dreams.winsOver(dream));
    if (this.dreams.winsOver(dream) > 1) {
      this.addLog(`You’ve seen off ${dream.name} again. ${name} now gives ${reward}.`);
    } else {
      const count = `That makes ${this.dreams.beaten().length} of ${DREAMS.length}`;
      this.addLog(`You’ve seen off ${dream.name}. ${count}. ${name} is yours (${reward}).`);
    }
    this.celebrate('dream', `You’ve seen off ${dream.name}`, `${name}: ${reward}.`, true);
  }

  /** Trains with all the stamina that the player has. */
  pushTraining(): void {
    this.tellOfTraining(this.attributes.push());
  }
  private tellOfTraining(better: Attribute[]): void {
    for (const { id, name } of better) {
      this.addLog(`${name} is now ${this.attributes.levels()[id]}.`);
    }
  }

  /** Lets the first dig after chapter 5 of the story turn up the map to the Long Stair. */
  private findMap(): void {
    if (this.attributes.isOpen() || this.story.finished() < MAP_CHAPTER) return;
    this.attributes.isOpen.set(true);
    this.addLog(
      'There’s an old map among the things you dug up. It shows a staircase under the hill, and it’s much too long. See The Stair on the Explore tab. You can train for it on the Character tab.',
    );
    this.celebrate('map', 'A map to the Long Stair', 'See The Stair on the Explore tab.', true);
  }

  /** Tells the player about the scenes that have just turned up between two chapters. */
  private tellInterludes(): void {
    const chapters = this.story.finished();
    let news = this.interludes.notice(chapters, this.totalLevel());
    if (news.length > 0) {
      this.animation.startWait();
    } else {
      const knew = this.animation.isOpen();
      news = this.interludes.notice(chapters, this.totalLevel(), [
        ...this.toolScenes(),
        ...this.giftScenes(),
        // They come with a rewrite. Whoever is past one without it finds it among the older pages.
        ...TELLING_SCENES.filter(({ before }) => chapters >= before).map(({ id }) => id),
      ]);
      // Whoever is long past that scene gets it without a word, but not what it opens.
      if (!knew && this.animation.isOpen() && news.length === 0) this.tellOfTools();
    }
    this.tellOfScenes(news);
  }

  private tellOfScenes(scenes: Interlude[]): void {
    for (const { title, opens } of scenes) {
      const text = `Read it on the Story tab.${opens ? ` ${opens}` : ''}`;
      this.addLog(`There’s a new page in the story: ${title}. ${text}`);
      this.celebrate('chapter', title, text, true);
    }
  }

  /** Whether the player has done enough to learn how to wake a tool, apart from the wait. */
  private isReadyForTools(): boolean {
    return (
      this.story.finished() >= TOOLS_CHAPTER || Object.values(this.starterGoals()).every(Boolean)
    );
  }

  /** The scenes about the tools that can come now. */
  private toolScenes(): InterludeId[] {
    const { animated, rewritten } = this.totals.totals();
    const isBack = rewritten > 0 || this.story.finished() >= LATE_TOOLS_CHAPTER;
    const scenes: InterludeId[] = [];
    if (isBack || (this.isReadyForTools() && this.animation.wait() === 0)) scenes.push('tools');
    if (animated > 0 && this.interludes.has('watch')) scenes.push('hook');
    return scenes;
  }

  /** The scenes about the gifts that the player has given. */
  private giftScenes(): GiftSceneId[] {
    const given = this.waking.given();
    return INTERLUDES.map(({ id }) => id)
      .filter((id): id is GiftSceneId => id.startsWith('gift.'))
      .filter((id) => given.includes(id.slice('gift.'.length)));
  }

  private tellOfTools(): void {
    const text =
      'A tool can weave, saw or smelt by itself now, and it lives on your mana. See Tools under Processing on the Crafting tab.';
    this.addLog(text);
    // Also when this happens right after a save has loaded.
    this.celebrations.celebrate('tools', 'A spare pair of hands', text, true);
  }

  /** Tells the player about the pages that they have just written in their journal. */
  private tellOfJournal(): void {
    const pages = this.journal.pages();
    const news = pages.slice(this.journalLogged);
    this.journalLogged = pages.length;
    if (news.length === 0) return;
    for (const { title } of news) {
      this.addLog(`A page in your research journal: ${title}. Read it on the Research tab.`);
    }
    const title = this.journal.isWhole()
      ? 'Your research journal is finished'
      : 'A page in your research journal';
    this.celebrate('journal', title, `${news.at(-1)!.title}. Read it on the Research tab.`, true);
  }

  /** Tells the player about the texts that turned up while they were doing something else. */
  private findStrays(): void {
    const found = this.lore.strays();
    for (const text of found) if (!this.straysLogged.includes(text)) this.tellOfText(text.title);
    this.straysLogged = found;
  }

  private tellOfText(title: string): void {
    this.addLog(`You found a lost text: ${title}. Read it on the Story tab.`);
    this.celebrate('lore', 'A lost text', title);
  }

  /** Tells the player about the odd things that they have just begun to notice. */
  private noticeOmens(): void {
    const texts = this.waking.notice(this.lowestLevel());
    for (const text of texts) this.addLog(text);
    if (texts.length > 0) this.celebrate('omen', 'You notice something', texts.at(-1));
  }

  /** Now and then the player notices something small, but only while they're playing. */
  private murmur(seconds: number): void {
    this.murmurWait -= seconds;
    if (this.murmurWait > 0) return;
    this.murmurWait = MURMUR_WAIT * (1 + Math.random());
    const text = pickMurmur(
      {
        working: this.workingTools().map(({ task }) => task.family),
        chapters: this.story.finished(),
        woken: this.waking.woken(),
        tenPastThree: this.interludes.has('north'),
      },
      this.lastMurmur,
    );
    if (!text) return;
    this.lastMurmur = text;
    this.addLog(text);
  }

  /** Rewards the deeds that the player has just done. */
  private finishDeeds(): void {
    const done = this.prestige.deedsDone();
    if (done.length === DEEDS.length) return;
    const state = this.deedState();
    const reached = DEEDS.filter(
      (deed) => !done.includes(deed.id) && deed.have(state) >= deed.goal,
    );
    for (const deed of reached) this.prestige.finishDeed(deed);
    if (reached.length > MAX_DEED_LINES) {
      // An older save can finish many at once.
      const title = `${reached.length} deeds done`;
      this.addLog(`${title}. See them on the Story tab.`);
      this.celebrate('deeds', title, 'See them on the Story tab.', true);
      return;
    }
    for (const { id, name, folios, bonus } of reached) {
      const reward = bonus?.text ?? (folios === 1 ? '1 folio' : `${folios} folios`);
      this.addLog(`Deed done: ${name} (${reward}).`);
      this.celebrate(`deed.${id}`, `Deed done: ${name}`, reward);
    }
  }

  /** Gives the player the titles that they have just earned. */
  private awardTitles(): void {
    const added = this.titles.award(this.titleState());
    if (added.length > MAX_DEED_LINES) {
      const title = `${added.length} new titles`;
      this.addLog(`${title}. See them on the Story tab.`);
      this.celebrate('title', title, 'See them on the Story tab.', true);
      return;
    }
    for (const { name, rewardText } of added) {
      this.addLog(`New title: ${name} (${rewardText}, permanently).`);
      this.celebrate(`title.${name}`, `New title: ${name}`, rewardText, true);
    }
  }

  /**
   * Plays through some time. This is a generator, a function that can stop halfway: each `yield`
   * hands back how many seconds are left, and the function only goes on when something asks for the
   * next one. So a long time away can take several ticks, and still ends up the same.
   */
  private *advance(seconds: number, wasClosed: boolean): Generator<number> {
    this.wisps.pass(seconds);
    this.spells.pass(seconds);
    yield* this.playThrough(seconds, wasClosed);
  }

  /** Does some steps for up to `limit` milliseconds. Returns the seconds left, or null if it's done. */
  private goOn(steps: Generator<number>, limit: number): number | null {
    const start = performance.now();
    let left: number | null = null;
    this.inOneGo(() => {
      do {
        const { done, value } = steps.next();
        left = done ? null : value;
      } while (left !== null && performance.now() - start < limit);
    });
    return left;
  }

  /** Does some seconds of the active task at once, and of the side tasks too if asked. */
  hurry(seconds: number, withSides = false): void {
    this.inOneGo(() => {
      // Asks for every step at once, because this is never more than a few hours.
      for (const _ of this.work(seconds));
      if (!withSides) return;
      this.sideTasks().forEach((task, place) =>
        this.workAside(task, seconds, this.sideSpeed(place)),
      );
    });
  }

  /** Lets everything in some work share one copy of the amounts. See changeAmounts(). */
  private inOneGo(work: () => void): void {
    this.isAdvancing = true;
    try {
      work();
    } finally {
      this.isAdvancing = false;
      // A fresh copy, so that Angular sees everything that has changed since the first one.
      if (this.draft) this.amounts.set(Object.assign({}, this.draft));
      this.draft = null;
    }
  }

  /** How long work goes on while the game is closed. */
  readonly mostAwaySeconds = computed(() =>
    this.keepsake.signs().includes('hearth') ? SIGN_AWAY_SECONDS : MOST_AWAY_SECONDS,
  );

  /**
   * Stops whenever something ends that changes how the work goes: a ritual, a potion, a shaping, the
   * ward, or a trip that helps an Explorer. While the game was closed, buildings, Magic and tasks work more
   * slowly, and only for the first hours. Everything else goes by the clock.
   */
  private *playThrough(seconds: number, wasClosed: boolean): Generator<number> {
    let left = seconds;
    let working = wasClosed ? this.mostAwaySeconds() : Infinity;
    const speed = wasClosed && !this.divinity.has('hearth') ? AWAY_SPEED : 1;
    do {
      // A potion that stands still doesn't end. Without this, one with hardly any time left would cut
      // hours away into steps as short as that.
      const isStill =
        (this.prestige.hasRule('stillPotions') && this.prestige.isRitualOn()) ||
        (this.divinity.hasGift('stoppers') && this.catchingUp);
      const hasTools = this.animation.awake().length > 0;
      // Never less than a millisecond, so that rounding can't make this go on for ever.
      const change = Math.min(
        this.prestige.secondsToChange(),
        this.storage.secondsToChange(),
        this.shaping.secondsToChange(),
        isStill ? Infinity : this.potions.secondsToChange(),
        this.prestige.path() === 'explorer'
          ? this.wayfaring.secondsToChange() / this.tripSpeed()
          : Infinity,
        working > 0 ? working : Infinity,
        hasTools && working > 0 ? TOOL_STEP : Infinity,
        wasClosed && working > 0 ? AWAY_STEP : Infinity,
      );
      const step = Math.min(left, Math.max(0.001, change));
      const isCarver = this.prestige.path() === 'runecrafter' && this.isWorkingOn('runecrafting');
      this.stepSeconds = step;
      if (working > 0) {
        const worked = step * speed;
        const produced = this.produce(worked);
        const held = this.holdUpkeep(produced);
        this.workSpeed = speed;
        for (const rest of this.work(worked)) {
          yield left - step + rest / speed;
        }
        this.workSpeed = 1;
        this.sideTasks().forEach((task, place) =>
          this.workAside(task, worked, this.sideSpeed(place)),
        );
        this.animate(worked, produced, held);
        this.putAway(produced);
        this.moveCarts(step);
        this.noticeRoom();
        this.tellOfTraining(
          this.attributes.train(
            worked * (this.prestige.ritualSeconds().hourglass > 0 ? HOURGLASS_TRAINING : 1),
          ),
        );
      } else {
        this.hasStopped = true;
        // They go by the clock like everything outside, but nobody loads them again.
        this.unpackCarts(this.works.passCarts(step));
        if (!this.activeTask()) this.idleSeconds += step;
      }
      // After the work, because a familiar on a trip helps an Explorer until it is home.
      this.passOutside(step);
      this.storage.pass(step);
      const fromTheHouse = this.listening.pass(step);
      if (fromTheHouse) this.addLog(fromTheHouse);
      this.shaping.pass(step);
      if (!this.delve.isFighting()) this.attributes.rest(step);
      if (!isStill) this.potions.pass(step);
      this.prestige.pass(step, isCarver && working > 0 ? CARVING_CANDLES : 1);
      left -= step;
      working -= step;
      // With tools the steps are short, so there can be hundreds of them. Let the page breathe.
      if (hasTools && left > 0) yield left;
    } while (left > 0);
  }

  /** Brings the next lead and the familiars on trips closer. Rituals change how fast that goes. */
  private passOutside(seconds: number): void {
    const { leads } = this.prestige.effects();
    this.archaeology.extraLuck.set(this.digLuck());
    this.archaeology.pass(seconds * leads);
    this.passTrips(seconds * this.tripSpeed());
  }

  /** Brings the familiars on trips closer to home. */
  passTrips(seconds: number): void {
    for (const { id, name } of this.wayfaring.pass(seconds)) {
      this.addLog(`${name} is back from a trip. See what it found on the Explore tab.`);
      this.celebrate(
        `trip.${id}`,
        `${name} is back`,
        'See what it found on the Explore tab.',
        true,
      );
    }
  }

  /** Whether one of the player's tasks trains this skill now. */
  private isWorkingOn(skill: SkillId): boolean {
    return (
      (this.activeTask()?.skill === skill && !this.isWaiting()) ||
      this.sideTasks().some((side) => side.skill === skill && this.canWork(side))
    );
  }

  /** Moves the active task on, and then the queue if there is time left. Can stop after each task. */
  private *work(seconds: number): Generator<number> {
    let left = seconds;
    // The tasks that had no room since the last finished loop. Other clothes can go on by themselves for each task,
    // and with those a store can hold more or less. Without this, two tasks could make way for each other for ever.
    const full = new Set<TaskId>();
    // Each turn either uses up the time or ends a task. One that has just run out of materials or
    // room can't start again, so this always comes to an end.
    while (this.activeTask() || (!this.queuePaused() && this.startNext())) {
      const task = this.activeTask()!;
      if (this.hasNoRoom(task)) {
        if (!full.has(task.id) && this.makeWay(task)) {
          full.add(task.id);
          continue;
        }
        this.waitForRoom(task, left);
        return;
      }
      const speed = this.taskSpeed(task);
      // One tick can finish several loops, for example after the player was away.
      // Faster work makes this count up quicker, so changing equipment keeps the progress.
      const before = this.taskElapsed();
      const elapsed = before + left * speed;
      const affordable = this.affordableTimes(task.cost ?? {});
      const room = this.loopsToFill(task);
      const givesWay = this.givesWay();
      const possible = Math.min(affordable, room, givesWay ? 1 : this.loopsToQueue());
      const loops = Math.min(Math.floor(elapsed / task.seconds), possible);
      if (loops > 0) {
        this.finishLoops(task, loops);
        full.clear();
      }
      this.loopsDone.update((done) => done + loops);
      if (loops < possible) {
        this.taskElapsed.set(elapsed % task.seconds);
        return;
      }

      // The task is over. Whatever it didn't need of the time goes to the next one.
      left -= Math.max(0, (loops * task.seconds - before) / speed);
      if (givesWay && loops > 0) {
        this.setActive(null);
        this.enqueue(queued(task.id, null));
        this.startNext();
      } else if (loops > 0 && this.loopsLeft() !== 0 && this.canStart(task)) {
        // Failed loops gave enough back to go on, or made too little to fill the store.
        this.taskElapsed.set(0);
      } else {
        this.endTask(task, loops === affordable);
        this.idleSeconds = 0;
      }
      yield left;
    }
    this.idleSeconds += left / this.workSpeed;
  }

  /** The same as isWaiting, for the work itself. A signal doesn't see the amounts change: see changeAmounts(). */
  private hasNoRoom(task: Task): boolean {
    return !this.untilFull() && this.isFull(task.produces) && this.canStart(task);
  }

  /** Lets something else from the queue go first while a task has no room. Returns false if nothing can. */
  private makeWay(task: Task): boolean {
    const next = this.queuePaused() ? null : this.findNext();
    if (!next) return false;
    const rest = this.isActiveEndless() ? queued(task.id, null) : this.restOfActive();
    this.setActive(null);
    if (rest) this.enqueue(rest);
    // Not a new look at the queue: between two tasks, in other clothes, this one could seem to have room again.
    this.startQueued(next);
    return true;
  }

  private waitForRoom(task: Task, seconds: number): void {
    const id = task.produces;
    this.waited[id] = (this.waited[id] ?? 0) + seconds / this.workSpeed;
    if (this.toldFull === id) return;
    this.toldFull = id;
    const name = RESOURCE_NAMES[id];
    const text = `${task.name} waits, and teaches you nothing until there’s room.`;
    this.addLog(`No room for more ${name.toLowerCase()}. ${text}`);
    // With a cart it happens again and again, and ends by itself.
    if (!this.catchingUp && this.cartPlaces() === 0) {
      this.celebrate('full', `${name}: store full`, text);
    }
  }

  /** Forgets that the player knows about a full store once there's plenty of room again. */
  private noticeRoom(): void {
    const id = this.toldFull;
    if (id && this.amounts()[id] < this.caps()[id] * NEARLY_FULL) this.toldFull = null;
  }

  /** What kept the player's task waiting for longest while they were away, if anything did. */
  private longestWait(): AwayReport['waited'] {
    const [longest] = listAmounts(this.waited).sort((a, b) => b.amount - a.amount);
    return longest && longest.amount >= 60 ? { id: longest.id, seconds: longest.amount } : null;
  }

  /** About how many more loops of a task it takes to fill the store of what it makes. */
  private loopsToFill(task: Task): number {
    const room = Math.max(0, this.caps()[task.produces] - this.amounts()[task.produces]);
    return Math.ceil(room / Math.max(0.01, this.successChance(task) * this.taskYield(task)));
  }

  /** Moves a side task on. Without the materials or the room for a loop it stands still. */
  private workAside(task: Task, seconds: number, speed: number): void {
    if (!this.canWork(task)) return;
    const elapsed = (this.sideElapsed()[task.id] ?? 0) + seconds * this.taskSpeed(task) * speed;
    const possible = Math.min(this.affordableTimes(task.cost ?? {}), this.loopsToFill(task));
    const loops = Math.min(Math.floor(elapsed / task.seconds), possible);
    const rest = loops < possible ? elapsed % task.seconds : 0;
    this.sideElapsed.update((all) => ({ ...all, [task.id]: rest }));
    if (loops > 0) this.finishLoops(task, loops, true);
  }

  /** What one tool takes of the mana that was just produced, if it works all the time. */
  private upkeepOf(produced: Amounts): number {
    return (produced.mana ?? 0) * this.animation.upkeep();
  }

  /**
   * Sets aside the mana for the tools that can work, so that the player's own tasks can't spend it
   * first. Returns the ids of those tools. animate() gives back what they didn't need.
   */
  private holdUpkeep(produced: Amounts): number[] {
    const working = this.workingTools();
    if (working.length > 0) this.add({ mana: working.length * this.upkeepOf(produced) }, -1);
    return working.map(({ id }) => id);
  }

  /**
   * Lets the tools work, after the player's own tasks, so that they never take the last log. Each
   * one pays only for the time that it had something to do. What they used comes off `produced`,
   * because putAway() has to know how much of it is still there.
   */
  private animate(seconds: number, produced: Amounts, held: number[]): void {
    const upkeep = this.upkeepOf(produced);
    let used = 0;
    for (const tool of this.animation.awake()) {
      const isHeld = held.includes(tool.id);
      const share = this.workTool(tool, seconds);
      // A tool that only got its materials in this step hasn't had anything set aside for it.
      const change = isHeld
        ? upkeep * (1 - share)
        : -Math.min(upkeep * share, Math.max(0, this.amounts().mana));
      if (change !== 0) this.add({ mana: change });
      used += isHeld ? upkeep * share : -change;
    }
    if (used > 0) produced.mana = Math.max(0, produced.mana! - used);
  }

  /** Moves a tool on. Returns for how much of the time it worked, from 0 to 1. */
  private workTool(tool: AnimatedTool, seconds: number): number {
    if (seconds <= 0 || this.toolProblem(tool) !== null) return 0;
    const { id, task } = tool;
    const speed = this.toolSpeed(task);
    const before = this.animation.elapsed()[id] ?? 0;
    const elapsed = before + seconds * speed;
    const room = tool.waitsWhenFull ? this.loopsToFill(task) : Infinity;
    const possible = Math.min(this.toolTimes(tool), room);
    const loops = Math.min(Math.floor(elapsed / task.seconds), possible);
    const isDone = loops >= possible;
    this.animation.setElapsed(id, isDone ? 0 : elapsed % task.seconds);
    if (loops > 0) this.finishToolLoops(task, loops);
    if (!isDone) return 1;
    return Math.min(1, Math.max(0, (loops * task.seconds - before) / speed / seconds));
  }

  /**
   * Ends the active task. It goes back in the queue if the queue repeats, or if it ran out of
   * materials before it was done.
   */
  private endTask(task: Task, ranOut: boolean): void {
    const loops = this.activeLoops();
    const untilFull = this.untilFull();
    const isDone = untilFull && this.isFull(task.produces);
    const rest = ranOut && !isDone ? this.restOfActive() : null;
    this.setActive(null);
    this.queuePaused.set(false);
    // A task that the player started by hand, while a full queue waited for materials, has no place
    // to go back to.
    if (this.repeatQueue() && this.linedUp().length <= this.queuePlaces()) {
      // No log line here: a short task could fill the log in a minute.
      this.enqueue(queued(task.id, loops, untilFull));
    } else if (rest) {
      // The player asked for more than there was material for. It goes on as soon as something
      // brings more.
      this.putBack(rest);
    } else {
      const short = this.shortOf(task);
      this.addLog(
        ranOut && short
          ? `Stopped: ${task.name}. You have run out of ${RESOURCE_NAMES[short].toLowerCase()}.`
          : `Finished: ${task.name}.`,
      );
    }
  }

  /** Lets the familiars that travel along learn from some work, and looks for familiars that live near it. */
  private meetFamiliars(task: Task, seconds: number, aside: boolean): void {
    // The side task goes on at the same time as the active one, so the way is no longer.
    const grown =
      aside && this.activeTask()
        ? []
        : this.familiars.travel(
            seconds * this.prestige.effects().learning * this.multipliers().learning,
          );
    for (const { id, name, traits } of grown) {
      const level = this.familiars.level(id);
      const text = level === SECOND_TRAIT_LEVEL ? `It now helps with ${traits[1].text} too.` : '';
      this.addLog(`${name} is now level ${level}. ${text}`.trim());
      this.celebrate(`familiar.${id}`, `${name} level ${level}`, text);
    }
    const { level } = this.levels()[task.skill];
    this.greet(this.familiars.search(task.skill, level, seconds));
  }

  /** Tells the player about the familiars that they have just found. */
  private greet(familiars: Familiar[]): void {
    for (const { id, name } of familiars) {
      this.addLog(`${name} has found you. See your new familiar on the Equipment tab.`);
      this.celebrate(
        `found.${id}`,
        name,
        'A new familiar has found you. See it on the Equipment tab.',
        true,
      );
    }
  }

  /** Pays for some loops of a task and takes in what they make. Returns that, and how many worked. */
  private makeLoops(task: Task, loops: number): { made: Amounts; worked: number; rares: number } {
    if (task.cost) this.pay(scaleAmounts(task.cost, loops));
    const worked = roll(loops * this.successChance(task));
    if (task.cost && loops > worked && this.perks.has('nothingWasted')) {
      // A loop that used nothing has nothing to give back either.
      this.giveBack(task.cost, (loops - worked) * (1 - this.mastery.spared(task)) * WASTE_RETURNED);
    }
    if (task.cost) this.spare(task, loops);
    const rares = roll(worked * this.rareChance(task)) * this.rareAmount();
    const made: Amounts = { [task.produces]: roll(worked * this.taskYield(task)) };
    if (task.rare) made[task.rare.id] = rares;
    this.receive(made);
    this.note({ kind: 'work', skill: task.skill, resource: task.produces }, made[task.produces]);
    if (!this.catchingUp) this.feedback.made(made);
    return { made, worked, rares };
  }

  /**
   * Pays out some loops that a tool has finished. The player gets the goods, but learns nothing: no
   * XP and no mastery, and nothing for the familiars.
   */
  private finishToolLoops(task: Task, loops: number): void {
    const { made } = this.makeLoops(task, loops);
    const amount = made[task.produces] ?? 0;
    this.totals.count('animated', amount);
    this.madeByTools[task.produces] = (this.madeByTools[task.produces] ?? 0) + amount;
  }

  /** Pays out some finished loops of a task. */
  private finishLoops(task: Task, loops: number, aside = false): void {
    const seconds = loops * this.loopSeconds(task); // now, because a new level can change the speed
    const { made, worked, rares } = this.makeLoops(task, loops);
    if (task.skill === 'foraging' && this.prestige.path() === 'herbalist') {
      this.receive({ mana: this.pickedMana(task.produces) * (made[task.produces] ?? 0) });
    }

    const xp = task.xp * (worked + (loops - worked) * FAILED_XP);
    this.learnFromWork(task.skill, xp * this.skillXp(task.skill));
    this.practise(task, loops);
    this.meetFamiliars(task, seconds, aside);
    if (!aside) this.lastResult.set(worked === 0 ? 'failed' : `+${describeAmounts(made)}`);
    if (task.rare && rares > 0) {
      this.addLog(`A rare find: ${describeAmounts({ [task.rare.id]: rares })}!`);
    }
  }

  /** Only work goes through here. A reward can't be shared, or it could be worth more than it may be. */
  private learnFromWork(skill: SkillId, xp: number): void {
    const pupil = this.perks.pupilOf(skill);
    if (!pupil) return this.addXp(skill, xp);
    const shared = xp * TEACHING_SHARE;
    this.addXp(skill, xp - shared);
    this.addXp(pupil, shared);
  }

  /** The mana that a Herbalist gets for picking one of these. Berries are not for eating. */
  private pickedMana(id: ResourceId): number {
    const eating = this.actions.find(({ cost }) => id in cost);
    return eating ? this.actionOutput(eating) * PICKED_MANA : 0;
  }

  /** Gives back the materials of the loops that mastery makes free. The mana is gone. */
  private spare(task: Task, loops: number): void {
    const share = this.mastery.spared(task);
    const free = share > 0 ? roll(loops * share) : 0;
    if (free > 0) this.giveBack({ ...task.cost, mana: 0 }, free);
  }

  /** Gives back what this many loops used. It doesn't count as something made. */
  private giveBack(cost: Amounts, loops: number): void {
    const back: Amounts = {};
    for (const { id, amount } of listAmounts(cost)) {
      back[id] = roll(amount * loops);
    }
    this.add(back);
  }

  /** The material that some work teaches the player about. */
  private taughtBy(task: Task): MaterialId {
    const id = materialOf(task);
    if (!this.perks.has('oldHand') || this.mastery.level(id) < MAX_MASTERY) return id;
    const kind = KIND_OF.get(id)!;
    const tier = (each: string) => Number(each.slice(kind.length));
    // This runs for every loop, so the slowest question comes last.
    const others = MATERIALS.filter(
      (each) =>
        KIND_OF.get(each) === kind && this.mastery.level(each) < MAX_MASTERY && this.isMet(each),
    );
    // The next one up, or else the highest one below.
    return others.find((each) => tier(each) > tier(id)) ?? others.at(-1) ?? id;
  }

  /** Counts the loops towards mastery, and tells the player when that brings something new. */
  private practise(task: Task, loops: number): void {
    const id = this.taughtBy(task);
    const before = this.mastery.level(id);
    const wisdom = this.perks.earned();
    // Loops that failed teach as much as the others.
    this.mastery.practise(id, loops * task.seconds * this.shaping.extra('mastery'));
    const after = this.mastery.level(id);
    if (this.perks.earned() > wisdom) {
      const text = `You have ${this.perks.wisdom()} wisdom to spend on perks, under Mastery on the Gather tab.`;
      this.addLog(`${LEVELS_PER_WISDOM} more mastery levels. ${text}`);
      this.celebrate('wisdom', 'You are a little wiser', text, true);
    }
    const name = RESOURCE_NAMES[id];
    for (const { level, news, isBig } of MASTERY_STEPS) {
      if (before >= level || after < level) continue;
      const isHighest = level === MAX_MASTERY;
      this.addLog(`${name}: mastery ${level}${isHighest ? ', the highest' : ''}. ${news}`);
      if (isBig) this.celebrate(`mastery.${id}`, `${name}: mastery ${level}`, news, isHighest);
    }
  }

  addXp(skill: SkillId, amount: number): void {
    const levelBefore = this.levels()[skill].level;
    const xpBefore = this.xp()[skill];
    this.xp.update((xp) => ({ ...xp, [skill]: xp[skill] + amount }));
    this.note({ kind: 'train', skill }, amount);
    const { level } = this.levels()[skill];
    if (level > levelBefore) {
      const name = this.skills.find(({ id }) => id === skill)?.name;
      this.addLog(`${name} is now level ${level}.`);
      if (this.divinity.hasGift('candleEnds')) {
        this.prestige.addCandle((level - levelBefore) / LEVELS_PER_CANDLE);
      }
      this.race(levelBefore, level, xpBefore, amount);
      const unlocked = this.tasks
        .filter((task) => task.skill === skill && task.level > levelBefore && task.level <= level)
        .map((task) => task.name);
      this.celebrate(
        `level.${skill}`,
        `${name} level ${level}`,
        unlocked.length > 0 ? `New: ${unlocked.join(', ')}` : '',
        unlocked.length > 0,
      );
    }
  }

  /** Notes the time when a level brings the first skill to a new tier, to race the last telling. */
  private race(before: number, after: number, xpBefore: number, gained: number): void {
    TIER_LEVELS.forEach((level, index) => {
      if (level <= before || level > after) return;
      // After a while away one step can bring many levels, so work out when in it this one came.
      const share = Math.min(1, (xpForLevel(level) - xpBefore) / gained);
      const tier = index + 1;
      const ahead = this.prestige.reachTier(
        tier,
        this.prestige.runSeconds() + this.stepSeconds * share,
      );
      if (ahead === null || Math.abs(ahead) < 60) return;
      const text = `${formatTime(Math.abs(ahead))} ${ahead > 0 ? 'ahead of' : 'behind'} your last telling`;
      this.addLog(`Tier ${tier}: ${text}.`);
      this.celebrate('race', `Tier ${tier}`, text);
    });
  }

  /**
   * Makes what the upgrades and buildings produce, and returns it. It can be more than fits, so
   * that the tasks can use some of it first. putAway() then sees to what is too much.
   */
  private produce(seconds: number): Amounts {
    const made: Amounts = {};
    for (const { id, amount } of listAmounts(this.upgradeRates())) made[id] = amount * seconds;
    this.add(made);
    this.countMade(made);
    return made;
  }

  /**
   * Takes off what doesn't fit of some resources that were just produced, and nothing else. Mana is
   * lost, and the rest goes to the works.
   */
  private putAway(produced: Amounts): void {
    if (Object.keys(produced).length === 0) return;
    const caps = this.caps();
    const spare: Amounts = {};
    this.changeAmounts((amounts) => {
      for (const { id, amount } of listAmounts(produced)) {
        const all = amounts[id];
        // The player can have more than fits, such as after a ward. That stays, so only the new part
        // can go.
        const before = Math.max(0, amounts[id] - amount);
        amounts[id] = Math.max(before, Math.min(caps[id], amounts[id]));
        if (all > amounts[id]) spare[id] = all - amounts[id];
      }
    });
    this.bringToWorks(spare);
  }

  /** Brings materials and goods to the works that use them. */
  private bringToWorks(materials: Amounts): void {
    const worth: Partial<Record<FamilyId, number>> = {};
    for (const { id, amount } of listAmounts(materials)) {
      const use = WORK_FOR[id];
      if (use) worth[use.work] = (worth[use.work] ?? 0) + amount * use.worth;
    }
    for (const { id, name, marks } of WORKS) {
      const levels = worth[id] ? this.works.bring(id, worth[id]) : 0;
      if (levels === 0) continue;
      const level = this.works.levels()[id];
      this.addLog(`The valley finished more work: ${name} ${level}.`);
      const mark = Math.floor(level / LEVELS_PER_MARK);
      const count = mark - Math.floor((level - levels) / LEVELS_PER_MARK);
      if (count <= 0) continue;
      const mana = Math.ceil(count * MARK_MANA_SECONDS * this.manaIncome());
      const thanks = mana > 0 ? ` The valley thanks you with ${formatAmount(mana)} mana.` : '';
      const text = `${marks[(mark - 1) % marks.length]}${thanks}`;
      this.receive({ mana });
      this.addLog(text);
      this.celebrate(`work.${id}`, `${name} ${level}`, text);
    }
  }

  /** How many carts the valley has for the player. */
  readonly cartPlaces = computed(() =>
    this.works.hasGiven()
      ? 1 + CART_SEALS.filter((seals) => this.prestige.seals() >= seals).length
      : 0,
  );

  /** Brings the carts home, and sends those that are there off with something that's full. */
  private moveCarts(seconds: number): void {
    this.unpackCarts(this.works.passCarts(seconds));
    for (let free = this.cartPlaces() - this.works.carts().length; free > 0; free--) {
      const id = this.cartLoad();
      if (!id) return;
      const load = { [id]: Math.floor(this.caps()[id] * CART_SHARE) };
      if (!this.pay(load)) return;
      this.works.sendCart();
      this.cartLoads++;
      this.bringToWorks(load);
    }
  }

  /** Lets out what has come along with the carts, for whoever has the perk for that. */
  private unpackCarts(home: number): void {
    if (!this.perks.has('cartWisp')) return;
    for (; home > 0 && this.wisps.hasRoom(); home--) {
      this.wisps.call();
      this.addLog('A wandering wisp has come along with a cart from the valley.');
    }
  }

  /**
   * What a cart should take now: something full that the player, a side task, a tool or the queue
   * makes. For anything else it stays at home, or it would be away when it's needed. Most of the
   * store stays full, so there's always enough left for a quest or a circle.
   */
  private cartLoad(): ResourceId | null {
    const closed = this.works.closed();
    const making = [
      this.activeTask(),
      ...this.sideTasks(),
      ...this.animation.awake().map(({ task }) => task),
      ...this.queue().map(({ taskId }) => TASK_BY_ID.get(taskId)),
    ];
    for (const task of making) {
      const use = task && WORK_FOR[task.produces];
      if (!use || closed.includes(use.work)) continue;
      if (this.isFull(task.produces)) return task.produces;
    }
    return null;
  }

  /** The work that takes something, or null if the valley has no use for it. */
  valleyWorkFor(id: ResourceId): Work | null {
    return WORKS.find((work) => work.id === WORK_FOR[id]?.work) ?? null;
  }

  /** How much of something is moored at the step, until there's room for it. */
  waitingAtStep(id: ResourceId): number {
    return Math.floor(this.void.moored()[id] ?? 0);
  }

  /**
   * What sendToValley() gives: half of what's in the store, and all that waits at the step. Otherwise
   * that would fill the store again at once, and the task would still have no room.
   */
  valleyGift(id: ResourceId): number {
    return Math.floor(this.amounts()[id] / 2) + this.waitingAtStep(id);
  }

  /** Gives the valley half of something, to make room for more. */
  sendToValley(id: ResourceId): void {
    const work = this.valleyWorkFor(id);
    const gift = { [id]: this.valleyGift(id) };
    const waiting = this.waitingAtStep(id);
    if (!work || gift[id] < 1 || !this.pay({ [id]: gift[id] - waiting })) return;
    if (waiting > 0) this.void.unmoor({ [id]: waiting });
    this.addLog(`Sent to the valley: ${describeAmounts(gift)}, for the ${work.name}.`);
    this.giveToValley(gift);
  }

  /** Whether the player can swap some of something now, with the perk A fair swap. */
  canSwap(id: ResourceId): boolean {
    return (
      this.perks.has('fairSwap') &&
      this.storage.isSwapReady() &&
      this.amounts()[id] >= this.caps()[id] * SWAP_FULL &&
      this.swapsOf(id).some((each) => this.swapOffer(id, each).get > 0)
    );
  }

  /** What the player could get for something: only what they can already gather or make. */
  swapsOf(id: ResourceId): ResourceId[] {
    return swapsFor(id).filter((each) => {
      const task = this.tasks.find(({ produces }) => produces === each);
      return !!task && this.isUnlocked(task);
    });
  }

  /** What goes and what comes. It's less when there isn't room for more. */
  swapOffer(from: ResourceId, to: ResourceId): { give: number; get: number } {
    const room = Math.max(0, Math.floor(this.caps()[to] - this.amounts()[to]));
    const get = Math.min(room, Math.floor((this.amounts()[from] * SWAP_SHARE) / SWAP_PRICE));
    return { give: get * SWAP_PRICE, get };
  }

  swap(from: ResourceId, to: ResourceId): void {
    const { give, get } = this.swapOffer(from, to);
    if (!this.canSwap(from) || !this.swapsOf(from).includes(to) || get < 1) return;
    if (!this.pay({ [from]: give })) return;
    // Not receive(), or the story would count it as something that the player has made.
    this.add({ [to]: get });
    this.storage.swapSeconds.set(SWAP_SECONDS);
    this.addLog(
      `Swapped ${describeAmounts({ [from]: give })} for ${describeAmounts({ [to]: get })}.`,
    );
    this.save();
  }

  /** Brings something that the player gives themself. The first time, a cart comes along after it. */
  private giveToValley(gift: Amounts): void {
    const isFirst = !this.works.hasGiven();
    this.works.hasGiven.set(true);
    this.bringToWorks(gift);
    if (!isFirst) return;
    const text =
      'When you have no room left for what you’re making, it takes some to the valley, also while you’re away. You can stop it on the Buildings tab.';
    this.addLog(`A neighbour lends you a cart. ${text}`);
    this.celebrate('cart', 'A neighbour lends you a cart', text, true);
  }

  /**
   * What the player would bring to a work by hand: half of each raw material for it, and of everything
   * else for it that is full, rounded down.
   */
  halfFor(work: Work): Amounts {
    return Object.fromEntries(
      listAmounts(this.amounts())
        .filter(({ id }) => {
          const use = WORK_FOR[id];
          return use?.work === work.id && (use.isRaw || this.isFull(id));
        })
        .map(({ id, amount }) => [id, Math.floor(amount / 2)] as const)
        .filter(([, amount]) => amount > 0),
    );
  }

  /** Brings that half to the work. */
  bringHalf(work: Work): void {
    const materials = this.halfFor(work);
    if (Object.keys(materials).length === 0 || !this.pay(materials)) return;
    this.giveToValley(materials);
  }

  /** Whether the player has given anything yet, or has enough buildings to hear about the work. */
  knowsWork(work: Work): boolean {
    if (this.works.hasGiven()) return true;
    if (this.works.levels()[work.id] > 0 || this.works.done()[work.id] > 0) return true;
    const { tiers } = this.buildingLines.find(({ id }) => id === work.line)!;
    return tiers.reduce((sum, { id }) => sum + this.owned()[id], 0) >= BUILDINGS_FOR_WORK;
  }

  /** How many times over the player could pay a cost. Something free gives Infinity. */
  private affordableTimes(cost: Amounts): number {
    return Math.min(
      ...listAmounts(cost).map(({ id, amount }) => Math.floor(this.amounts()[id] / amount)),
    );
  }

  /** Takes a cost from the player's resources, or returns false if they can't afford it. */
  pay(cost: Amounts): boolean {
    if (!this.canAfford(cost)) return false;
    this.add(cost, -1);
    if (!this.catchingUp) this.feedback.used(cost);
    return true;
  }

  /** Adds some resources, or takes them away if the sign is -1. */
  private add(changes: Amounts, sign: 1 | -1 = 1): void {
    // Copying the whole list takes a while, so don't do it for nothing.
    if (Object.keys(changes).length === 0) return;
    this.changeAmounts((amounts) => {
      for (const { id, amount } of listAmounts(changes)) amounts[id] += sign * amount;
    });
  }

  /**
   * Writes in a copy of the amounts, because Angular only sees a change when a signal gets a new
   * object. Copying takes a while, and a long time away can come through here a hundred thousand
   * times, which would freeze the page. So advance() makes one copy, and everything in it shares that.
   */
  private changeAmounts(change: (amounts: Record<ResourceId, number>) => void): void {
    if (this.draft) {
      change(this.draft);
      return;
    }
    // The build turns { ...amounts } into something many times slower than this.
    const next = Object.assign({}, this.amounts());
    change(next);
    this.amounts.set(next);
    if (this.isAdvancing) this.draft = next;
  }

  /**
   * Adds resources that the player has made, found or been given, as far as they fit, and returns
   * what did. The totals count all of them, so a full store never holds up the story or the glyphs.
   */
  receive(given: Amounts): Amounts {
    const kept = this.fitting(given);
    this.add(kept);
    this.countMade(given);
    return kept;
  }

  /** The part of some resources that there is room for now. */
  private fitting(given: Amounts): Amounts {
    const caps = this.caps();
    const amounts = this.amounts();
    const kept: Amounts = {};
    for (const { id, amount } of listAmounts(given)) {
      kept[id] = Math.min(amount, Math.max(0, caps[id] - amounts[id]));
    }
    return kept;
  }

  /** Whether there is room for at least some of these resources. */
  hasStoreRoom(given: Amounts): boolean {
    return listAmounts(given).some(({ id }) => !this.isFull(id));
  }

  /** What to add to a text about a gift that doesn't all fit, or nothing if it does. */
  roomNote(given: Amounts): string {
    const kept = this.fitting(given);
    const lost: Amounts = {};
    for (const { id, amount } of listAmounts(given)) lost[id] = amount - kept[id]!;
    // Mana comes in parts, and nobody misses less than one.
    if (listAmounts(lost).every(({ amount }) => amount < 1)) return '';
    const hasNone = listAmounts(kept).every(({ amount }) => amount < 1);
    return ` (no room for ${hasNone ? 'any of it' : describeAmounts(lost)})`;
  }

  /** Tells the player what has turned up at a festival. */
  private tellOfFestival(ids: string[]): void {
    if (ids.length === 0) return;
    const { finds, name, rewardText } = this.festivals.current()!.festival;
    const names = finds.filter(({ id }) => ids.includes(id)).map((find) => find.name);
    const text = 'See Festival on the Explore tab.';
    this.addLog(`From the festival: ${names.map(inSentence).join(', ')}. ${text}`);
    this.celebrate('festivalFind', names.join(', '), text);
    if (!this.festivals.hasAll(this.festivals.current()!.festival)) return;
    this.addLog(`You have everything from ${name} now: ${rewardText}, permanently.`);
    this.celebrate('festival', `${name}: you have everything`, `${rewardText}, permanently.`, true);
  }

  /** Counts something that the player has done for their quests and for their guild. */
  note(done: Doing, amount?: number): void {
    this.quests.count(done, amount);
    this.guilds.count(done, amount);
    this.festivals.count(done, amount);
    if (this.listening.count(done, amount)) {
      this.addLog('You’ve finished a job for the Listening Temple.');
    }
  }

  private countMade(made: Amounts): void {
    this.totals.countMade(made);
    if (made.mana) this.note({ kind: 'mana' }, made.mana);
  }

  /** Shows good news on the screen, unless the player wasn't there when it happened. */
  celebrate(key: string, title: string, text = '', big = false): void {
    if (!this.catchingUp) this.celebrations.celebrate(key, title, text, big);
  }

  /**
   * Writes a line at the top of the log. If one of the newest lines says the same, it moves up and
   * counts one more, so that something that happens every second doesn't push everything else out.
   */
  addLog(message: string): void {
    this.logEntries.update((lines) => {
      const same = lines.slice(0, SAME_NEWS_LINES).find(({ text }) => text === message);
      const entry = { ...logEntry(message), count: (same?.count ?? 0) + 1 };
      return [entry, ...lines.filter((line) => line !== same)].slice(0, MAX_LOG_LINES);
    });
  }
}

/** Makes a place in the queue. Only a task that ends at a full store says so. */
function queued(taskId: TaskId, loops: number | null, untilFull = false): QueuedTask {
  return untilFull ? { taskId, loops, untilFull } : { taskId, loops };
}

/** Whether a task has no limit, so that only the player or a lack of materials ends it. */
export function isEndless({ loops, untilFull }: QueuedTask): boolean {
  return loops === null && !untilFull;
}

/** Makes a line for the log, with the time on it. */
function logEntry(text: string): LogEntry {
  return { text, at: Date.now(), count: 1 };
}

/**
 * Turns an average into a whole number by chance. Math.random() is from 0 up to 1, so 0.04 becomes
 * 1 in 4 tries out of 100, and 1.35 becomes 2 in 35 out of 100. A large number, such as all the
 * loops after a long time away, hardly changes.
 */
function roll(average: number): number {
  return Math.floor(average + Math.random());
}

/** Makes the starting values: { mana: 0, herbs: 0, ... }. */
function zeroForEach<K extends string>(list: { id: K }[]): Record<K, number> {
  return Object.fromEntries(list.map(({ id }) => [id, 0])) as Record<K, number>;
}

/**
 * Reads the XP from a save. Saves from before Alchemy and Runecrafting get as much in those as in
 * their weakest skill. Otherwise a goal such as "level 89 in every skill" would be out of reach again.
 */
function readXp(saved: Partial<Record<SkillId, number>> | undefined): Record<SkillId, number> {
  const xp = readNumbers(START_XP, saved);
  const added: SkillId[] = ['alchemy', 'runecrafting'];
  const known = SKILLS.map(({ id }) => id).filter((id) => !added.includes(id));
  const least = Math.min(...known.map((id) => xp[id]));
  for (const id of added) if (saved?.[id] === undefined) xp[id] = least;
  return xp;
}

/** Copies some values, and raises the ones that are below a minimum. */
function atLeast<K extends string>(values: Record<K, number>, minimum: number): Record<K, number> {
  const raised = { ...values };
  for (const key of Object.keys(values) as K[]) raised[key] = Math.max(values[key], minimum);
  return raised;
}

/** Describes amounts in words, such as "50 Mana, 15 Pine logs". */
export function describeAmounts(amounts: Amounts): string {
  return listAmounts(amounts)
    .filter(({ amount }) => amount > 0)
    .map(({ name, amount }) => `${formatAmount(amount, 'round')} ${nameFor(name, amount)}`)
    .join(', ');
}

/** Reads a backup file, or returns null if the text isn't a save of this game. */
function parseBackup(text: string): Partial<SaveData> | null {
  try {
    const data = JSON.parse(text);
    const known = [1, 2, 3, 4, 5, 6].includes(data?.version);
    return known && typeof data.amounts === 'object' && data.amounts !== null ? data : null;
  } catch {
    return null;
  }
}

/** Returns the value if it is a sensible number, or the fallback if it isn't. */
function readNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/** Reads a number of loops. Anything that isn't a whole number above 0 means no limit. */
function readLoops(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

/** Copies the start values, replacing each one that the save has a sensible number for. */
function readNumbers<K extends string>(
  start: Record<K, number>,
  saved: unknown,
): Record<K, number> {
  const values = { ...start };
  const source = (saved ?? {}) as Partial<Record<K, unknown>>;
  for (const key of Object.keys(start) as K[]) values[key] = readNumber(source[key], start[key]);
  return values;
}
