import { Injectable, computed, inject } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { BonusId, EXTRA_PER_PROCESSING_LEVEL, MAX_DISCOUNT } from './game.data';
import { GameService } from './game.service';
import { POCKET_SPACE } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { MasteryService } from './mastery.service';
import { Effects } from './paths.data';
import { PerkService } from './perk.service';
import { BOOSTS, BoostId } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SHELF_SPACE, WARD_FACTOR } from './storage.data';
import { StorageService } from './storage.service';
import { WORKS } from './works.data';
import { WorksService } from './works.service';

/** One thing that the player can be better at, and everything that it depends on. */
interface StatData {
  name: string;
  /** These bonuses add together first. */
  bonuses: BonusId[];
  /** Then these multiply the sum. */
  effect?: keyof Effects;
  boost?: BoostId;
  /** A price goes down instead of up. */
  isPrice?: boolean;
}

export interface Stat {
  name: string;
  /** The change with everything counted: 0.5 is 50% more, and -0.5 is 50% less. */
  total: number;
  /** Whether that is good, bad or no change for the player. */
  effect: 'good' | 'bad' | 'none';
  text: string;
  sources: { name: string; text: string; bad: boolean }[];
}

const STATS: { name: string; stats: StatData[] }[] = [
  {
    name: 'Mana and buildings',
    stats: [
      { name: 'Magic upgrades', bonuses: ['magic'], effect: 'magic', boost: 'resonance' },
      {
        name: 'Herbs and essence',
        bonuses: ['herbalism'],
        effect: 'herbalism',
        boost: 'resonance',
      },
      { name: 'Building output', bonuses: ['buildings'], effect: 'buildings', boost: 'resonance' },
    ],
  },
  {
    name: 'Tasks',
    stats: [
      { name: 'Task speed', bonuses: ['taskSpeed'], effect: 'taskSpeed', boost: 'haste' },
      { name: 'Skill XP', bonuses: ['xp'], effect: 'xp', boost: 'insight' },
      { name: 'Rare finds', bonuses: ['rareFinds'], effect: 'rareFinds' },
      { name: 'Refining success', bonuses: ['refineSuccess'], effect: 'refineSuccess' },
      { name: 'Steadiness in mining, processing and alchemy', bonuses: ['steadiness'] },
    ],
  },
  {
    name: 'Materials from tasks',
    stats: [
      {
        name: 'Foraging',
        bonuses: ['foraging', 'gathering'],
        effect: 'gathering',
        boost: 'bounty',
      },
      {
        name: 'Woodcutting',
        bonuses: ['woodcutting', 'gathering'],
        effect: 'gathering',
        boost: 'bounty',
      },
      { name: 'Mining', bonuses: ['mining', 'gathering'], effect: 'gathering', boost: 'bounty' },
      { name: 'Refining', bonuses: ['refining'], effect: 'refining', boost: 'bounty' },
      { name: 'Processing', bonuses: ['processing'], effect: 'processing', boost: 'bounty' },
      { name: 'Alchemy', bonuses: ['alchemy'], effect: 'alchemy', boost: 'bounty' },
      {
        name: 'Runecrafting',
        bonuses: ['runecrafting'],
        effect: 'runecrafting',
        boost: 'bounty',
      },
    ],
  },
  {
    name: 'Prices, strength and space',
    stats: [
      { name: 'Item costs', bonuses: ['itemDiscount'], effect: 'itemCost', isPrice: true },
      {
        name: 'Research costs',
        bonuses: ['researchDiscount'],
        effect: 'researchCost',
        isPrice: true,
      },
      { name: 'Equipment strength', bonuses: [], effect: 'equipment' },
      { name: 'Enchantment strength', bonuses: [], effect: 'enchanting' },
      { name: 'Potion strength', bonuses: [], effect: 'potions' },
      { name: 'Word strength', bonuses: [], effect: 'words' },
      { name: 'Storage space', bonuses: ['storage'] },
    ],
  },
  {
    name: 'Exploring and rituals',
    stats: [
      { name: 'Trip speed', bonuses: ['trips'], effect: 'trips' },
      { name: 'How fast leads come', bonuses: [], effect: 'leads' },
      { name: 'Luck in digs', bonuses: ['digLuck'], effect: 'digLuck' },
      { name: 'How fast candles come', bonuses: [], effect: 'candles' },
      { name: 'How fast familiars learn', bonuses: ['learning'], effect: 'learning' },
    ],
  },
];

/**
 * Adds up everything that makes the player better, for the Character screen. GameService does the
 * same sums while it plays. This keeps the parts apart, so the screen can show where each comes from.
 */
@Injectable({ providedIn: 'root' })
export class CharacterService {
  private readonly game = inject(GameService);
  private readonly prestige = inject(PrestigeService);
  private readonly mastery = inject(MasteryService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly perks = inject(PerkService);
  private readonly storage = inject(StorageService);
  private readonly works = inject(WorksService);

  readonly groups = computed(() =>
    STATS.map(({ name, stats }) => ({ name, stats: stats.map((stat) => this.work(stat)) })),
  );

  private work(stat: StatData): Stat {
    const added = this.added(stat);
    const drawbacks = this.drawbacks(stat);
    const factors = this.factors(stat).filter(({ factor }) => factor !== 1);
    let sum = added
      .filter(({ id }) => id === null)
      .reduce((total, { amount }) => total + amount, 0);
    // A drawback takes its share off one bonus, before any others are added to it.
    for (const id of stat.bonuses) {
      let part = 1;
      for (const each of added) if (each.id === id) part += each.amount;
      for (const each of drawbacks) if (each.id === id) part *= each.factor;
      sum += part - 1;
    }
    if (stat.isPrice) sum = -Math.min(MAX_DISCOUNT, sum);
    const total = factors.reduce((product, { factor }) => product * factor, 1 + sum) - 1;
    // Sums of numbers such as 0.1 are off by a tiny bit, so don't compare with exactly 0.
    const change = Math.abs(total) < 1e-6 ? 0 : stat.isPrice ? -total : total;
    return {
      name: stat.name,
      total,
      effect: change === 0 ? 'none' : change > 0 ? 'good' : 'bad',
      text: percentText(total),
      sources: [
        ...added.map(({ name, amount }) => ({
          name,
          text: percentText(stat.isPrice ? -amount : amount),
          bad: amount < 0,
        })),
        ...[...drawbacks, ...factors].map(({ name, factor }) => ({
          name,
          text: `×${formatAmount(factor)}`,
          bad: stat.isPrice ? factor > 1 : factor < 1,
        })),
      ],
    };
  }

  /** What adds together. What doesn't come from a bonus has no id. */
  private added({ bonuses }: StatData): { name: string; id: BonusId | null; amount: number }[] {
    const added: { name: string; id: BonusId | null; amount: number }[] = this.game
      .bonusSources()
      .filter(({ bonus }) => bonuses.includes(bonus.id))
      .map(({ name, bonus }) => ({ name, ...bonus }));
    const { level } = this.game.levels().processing;
    if (bonuses.includes('processing') && level > 1) {
      added.push({
        name: `Processing level ${level}`,
        id: null,
        amount: EXTRA_PER_PROCESSING_LEVEL * (level - 1),
      });
    }
    return added;
  }

  /** What the rings on the player's fingers take away. */
  private drawbacks({ bonuses }: StatData): { name: string; id: BonusId; factor: number }[] {
    return this.game.wornRings().flatMap((ring) => {
      const drawback = this.game.itemDrawback(ring);
      if (!drawback || !bonuses.includes(drawback.id)) return [];
      return [{ name: ring.name, id: drawback.id, factor: 1 + drawback.amount }];
    });
  }

  /** What multiplies that sum. A factor of 1 changes nothing. */
  private factors({ bonuses, effect, boost }: StatData): { name: string; factor: number }[] {
    const factors: { name: string; factor: number }[] = [];
    if (boost) {
      const { name } = BOOSTS.find(({ id }) => id === boost)!;
      factors.push({
        name: `${name} (glyphs)`,
        factor: this.prestige.multipliers()[boost],
      });
    }
    if (effect) {
      for (const { name, effects } of this.prestige.effectSources()) {
        factors.push({ name, factor: effects[effect] ?? 1 });
      }
    }
    if (bonuses.includes('xp')) factors.push({ name: 'Mastery', factor: this.mastery.xpBonus() });
    if (bonuses.includes('taskSpeed')) {
      factors.push({ name: 'Mastery', factor: this.mastery.speedBonus() });
    }
    for (const { id, name, bonus } of WORKS) {
      if (!bonuses.includes(bonus.id)) continue;
      factors.push({ name, factor: 1 + bonus.amount * this.works.levels()[id] });
    }
    if (effect === 'taskSpeed') {
      factors.push({ name: 'Buildings', factor: this.game.buildingSpeed() });
    }
    if (bonuses.includes('storage')) {
      const shelves = this.perks.has('fullShelves') ? SHELF_SPACE : 1;
      factors.push({ name: 'Full shelves perk', factor: shelves });
      const pocket = this.keepsake.has('pocket') ? POCKET_SPACE : 1;
      factors.push({ name: 'Deep pocket (keepsake)', factor: pocket });
      const warded = this.storage.wardFactor() === WARD_FACTOR;
      factors.push({ name: 'Ward', factor: warded ? WARD_FACTOR : 1 });
    }
    return factors;
  }
}

/** Writes 0.125 as "+12.5%", and -0.1 as "−10%". */
export function percentText(share: number): string {
  // Without this, 0.07 * 100 would give 7.000000000000001.
  const percent = Math.round(Math.abs(share) * 1_000) / 10;
  return `${share < 0 && percent > 0 ? '−' : '+'}${formatAmount(percent)}%`;
}
