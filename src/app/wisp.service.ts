import { Injectable, computed, inject, signal } from '@angular/core';
import { DivinityService } from './divinity.service';
import { ResourceId } from './game.data';
import { PERCH_SPEED } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { PerkService } from './perk.service';
import { LURE_FACTOR, LURE_WISPS } from './perks.data';
import { WISPS_TOGETHER } from './seal-gifts.data';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';

/** What a save holds about the wandering wisps. */
export interface WispData {
  waiting: number;
  secondsToNext: number;
}

/** What a wisp brings: mana, materials from a task, or a part of a candle. */
export type WispGift =
  | { kind: 'mana'; amount: number }
  | { kind: 'materials'; produces: ResourceId; amount: number }
  | { kind: 'candle'; amount: number };

/** A new player meets the first one early. */
const FIRST_WISP_SECONDS = 90;
/** How soon it comes after the tutorial, if its time was up before. */
const AFTER_TUTORIAL_SECONDS = 10;
/** The next one comes after a time between these two, so nobody can tell quite when. */
const SHORTEST_GAP = 5 * 60;
const LONGEST_GAP = 15 * 60;
/** This many wait for the player. More don't come, so there is no reason to keep watching. */
export const MAX_WISPS = 3;
/** But the void can bring more than that. */
const MOST_WAITING = 50;

/** A wisp brings as much mana as the player makes in this time, and at least a little. */
export const WISP_MANA_SECONDS = 3 * 60;
export const WISP_LEAST_MANA = 25;
/** Or as many materials as they would gather in this time. */
export const WISP_GATHER_SECONDS = 2 * 60;
/** Or this much of a candle. */
export const WISP_CANDLE = 0.25;

/** Keeps the time of the wandering wisps. They wait until the player taps them. */
@Injectable({ providedIn: 'root' })
export class WispService {
  private readonly view = inject(ViewState);
  private readonly totals = inject(TotalsService).totals;
  private readonly perks = inject(PerkService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly brighter = computed(() => this.perks.has('brighterLure'));
  /** How many can wait. */
  private readonly most = computed(() => MAX_WISPS + (this.brighter() ? LURE_WISPS : 0));
  /** What the gifts are multiplied by. */
  readonly giftFactor = computed(() => (this.brighter() ? LURE_FACTOR : 1));

  readonly waiting = signal(0);
  private secondsToNext = FIRST_WISP_SECONDS;

  /** Lets some time go by, also while the game was closed. */
  pass(seconds: number): void {
    if (this.waiting() >= this.most()) return;
    // The first one waits for the tutorial, because a tip explains it.
    if (this.view.inTutorial() && this.totals().caught === 0) {
      this.secondsToNext = Math.max(AFTER_TUTORIAL_SECONDS, this.secondsToNext - seconds);
      return;
    }
    this.secondsToNext -= seconds * (this.keepsake.has('perch') ? PERCH_SPEED : 1);
    const together = this.divinity.hasGift('wispPairs') ? WISPS_TOGETHER : 1;
    while (this.secondsToNext <= 0 && this.waiting() < this.most()) {
      this.waiting.update((waiting) => Math.min(this.most(), waiting + together));
      this.secondsToNext += SHORTEST_GAP + Math.random() * (LONGEST_GAP - SHORTEST_GAP);
    }
    // With no room for another, the clock stands still until the player catches one.
    if (this.secondsToNext <= 0) this.secondsToNext = SHORTEST_GAP;
  }

  /** Whether another one can come. */
  hasRoom(): boolean {
    return this.waiting() < this.most();
  }

  /** Brings one straight away. The next one still comes in its own time. */
  call(): void {
    if (this.hasRoom()) this.waiting.update((waiting) => waiting + 1);
  }

  /** Brings some that came along with a boat. They stay, also where there's no room for more. */
  bring(count: number): void {
    this.waiting.update((waiting) => Math.min(MOST_WAITING, waiting + count));
  }

  /** Takes one wisp away. Returns false if there was none. */
  take(): boolean {
    if (this.waiting() === 0) return false;
    this.waiting.update((waiting) => waiting - 1);
    return true;
  }

  save(): WispData {
    return { waiting: this.waiting(), secondsToNext: this.secondsToNext };
  }

  /** Reads a save, or starts again if there is nothing sensible in it. */
  load(saved: Partial<WispData> | null | undefined): void {
    const { waiting, secondsToNext } = saved ?? {};
    const isCount = typeof waiting === 'number' && waiting >= 0;
    // One that came while the player had the perk for it, or with a boat, stays.
    this.waiting.set(isCount ? Math.min(Math.floor(waiting), MOST_WAITING) : 0);
    const isTime = typeof secondsToNext === 'number' && secondsToNext >= 0;
    this.secondsToNext = isTime ? Math.min(secondsToNext, LONGEST_GAP) : FIRST_WISP_SECONDS;
  }
}
