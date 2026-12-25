/**
 * What the player can put in the picture of their valley, for the glyphs that are left over once
 * every boost is complete. None of it makes them any stronger. The words and drawings are in
 * valley-drawings.ts, because they load late. Saves hold the ids, so don't change those.
 */
export type DecorationId =
  | 'bench'
  | 'lamps'
  | 'cat'
  | 'hives'
  | 'scarecrow'
  | 'kite'
  | 'signpost'
  | 'sheep'
  | 'tree'
  | 'lanterns'
  | 'bridge'
  | 'dusk'
  | 'mill'
  | 'dawn'
  | 'stones'
  | 'dome'
  | 'aurora'
  | 'stars';

export interface Decoration {
  id: DecorationId;
  /** In glyphs. */
  cost: number;
  /** The pages that Linnet's book needs first, if any. */
  pages?: number;
  /** The colour of another evening sky. There's only ever one of them in the picture. */
  sky?: string;
}

/**
 * From the cheapest to the dearest. Someone who has just closed the eighth circle can pay for the
 * first few, and the Waking brings enough for the others.
 */
export const DECORATIONS: Decoration[] = [
  { id: 'bench', cost: 25 },
  { id: 'lamps', cost: 40 },
  { id: 'cat', cost: 45, pages: 3 },
  { id: 'hives', cost: 60 },
  { id: 'scarecrow', cost: 70 },
  { id: 'kite', cost: 80, pages: 3 },
  { id: 'signpost', cost: 90 },
  { id: 'tree', cost: 100 },
  { id: 'sheep', cost: 110, pages: 6 },
  { id: 'lanterns', cost: 130 },
  { id: 'bridge', cost: 150 },
  { id: 'dusk', cost: 160, sky: '#6a55a8' },
  { id: 'mill', cost: 200 },
  { id: 'dawn', cost: 200, sky: '#c9899a' },
  { id: 'stones', cost: 250 },
  { id: 'dome', cost: 300 },
  { id: 'aurora', cost: 300, pages: 9, sky: '#2f8a78' },
  { id: 'stars', cost: 350, pages: 12 },
];
