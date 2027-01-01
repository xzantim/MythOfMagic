import type { RuinId } from './archaeology.data';
import type { FamilyId, ResearchId, ResourceId, SkillId } from './game.data';
import type { Effects } from './paths.data';
import type { PictureId } from './pictures.data';
import type { RitualId } from './rituals.data';
import { softCapped, softCappedDiscount } from './soft-cap';
import type { PlaceId } from './wayfaring.data';

/** Which goods someone wants. */
export type GoodsForm = 'raw' | 'second' | 'made' | 'essence' | 'potion' | 'rune' | 'rare';

/** Something to do a number of times, where nothing else matters. */
export type CountKind =
  | 'sweep'
  | 'wisps'
  | 'events'
  | 'trips'
  | 'improve'
  | 'craft'
  | 'enchant'
  | 'write'
  | 'buy'
  | 'store'
  | 'empower'
  | 'research'
  | 'drink'
  | 'floors';

/**
 * One thing that a quest asks for. `minutes` is how long it takes the player, with everything that
 * they need to make for it, before the board makes it easier: see SIZE_SHARES and SOFTNESS. So a
 * quest asks for something better as the player grows, and only for a little more of it.
 */
export type Need =
  | { kind: 'give'; family: FamilyId; form: GoodsForm; minutes: number }
  | { kind: 'work'; skill: SkillId; family: FamilyId; minutes: number }
  | { kind: 'train'; skill: SkillId; minutes: number }
  | { kind: 'mana'; minutes: number }
  | { kind: 'learn'; research: ResearchId }
  | { kind: 'dig'; count: number; ruin?: RuinId }
  | { kind: 'trip'; place: PlaceId }
  | { kind: 'ritual'; ritual: RitualId }
  | { kind: CountKind; count: number };

/** The bonuses that a quest can give for the rest of the telling. */
export type BoonId = keyof Effects;

export type QuestReward =
  | 'leads'
  | 'candles'
  | 'footnotes'
  | 'shards'
  | 'familiar'
  | 'mana'
  | 'xp'
  | `goods.${FamilyId}`
  | `boon.${BoonId}`;

export interface QuestIdea {
  title: string;
  reward: QuestReward;
  needs: Need[];
}

/** Someone from the valleys, with everything that they will ever ask for. */
export interface Person {
  id: string;
  name: string;
  /** Goes after the name: "Mrs Ketteridge, who keeps geese". */
  about: string;
  picture: PictureId;
  quests: QuestIdea[];
}

/** A quest from the list, with its id and the person who asks. */
export interface Quest extends QuestIdea {
  id: string;
  person: Person;
}

/** How many quests the player can take on at once. */
export const MOST_QUESTS = 3;
/** The player's first quest takes about this many minutes, whatever it asks for later. */
export const FIRST_MINUTES = 2;
/**
 * What the board has until the player has finished a quest. These only ask for things that the
 * player gets to see, and each is the first story of its person.
 */
export const FIRST_QUESTS = ['signpost1', 'harvest1', 'loom1', 'moon1', 'cistern1', 'post1'];
/** How many wait on the board for the player to choose from. */
export const OFFERS = 4;
/** Nobody asks for more than this share of what a store can hold, so that it always fits. */
export const MOST_OF_STORE = 0.4;
/**
 * The same for work, where the player keeps what they make. Once the store is full, their work doesn't
 * count, so it always fits in an empty one, also when the number is rounded up.
 */
export const MOST_WORK_IN_STORE = 0.9;

// Short names for the needs, so that the list of quests reads like a list.
export const give = (family: FamilyId, form: GoodsForm, minutes: number): Need => ({
  kind: 'give',
  family,
  form,
  minutes,
});
const work =
  (skill: SkillId, family: FamilyId) =>
  (minutes: number): Need => ({ kind: 'work', skill, family, minutes });
export const forage = work('foraging', 'plants');
export const chop = work('woodcutting', 'wood');
export const mine = work('mining', 'metals');
export const refine = (family: FamilyId, minutes: number) => work('refining', family)(minutes);
export const process = (family: FamilyId, minutes: number) => work('processing', family)(minutes);
export const brew = (family: FamilyId, minutes: number) => work('alchemy', family)(minutes);
export const carve = (family: FamilyId, minutes: number) => work('runecrafting', family)(minutes);
export const train = (skill: SkillId, minutes: number): Need => ({ kind: 'train', skill, minutes });
export const mana = (minutes: number): Need => ({ kind: 'mana', minutes });
export const learn = (id: ResearchId): Need => ({ kind: 'learn', research: id });
export const dig = (count: number, ruin?: RuinId): Need => ({ kind: 'dig', count, ruin });
export const trip = (place: PlaceId): Need => ({ kind: 'trip', place });
export const ritual = (id: RitualId): Need => ({ kind: 'ritual', ritual: id });
const times =
  (kind: CountKind) =>
  (count: number): Need => ({ kind, count });
export const sweep = times('sweep');
export const wisps = times('wisps');
export const events = times('events');
export const trips = times('trips');
export const improve = times('improve');
export const craft = times('craft');
export const enchant = times('enchant');
export const write = times('write');
export const buy = times('buy');
export const store = times('store');
export const empower = times('empower');
export const research = times('research');
export const drink = times('drink');
export const floors = times('floors');

export const quest = (title: string, reward: QuestReward, ...needs: Need[]): QuestIdea => ({
  title,
  reward,
  needs,
});

/** About how many minutes one of each takes. The player does most of these alongside their work. */
const MINUTES_EACH: Record<CountKind | 'dig' | 'trip' | 'ritual' | 'learn', number> = {
  dig: 2.5,
  sweep: 4,
  trip: 5,
  trips: 4,
  ritual: 5,
  wisps: 3,
  events: 4,
  improve: 0.6,
  craft: 3,
  enchant: 1.5,
  write: 3,
  buy: 0.4,
  store: 3,
  empower: 6,
  research: 3,
  learn: 4,
  drink: 1,
  floors: 1,
};
/** Mana comes by itself, so waiting for it is hardly any work. */
const MANA_SHARE = 0.4;

/** About how much work a need is, in minutes. */
export function effortOf(need: Need): number {
  if (need.kind === 'mana') return need.minutes * MANA_SHARE;
  if ('minutes' in need) return need.minutes;
  return MINUTES_EACH[need.kind] * ('count' in need ? need.count : 1);
}

/** A short, a middling or a long quest. That decides how much it asks for, and how much it gives. */
export type QuestSize = 0 | 1 | 2;
/** From this many minutes on, a quest is middling, and from the second one on, it's long. */
const SIZE_MINUTES = [16, 30];

export function sizeOf({ needs }: Pick<QuestIdea, 'needs'>): QuestSize {
  const minutes = needs.reduce((sum, need) => sum + effortOf(need), 0);
  return SIZE_MINUTES.filter((least) => minutes >= least).length as QuestSize;
}

/** How the board calls each size. */
export const SIZE_NAMES = ['Quick', 'Standard', 'Long'] as const;

/**
 * The share of its written minutes that a quest of each size takes a player without any bonuses.
 * Everybody else is quicker, because of SOFTNESS.
 */
export const SIZE_SHARES = [0.6, 0.7, 0.9] as const;
/** All the gathering and making in a quest never takes more minutes than this together. */
export const MOST_MINUTES = 25;
/**
 * How much of the player's bonuses goes into what a quest asks for. With 1, a player who makes eight
 * times as much has to bring eight times as much, and a better workshop is no help at all. With 0
 * the numbers never grow. At 0.7 they bring about four times as much, in half of the time.
 */
export const SOFTNESS = 0.7;
/** The second kind of goods in a quest is this many tiers below the best, and any others are two. */
export const MOST_TIERS_BELOW = 2;

/** What each kind of reward gives for one size of quest. */
export interface RewardSize {
  leads: number;
  candles: number;
  footnotes: number;
  /** The shards of this many pots from the newest ruin. */
  pots: number;
  /** The step of a bonus for the rest of the telling. */
  boon: number;
  /** What a familiar learns, in seconds of work, and in words. */
  learning: number;
  learningText: string;
  /** What the player's upgrades make in this many seconds. */
  mana: number;
  /** What the player could gather, or learn, in this many seconds. */
  goods: number;
  xp: number;
}
type PerSize = readonly [RewardSize, RewardSize, RewardSize];

const HOUR = 3_600;
// Each line has the leads, candles, footnotes, pots, boon, hours of learning, and then the minutes
// of mana, goods and XP.
const LEARNING_TEXTS: Record<number, string> = {
  1: 'An hour’s',
  2: 'Two hours’',
  4: 'Four hours’',
  6: 'Six hours’',
  12: 'Twelve hours’',
};
const rewardSize = (
  [leads, candles, footnotes, pots]: number[],
  boon: number,
  hours: number,
  [mana, goods, xp]: number[],
): RewardSize => ({
  leads,
  candles,
  footnotes,
  pots,
  boon,
  learning: hours * HOUR,
  learningText: LEARNING_TEXTS[hours],
  mana: mana * 60,
  goods: goods * 60,
  xp: xp * 60,
});

export const QUEST_REWARDS: PerSize = [
  rewardSize([2, 2, 2, 3], 0.04, 1, [15, 8, 5]),
  rewardSize([3, 3, 3, 6], 0.07, 2, [35, 18, 12]),
  rewardSize([5, 5, 6, 14], 0.12, 6, [90, 40, 30]),
];
/** Festivals ask for as much as they always have, so they give as much as well. */
export const FESTIVAL_REWARDS: PerSize = [
  rewardSize([2, 2, 2, 3], 0.03, 1, [15, 8, 5]),
  rewardSize([3, 3, 3, 6], 0.05, 2, [30, 15, 10]),
  rewardSize([4, 4, 5, 10], 0.08, 4, [60, 25, 18]),
];
/** For the end of a whole chain of quests, for each of its two rewards. */
export const CHAIN_REWARD = rewardSize([10, 8, 10, 30], 0.2, 12, [180, 90, 60]);
/** A long quest also teaches the player this many seconds' worth of a skill that it used. */
export const LONG_LESSON_SECONDS = 5 * 60;

/** A bonus that lasts until the player rewrites the myth. */
export interface Boon {
  /** For the end of "+2% ...". */
  text: string;
  /** Speed and XP help with everything, so they come in half steps. */
  isStrong?: boolean;
  /** The number goes down instead of up. */
  isCost?: boolean;
  /** For the start of "... 2% faster" instead. */
  isFaster?: boolean;
}
/**
 * Up to here, everything that quests add to one thing in a telling counts in full. After that, more
 * still helps, but less and less.
 */
export const BOON_CAP = 0.4;
export const STRONG_SHARE = 0.5;

export const BOONS: Record<BoonId, Boon> = {
  herbalism: { text: 'mana from herbs and essence' },
  magic: { text: 'mana from Magic upgrades' },
  buildings: { text: 'building output' },
  gathering: { text: 'materials gathered' },
  refining: { text: 'essence refined' },
  processing: { text: 'goods processed' },
  alchemy: { text: 'potions brewed' },
  runecrafting: { text: 'runes carved' },
  rareFinds: { text: 'chance of rare finds' },
  researchCost: { text: 'research costs', isCost: true },
  taskSpeed: { text: 'task speed', isStrong: true },
  xp: { text: 'skill XP', isStrong: true },
  itemCost: { text: 'item costs', isCost: true },
  enchanting: { text: 'enchantment strength' },
  equipment: { text: 'equipment strength' },
  refineSuccess: { text: 'refining success' },
  potions: { text: 'potion strength' },
  words: { text: 'word strength' },
  trips: { text: 'trip speed' },
  leads: { text: 'Leads come', isFaster: true },
  candles: { text: 'Candles come', isFaster: true },
  digLuck: { text: 'luck in digs' },
  learning: { text: 'Familiars learn', isFaster: true },
  toolUpkeep: { text: 'mana for your tools', isCost: true },
};

/** The effect of each boon with this size, ready to multiply. */
/** What the player really gets from all the boons of a kind that they have earned together. */
export function boonStrength(id: BoonId, earned: number): number {
  const { isStrong, isCost } = BOONS[id];
  const cap = BOON_CAP * (isStrong ? STRONG_SHARE : 1);
  return isCost ? softCappedDiscount(earned, cap) : softCapped(earned, cap);
}

export const boonFactor = (id: BoonId, amount: number): number =>
  BOONS[id].isCost ? 1 - amount : 1 + amount;

/** What a boon of this size does, such as "+2% materials gathered". */
export function boonText(id: BoonId, amount: number): string {
  const { text, isCost, isFaster } = BOONS[id];
  const percent = `${Math.round(amount * 1_000) / 10}%`;
  return isFaster ? `${text} ${percent} faster` : `${isCost ? '−' : '+'}${percent} ${text}`;
}

/** A bonus that the player keeps through every rewrite. */
export interface Gift {
  id: BoonId;
  amount: number;
}
/** People give the player something permanent each time that they have finished this many quests. */
export const GIFT_EVERY = 10;
/** What they give, in this order. After the last one they start again, and the bonuses add up. */
export const GIFTS: Gift[] = [
  { id: 'gathering', amount: 0.03 },
  { id: 'processing', amount: 0.03 },
  { id: 'refining', amount: 0.03 },
  { id: 'buildings', amount: 0.03 },
  { id: 'xp', amount: 0.02 },
  { id: 'alchemy', amount: 0.03 },
  { id: 'runecrafting', amount: 0.03 },
  { id: 'magic', amount: 0.03 },
  { id: 'rareFinds', amount: 0.03 },
  { id: 'taskSpeed', amount: 0.02 },
];

/** The second materials, each with the first one that comes from the same skill. */
const FIRST_OF: Record<string, string> = { berry: 'plant', timber: 'log', stone: 'ore' };

/**
 * Whether a resource is the wanted one or a better one: log5 is at least log3. The second material
 * of a tier needs a higher level than the first, so it counts as well: timber3 is at least log3.
 */
export function isAtLeast(id: ResourceId, wanted: ResourceId): boolean {
  const parts = (each: ResourceId) => /^(\D+)(\d*)$/.exec(each)!;
  const [, name, tier] = parts(id);
  const [, wantedName, wantedTier] = parts(wanted);
  const isSameKind = name === wantedName || FIRST_OF[name] === wantedName;
  return isSameKind && Number(tier) >= Number(wantedTier);
}
