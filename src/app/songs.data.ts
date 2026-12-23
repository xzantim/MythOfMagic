import { Effects } from './paths.data';

export type SongId = 'reel' | 'harvest' | 'hearthsong' | 'ballad';

/** A strong bonus that the player starts by hand. It costs a breath and lasts a few minutes. */
export interface Song {
  id: SongId;
  name: string;
  /** What it does, short enough for a small button. */
  text: string;
  effects: Partial<Effects>;
}

/** How long one breath of singing lasts. Singing the same song again adds as much. */
export const SONG_SECONDS = 10 * 60;
/** How long it takes to get a breath back. */
export const BREATH_SECONDS = 20 * 60;
/** How many breaths the player can hold. Deep breath adds one for each rank. */
export const FIRST_BREATHS = 3;

export const SONGS: Song[] = [
  { id: 'reel', name: 'Reel', text: 'Speed ×1.5', effects: { taskSpeed: 1.5 } },
  {
    id: 'harvest',
    name: 'Harvest',
    text: 'Goods ×1.5',
    effects: { gathering: 1.5, refining: 1.5, processing: 1.5 },
  },
  {
    id: 'hearthsong',
    name: 'Hearth',
    text: 'Mana ×2',
    effects: { magic: 2, herbalism: 2, buildings: 2 },
  },
  { id: 'ballad', name: 'Ballad', text: 'XP ×1.5', effects: { xp: 1.5 } },
];
