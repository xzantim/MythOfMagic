import { Injectable, computed, inject, signal } from '@angular/core';
import { RESOURCES, ResourceId, SkillId } from './game.data';
import { makeUp, readEndless } from './endless-quests';
import { ErrandData, ErrandService } from './errand.service';
import type { Effects } from './paths.data';
import { QuestChainData, QuestChainService } from './quest-chain.service';
import { CHAIN_QUESTS } from './quest-chains.data';
import { PEOPLE } from './quest-list.data';
import {
  BOONS,
  BoonId,
  CountKind,
  GIFTS,
  GIFT_EVERY,
  Gift,
  MOST_QUESTS,
  Need,
  OFFERS,
  Person,
  Quest,
  STRONG_SHARE,
  boonFactor,
  boonStrength,
  isAtLeast,
} from './quests.data';
import { TotalsService } from './totals.service';

/** What a quest asks for in numbers, for one of its needs, and how far the player is. */
export interface Goal {
  /** How many. For research it's the rank, and 0 means that there's nothing left to do. */
  amount: number;
  /** What the player has done since they took the quest on. Goods and research don't count here. */
  done: number;
  /** The goods to bring, or the least good ones that count for some work. */
  resource?: ResourceId;
}

/** A quest that the player has taken on. */
export interface ActiveQuest {
  id: string;
  /** In the order of the quest's needs. */
  goals: Goal[];
}

export interface QuestData {
  active: ActiveQuest[];
  board: string[];
  done: string[];
  boons: Partial<Record<BoonId, number>>;
  isStale: boolean;
  /** Older saves have no chains. */
  chains?: QuestChainData;
  /** Older saves have no errands. */
  errands?: ErrandData;
}

/** What a save had before there were quests: people whom the player was helping. */
export interface OldRequestData {
  open?: { id: string; done?: number[] }[];
}

/** Something that the player has just done and that a quest can ask for. */
export type Doing =
  | { kind: 'work'; skill: SkillId; resource: ResourceId }
  | { kind: 'train'; skill: SkillId }
  | { kind: 'mana' }
  | { kind: 'dig'; ruin: string }
  | { kind: 'trip'; place: string }
  | { kind: 'ritual'; ritual: string }
  | { kind: CountKind };

export const QUESTS: Quest[] = PEOPLE.flatMap((person) =>
  person.quests.map((each, index) => ({ ...each, id: `${person.id}${index + 1}`, person })),
);
const QUEST_BY_ID = new Map(QUESTS.map((quest) => [quest.id, quest]));
const CHAIN_QUEST_BY_ID = new Map(CHAIN_QUESTS.map((quest) => [quest.id, quest]));
const findQuest = (id: string): Quest | undefined =>
  QUEST_BY_ID.get(id) ?? CHAIN_QUEST_BY_ID.get(id) ?? readEndless(id);
/** A written quest, one from a chain, or one that the game has made up. */
export const questOf = (id: string): Quest => findQuest(id)!;

/** The old requests that didn't become somebody's first quest. */
const OLD_REQUESTS: Record<string, string> = {
  kettle: 'kettle3',
  signpost: 'signpost5',
  harvest: 'harvest4',
  clock: 'clock3',
  loom: 'loom3',
  pedlar: 'pedlar2',
  moon: 'moon3',
  market: 'market3',
  cistern: 'cistern3',
  stars: 'stars4',
  wedding: 'wedding7',
};

/** Whether something that the player did counts towards a need. */
function counts(need: Need, { resource }: Goal, done: Doing): boolean {
  // Every familiar that comes home counts for both kinds of trip.
  if (need.kind === 'trips') return done.kind === 'trip';
  if (need.kind !== done.kind) return false;
  switch (done.kind) {
    case 'work':
      return 'skill' in need && need.skill === done.skill && isWanted(done.resource, resource);
    case 'train':
      return 'skill' in need && need.skill === done.skill;
    case 'dig':
      return need.kind === 'dig' && (!need.ruin || need.ruin === done.ruin);
    case 'trip':
      return need.kind === 'trip' && need.place === done.place;
    case 'ritual':
      return need.kind === 'ritual' && need.ritual === done.ritual;
    default:
      return true;
  }
}

/** Counts something for the goals that it belongs to. Returns the new ones, or null if nothing changes. */
export function countGoals(
  needs: Need[],
  goals: Goal[],
  done: Doing,
  amount: number,
): Goal[] | null {
  let changed = false;
  const next = goals.map((goal, index) => {
    if (goal.done >= goal.amount || !counts(needs[index], goal, done)) return goal;
    changed = true;
    return { ...goal, done: Math.min(goal.amount, goal.done + amount) };
  });
  return changed ? next : null;
}

const isWanted = (made: ResourceId, wanted: ResourceId | undefined): boolean =>
  !!wanted && isAtLeast(made, wanted);

/**
 * The quests that the player has taken on, and the ones on the board. They stay through a rewrite.
 * This only keeps count. QuestPlanner knows the rest of the game, so it works out what a quest asks
 * for, whether the player can do it, and what they get.
 */
@Injectable({ providedIn: 'root' })
export class QuestService {
  private readonly totals = inject(TotalsService);
  private readonly chains = inject(QuestChainService);
  private readonly errands = inject(ErrandService);

  readonly active = signal<ActiveQuest[]>([]);
  /** The ids of the quests that the player can choose from. */
  readonly board = signal<string[]>([]);
  /** Every written quest that the player has ever finished, the latest one last. */
  readonly done = signal<string[]>([]);
  /** The bonuses for the rest of this telling. */
  readonly boons = signal<Partial<Record<BoonId, number>>>({});
  /** Whether a rewrite has changed what the player can make, so that the goals no longer fit. */
  readonly isStale = signal(false);
  /** Who was on the board last, so that they don't come straight back. */
  private recent: string[] = [];

  /** How many quests the player has ever finished, with the ones that the game made up. */
  readonly finished = computed(() => this.totals.totals().helped);
  /** The permanent gifts that the player has, added up for each bonus. */
  readonly gifts = computed<Gift[]>(() => {
    const count = Math.floor(this.finished() / GIFT_EVERY);
    return GIFTS.map(({ id, amount }, index) => {
      // They come round again after the last one.
      const times = Math.floor((count + GIFTS.length - 1 - index) / GIFTS.length);
      return { id, amount: amount * times };
    }).filter(({ amount }) => amount > 0);
  });
  readonly nextGift = computed(
    () => GIFTS[Math.floor(this.finished() / GIFT_EVERY) % GIFTS.length],
  );
  /** For the player's bonuses, in this telling and all the others. */
  readonly giftEffects = computed<Partial<Effects>>(() =>
    Object.fromEntries(this.gifts().map(({ id, amount }) => [id, boonFactor(id, amount)])),
  );

  readonly isFull = computed(() => this.active().length >= MOST_QUESTS);

  /** For the player's bonuses, and for the Character screen. */
  readonly effects = computed<Partial<Effects>>(() =>
    Object.fromEntries(
      Object.entries(this.boons()).map(([id, amount]) => [
        id,
        boonFactor(id as BoonId, boonStrength(id as BoonId, amount)),
      ]),
    ),
  );

  /** Whoever the player has just said no to. */
  private declined: string | null = null;

  /** What the needs ask for, to find out quickly that something doesn't count for anyone. */
  private readonly wanted = computed(
    () => new Set(this.active().flatMap(({ id }) => questOf(id).needs.map(({ kind }) => kind))),
  );

  /** Counts something for every quest that asks for it. */
  count(done: Doing, amount = 1): void {
    // This runs for every loop of a task, so say no as early as possible.
    const wanted = this.wanted();
    if (!wanted.has(done.kind) && !(done.kind === 'trip' && wanted.has('trips'))) return;
    let changed = false;
    const active = this.active().map((quest) => {
      const goals = countGoals(questOf(quest.id).needs, quest.goals, done, amount);
      if (!goals) return quest;
      changed = true;
      return { id: quest.id, goals };
    });
    if (changed) this.active.set(active);
  }

  /**
   * Puts people on the board until it's full. Each one asks for the first thing on their list. When
   * nobody has anything left there that the player can do, the game makes something up.
   */
  fill(isPossible: (quest: Quest) => boolean): void {
    while (this.board().length < OFFERS) {
      const busy = [...this.active().map(({ id }) => id), ...this.board()].map(
        (id) => questOf(id).person.id,
      );
      const free = PEOPLE.filter(({ id }) => !busy.includes(id));
      const isFresh = ({ id }: Person) => !this.recent.includes(id);
      // Whoever has just left the board doesn't come straight back, or "Not now" would do nothing.
      const last = this.recent.at(-1);
      const written = free
        .filter(({ id }) => id !== last)
        .flatMap((person) => {
          const next = this.nextOf(person, isPossible);
          return next ? [next] : [];
        });
      const quest =
        pickOne(written.filter(({ person }) => isFresh(person))) ??
        pickOne(written) ??
        this.makeOneUp(free.filter(isFresh), isPossible) ??
        this.makeOneUp(free, isPossible);
      if (!quest) return;
      this.board.update((board) => [...board, quest.id]);
    }
  }

  /**
   * Makes sure that somebody has a quest on the board, if they have one that the player can do. Someone
   * else makes room for it. After a "Not now" they stay away until another quest has gone.
   */
  invite(guest: string, isPossible: (quest: Quest) => boolean): void {
    const person = PEOPLE.find(({ id }) => id === guest);
    if (!person || this.declined === guest) return;
    const all = [...this.active().map(({ id }) => id), ...this.board()];
    if (all.some((id) => questOf(id).person === person)) return;
    const quest = this.nextOf(person, isPossible) ?? makeUp(person, isPossible);
    if (quest) this.board.update((board) => [...board.slice(0, OFFERS - 1), quest.id]);
  }

  /** The first quest on someone's list that the player can do and hasn't done yet. */
  private nextOf(person: Person, isPossible: (quest: Quest) => boolean): Quest | undefined {
    const done = this.done();
    return QUESTS.find(
      (quest) => quest.person === person && !done.includes(quest.id) && isPossible(quest),
    );
  }

  /** A new quest for one of these people, whoever has something that the player can do. */
  private makeOneUp(people: Person[], isPossible: (quest: Quest) => boolean): Quest | undefined {
    const left = [...people];
    while (left.length > 0) {
      const [person] = left.splice(Math.floor(Math.random() * left.length), 1);
      const quest = makeUp(person, isPossible);
      if (quest) return quest;
    }
    return undefined;
  }

  /** Takes a quest from the board, or the next one of a chain, with what it asks for. */
  accept(id: string, goals: Goal[]): void {
    if (this.isFull() || this.active().some((each) => each.id === id)) return;
    if (!this.board().includes(id) && !this.chains.offers().includes(id)) return;
    this.board.update((board) => board.filter((each) => each !== id));
    this.active.update((active) => [...active, { id, goals }]);
  }

  /** Takes someone off the board. They come back later. */
  turnAway(id: string, byPlayer = true): void {
    this.board.update((board) => board.filter((each) => each !== id));
    this.remember(id);
    if (byPlayer) this.declined = questOf(id).person.id;
  }

  /** Gives up on a quest. What the player did for it is lost. */
  giveUp(id: string): void {
    this.active.update((active) => active.filter((each) => each.id !== id));
    this.remember(id);
    this.declined = questOf(id).person.id;
  }

  finish(id: string): void {
    this.active.update((active) => active.filter((each) => each.id !== id));
    this.remember(id);
    this.chains.finish(id);
    if (QUEST_BY_ID.has(id))
      this.done.update((done) => [...done.filter((each) => each !== id), id]);
  }

  private remember(id: string): void {
    this.declined = null;
    // At most half of the people, so that there is always somebody else.
    const others = this.recent.filter((each) => each !== questOf(id).person.id);
    this.recent = [...others, questOf(id).person.id].slice(-Math.floor(PEOPLE.length / 2));
  }

  /** What a step of this size counts for in a boon. */
  boonStep(id: BoonId, step: number): number {
    // Rounded, because 0.1 + 0.2 isn't quite 0.3 for a computer.
    return Math.round(step * (BOONS[id].isStrong ? STRONG_SHARE : 1) * 1_000) / 1_000;
  }

  /** How much more the player would get with that. Past the cap, this is less than the step. */
  boonGain(id: BoonId, step: number): number {
    const earned = this.boons()[id] ?? 0;
    return boonStrength(id, earned + step) - boonStrength(id, earned);
  }

  addBoon(id: BoonId, amount: number): void {
    this.boons.update((boons) => ({
      ...boons,
      [id]: Math.round(((boons[id] ?? 0) + amount) * 1_000) / 1_000,
    }));
  }

  /** Starts a new telling: the boons end, and the goals have to be worked out again. */
  startTelling(): void {
    this.boons.set({});
    this.chains.startTelling();
    this.errands.startTelling();
    this.isStale.set(true);
  }

  save(): QuestData {
    return {
      active: this.active(),
      board: this.board(),
      done: this.done(),
      boons: this.boons(),
      isStale: this.isStale(),
      chains: this.chains.save(),
      errands: this.errands.save(),
    };
  }

  load(saved: Partial<QuestData> | null | undefined, old?: OldRequestData | null): void {
    this.recent = [];
    this.declined = null;
    this.chains.load(saved?.chains);
    this.errands.load(saved?.errands);
    const active = saved ? readList(saved.active).flatMap(readActive) : readOld(old);
    this.active.set(active.slice(0, MOST_QUESTS));
    const isOpen = (id: string) => this.active().some((each) => each.id === id);
    this.board.set(
      readIds(saved?.board)
        .filter((id) => !isOpen(id))
        .slice(0, OFFERS),
    );
    this.done.set(readIds(saved?.done).filter((id) => QUEST_BY_ID.has(id)));
    const boons: Partial<Record<BoonId, number>> = {};
    for (const id of Object.keys(BOONS) as BoonId[]) {
      const amount = Number(saved?.boons?.[id]);
      if (amount > 0 && Number.isFinite(amount)) boons[id] = amount;
    }
    this.boons.set(boons);
    // An old save has no goals yet either.
    this.isStale.set(saved ? saved.isStale === true : active.length > 0);
  }
}

const pickOne = <T>(list: T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

const readList = <T>(list: T[] | undefined): T[] => (Array.isArray(list) ? list : []);

const readIds = (ids: string[] | undefined): string[] => [
  ...new Set(readList(ids).filter((id) => typeof id === 'string' && !!findQuest(id))),
];

const readNumber = (value: unknown): number => (typeof value === 'number' && value > 0 ? value : 0);

/** Reads how far the player was with each of these needs. */
export function readGoals(needs: Need[], saved: Goal[] | undefined): Goal[] {
  return needs.map((_, index) => {
    const goal = readList(saved)[index];
    const resource = RESOURCES.find(({ id }) => id === goal?.resource)?.id;
    const amount = readNumber(goal?.amount);
    // A need that asks for nothing in this telling only has the share that was done before, up to 1.
    const done = Math.min(amount || 1, readNumber(goal?.done));
    return resource ? { amount, done, resource } : { amount, done };
  });
}

/** Reads a quest from a save, or nothing if it's broken. */
function readActive(saved: ActiveQuest | null): ActiveQuest[] {
  const quest = findQuest(String(saved?.id));
  if (!saved || !quest) return [];
  return [{ id: quest.id, goals: readGoals(quest.needs, saved.goals) }];
}

/** Turns the old requests into the quests that they have become. What the player did still counts. */
function readOld(old: OldRequestData | null | undefined): ActiveQuest[] {
  return readList(old?.open).flatMap((request) => {
    const quest = QUEST_BY_ID.get(OLD_REQUESTS[request?.id] ?? `${request?.id}1`);
    if (!quest) return [];
    // The goods were apart from the rest then, so they have no number in the list.
    const done = [...readList(request.done)];
    const goals = quest.needs.map((need) => {
      if (need.kind === 'give') return { amount: 1, done: 0 };
      const amount = 'count' in need ? need.count : 1;
      return { amount, done: Math.min(amount, readNumber(done.shift())) };
    });
    return [{ id: quest.id, goals }];
  });
}
