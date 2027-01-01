import { Injectable, computed, signal } from '@angular/core';
import {
  FESTIVALS,
  FESTIVAL_FINDS,
  FIND_SECONDS,
  Festival,
  FestivalId,
  LIT_MS,
  festivalOf,
  onCalendar,
} from './festivals.data';
import { Effects } from './paths.data';
import { Doing, Goal, countGoals, readGoals } from './quest.service';

/** The quests of a festival, for one time that it's on. */
export interface FestivalRound {
  /** Which time that is, such as "2026". A candle gives a number of its own. */
  key: string;
  quests: { goals: Goal[]; isDone: boolean }[];
  /** Whether a rewrite has changed what the player can make, so that the goals no longer fit. */
  isStale?: boolean;
}

/** The festival that is on now. */
export interface CurrentFestival {
  festival: Festival;
  key: string;
  from: number;
  to: number;
  /** Whether the player has lit a candle for it, so that it has nothing to do with the date. */
  isLit: boolean;
}

export interface FestivalData {
  finds: string[];
  secondsToFind: number;
  rounds: Partial<Record<FestivalId, FestivalRound>>;
  lit: { id: FestivalId; until: number } | null;
  /** The last one that the player has heard about, so that it only makes the news once. */
  heard: string;
}

/**
 * The festivals of the nine valleys: which one is on, how far the player is with its quests, and what
 * they have collected. Like QuestService, this only keeps count. FestivalPlanner does the rest.
 */
@Injectable({ providedIn: 'root' })
export class FestivalService {
  /** The time, but only as often as somebody calls look(). */
  readonly now = signal(Date.now());
  readonly lit = signal<FestivalData['lit']>(null);
  readonly rounds = signal<FestivalData['rounds']>({});
  /** The ids of the things that the player has collected, the latest one last. */
  readonly finds = signal<string[]>([]);
  readonly secondsToFind = signal(FIND_SECONDS);
  /** What has turned up since the player last looked. */
  readonly fresh = signal<string[]>([]);
  readonly heard = signal('');

  /** A festival that the player has lit a candle for comes before the one on the calendar. */
  readonly current = computed<CurrentFestival | null>(
    () => {
      const now = this.now();
      const lit = this.lit();
      if (lit && now < lit.until) {
        const { id, until } = lit;
        const festival = festivalOf(id);
        return { festival, key: `lit${until}`, from: until - LIT_MS, to: until, isLit: true };
      }
      const each = onCalendar(now);
      if (!each) return null;
      const { festival, from, to } = each;
      const key = `${festival.id}${from.getFullYear()}`;
      return { festival, key, from: from.getTime(), to: to.getTime(), isLit: false };
    },
    // The time changes every second, and the festival hardly ever does.
    { equal: (a, b) => a?.key === b?.key },
  );
  /** Its quests, or null before the player can take part. */
  readonly round = computed(() => {
    const current = this.current();
    const round = current && this.rounds()[current.festival.id];
    return round && round.key === current.key ? round : null;
  });

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    FESTIVALS.filter((festival) => this.hasAll(festival)).map(({ name, effects }) => ({
      name: `${name}, everything collected`,
      effects,
    })),
  );

  hasAll({ finds }: Festival): boolean {
    return finds.every(({ id }) => this.finds().includes(id));
  }

  look(): void {
    this.now.set(Date.now());
  }

  /** Starts a festival now, whatever the date is. */
  light({ id }: Festival): void {
    this.look();
    this.lit.set({ id, until: this.now() + LIT_MS });
  }

  /** Ends a festival that the player has started. */
  putOut(): void {
    this.lit.set(null);
  }

  setRound({ id }: Festival, round: FestivalRound): void {
    this.rounds.update((rounds) => ({ ...rounds, [id]: round }));
  }

  /** Counts something that the player has done, if a quest of the festival asks for it. */
  count(done: Doing, amount = 1): void {
    const round = this.round();
    if (!round) return;
    const { festival } = this.current()!;
    let changed = false;
    const quests = round.quests.map((quest, index) => {
      if (quest.isDone) return quest;
      const goals = countGoals(festival.quests[index].needs, quest.goals, done, amount);
      if (!goals) return quest;
      changed = true;
      return { ...quest, goals };
    });
    if (changed) this.setRound(festival, { ...round, quests });
  }

  finish(index: number): void {
    const round = this.round();
    if (!round) return;
    const quests = round.quests.map((quest, each) =>
      each === index ? { ...quest, isDone: true } : quest,
    );
    this.setRound(this.current()!.festival, { ...round, quests });
  }

  /** Lets some time go by, also after the game was closed. Returns the ids of what has turned up. */
  pass(seconds: number): string[] {
    this.look();
    const current = this.current();
    if (!current || !this.round()) return [];
    const { festival, from } = current;
    const missing = festival.finds.map(({ id }) => id).filter((id) => !this.finds().includes(id));
    if (missing.length === 0) return [];
    // Only the part of the time since it began. That’s in the future if the clock was set back.
    const sinceStart = Math.max(0, (this.now() - from) / 1_000);
    let left = this.secondsToFind() - Math.min(seconds, sinceStart);
    const found: string[] = [];
    while (left <= 0 && missing.length > 0) {
      found.push(...missing.splice(Math.floor(Math.random() * missing.length), 1));
      left += FIND_SECONDS;
    }
    this.secondsToFind.set(Math.max(0, left));
    if (found.length > 0) {
      this.finds.update((ids) => [...ids, ...found]);
      this.fresh.update((ids) => [...ids, ...found]);
    }
    return found;
  }

  /** After a rewrite the goals have to be worked out again. */
  startTelling(): void {
    this.rounds.update((rounds) =>
      Object.fromEntries(
        Object.entries(rounds).map(([id, round]) => [id, { ...round, isStale: true }]),
      ),
    );
  }

  save(): FestivalData {
    return {
      finds: this.finds(),
      secondsToFind: this.secondsToFind(),
      rounds: this.rounds(),
      lit: this.lit(),
      heard: this.heard(),
    };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<FestivalData> | null | undefined): void {
    this.look();
    const { finds, secondsToFind, rounds, lit, heard } = saved ?? {};
    this.finds.set(
      Array.isArray(finds) ? [...new Set(finds)].filter((id) => FESTIVAL_FINDS.includes(id)) : [],
    );
    this.fresh.set([]);
    const isTime = typeof secondsToFind === 'number' && secondsToFind >= 0;
    this.secondsToFind.set(isTime ? Math.min(secondsToFind, FIND_SECONDS) : FIND_SECONDS);
    const isKnown = FESTIVALS.some(({ id }) => id === lit?.id);
    const isSoon = typeof lit?.until === 'number' && lit.until <= this.now() + LIT_MS;
    this.lit.set(isKnown && isSoon ? { id: lit!.id, until: lit!.until } : null);
    this.heard.set(typeof heard === 'string' ? heard : '');

    const read: FestivalData['rounds'] = {};
    for (const { id, quests } of FESTIVALS) {
      const round = rounds?.[id];
      if (typeof round?.key !== 'string' || !Array.isArray(round.quests)) continue;
      read[id] = {
        key: round.key,
        quests: quests.map(({ needs }, index) => ({
          goals: readGoals(needs, round.quests[index]?.goals),
          isDone: round.quests[index]?.isDone === true,
        })),
        ...(round.isStale === true && { isStale: true }),
      };
    }
    this.rounds.set(read);
  }
}
