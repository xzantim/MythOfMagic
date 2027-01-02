import type { ItemId, ItemLineId } from './game.data';

export type QualityId = 'fine' | 'superb' | 'legendary';
/** The quality of each item that turned out better than usual. */
export type Qualities = Partial<Record<ItemId, QualityId>>;

/** How well an item turned out. That is decided by chance when the player makes it. */
export interface Quality {
  id: QualityId;
  name: string;
  /** How often it happens: 100 is once in 100 items. */
  oneIn: number;
  /** How many times as strong the item's own bonuses are. */
  strength: number;
  /** The same in words. */
  text: string;
  /** What stands in front of its name on a card. */
  stars: string;
}

export const QUALITIES: Record<QualityId, Quality> = {
  fine: {
    id: 'fine',
    name: 'Fine',
    oneIn: 10,
    strength: 1.1,
    text: '10% stronger than usual',
    stars: '★',
  },
  superb: {
    id: 'superb',
    name: 'Superb',
    oneIn: 100,
    strength: 1.3,
    text: '30% stronger than usual',
    stars: '★★',
  },
  legendary: {
    id: 'legendary',
    name: 'Legendary',
    oneIn: 2_000,
    strength: 2,
    text: 'twice as strong as usual',
    stars: '★★★',
  },
};

/** What a legendary item of each kind is called. */
export const LEGENDARY_NAMES: Record<ItemLineId, string> = {
  staff: 'Lampwood',
  tools: 'Steady Hands',
  hood: 'Rainshadow',
  circlet: 'Clear Morning',
  mask: 'Fox Grin',
  robe: 'Night Garden',
  apron: 'Patience',
  boots: 'Mudlark',
  sandals: 'Summer Road',
  amulet: 'Hearthspark',
  talisman: 'Kind Word',
  lantern: 'Wait for Me',
  spectacles: 'Second Look',
  coat: 'Grandmother’s Quilt',
  shoes: 'The Long Way Round',
  bell: 'Supper Time',
  cape: 'Tailwind',
  pack: 'Room for One More',
  cloak: 'Small Hours',
  crook: 'Shepherd’s Moon',
  greaves: 'Milestone',
  mantle: 'First Snow',
  crown: 'Kingfisher',
  locket: 'Firefly',
  ring: 'Quick as a Wink',
  band: 'Evergreen',
  signet: 'Fair Warning',
};

/**
 * Turns a number from 0 up to 1, such as one from Math.random(), into a quality, or null for an
 * ordinary item. The best ones are at the top end. With a luck of 2, all of them are twice as likely.
 */
export function pickQuality(roll: number, luck = 1): Quality | null {
  let top = 1;
  for (const id of ['legendary', 'superb', 'fine'] as const) {
    top -= luck / QUALITIES[id].oneIn;
    if (roll >= top) return QUALITIES[id];
  }
  return null;
}

/** An item's name after another word: "Oak staff" becomes "oak staff". */
export const inSentence = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1);
