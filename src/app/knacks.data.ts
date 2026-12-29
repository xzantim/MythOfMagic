import { FamiliarId } from './familiars.data';

/** What a familiar can do in a dig. dig.ts and ArchaeologyService hold the rules. */
export type KnackId =
  | 'openEmpty'
  | 'caches'
  | 'markFinds'
  | 'clearSlabs'
  | 'mend'
  | 'luck'
  | 'markBest'
  | 'strokes'
  | 'pages'
  | 'lightPicks'
  | 'underSlabs'
  | 'xp'
  | 'shards'
  | 'strokeBack'
  | 'light';

export interface Knack {
  id: KnackId;
  /** How much of it a familiar of this level brings: a number of tiles or strokes, or a share. */
  amount: (level: number) => number;
  /** What the player reads, with that amount in it. */
  text: (amount: number) => string;
}

/** A number that starts somewhere and goes up by one after this many levels. */
const steps =
  (first: number, levels: number) =>
  (level: number): number =>
    first + Math.floor(level / levels);
/** A share that goes up a little with every level: 0.2 is 20%. */
const grows =
  (first: number, perLevel: number) =>
  (level: number): number =>
    first + perLevel * level;

const count = (amount: number, one: string, more = `${one}s`): string =>
  `${amount} ${amount === 1 ? one : more}`;
const percent = (share: number): string => `+${Math.round(share * 1_000) / 10}%`;

/** Every familiar is good at something else, so it matters who comes along. */
export const KNACKS: Record<FamiliarId, Knack> = {
  hedgehog: {
    id: 'openEmpty',
    amount: steps(2, 10),
    text: (tiles) => `Opens ${tiles} empty tiles before you start`,
  },
  squirrel: {
    id: 'caches',
    amount: grows(0.2, 0.01),
    text: (share) => `${percent(share)} materials in caches`,
  },
  bat: {
    id: 'markFinds',
    amount: steps(2, 8),
    text: (tiles) => `Marks ${tiles} tiles with something underneath`,
  },
  salamander: {
    id: 'clearSlabs',
    amount: steps(2, 5),
    text: (slabs) => `Clears up to ${slabs} stone slabs before you start`,
  },
  spider: {
    id: 'mend',
    amount: steps(1, 10),
    text: (finds) => `Repairs up to ${count(finds, 'find')} that your pickaxe damages`,
  },
  moth: {
    id: 'luck',
    amount: grows(0.1, 0.005),
    text: (share) => `${percent(share)} luck`,
  },
  cat: {
    id: 'markBest',
    amount: steps(2, 15),
    text: (tiles) => `Sits down on the best find, and marks up to ${tiles} tiles of it`,
  },
  stag: {
    id: 'strokes',
    amount: steps(1, 10),
    text: (strokes) => `${count(strokes, 'more stroke')}`,
  },
  owl: {
    id: 'pages',
    amount: grows(0.25, 0.025),
    text: (share) =>
      `${percent(share)} chance of blueprint pages, or of artefacts once you have every page`,
  },
  dragon: {
    id: 'lightPicks',
    amount: steps(1, 15),
    text: (times) =>
      `The pickaxe takes 1 stroke instead of 3 ${times === 1 ? 'the first time' : `the first ${times} times`}`,
  },
  snake: {
    id: 'underSlabs',
    amount: steps(3, 4),
    text: (slabs) => `Shows what’s under up to ${slabs} stone slabs`,
  },
  bee: {
    id: 'xp',
    amount: grows(0.2, 0.01),
    text: (share) => `${percent(share)} Archaeology XP`,
  },
  toad: {
    id: 'shards',
    amount: grows(0.2, 0.01),
    text: (share) => `${percent(share)} ancient shards`,
  },
  badger: {
    id: 'strokeBack',
    amount: steps(2, 10),
    text: (finds) =>
      `Gives a stroke back for each of the first ${finds} finds you uncover completely`,
  },
  beetle: {
    id: 'light',
    amount: steps(3, 5),
    text: (tiles) => `Lights up ${tiles} tiles, whatever is in them`,
  },
};

/** What a familiar does in a dig at some level, for its card and the Dig screen. */
export const knackText = (id: FamiliarId, level: number): string =>
  KNACKS[id].text(KNACKS[id].amount(level));

/** Helping with one dig teaches a familiar as much as this many seconds of travelling. */
export const LEARNED_FROM_DIG = 60;
