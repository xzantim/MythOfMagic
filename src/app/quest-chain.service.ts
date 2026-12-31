import { Injectable, computed, inject, signal } from '@angular/core';
import { JournalService } from './journal.service';
import type { Effects } from './paths.data';
import { CHAINS, QuestChain, chainOf, partOf, questIn } from './quest-chains.data';
import { QuestIdea, boonFactor } from './quests.data';

/** How far the player is with a chain. */
export interface ChainProgress {
  id: string;
  /** How many of its quests the player has finished. */
  parts: number;
  /** Whether the next quest is there for the player to take, or to go on with. */
  isDue: boolean;
  /** How many other quests the player has finished while it wasn't. */
  waited: number;
}

export interface QuestChainData {
  going: ChainProgress[];
  /** The chains that the player has ever finished. */
  told: string[];
  /** The ones that they have finished in this telling. */
  toldNow: string[];
  /** How many quests the player has finished since a chain last began. */
  lull: number;
}

/** Something that has just turned up. */
export interface ChainNews {
  chain: QuestChain;
  isNew: boolean;
}

/** The chance of the next part of a wandering chain grows with each quest, so it always comes. */
const nextChance = (waited: number): number => 0.05 + 0.15 * waited;
/** The same for a new chain, which is rarer. A few quests always come in between. */
const LEAST_LULL = 3;
const newChance = (lull: number): number => (lull > LEAST_LULL ? 0.04 * lull : 0);

/**
 * The chains of quests, each with a small story. A steady chain always has its next quest ready. A
 * wandering one goes quiet after each quest, and turns up again after a few others. There is never
 * more than one of each of those kinds at a time. A studied one goes by how much research the player has
 * learned, so nothing here has to begin it. They stay through a rewrite.
 */
@Injectable({ providedIn: 'root' })
export class QuestChainService {
  private readonly journal = inject(JournalService);
  readonly going = signal<ChainProgress[]>([]);
  readonly told = signal<string[]>([]);
  private readonly toldNow = signal<string[]>([]);
  private lull = 0;

  /** The quests that the player can take on, or is on already. */
  readonly offers = computed(() =>
    [...this.going(), ...this.unopened()]
      .filter((each) => this.isReady(each))
      .map(({ id, parts }) => questIn(id, parts)),
  );
  /** The chains that have begun, and that are quiet for now. */
  readonly quiet = computed(() =>
    this.going()
      .filter((each) => !this.isReady(each))
      .map(({ id, parts }) => {
        const chain = CHAINS.find((each) => each.id === id)!;
        return { chain, parts, percent: chain.percents?.[parts] };
      }),
  );
  /** The studied chains that the player hasn't begun. Those are there from the start. */
  private readonly unopened = computed<ChainProgress[]>(() =>
    CHAINS.filter(
      ({ id, form }) =>
        form === 'studied' &&
        !this.told().includes(id) &&
        !this.going().some((each) => each.id === id),
    ).map(({ id }) => ({ id, parts: 0, isDue: false, waited: 0 })),
  );

  /** The finished ones, in the order of the list. */
  readonly finished = computed(() => CHAINS.filter(({ id }) => this.told().includes(id)));

  /** What the mementos do for the player's bonuses, in every telling. */
  readonly effects = computed<Partial<Effects>>(() => {
    const total: Partial<Effects> = {};
    for (const { memento } of this.finished()) {
      for (const { id, amount } of memento.gifts) {
        total[id] = (total[id] ?? 1) * boonFactor(id, amount);
      }
    }
    return total;
  });

  /** Whether the next quest of a chain is there for the player. */
  private isReady({ id, parts, isDue }: ChainProgress): boolean {
    const percents = CHAINS.find((each) => each.id === id)?.percents;
    return percents ? this.journal.percent() >= percents[parts] : isDue;
  }

  /** The chain that a quest is the last one of. */
  endingWith(questId: string): QuestChain | undefined {
    const chain = chainOf(questId);
    return chain && partOf(questId) === chain.quests.length ? chain : undefined;
  }

  /** Counts a finished quest, if it belongs to a chain. */
  finish(questId: string): void {
    const chain = chainOf(questId);
    if (!chain) return;
    const { id, form, quests } = chain;
    const parts = partOf(questId);
    const others = this.going().filter((each) => each.id !== id);
    if (parts < quests.length) {
      this.going.set([...others, { id, parts, isDue: form === 'steady', waited: 0 }]);
      return;
    }
    this.going.set(others);
    this.told.update((told) => [...new Set([...told, id])]);
    this.toldNow.update((told) => [...new Set([...told, id])]);
  }

  /**
   * Lets a chain that waits for the player go quiet. One that hasn't begun leaves altogether, and
   * may come back another day. The next quest of a steady or a studied chain never goes away.
   */
  postpone({ id, form }: QuestChain): void {
    if (form === 'studied') return;
    this.going.update((going) =>
      going.flatMap((each) => {
        if (each.id !== id) return [each];
        if (each.parts === 0) return [];
        return [form === 'steady' ? each : { ...each, isDue: false, waited: 0 }];
      }),
    );
  }

  /** After each quest, sees whether a quiet chain goes on, and whether a new one begins. */
  roll(
    finished: string,
    canBegin: boolean,
    isPossible: (quest: QuestIdea) => boolean,
  ): ChainNews[] {
    const news: ChainNews[] = [];
    const last = chainOf(finished);
    this.going.update((going) =>
      going.map((each) => {
        // A part never follows straight on from the one before.
        if (each.isDue || each.id === last?.id) return each;
        const waited = each.waited + 1;
        const chain = CHAINS.find(({ id }) => id === each.id)!;
        if (chain.form === 'studied') return each;
        if (!isPossible(chain.quests[each.parts]) || Math.random() >= nextChance(waited)) {
          return { ...each, waited };
        }
        news.push({ chain, isNew: false });
        return { ...each, isDue: true, waited: 0 };
      }),
    );
    const next = canBegin ? this.pickNew(isPossible) : undefined;
    if (!next) return news;
    this.lull++;
    if (Math.random() >= newChance(this.lull)) return news;
    this.lull = 0;
    this.going.update((going) => [...going, { id: next.id, parts: 0, isDue: true, waited: 0 }]);
    return [...news, { chain: next, isNew: true }];
  }

  /** A chain that could begin now. Those that the player has never finished come first. */
  private pickNew(isPossible: (quest: QuestIdea) => boolean): QuestChain | undefined {
    const going = this.going().map(({ id }) => CHAINS.find((each) => each.id === id)!);
    const open = CHAINS.filter(
      ({ id, form, quests }) =>
        form !== 'studied' &&
        !going.some((each) => each.form === form) &&
        !this.toldNow().includes(id) &&
        // All of it, so that nobody gets stuck in the middle of a story.
        quests.every(isPossible),
    );
    const fresh = open.filter(({ id }) => !this.told().includes(id));
    const list = fresh.length > 0 ? fresh : open;
    return list[Math.floor(Math.random() * list.length)];
  }

  startTelling(): void {
    this.toldNow.set([]);
  }

  save(): QuestChainData {
    return {
      going: this.going(),
      told: this.told(),
      toldNow: this.toldNow(),
      lull: this.lull,
    };
  }

  load(saved: Partial<QuestChainData> | null | undefined): void {
    const list = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);
    const count = (value: unknown) => Math.max(0, Math.floor(Number(value)) || 0);
    const going = list(saved?.going);
    this.going.set(
      CHAINS.flatMap(({ id, quests }) => {
        const found = going.find((each) => each?.id === id);
        const parts = count(found?.parts);
        if (!found || parts >= quests.length) return [];
        return [{ id, parts, isDue: found.isDue === true, waited: count(found.waited) }];
      }),
    );
    const known = (ids: string[] | undefined) =>
      CHAINS.map(({ id }) => id).filter((id) => list(ids).includes(id));
    this.told.set(known(saved?.told));
    this.toldNow.set(known(saved?.toldNow));
    this.lull = count(saved?.lull);
  }
}
