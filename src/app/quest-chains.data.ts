import { PEOPLE } from './quest-list.data';
import {
  Gift,
  Quest,
  QuestIdea,
  QuestReward,
  boonText,
  brew,
  buy,
  chop,
  dig,
  drink,
  forage,
  give,
  improve,
  mana,
  mine,
  process,
  quest,
  refine,
  sweep,
  train,
  trips,
  wisps,
} from './quests.data';

/**
 * How a chain goes on. The next quest of a steady one is always there as soon as the player has
 * finished the last. A wandering one goes quiet, and turns up again after a few other quests. Each quest of a
 * studied one comes when the player has learned enough research, and they only ever do it once. It mustn't ask for research itself,
 * because whoever has learned everything couldn't do it.
 */
export type ChainForm = 'steady' | 'wandering' | 'studied';

/** Something that the player keeps for a finished chain, with small bonuses in every telling. */
export interface Memento {
  name: string;
  gifts: Gift[];
}

/** Five to ten quests from one person, which tell a story together. */
export interface QuestChain {
  id: string;
  title: string;
  /** The id of one of the PEOPLE. */
  person: string;
  form: ChainForm;
  /** For each quest of a studied chain, how much of all the research it waits for, in percent. */
  percents?: number[];
  quests: QuestIdea[];
  /** What the player gets at the end, each time that they finish it. */
  rewards: QuestReward[];
  /** What they get for the first time only. */
  memento: Memento;
}

/**
 * The words are in quest-chain-texts.data.ts, and a text there has to mention everything that its
 * quest asks for here. Saves hold the id of a chain and the number of a quest, so new quests go at
 * the end. A steady chain only asks for what the player can do at any time. Otherwise the next
 * quest couldn't always be there.
 *
 * The stories come up at any point of the game, so they may only hint at the main one: that the
 * world is getting tired, and that somebody is asleep. They mustn't say who, or what helps.
 */
export const CHAINS: QuestChain[] = [
  {
    id: 'lamp',
    title: 'The sixty-first lamp',
    person: 'lamps',
    form: 'steady',
    quests: [
      quest('Counting to sixty', 'leads', wisps(2), give('wood', 'potion', 6)),
      quest('A hole in the verge', 'xp', dig(2), give('wood', 'raw', 6)),
      quest('The iron post', 'boon.itemCost', give('metals', 'made', 9), mine(7)),
      quest('Whose lamp it was', 'shards', sweep(1), give('plants', 'made', 7)),
      quest('Yellow glass', 'boon.magic', give('metals', 'essence', 9), refine('metals', 8)),
      quest('The longest wick', 'mana', process('plants', 9), give('plants', 'raw', 7)),
      quest(
        'Lighting sixty-one',
        'boon.magic',
        give('wood', 'potion', 14),
        wisps(3),
        mana(15),
        buy(10),
      ),
    ],
    rewards: ['boon.magic', 'mana'],
    memento: {
      name: 'The key to lamp sixty-one',
      gifts: [
        { id: 'magic', amount: 0.05 },
        { id: 'buildings', amount: 0.03 },
      ],
    },
  },
  {
    id: 'bread',
    title: 'The flat loaves',
    person: 'signpost',
    form: 'steady',
    quests: [
      quest('Flat as a slate', 'goods.plants', give('plants', 'raw', 6), forage(5)),
      quest('Something with bubbles in it', 'xp', give('plants', 'second', 8), mana(12)),
      quest(
        'A hotter oven',
        'boon.refining',
        give('wood', 'raw', 8),
        give('metals', 'made', 8),
        wisps(1),
      ),
      quest(
        'Thirty bowls',
        'boon.processing',
        give('plants', 'made', 9),
        give('wood', 'made', 8),
        buy(6),
      ),
      quest(
        'Supper all the same',
        'boon.gathering',
        give('plants', 'potion', 12),
        give('plants', 'raw', 10),
        chop(8),
        wisps(2),
      ),
    ],
    rewards: ['boon.gathering', 'goods.plants'],
    memento: {
      name: 'A jar of Widow Garrick’s yeast',
      gifts: [
        { id: 'gathering', amount: 0.04 },
        { id: 'alchemy', amount: 0.04 },
      ],
    },
  },
  {
    id: 'blanket',
    title: 'A blanket for somebody',
    person: 'loom',
    form: 'steady',
    quests: [
      quest('Cold feet', 'xp', give('plants', 'made', 6), forage(5)),
      quest('A wider loom', 'boon.itemCost', give('wood', 'made', 8), chop(8)),
      quest(
        'The right blue',
        'goods.plants',
        give('plants', 'second', 9),
        give('plants', 'raw', 5),
      ),
      quest('Sewing by wisplight', 'boon.processing', process('plants', 12), wisps(3)),
      quest('Moths in the wool', 'xp', give('plants', 'potion', 9), brew('plants', 8)),
      quest('Needles', 'boon.refining', give('metals', 'made', 9), refine('plants', 9)),
      quest('As big as a field', 'mana', forage(9), give('wood', 'raw', 9), drink(1)),
      quest(
        'The last stitch',
        'boon.processing',
        process('plants', 13),
        give('plants', 'essence', 11),
        give('plants', 'made', 12),
      ),
    ],
    rewards: ['boon.processing', 'xp'],
    memento: {
      name: 'The corner of a blanket',
      gifts: [
        { id: 'processing', amount: 0.05 },
        { id: 'xp', amount: 0.03 },
      ],
    },
  },
  {
    id: 'pause',
    title: 'The clock that waits',
    person: 'clock',
    form: 'wandering',
    quests: [
      quest('Eleven slow clocks', 'xp', give('metals', 'made', 6), improve(4)),
      quest('A very level shelf', 'boon.taskSpeed', give('wood', 'made', 10), chop(7)),
      quest('The same four minutes', 'leads', trips(2), give('metals', 'raw', 9)),
      quest('It isn’t the oil', 'boon.refining', give('wood', 'potion', 10), refine('wood', 9)),
      quest('An ear to the ground', 'shards', dig(2), train('mining', 12)),
      quest(
        'Nine, and then nine',
        'boon.taskSpeed',
        give('metals', 'made', 14),
        give('metals', 'essence', 12),
        improve(6),
        wisps(2),
      ),
    ],
    rewards: ['boon.taskSpeed', 'leads'],
    memento: {
      name: 'The patient watch',
      gifts: [
        { id: 'taskSpeed', amount: 0.03 },
        { id: 'trips', amount: 0.05 },
      ],
    },
  },
  {
    id: 'letters',
    title: 'Letters for nobody',
    person: 'post',
    form: 'wandering',
    quests: [
      quest('The bottom of the bag', 'xp', give('plants', 'made', 6), wisps(1)),
      quest('The house under the hill', 'leads', dig(2, 'house'), give('wood', 'made', 6)),
      quest('No such road', 'boon.trips', trips(2), give('plants', 'raw', 8)),
      quest('Care of the mill', 'boon.digLuck', dig(2, 'mill'), chop(9)),
      quest('Rain on the ink', 'goods.wood', give('wood', 'potion', 9), process('plants', 8)),
      quest('An answer', 'familiar', give('metals', 'raw', 9), improve(5)),
      quest('Deeper than the mill', 'shards', dig(3), mine(9)),
      quest(
        'The last envelope',
        'leads',
        give('plants', 'made', 11),
        give('metals', 'made', 10),
        dig(2),
        wisps(3),
      ),
    ],
    rewards: ['boon.trips', 'leads'],
    memento: {
      name: 'Nessa’s second-best bag',
      gifts: [
        { id: 'gathering', amount: 0.04 },
        { id: 'trips', amount: 0.05 },
      ],
    },
  },
  {
    id: 'club',
    title: 'The Finding-Out Club',
    person: 'stars',
    form: 'wandering',
    quests: [
      quest('Club rules', 'xp', give('wood', 'raw', 5), wisps(1)),
      quest('Thing one, the river', 'leads', trips(1), mine(6)),
      quest(
        'Thing two, the stars',
        'boon.xp',
        give('metals', 'essence', 8),
        give('wood', 'made', 8),
      ),
      quest(
        'Thing three, my great-uncle',
        'boon.alchemy',
        give('plants', 'potion', 8),
        brew('plants', 8),
      ),
      quest('Thing four, the hens', 'goods.plants', give('plants', 'raw', 8), forage(6)),
      quest('Secret ink', 'boon.words', give('plants', 'second', 8), refine('plants', 8)),
      quest('A hole for looking in', 'shards', dig(3), give('metals', 'raw', 8)),
      quest('Thing five, the echo', 'boon.trips', improve(4), mine(9), mana(10)),
      quest(
        'Telling the grown-ups',
        'familiar',
        give('wood', 'made', 10),
        give('plants', 'made', 9),
      ),
      quest(
        'The last page of the notebook',
        'boon.xp',
        give('plants', 'potion', 12),
        give('wood', 'potion', 10),
        dig(2),
        wisps(3),
      ),
    ],
    rewards: ['boon.xp', 'familiar'],
    memento: {
      name: 'Club badge number two',
      gifts: [
        { id: 'xp', amount: 0.04 },
        { id: 'rareFinds', amount: 0.05 },
      ],
    },
  },
  {
    id: 'bookmarks',
    title: 'What people leave in books',
    person: 'books',
    form: 'studied',
    percents: [10, 25, 40, 55, 70, 90],
    quests: [
      quest('A drawer full of bookmarks', 'xp', give('wood', 'made', 7), mana(10)),
      quest('Not prices', 'boon.xp', give('plants', 'essence', 8), wisps(2)),
      quest('The lamp on the north shelf', 'shards', give('wood', 'potion', 9), mine(8)),
      quest('A different hand each time', 'leads', give('plants', 'made', 10), trips(2)),
      quest('Too tired to look into it', 'boon.taskSpeed', give('plants', 'potion', 11), dig(2)),
      quest(
        'An evening in the reading room',
        'boon.xp',
        give('wood', 'potion', 12),
        give('wood', 'made', 11),
        wisps(3),
        mana(12),
      ),
    ],
    rewards: ['boon.xp', 'shards'],
    memento: {
      name: 'A bundle of other people’s bookmarks',
      gifts: [
        { id: 'xp', amount: 0.03 },
        { id: 'researchCost', amount: 0.03 },
      ],
    },
  },
];

const BETWEEN = '.';
/** Before the id of a chain, so that it can't be somebody's written quest as well. */
const PREFIX = `chain${BETWEEN}`;

/** The id of a quest in a chain, after this many others. */
export const questIn = (chain: string, parts: number): string =>
  `${PREFIX}${chain}${BETWEEN}${parts + 1}`;

export const CHAIN_QUESTS: Quest[] = CHAINS.flatMap((chain) => {
  const person = PEOPLE.find(({ id }) => id === chain.person)!;
  return chain.quests.map((each, index) => ({ ...each, id: questIn(chain.id, index), person }));
});

/** The chain that a quest belongs to, if there is one. */
export function chainOf(questId: string): QuestChain | undefined {
  if (!questId.startsWith(PREFIX)) return undefined;
  const [, id] = questId.split(BETWEEN);
  return CHAINS.find((each) => each.id === id);
}

/** The number of a quest in its chain, from 1. */
export const partOf = (questId: string): number => Number(questId.split(BETWEEN)[2]);

/** What a memento does: "+5% goods processed and +3% skill XP". */
export const mementoText = ({ gifts }: Memento): string =>
  gifts.map(({ id, amount }) => boonText(id, amount)).join(' and ');
