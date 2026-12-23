import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type ResourceId = 'mana' | 'herbs';
export type UpgradeId = 'wisp';
export type ActionId = 'consume.herbs';

export interface Resource {
  id: ResourceId;
  name: string;
}

export interface Upgrade {
  id: UpgradeId;
  name: string;
  /** Mana cost of the first one. Each one owned makes the next 15% dearer. */
  baseCost: number;
  produces: ResourceId;
  /** How much one of these produces each second. */
  perSecond: number;
}

/** Something the player clicks to turn one resource into another, once per click. */
export interface Action {
  id: ActionId;
  name: string;
  uses: ResourceId;
  usesAmount: number;
  produces: ResourceId;
  producesAmount: number;
}

/** Foraging repeats until the player stops it, and gives herbs at the end of each loop. */
export const FORAGE_SECONDS = 10;
export const FORAGE_HERBS = 1;

const COST_GROWTH = 1.15;
const TICK_MS = 100;
const MAX_LOG_LINES = 50;

/** Holds all the game's state. Components read the signals and call methods such as buy(). */
@Injectable({ providedIn: 'root' })
export class GameService {
  readonly resources: Resource[] = [
    { id: 'mana', name: 'Mana' },
    { id: 'herbs', name: 'Herbs' },
  ];

  readonly upgrades: Upgrade[] = [
    { id: 'wisp', name: 'Wisp', baseCost: 15, produces: 'mana', perSecond: 0.5 },
  ];

  readonly actions: Action[] = [
    {
      id: 'consume.herbs',
      name: 'Consume herbs',
      uses: 'herbs',
      usesAmount: 1,
      produces: 'mana',
      producesAmount: 5,
    },
  ];

  // The player starts with nothing, so foraging for herbs is the only way to begin.
  readonly amounts = signal<Record<ResourceId, number>>({ mana: 0, herbs: 0 });
  readonly owned = signal<Record<UpgradeId, number>>({ wisp: 0 });
  readonly foraging = signal(false);
  /** Seconds spent on the current foraging loop. */
  readonly forageElapsed = signal(0);
  readonly log = signal<string[]>(['A wisp drifts in from the dark...']);

  constructor() {
    let last = performance.now();
    const timer = setInterval(() => {
      // Use the real time passed, because browsers slow timers in background tabs.
      const now = performance.now();
      const seconds = (now - last) / 1000;
      this.produce(seconds);
      this.forage(seconds);
      last = now;
    }, TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** How much of a resource the player gains each second on average, for display. */
  rate(id: ResourceId): number {
    const foraged = id === 'herbs' && this.foraging() ? FORAGE_HERBS / FORAGE_SECONDS : 0;
    return this.upgradeRate(id) + foraged;
  }

  /** How much of a resource the player's upgrades produce each second. */
  private upgradeRate(id: ResourceId): number {
    return this.upgrades
      .filter((upgrade) => upgrade.produces === id)
      .reduce((total, upgrade) => total + upgrade.perSecond * this.owned()[upgrade.id], 0);
  }

  /** The mana cost of the next one. */
  cost(upgrade: Upgrade): number {
    return Math.ceil(upgrade.baseCost * COST_GROWTH ** this.owned()[upgrade.id]);
  }

  canAfford(upgrade: Upgrade): boolean {
    return this.amounts().mana >= this.cost(upgrade);
  }

  buy(upgrade: Upgrade): void {
    if (!this.canAfford(upgrade)) return;

    const cost = this.cost(upgrade);
    this.amounts.update((amounts) => ({ ...amounts, mana: amounts.mana - cost }));
    this.owned.update((owned) => ({ ...owned, [upgrade.id]: owned[upgrade.id] + 1 }));
    this.addLog(`You bought a ${upgrade.name} for ${cost} mana.`);
  }

  canDo(action: Action): boolean {
    return this.amounts()[action.uses] >= action.usesAmount;
  }

  do(action: Action): void {
    if (!this.canDo(action)) return;

    this.add(action.uses, -action.usesAmount);
    this.add(action.produces, action.producesAmount);
    this.addLog(
      `${action.name}: -${action.usesAmount} ${action.uses}, +${action.producesAmount} ${action.produces}.`,
    );
  }

  /** Starts foraging, or stops it. Stopping loses the progress of the current loop. */
  toggleForaging(): void {
    this.foraging.update((foraging) => !foraging);
    this.forageElapsed.set(0);
    this.addLog(this.foraging() ? 'You start foraging for herbs.' : 'You stop foraging.');
  }

  private forage(seconds: number): void {
    if (!this.foraging()) return;

    // One tick can finish several loops if the browser slowed the timer in a background tab.
    const elapsed = this.forageElapsed() + seconds;
    const loops = Math.floor(elapsed / FORAGE_SECONDS);
    if (loops > 0) this.add('herbs', loops * FORAGE_HERBS);
    this.forageElapsed.set(elapsed % FORAGE_SECONDS);
  }

  private produce(seconds: number): void {
    for (const { id } of this.resources) this.add(id, this.upgradeRate(id) * seconds);
  }

  private add(id: ResourceId, amount: number): void {
    this.amounts.update((amounts) => ({ ...amounts, [id]: amounts[id] + amount }));
  }

  private addLog(message: string): void {
    this.log.update((lines) => [message, ...lines].slice(0, MAX_LOG_LINES));
  }
}
