import { Injectable, signal } from '@angular/core';
import { ResourceId } from './game.data';

export type TotalId =
  | 'mana'
  | 'gathered'
  | 'processed'
  | 'refined'
  | 'brewed'
  | 'carved'
  | 'inscribed'
  | 'bought'
  | 'empowered'
  | 'researched'
  | 'crafted'
  | 'superb'
  | 'legendary'
  | 'improved'
  | 'enchanted'
  | 'performed'
  | 'cast'
  | 'caught'
  | 'trips'
  | 'dug'
  | 'helped'
  | 'errands'
  | 'rewritten'
  | 'animated';
export type Totals = Record<TotalId, number>;

/** Everything that is counted, in the order that the Totals list shows it. */
export const TOTALS: { id: TotalId; name: string }[] = [
  { id: 'mana', name: 'Mana made' },
  { id: 'gathered', name: 'Materials gathered' },
  { id: 'processed', name: 'Materials processed' },
  { id: 'refined', name: 'Essence refined' },
  { id: 'brewed', name: 'Potions brewed' },
  { id: 'carved', name: 'Runes carved' },
  { id: 'bought', name: 'Upgrades and buildings bought' },
  { id: 'empowered', name: 'Empowerments' },
  { id: 'researched', name: 'Research ranks completed' },
  { id: 'crafted', name: 'Items crafted' },
  { id: 'superb', name: 'Superb items crafted' },
  { id: 'legendary', name: 'Legendary items crafted' },
  { id: 'improved', name: 'Improvements made' },
  { id: 'enchanted', name: 'Enchantments cast' },
  { id: 'inscribed', name: 'Words written on items' },
  { id: 'performed', name: 'Rituals performed' },
  { id: 'cast', name: 'Spells cast' },
  { id: 'caught', name: 'Wandering wisps caught' },
  { id: 'trips', name: 'Trips made by familiars' },
  { id: 'dug', name: 'Digs finished' },
  { id: 'helped', name: 'Quests completed' },
  { id: 'errands', name: 'Errands done' },
  { id: 'rewritten', name: 'Times the myth was rewritten' },
  { id: 'animated', name: 'Goods made by your tools' },
];

export const START_TOTALS = Object.fromEntries(TOTALS.map(({ id }) => [id, 0])) as Totals;

/** Which total a resource counts towards. Rare materials are finds, so they don't count. */
export function totalOf(id: ResourceId): TotalId | null {
  if (id === 'mana') return 'mana';
  if (/^(plant|log|ore|berry|timber|stone)\d+$/.test(id)) return 'gathered';
  if (/^(cloth|plank|bar)\d+$/.test(id)) return 'processed';
  if (/Essence\d+$/.test(id)) return 'refined';
  if (/^(tonic|oil|tincture)\d+$/.test(id)) return 'brewed';
  if (/Rune\d+$/.test(id)) return 'carved';
  return null;
}

/**
 * Counts everything the player has ever made or bought. These numbers only go up: spending
 * something doesn't take it off its total.
 */
@Injectable({ providedIn: 'root' })
export class TotalsService {
  readonly totals = signal(START_TOTALS);

  count(id: TotalId, amount = 1): void {
    if (amount > 0) this.totals.update((totals) => ({ ...totals, [id]: totals[id] + amount }));
  }

  /** Counts some resources that were just made. Several can go towards the same total. */
  countMade(made: Partial<Record<ResourceId, number>>): void {
    this.totals.update((totals) => {
      const next = { ...totals };
      for (const [id, amount] of Object.entries(made) as [ResourceId, number][]) {
        const total = totalOf(id);
        if (total) next[total] += amount;
      }
      return next;
    });
  }
}
