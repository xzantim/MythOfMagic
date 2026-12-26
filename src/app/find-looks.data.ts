/** The drawings that find-picture.ts has for artefacts. */
export type FindLook =
  | 'figure'
  | 'spoon'
  | 'comb'
  | 'lamp'
  | 'jug'
  | 'slab'
  | 'coins'
  | 'beads'
  | 'nails'
  | 'shears'
  | 'cloth'
  | 'book'
  | 'compass'
  | 'boat'
  | 'mask'
  | 'stool'
  | 'broom';

/**
 * Which drawing shows which artefact, by the artefact's id. Things that look much the same in the
 * ground share one. A new artefact needs a line here.
 */
export const FIND_LOOKS: Record<string, FindLook> = {
  spoon: 'spoon',
  lamp: 'lamp',
  comb: 'comb',
  hearthstone: 'slab',
  sack: 'coins',
  eel: 'figure',
  ledger: 'slab',
  pin: 'nails',
  tile: 'slab',
  thumb: 'jug',
  cat: 'slab',
  crucible: 'jug',
  nail: 'nails',
  toll: 'coins',
  stone: 'slab',
  compass: 'compass',
  weight: 'coins',
  shears: 'shears',
  dye: 'coins',
  cloth: 'cloth',
  cup: 'jug',
  coin: 'coins',
  float: 'boat',
  drop: 'beads',
  bead: 'beads',
  jug: 'jug',
  horse: 'figure',
  mask: 'mask',
  chart: 'book',
  lens: 'beads',
  stool: 'stool',
  orrery: 'compass',
  stylus: 'nails',
  ticket: 'book',
  blade: 'nails',
  page: 'book',
  apron: 'cloth',
  broom: 'broom',
  stick: 'nails',
  book: 'book',
};

/** The pots that aren't made of red clay: one is white, and the cup is tin. */
export const PALE_FINDS = ['crucible', 'cup'];
