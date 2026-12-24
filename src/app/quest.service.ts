import { Injectable, computed, signal } from '@angular/core';
import { RESOURCES, ResourceId, SkillId } from './game.data';
import type { Effects } from './paths.data';
import { PEOPLE } from './quest-list.data';
import {
  BOONS,
  BOON_STEPS,
  BoonId,
  CountKind,
  MOST_BOON,
  MOST_QUESTS,
  Need,
  OFFERS,
  Quest,
  QuestSize,
  STRONG_SHARE,
  boonFactor,
  isAtLeast,
} from './quests.data';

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
export const questOf = (id: string): Quest => QUEST_BY_ID.get(id)!;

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

const isWanted = (made: ResourceId, wanted: ResourceId | undefined): boolean =>
  !!wanted && isAtLeast(made, wanted);

/**
 * The quests that the player has taken on, and the ones on the board. They stay through a rewrite.
 * This only keeps count. QuestPlanner knows the rest of the game, so it works out what a quest asks
 * for, whether the player can do it, and what they get.
 */
@Injectable({ providedIn: 'root' })
export class QuestService {
  readonly active = signal<ActiveQuest[]>([]);
  /** The ids of the quests that the player can choose from. */
  readonly board = signal<string[]>([]);
  /** Every different quest that the player has ever finished, the latest one last. */
  readonly done = signal<string[]>([]);
  /** The bonuses for the rest of this telling. */
  readonly boons = signal<Partial<Record<BoonId, number>>>({});
  /** Whether a rewrite has changed what the player can make, so that the goals no longer fit. */
  readonly isStale = signal(false);
  /** Who was on the board last, so that they don't come straight back. */
  private recent: string[] = [];

  readonly isFull = computed(() => this.active().length >= MOST_QUESTS);

  /** For the player's bonuses, and for the Character screen. */
  readonly effects = computed<Partial<Effects>>(() =>
    Object.fromEntries(
      Object.entries(this.boons()).map(([id, amount]) => [id, boonFactor(id as BoonId, amount)]),
    ),
  );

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
      const { needs } = questOf(quest.id);
      const goals = quest.goals.map((goal, index) => {
        if (goal.done >= goal.amount || !counts(needs[index], goal, done)) return goal;
        changed = true;
        return { ...goal, done: Math.min(goal.amount, goal.done + amount) };
      });
      return { id: quest.id, goals };
    });
    if (changed) this.active.set(active);
  }

  /** Puts people on the board until it's full. Each one asks for the first thing on their list. */
  fill(isPossible: (quest: Quest) => boolean): void {
    while (this.board().length < OFFERS) {
      const busy = [...this.active().map(({ id }) => id), ...this.board()].map(
        (id) => questOf(id).person.id,
      );
      const free = PEOPLE.filter(({ id }) => !busy.includes(id)).flatMap(({ id }) => {
        const next = this.nextOf(id, isPossible);
        return next ? [next] : [];
      });
      const fresh = free.filter(({ person }) => !this.recent.includes(person.id));
      const from = fresh.length > 0 ? fresh : free;
      if (from.length === 0) return;
      const quest = from[Math.floor(Math.random() * from.length)];
      this.board.update((board) => [...board, quest.id]);
    }
  }

  /**
   * The first quest on someone's list that the player can do and hasn't done yet. Once those run
   * out, it's the one that they did longest ago.
   */
  private nextOf(person: string, isPossible: (quest: Quest) => boolean): Quest | undefined {
    const possible = QUESTS.filter((quest) => quest.person.id === person && isPossible(quest));
    const done = this.done();
    return (
      possible.find(({ id }) => !done.includes(id)) ??
      possible.sort((a, b) => done.indexOf(a.id) - done.indexOf(b.id))[0]
    );
  }

  /** Takes a quest from the board, with what it asks for. */
  accept(id: string, goals: Goal[]): void {
    if (this.isFull() || !this.board().includes(id)) return;
    this.board.update((board) => board.filter((each) => each !== id));
    this.active.update((active) => [...active, { id, goals }]);
  }

  /** Takes someone off the board. They come back later. */
  turnAway(id: string): void {
    this.board.update((board) => board.filter((each) => each !== id));
    this.remember(id);
  }

  /** Gives up on a quest. What the player did for it is lost. */
  giveUp(id: string): void {
    this.active.update((active) => active.filter((each) => each.id !== id));
    this.remember(id);
  }

  finish(id: string): void {
    this.active.update((active) => active.filter((each) => each.id !== id));
    this.remember(id);
    this.done.update((done) => [...done.filter((each) => each !== id), id]);
  }

  private remember(id: string): void {
    // At most half of the people, so that there is always somebody else.
    const others = this.recent.filter((each) => each !== questOf(id).person.id);
    this.recent = [...others, questOf(id).person.id].slice(-Math.floor(PEOPLE.length / 2));
  }

  /** How much bigger a boon would get, or 0 when the player has the most already. */
  boonStep(id: BoonId, size: QuestSize): number {
    const share = BOONS[id].isStrong ? STRONG_SHARE : 1;
    const room = MOST_BOON * share - (this.boons()[id] ?? 0);
    // Rounded, because 0.1 + 0.2 isn't quite 0.3 for a computer.
    return Math.max(0, Math.round(Math.min(room, BOON_STEPS[size] * share) * 1_000) / 1_000);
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
    this.isStale.set(true);
  }

  save(): QuestData {
    return {
      active: this.active(),
      board: this.board(),
      done: this.done(),
      boons: this.boons(),
      isStale: this.isStale(),
    };
  }

  load(saved: Partial<QuestData> | null | undefined, old?: OldRequestData | null): void {
    this.recent = [];
    const active = saved ? readList(saved.active).flatMap(readActive) : readOld(old);
    this.active.set(active.slice(0, MOST_QUESTS));
    const isOpen = (id: string) => this.active().some((each) => each.id === id);
    this.board.set(
      readIds(saved?.board)
        .filter((id) => !isOpen(id))
        .slice(0, OFFERS),
    );
    this.done.set(readIds(saved?.done));
    const boons: Partial<Record<BoonId, number>> = {};
    for (const id of Object.keys(BOONS) as BoonId[]) {
      const amount = Number(saved?.boons?.[id]);
      if (amount > 0) boons[id] = Math.min(amount, MOST_BOON);
    }
    this.boons.set(boons);
    // An old save has no goals yet either.
    this.isStale.set(saved ? saved.isStale === true : active.length > 0);
  }
}

const readList = <T>(list: T[] | undefined): T[] => (Array.isArray(list) ? list : []);

const readIds = (ids: string[] | undefined): string[] => [
  ...new Set(readList(ids).filter((id) => QUEST_BY_ID.has(id))),
];

const readNumber = (value: unknown): number => (typeof value === 'number' && value > 0 ? value : 0);

/** Reads a quest from a save, or nothing if it's broken. */
function readActive(saved: ActiveQuest | null): ActiveQuest[] {
  const quest = QUEST_BY_ID.get(saved?.id ?? '');
  if (!saved || !quest) return [];
  const goals = quest.needs.map((_, index) => {
    const goal = readList(saved.goals)[index];
    const resource = RESOURCES.find(({ id }) => id === goal?.resource)?.id;
    const amount = readNumber(goal?.amount);
    const done = Math.min(amount, readNumber(goal?.done));
    return resource ? { amount, done, resource } : { amount, done };
  });
  return [{ id: quest.id, goals }];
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
