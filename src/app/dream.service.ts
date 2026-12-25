import { Injectable, computed, inject, signal } from '@angular/core';
import { ArchaeologyService } from './archaeology.service';
import {
  CALM,
  CAST_SECONDS,
  DREAMS,
  Dream,
  DreamAid,
  DreamId,
  FIRST_DREAM,
  LOSE_SECONDS,
  OPEN_SECONDS,
  STRIKE,
  WARNING_SECONDS,
  WIN_SECONDS,
  dreamStrength,
  keepsakeEffects,
} from './dreams.data';
import { DivinityService } from './divinity.service';
import { InterludeService } from './interlude.service';
import { FAMILIARS } from './familiars.data';
import { FAMILIES, PotionId, WORDS } from './game.data';
import { Effects } from './paths.data';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';

export const AIDS: DreamAid[] = ['potion', 'word', 'familiar'];
/** What the player can cast in a fight. */
export type FightCast = 'shield' | 'strike' | 'calm';

/** What a save holds about the bad dreams. A fight isn't saved. */
export interface DreamData {
  wins: Partial<Record<DreamId, number>>;
  /** What the player has tried against each dream, and found out. */
  tried: Partial<Record<DreamId, string[]>>;
}

export interface Fight {
  dream: Dream;
  /** How strong the player is, compared with the dream. */
  ratio: number;
  /** The potion that the player uses up if they win. */
  potion: PotionId | null;
  /** The things the player brought that work. */
  helped: DreamAid[];
  /** What is left of the dream's strength and of the player's courage: 1 is all of it. */
  strength: number;
  courage: number;
  /** The seconds until the next big blow. */
  blow: number;
  /** How long the shield still holds, the dream is off balance, and the player has to wait. */
  shield: number;
  open: number;
  rest: number;
  outcome: 'won' | 'lost' | null;
  /** What the player found out by losing. */
  learned: DreamAid | null;
}

/** Everything that a save can say the player has tried. */
const THINGS: string[] = [...FAMILIES, ...WORDS, ...FAMILIARS].map(({ id }) => id);

/** The bad dreams that the player has seen off, and the fight that is going on. A rewrite keeps them. */
@Injectable({ providedIn: 'root' })
export class DreamService {
  private readonly archaeology = inject(ArchaeologyService);
  private readonly totals = inject(TotalsService).totals;
  private readonly waking = inject(WakingService);
  private readonly interludes = inject(InterludeService);
  private readonly divinity = inject(DivinityService);

  readonly wins = signal<Partial<Record<DreamId, number>>>({});
  private readonly tried = signal<Partial<Record<DreamId, string[]>>>({});
  readonly fight = signal<Fight | null>(null);
  /** Unlike fight(), this only changes when a fight starts or ends. */
  readonly isFighting = computed(() => this.fight()?.outcome === null);

  /**
   * They keep to themselves until the player has been on a dig, and the story has got to them. In an
   * older save they may have come sooner.
   */
  readonly isAwake = computed(() => {
    const hasMet = Object.keys(this.tried()).length > 0 || this.beaten().length > 0;
    return this.totals().dug > 0 && (this.interludes.has('bees') || hasMet);
  });
  /** The ones that the player has ever seen off. */
  readonly beaten = computed(() => DREAMS.filter((dream) => this.winsOver(dream) > 0));
  /** The ones that they have seen off in this book. In the first book, those are the same. */
  readonly beatenNow = computed(() => this.beaten().filter((dream) => this.isBeatenNow(dream)));
  /**
   * The dreams that the player can face. After the Waking, the old ones come back. A new book has
   * all of them again, as weak as they were at first. The First Dream is behind the tenth circle.
   */
  readonly open = computed<Dream[]>(() => {
    const found = this.archaeology.ruins().map(({ id }) => id);
    const old = DREAMS.length - 1;
    const inValleys = DREAMS.filter((dream, index) => {
      if (this.isBeatenNow(dream)) return this.waking.woken();
      if (!this.isAwake()) return false;
      return found.includes(dream.ruin) && (index < old || this.beatenNow().length >= old);
    });
    const isOutside = this.waking.tenth() && !this.isBeatenNow(FIRST_DREAM);
    return isOutside ? [...inValleys, FIRST_DREAM] : inValleys;
  });
  /** Whether there's one that the player hasn't tried to face yet. */
  readonly hasNew = computed(() => this.open().some(({ id }) => !this.tried()[id]));

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    this.beaten().map((dream) => ({
      name: dream.keepsake.name,
      effects: keepsakeEffects(dream, this.winsOver(dream)),
    })),
  );

  /** Whether the player has ever seen off the First Dream. */
  readonly isFirstBeaten = computed(() => this.winsOver(FIRST_DREAM) > 0);

  winsOver({ id }: Dream): number {
    return this.wins()[id] ?? 0;
  }

  isBeatenNow(dream: Dream): boolean {
    return this.winsOver(dream) > (this.divinity.start().dreams[dream.id] ?? 0);
  }

  strengthOf(dream: Dream): number {
    return dreamStrength(dream, this.isBeatenNow(dream) ? this.winsOver(dream) : 0);
  }

  hasTried({ id }: Dream, thing: string): boolean {
    return this.tried()[id]?.includes(thing) ?? false;
  }

  /** Whether the player knows which potion, word or familiar helps. */
  knows(dream: Dream, aid: DreamAid): boolean {
    return this.hasTried(dream, dream.weakness[aid]);
  }

  private learn({ id }: Dream, things: string[]): void {
    this.tried.update((tried) => ({
      ...tried,
      [id]: [...new Set([...(tried[id] ?? []), ...things])],
    }));
  }

  /** Starts a fight with what the player brings along. The ratio already counts what helps. */
  start(
    dream: Dream,
    ratio: number,
    brought: Partial<Record<DreamAid, string>>,
    potion: PotionId | null,
  ): boolean {
    if (this.isFighting() || !this.open().includes(dream)) return false;
    this.learn(dream, Object.values(brought));
    this.fight.set({
      dream,
      ratio,
      potion,
      helped: AIDS.filter((aid) => brought[aid] === dream.weakness[aid]),
      strength: 1,
      courage: 1,
      blow: dream.every,
      shield: 0,
      open: 0,
      rest: 0,
      outcome: null,
      learned: null,
    });
    return true;
  }

  /** Ends the fight without a winner, or puts the result of the last one away. */
  leave(): void {
    this.fight.set(null);
  }

  cast(what: FightCast): boolean {
    const fight = this.fight();
    if (!fight || fight.outcome || fight.rest > 0) return false;
    const next = { ...fight, rest: CAST_SECONDS };
    if (what === 'shield') next.shield = WARNING_SECONDS;
    if (what === 'calm') next.courage = Math.min(1, fight.courage + CALM);
    if (what === 'strike') {
      // At least a sliver is left, so that a fight only ever ends in pass().
      const hit = STRIKE * fight.ratio * (fight.open > 0 ? 2 : 1);
      next.strength = Math.max(Number.EPSILON, fight.strength - hit);
    }
    this.fight.set(next);
    return true;
  }

  /** Lets a fight go on for a moment. Returns it if it has just ended. */
  pass(time: number): Fight | null {
    // A page that got stuck for a while mustn't make the player lose.
    const seconds = Math.min(1, time);
    const before = this.fight();
    if (!before || before.outcome) return null;
    const { dream, ratio } = before;
    const { every, blows, mends = 0 } = dream;
    const less = (left: number) => Math.max(0, left - seconds);
    const fight = {
      ...before,
      strength: before.strength - (seconds * ratio) / WIN_SECONDS,
      courage: before.courage - (seconds * (1 - blows)) / LOSE_SECONDS / ratio,
      blow: before.blow - seconds,
      open: less(before.open),
      rest: less(before.rest),
    };
    if (fight.blow <= 0) {
      fight.blow += every;
      if (fight.shield > 0) {
        fight.shield = 0;
        fight.open = OPEN_SECONDS;
      } else {
        fight.courage -= (every * blows) / LOSE_SECONDS / ratio;
        if (fight.strength > 0) fight.strength = Math.min(1, fight.strength + mends);
      }
    }
    // After the blow, because a shield that ends at the same moment still holds.
    fight.shield = Math.max(0, fight.shield - seconds);
    if (fight.strength <= 0) {
      fight.strength = 0;
      fight.outcome = 'won';
      this.wins.update((wins) => ({ ...wins, [dream.id]: this.winsOver(dream) + 1 }));
    } else if (fight.courage <= 0) {
      fight.courage = 0;
      fight.outcome = 'lost';
      fight.learned = AIDS.find((aid) => !this.knows(dream, aid)) ?? null;
      if (fight.learned) this.learn(dream, [dream.weakness[fight.learned]]);
    }
    this.fight.set(fight);
    return fight.outcome ? fight : null;
  }

  save(): DreamData {
    return { wins: this.wins(), tried: this.tried() };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<DreamData> | null | undefined): void {
    const wins: DreamData['wins'] = {};
    const tried: DreamData['tried'] = {};
    for (const { id } of [...DREAMS, FIRST_DREAM]) {
      const count: unknown = saved?.wins?.[id];
      if (typeof count === 'number' && count >= 1) wins[id] = Math.min(1_000, Math.floor(count));
      const things: unknown = saved?.tried?.[id];
      if (Array.isArray(things)) {
        tried[id] = [...new Set(things.filter((thing) => THINGS.includes(thing)))];
      }
    }
    this.wins.set(wins);
    this.tried.set(tried);
    this.fight.set(null);
  }
}
