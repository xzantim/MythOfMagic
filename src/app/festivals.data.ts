import { Effects } from './paths.data';
import { QuestIdea, buy, dig, forage, mana, quest, sweep, train, wisps } from './quests.data';

/** Saves hold these ids and those of the finds, so they stay the same when a name changes. */
export type FestivalId = 'midwinter' | 'flowers' | 'midsummer' | 'harvest' | 'lanterns';

/** One of the times of the year when the nine valleys celebrate. */
export interface Festival {
  id: FestivalId;
  name: string;
  /** The first day, on every calendar from January 1 to December 31. */
  month: number;
  day: number;
  /** How many days it lasts. */
  days: number;
  /**
   * Everybody can do these from their first day on, so they only ask for things that the player can
   * always do. A reward mustn't be what another quest asks for, or it would do that one as well. Who asks, and the words, are in festival-texts.data.ts.
   */
  quests: QuestIdea[];
  /** What turns up while it lasts. The player keeps it. */
  finds: { id: string; name: string }[];
  /** What all of the finds give together, permanently. */
  effects: Partial<Effects>;
  rewardText: string;
}

const find = (id: string, name: string) => ({ id, name });

export const FESTIVALS: Festival[] = [
  {
    id: 'flowers',
    name: 'First flowers',
    month: 3,
    day: 20,
    days: 10,
    quests: [
      quest('Dye before the rain', 'mana', forage(14)),
      quest('The geese are back', 'familiar', train('foraging', 8), wisps(2)),
      quest('Spring repairs', 'xp', buy(6)),
    ],
    finds: [
      find('egg', 'Painted stone'),
      find('crown', 'Primrose crown'),
      find('kite', 'Paper kite'),
      find('seeds', 'Unlabelled seeds'),
    ],
    effects: { gathering: 1.01 },
    rewardText: '+1% materials gathered',
  },
  {
    id: 'midsummer',
    name: 'The long light',
    month: 6,
    day: 19,
    days: 10,
    quests: [
      quest('The bonfire on the hill', 'xp', mana(15)),
      quest('The shortest night', 'familiar', wisps(4)),
      quest('Pots for the long table', 'leads', dig(2), sweep(1)),
    ],
    finds: [
      find('sun', 'Straw sun'),
      find('fireflies', 'Jar of fireflies'),
      find('ticket', 'Raft race ticket'),
      find('strawberry', 'Prize strawberry'),
    ],
    effects: { magic: 1.01 },
    rewardText: '+1% mana from Magic upgrades',
  },
  {
    id: 'harvest',
    name: 'Harvest',
    month: 9,
    day: 21,
    days: 10,
    quests: [
      quest('All hands', 'goods.plants', forage(18)),
      quest('The mill runs all night', 'mana', mana(12), buy(4)),
      quest('The long supper', 'familiar', train('foraging', 12)),
    ],
    finds: [
      find('doll', 'Corn doll'),
      find('rosette', 'Second-prize rosette'),
      find('cider', 'Cider cup'),
      find('loaf', 'Loaf in the shape of a sheep'),
    ],
    effects: { buildings: 1.01 },
    rewardText: '+1% building output',
  },
  {
    id: 'lanterns',
    name: 'Lantern night',
    month: 10,
    day: 25,
    days: 10,
    quests: [
      quest('A hundred lanterns', 'xp', mana(16)),
      quest('The late round', 'familiar', wisps(4)),
      quest('Names on the old stones', 'leads', dig(3)),
    ],
    finds: [
      find('lantern', 'Paper lantern'),
      find('turnip', 'Gourd lantern'),
      find('mask', 'Moth mask'),
      find('boat', 'Candle boat'),
    ],
    effects: { digLuck: 1.02 },
    rewardText: '+2% luck in digs',
  },
  {
    id: 'midwinter',
    name: 'Window lights',
    month: 12,
    day: 21,
    days: 12,
    quests: [
      quest('A light in every window', 'xp', mana(12), wisps(2)),
      quest('Something green for the inn', 'familiar', forage(12)),
      quest('A present for Grandad', 'leads', dig(2)),
    ],
    finds: [
      find('star', 'Paper star'),
      find('mitten', 'Odd mitten'),
      find('gingerbread', 'Honey cake owl'),
      find('holly', 'Sprig of frostberries'),
    ],
    effects: { candles: 1.02 },
    rewardText: 'Candles come 2% faster',
  },
];

export const festivalOf = (id: FestivalId): Festival => FESTIVALS.find((each) => each.id === id)!;
export const FESTIVAL_FINDS = FESTIVALS.flatMap(({ finds }) => finds.map(({ id }) => id));

export const DAY_MS = 24 * 3_600_000;
/** How long a festival lasts that the player has lit a candle for. */
export const LIT_MS = 10 * DAY_MS;
/** How long it takes until the next thing turns up, also while the game is closed. */
export const FIND_SECONDS = 40 * 60;

/** When a festival starts in a year, and when it's over, by the player's own clock. */
export function datesOf({ month, day, days }: Festival, year: number): { from: Date; to: Date } {
  return { from: new Date(year, month - 1, day), to: new Date(year, month - 1, day + days) };
}

/** The festival that the calendar says is on at a time, or null. Window lights runs into the new year. */
export function onCalendar(time: number): { festival: Festival; from: Date; to: Date } | null {
  const year = new Date(time).getFullYear();
  for (const festival of FESTIVALS) {
    for (const each of [year - 1, year]) {
      const { from, to } = datesOf(festival, each);
      if (time >= from.getTime() && time < to.getTime()) return { festival, from, to };
    }
  }
  return null;
}

/** When a festival comes round next, after a time. */
export function nextStart(festival: Festival, time: number): Date {
  const year = new Date(time).getFullYear();
  const { from } = datesOf(festival, year);
  return from.getTime() > time ? from : datesOf(festival, year + 1).from;
}
