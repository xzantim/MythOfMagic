import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type ResourceId = 'mana';
export type UpgradeId = 'wisp';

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

const COST_GROWTH = 1.15;
const TICK_MS = 100;
const MAX_LOG_LINES = 50;

/** Holds all the game's state. Components read the signals and call buy(). */
@Injectable({ providedIn: 'root' })
export class GameService {
  readonly resources: Resource[] = [{ id: 'mana', name: 'Mana' }];

  readonly upgrades: Upgrade[] = [
    { id: 'wisp', name: 'Wisp', baseCost: 15, produces: 'mana', perSecond: 0.5 },
  ];

  // The player starts with enough mana to buy their first wisp.
  readonly amounts = signal<Record<ResourceId, number>>({ mana: 20 });
  readonly owned = signal<Record<UpgradeId, number>>({ wisp: 0 });
  readonly log = signal<string[]>(['A wisp drifts in from the dark...']);

  constructor() {
    let last = performance.now();
    const timer = setInterval(() => {
      // Use the real time passed, because browsers slow timers in background tabs.
      const now = performance.now();
      this.produce((now - last) / 1000);
      last = now;
    }, TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** How much of a resource is produced each second. */
  rate(id: ResourceId): number {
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

  private produce(seconds: number): void {
    this.amounts.update((amounts) => ({
      mana: amounts.mana + this.rate('mana') * seconds,
    }));
  }

  private addLog(message: string): void {
    this.log.update((lines) => [message, ...lines].slice(0, MAX_LOG_LINES));
  }
}
