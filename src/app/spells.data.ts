import type { FamilyId, Tier } from './game.data';
import type { PictureId } from './pictures.data';

/** One letter for each kind of rune: plant, wood and metal. */
export type RuneLetter = 'P' | 'W' | 'M';

export const RUNE_LETTERS: { letter: RuneLetter; family: FamilyId; name: string }[] = [
  { letter: 'P', family: 'plants', name: 'Plant' },
  { letter: 'W', family: 'wood', name: 'Wood' },
  { letter: 'M', family: 'metals', name: 'Metal' },
];

export type SpellId =
  | 'quickHands'
  | 'overflow'
  | 'littleLight'
  | 'goodSoil'
  | 'windfall'
  | 'openSeam'
  | 'softGround'
  | 'shortCut'
  | 'deepBottle'
  | 'knock'
  | 'workshop'
  | 'clearDrops'
  | 'fastFriends'
  | 'oldForNew'
  | 'glint'
  | 'oneMoreBrick'
  | 'candleEnd'
  | 'pointer'
  | 'brokenPots'
  | 'secondLook'
  | 'allHands'
  | 'cellar'
  | 'lockedDoor'
  | 'surprise';

/** A row of runes that does one thing, all at once. What exactly is in spell-caster.service.ts. */
export interface Spell {
  id: SpellId;
  name: string;
  /** The runes in the right order, such as "WMP". Saves hold the ones that the player has tried. */
  runes: string;
  picture: PictureId;
}

/** How long the player rests after a spell, in seconds. They can't cast another one until then. */
export const SPELL_REST = 30 * 60;
/** How many seconds of the player's own work a spell is worth, by the number of runes in it. */
export const SPELL_WORTH: Record<number, number> = { 3: 2 * 60, 4: 2.5 * 60, 5: 3 * 60 };
/** The player can use this many runes in a row once they know so many spells. */
export const SPELL_LENGTHS = [
  { length: 3, known: 0 },
  { length: 4, known: 3 },
  { length: 5, known: 8 },
];
/** With this many spells, one of them can cast itself. */
export const SELF_CASTING = 12;

/**
 * Runes of a lower tier make a weaker spell: each tier below the best that the player can carve takes
 * this share off, but there's always some left. What a spell can't give less of, such as a wisp, makes
 * the rest after it longer instead.
 */
export const WEAKER_PER_TIER = 0.1;
export const LEAST_POWER = 0.4;

/** How many of a kind of rune each place in the row takes. */
export const runesEach = (tier: Tier): number => 1 + Math.floor(tier / 3);

/** Soft ground shows this many tiles of the dig. */
export const SPELL_TILES = 3;
/** Short cut takes this much off every trip, and Deep bottle adds this much to every potion. */
export const SPELL_TRIP_SECONDS = 20 * 60;
export const SPELL_POTION_SECONDS = 15 * 60;
/** Fast friends teaches as much as this much time on the road. */
export const SPELL_LEARNING = 20 * 60;
export const SPELL_CANDLE = 0.25;
/** Surprise me casts this many others. */
export const SPELL_SURPRISES = 2;

// prettier-ignore
export const SPELLS: Spell[] = [
  { id: 'quickHands', name: 'Quick hands', runes: 'WMP', picture: 'taskSpeed' },
  { id: 'overflow', name: 'Overflow', runes: 'PPM', picture: 'mana' },
  { id: 'littleLight', name: 'Here, little light', runes: 'MPW', picture: 'wisp' },
  { id: 'goodSoil', name: 'Good soil', runes: 'PWP', picture: 'plant1' },
  { id: 'windfall', name: 'Windfall', runes: 'WPW', picture: 'log1' },
  { id: 'openSeam', name: 'Open seam', runes: 'MWM', picture: 'ore1' },
  { id: 'softGround', name: 'Soft ground', runes: 'MPWM', picture: 'digLuck' },
  { id: 'shortCut', name: 'Short cut', runes: 'WWPM', picture: 'trips' },
  { id: 'deepBottle', name: 'Deep bottle', runes: 'PMPP', picture: 'tonic1' },
  { id: 'knock', name: 'Knock at the door', runes: 'WPMW', picture: 'words' },
  { id: 'workshop', name: 'Helping hands', runes: 'WMMP', picture: 'processing' },
  { id: 'clearDrops', name: 'Clear drops', runes: 'PPMM', picture: 'refining' },
  { id: 'fastFriends', name: 'Fast friends', runes: 'PWWP', picture: 'learning' },
  { id: 'oldForNew', name: 'Old for new', runes: 'MMWP', picture: 'gathering' },
  { id: 'glint', name: 'Something shiny', runes: 'MPMWM', picture: 'rareFinds' },
  { id: 'oneMoreBrick', name: 'One more brick', runes: 'WMWWM', picture: 'buildings' },
  { id: 'candleEnd', name: 'Candle end', runes: 'PWMPP', picture: 'candles' },
  { id: 'pointer', name: 'X marks the spot', runes: 'WPWMP', picture: 'leads' },
  { id: 'brokenPots', name: 'Broken pots', runes: 'MMPMW', picture: 'shards' },
  { id: 'secondLook', name: 'Second look', runes: 'PMWPW', picture: 'xp' },
  { id: 'allHands', name: 'All hands', runes: 'WWPMP', picture: 'steadiness' },
  { id: 'cellar', name: 'Back of the cellar', runes: 'PPWMP', picture: 'potions' },
  { id: 'lockedDoor', name: 'Locked door', runes: 'MWMMP', picture: 'storage' },
  { id: 'surprise', name: 'Surprise me', runes: 'PWMWM', picture: 'crown' },
];

/** How many runes in a row are different from those of another row of the same length. */
export function wrongRunes(runes: string, other: string): number {
  return [...runes].filter((letter, place) => letter !== other[place]).length;
}
