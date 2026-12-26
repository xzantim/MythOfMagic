/** The drawings that find-picture.ts has for artefacts. */
export type FindLook =
  | 'figure'
  | 'spoon'
  | 'comb'
  | 'lamp'
  | 'jug'
  | 'slab'
  | 'coin'
  | 'pendant'
  | 'nail'
  | 'knife'
  | 'stick'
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
  sack: 'coin',
  eel: 'figure',
  ledger: 'slab',
  pin: 'nail',
  tile: 'slab',
  thumb: 'jug',
  cat: 'slab',
  crucible: 'jug',
  nail: 'nail',
  toll: 'coin',
  stone: 'slab',
  compass: 'compass',
  weight: 'coin',
  shears: 'shears',
  dye: 'coin',
  cloth: 'cloth',
  cup: 'jug',
  coin: 'coin',
  float: 'boat',
  drop: 'pendant',
  bead: 'pendant',
  jug: 'jug',
  horse: 'figure',
  mask: 'mask',
  chart: 'book',
  lens: 'pendant',
  stool: 'stool',
  orrery: 'compass',
  stylus: 'stick',
  ticket: 'book',
  blade: 'knife',
  page: 'book',
  apron: 'cloth',
  broom: 'broom',
  stick: 'stick',
  book: 'book',
};

/** These have the pale colour of bone, tin or white clay, where their drawing is red clay or wood. */
export const PALE_FINDS = ['crucible', 'cup', 'stylus'];
