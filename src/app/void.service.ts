import { Injectable, computed, inject, signal } from '@angular/core';
import { Amounts, ResourceId, listAmounts, RESOURCES } from './game.data';
import type { ItemId } from './game.data';
import { Effects } from './paths.data';
import { StoryService } from './story.service';
import { ViewState } from './view-state';
import {
  ANSWER_DAYS,
  ARDEN_CHAPTER,
  ARDEN_PUSHES,
  BOATS,
  GOLD,
  MOST_DAILY_PAGES,
  PAGE_ODDS,
  PRIZES,
  PRIZE_BY_ID,
  PageSource,
  Prize,
  Tier,
  VOID_CHAPTER,
  VOID_SCENE_IDS,
  VoidSceneId,
  strengthOfNext,
  tierFor,
  worthOf,
} from './void.data';
import type { WordGift } from './void-words';

/** A boat that has come in, and that the player hasn't decided about yet. */
export interface Landed {
  tier: Tier;
  /** What's in it. A gold one has a few prizes to choose from, and the others have one. */
  prizes: string[];
  /** Which of the answers from the other worlds came with it, if any. */
  answer?: number;
}

/** What a save holds about the void. */
export interface VoidData {
  isOpen: boolean;
  day: number | null;
  daily: number;
  loose: number;
  asked: number;
  pushes: number;
  since: number[];
  seed: number;
  landed: Landed | null;
  ever: Record<string, number>;
  telling: Record<string, number>;
  used: string[];
  choices: Tier[];
  rewroteOn: number | null;
  moored: Amounts;
  scenes: VoidSceneId[];
  answeredOn: number | null;
  answers: number;
  spade: boolean;
  keepsafe: ItemId | null;
  calls: number;
}

/** The kinds that come within a number of calls for certain. */
const PROMISES = BOATS.filter(({ within }) => within !== undefined);
const NOTHING_MOORED: Amounts = {};

/**
 * The pages that the player can spend on a call, what the dark sends back, and what stays of it. Like
 * PotionService it knows nothing about the rest of the game, because PrestigeService needs it.
 * VoidCaller hands out the prizes.
 */
@Injectable({ providedIn: 'root' })
export class VoidService {
  private readonly story = inject(StoryService);
  private readonly view = inject(ViewState);

  readonly isOpen = signal(false);
  /** The last day that brought a page, as in dayNumber(). */
  private readonly day = signal<number | null>(null);
  /** The pages that came loose by themselves, and the ones that the player was given or found. */
  readonly daily = signal(0);
  readonly loose = signal(0);
  readonly pages = computed(() => this.daily() + this.loose());
  /** How many times the player has called today, and pushed a boat back out. */
  readonly asked = signal(0);
  private readonly pushes = signal(0);
  /** How many calls there have ever been. */
  readonly calls = signal(0);
  /** How many calls it has been since the last boat of each kind that is promised. */
  private readonly since = signal<number[]>(PROMISES.map(() => 0));
  /** How many more calls it can take until a boat at least as good as each of those. */
  readonly promises = computed(() =>
    PROMISES.map(({ one, tier, within }, at) => ({
      one: one[0].toUpperCase() + one.slice(1),
      tier,
      calls: within! - this.since()[at],
    })),
  );
  /**
   * Where the chances come from. It's in the save, so that loading the page again, or an earlier
   * copy, brings the same boats.
   */
  private seed = newSeed();

  readonly landed = signal<Landed | null>(null);
  /** How many of each lasting prize the player has: for good, and until they rewrite. */
  private readonly ever = signal<Record<string, number>>({});
  private readonly telling = signal<Record<string, number>>({});
  /** The ids of the code words that this save has used. */
  private readonly used = signal<string[]>([]);
  /** The colours that the player can still choose with a code word. */
  readonly choices = signal<Tier[]>([]);
  private readonly rewroteOn = signal<number | null>(null);
  /** What didn't fit in the stores. It waits at the step until there's room. */
  readonly moored = signal<Amounts>(NOTHING_MOORED);
  readonly hasMoored = computed(() => listAmounts(this.moored()).length > 0);
  private readonly scenes = signal<VoidSceneId[]>([]);
  readonly scenesSeen = this.scenes.asReadonly();
  private readonly answeredOn = signal<number | null>(null);
  private readonly answers = signal(0);
  /** Whether the next dig is the lucky one. */
  readonly spade = signal(false);
  /** The item that stays with the player when they rewrite. */
  readonly keepsafe = signal<ItemId | null>(null);

  /** What the lasting prizes change, with their names for the Character screen. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    PRIZES.flatMap((prize) => {
      const count = this.countOf(prize.id);
      if (prize.gives.kind !== 'bonus' || count === 0) return [];
      const { effects, more = effects } = prize.gives;
      const total: Partial<Effects> = {};
      for (const key of Object.keys(effects) as (keyof Effects)[]) {
        total[key] = effects[key]! * more[key]! ** (worthOf(prize.gives, count) - 1);
      }
      return [{ name: prize.name, effects: total }];
    }),
  );
  /** What ends when the player rewrites, in words: "+95% materials gathered". */
  readonly endsWithRewrite = computed(() =>
    PRIZES.flatMap(({ id, gives, text }) => {
      const count = this.telling()[id] ?? 0;
      if (count === 0) return [];
      if (gives.kind === 'flame') return ['rituals that burn without candles'];
      if (gives.kind !== 'bonus') return [];
      const [factor] = Object.values(gives.effects);
      const percent = Math.round((factor ** worthOf(gives, count) - 1) * 100);
      return [text.replace(/^\+\d+%/, `+${percent}%`).replace(' until you rewrite', '')];
    }),
  );
  /** How much more every store holds. */
  readonly space = computed(() =>
    PRIZES.reduce(
      (sum, { id, gives }) =>
        gives.kind === 'space' ? sum + gives.share * worthOf(gives, this.countOf(id)) : sum,
      1,
    ),
  );
  /** How many tasks can run at full speed beside the active one. */
  readonly hands = computed(() => (this.countOf('hands') > 0 ? 2 : 0));
  /** Whether every ritual burns by itself. */
  readonly hasFlame = computed(() => this.countOf('flame') > 0);

  /** The scene that waits to be read on the step, if any. `hasAnswers` is whether the Temple is whole. */
  nextScene(hasAnswers: boolean): VoidSceneId | null {
    const isDue: Record<VoidSceneId, boolean> = {
      step: this.isOpen(),
      arden: this.pushes() >= ARDEN_PUSHES && this.story.finished() >= ARDEN_CHAPTER,
      el: hasAnswers && this.calls() > 0,
    };
    return VOID_SCENE_IDS.find((id) => isDue[id] && !this.scenes().includes(id)) ?? null;
  }

  markSeen(id: VoidSceneId): void {
    if (!this.scenes().includes(id)) this.scenes.update((scenes) => [...scenes, id]);
  }

  /**
   * Looks at the calendar. A new day brings a page, and the days that the player missed do as well,
   * up to what can wait. Returns whether the void has just opened.
   */
  pass(today: number): boolean {
    if (!this.isOpen()) {
      if (this.story.finished() < VOID_CHAPTER || this.view.inTutorial()) return false;
      this.isOpen.set(true);
      this.day.set(today);
      this.daily.set(1);
      return true;
    }
    const last = this.day();
    if (last === today) return false;
    this.day.set(today);
    // As in VisitService, a day that comes a second time brings nothing.
    if (last === null || today < last) return false;
    this.asked.set(0);
    this.pushes.set(0);
    this.daily.update((daily) => Math.min(MOST_DAILY_PAGES, daily + today - last));
    return false;
  }

  addPages(count: number): void {
    this.loose.update((loose) => loose + count);
  }

  /** Lets a page turn up by chance. `luck` goes from 0 to 1, and doubles the chance at most. */
  findPage(source: PageSource, luck: number): boolean {
    if (!this.isOpen() || Math.random() >= (1 + luck) / PAGE_ODDS[source]) return false;
    this.addPages(1);
    return true;
  }

  /** A rewrite brings a page, but only once a day. Returns whether it did. */
  rewrite(today: number): boolean {
    this.telling.set({});
    this.moored.set(NOTHING_MOORED);
    if (!this.isOpen() || this.rewroteOn() === today) return false;
    this.rewroteOn.set(today);
    this.addPages(1);
    return true;
  }

  /** The next number by chance, from 0 up to 1. This is mulberry32. */
  private random(): number {
    this.seed = (this.seed + 0x6d2b79f5) >>> 0;
    let mixed = this.seed;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  }

  /** Spends a page, the daily ones first. Returns the kind of boat that comes, or null without one. */
  call(): Tier | null {
    if (this.pages() === 0) return null;
    if (this.daily() > 0) this.daily.update((daily) => daily - 1);
    else this.loose.update((loose) => loose - 1);
    this.asked.update((asked) => asked + 1);
    this.calls.update((calls) => calls + 1);
    const since = this.since().map((calls) => calls + 1);
    let tier = tierFor(this.random());
    PROMISES.forEach((promise, at) => {
      if (since[at] >= promise.within!) tier = Math.max(tier, promise.tier) as Tier;
    });
    this.since.set(since.map((calls, at) => (tier >= PROMISES[at].tier ? 0 : calls)));
    return tier;
  }

  /** Puts one of these prizes in a boat of that kind, or three in a gold one. */
  land(tier: Tier, prizes: Prize[], answer?: number): Landed {
    const left = prizes.map(({ id }) => id);
    const chosen: string[] = [];
    while (left.length > 0 && chosen.length < (tier === GOLD ? 3 : 1)) {
      chosen.push(...left.splice(Math.floor(this.random() * left.length), 1));
    }
    const landed: Landed = { tier, prizes: chosen, ...(answer === undefined ? {} : { answer }) };
    this.landed.set(landed);
    return landed;
  }

  /** Pushes the boat back out. Returns the next kind if it comes back, or null if it's gone. */
  push(): Tier | null {
    const landed = this.landed();
    if (!landed || landed.tier === GOLD) return null;
    this.pushes.update((pushes) => pushes + 1);
    this.landed.set(null);
    const isBack = this.random() * 100 < BOATS[landed.tier].push;
    return isBack ? ((landed.tier + 1) as Tier) : null;
  }

  /** Once a week there's an answer in a boat, when the other worlds can hear. */
  answer(count: number): number | undefined {
    const today = this.day();
    const last = this.answeredOn();
    if (today === null || (last !== null && Math.abs(today - last) < ANSWER_DAYS)) return undefined;
    this.answeredOn.set(today);
    this.answers.update((answers) => answers + 1);
    return (this.answers() - 1) % count;
  }

  /** How many of a lasting prize the player has. */
  countOf(id: string): number {
    return (this.ever()[id] ?? 0) + (this.telling()[id] ?? 0);
  }

  /** What the player gets from a prize now. A lasting one says so when it counts for less. */
  textOf({ id, gives, text }: Prize): string {
    if (gives.kind !== 'bonus' && gives.kind !== 'space') return text;
    const count = this.countOf(id);
    const strength = strengthOfNext(gives, count);
    if (strength === 1 || strength === 0) return text;
    const percent = Math.round(strength * 100);
    return `${text} (at ${percent}% strength, because you already have ${count})`;
  }

  /** Adds a lasting prize. */
  keep(id: string, until: 'rewrite' | 'ever'): void {
    const list = until === 'ever' ? this.ever : this.telling;
    list.update((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }));
  }

  /** Leaves some goods at the step. */
  moor(goods: Amounts): void {
    this.moored.update((all) => {
      const next = { ...all };
      for (const { id, amount } of listAmounts(goods)) {
        if (amount >= 1) next[id] = (next[id] ?? 0) + amount;
      }
      return next;
    });
  }

  /** Takes away what has gone into the stores. */
  unmoor(goods: Amounts): void {
    this.moored.update((all) =>
      Object.fromEntries(
        listAmounts(all)
          .map(({ id, amount }) => [id, amount - (goods[id] ?? 0)] as const)
          .filter(([, amount]) => amount >= 1),
      ),
    );
  }

  /** Takes what a code word gives. Returns false if this save had it before. */
  redeem({ id, pages, choose }: WordGift): boolean {
    if (this.used().includes(id)) return false;
    this.used.update((used) => [...used, id]);
    if (pages) this.addPages(pages);
    if (choose) this.choices.set(BOATS.map(({ tier }) => tier));
    return true;
  }

  /** Uses up one of the colours that the player can choose, for a boat or to be rid of it. */
  choose(tier: Tier): boolean {
    if (!this.choices().includes(tier)) return false;
    this.choices.update((tiers) => tiers.filter((each) => each !== tier));
    return true;
  }

  save(): VoidData {
    return {
      isOpen: this.isOpen(),
      day: this.day(),
      daily: this.daily(),
      loose: this.loose(),
      asked: this.asked(),
      pushes: this.pushes(),
      since: this.since(),
      seed: this.seed,
      landed: this.landed(),
      ever: this.ever(),
      telling: this.telling(),
      used: this.used(),
      choices: this.choices(),
      rewroteOn: this.rewroteOn(),
      moored: this.moored(),
      scenes: this.scenes(),
      answeredOn: this.answeredOn(),
      answers: this.answers(),
      spade: this.spade(),
      keepsafe: this.keepsafe(),
      calls: this.calls(),
    };
  }

  /** Reads a save, without anything that isn't right in it. Older ones have nothing here. */
  load(saved: Partial<VoidData> | null | undefined): void {
    this.isOpen.set(saved?.isOpen === true);
    this.day.set(readDay(saved?.day));
    this.daily.set(Math.min(MOST_DAILY_PAGES, readCount(saved?.daily)));
    this.loose.set(readCount(saved?.loose));
    this.asked.set(readCount(saved?.asked));
    this.pushes.set(readCount(saved?.pushes));
    this.calls.set(readCount(saved?.calls));
    this.since.set(PROMISES.map((_, at) => readCount(saved?.since?.[at])));
    const seed: unknown = saved?.seed;
    this.seed = typeof seed === 'number' && Number.isFinite(seed) ? seed >>> 0 : newSeed();
    this.landed.set(readLanded(saved?.landed));
    const lists = [this.ever, this.telling];
    [saved?.ever, saved?.telling].forEach((counts, at) =>
      lists[at].set(
        Object.fromEntries(
          PRIZES.map(({ id }) => [id, readCount(counts?.[id])] as const).filter(
            ([, count]) => count > 0,
          ),
        ),
      ),
    );
    const used: unknown[] = Array.isArray(saved?.used) ? saved.used : [];
    this.used.set(
      [...new Set(used)].filter(
        (id): id is string => typeof id === 'string' && /^[0-9a-f]{32}$/.test(id),
      ),
    );
    const choices: unknown[] = Array.isArray(saved?.choices) ? saved.choices : [];
    this.choices.set(BOATS.map(({ tier }) => tier).filter((tier) => choices.includes(tier)));
    this.rewroteOn.set(readDay(saved?.rewroteOn));
    const moored: Amounts = {};
    for (const { id } of RESOURCES) {
      const amount = readAmount((saved?.moored as Record<ResourceId, unknown> | undefined)?.[id]);
      if (amount >= 1) moored[id] = amount;
    }
    this.moored.set(moored);
    const scenes: unknown[] = Array.isArray(saved?.scenes) ? saved.scenes : [];
    this.scenes.set(VOID_SCENE_IDS.filter((id) => scenes.includes(id)));
    this.answeredOn.set(readDay(saved?.answeredOn));
    this.answers.set(readCount(saved?.answers));
    this.spade.set(saved?.spade === true);
    this.keepsafe.set(typeof saved?.keepsafe === 'string' ? saved.keepsafe : null);
  }
}

const newSeed = (): number => Math.floor(Math.random() * 4_294_967_296);

const readAmount = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
const readCount = (value: unknown): number => Math.floor(readAmount(value));
const readDay = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) ? value : null;

function readLanded(saved: Partial<Landed> | null | undefined): Landed | null {
  const kind = BOATS.find(({ tier }) => tier === saved?.tier);
  const list: unknown[] = Array.isArray(saved?.prizes) ? saved.prizes : [];
  const prizes = list.filter(
    (id): id is string =>
      typeof id === 'string' && !!kind && PRIZE_BY_ID.get(id)?.tier === kind.tier,
  );
  if (!kind || prizes.length === 0) return null;
  const { answer } = saved!;
  return {
    tier: kind.tier,
    prizes: kind.tier === GOLD ? prizes : prizes.slice(0, 1),
    ...(typeof answer === 'number' ? { answer: readCount(answer) } : {}),
  };
}
