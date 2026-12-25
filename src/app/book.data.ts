import { RUINS } from './archaeology.data';
import { DREAMS } from './dreams.data';
import { RARE_COLOURS } from './eggs.data';
import { FAMILIARS } from './familiars.data';
import { FESTIVAL_FINDS } from './festivals.data';
import { WORDS } from './game.data';
import { GARDEN_PLANTS } from './garden.data';
import { TEXT_COUNT } from './lore.service';
import { Effects } from './paths.data';
import { RITUAL_PAIRS } from './rituals.data';
import { SECRET_COUNT } from './secret.service';
import { SPELLS } from './spells.data';
import { TELLINGS } from './tellings.data';
import { TITLES, TitleState } from './titles.data';
import { PLACES } from './wayfaring.data';

export type BookPageId =
  | 'familiars'
  | 'colours'
  | 'notes'
  | 'artefacts'
  | 'blueprints'
  | 'wonders'
  | 'texts'
  | 'plants'
  | 'spells'
  | 'words'
  | 'pairs'
  | 'dreams'
  | 'legends'
  | 'titles'
  | 'festivals'
  | 'tellings'
  | 'secrets';

/** Everything that a page of the collection book can count. */
export interface BookState extends TitleState {
  plants: number;
  texts: number;
  /** How many different words the player has ever written on an item. */
  words: number;
  /** How many kinds of items the player has ever made a legendary one of. */
  legends: number;
  pairs: number;
  titles: number;
  secrets: number;
  festivalFinds: number;
  tellings: number;
}

/** A page of the collection book. A full one gives something small, and stays full permanently. */
export interface BookPage {
  id: BookPageId;
  name: string;
  /** How many things the page needs. */
  goal: number;
  have: (state: BookState) => number;
  effects: Partial<Effects>;
  rewardText: string | null;
}

const page = (
  id: BookPageId,
  name: string,
  goal: number,
  have: BookPage['have'],
  effects: Partial<Effects> = {},
  rewardText: string | null = null,
): BookPage => ({ id, name, goal, have, effects, rewardText });

/** Legendary items are so rare that nobody needs one of every kind. */
export const LEGENDS_NEEDED = 5;

export const BOOK_PAGES: BookPage[] = [
  page(
    'familiars',
    'Familiars',
    FAMILIARS.length,
    (state) => state.familiars,
    { learning: 1.05 },
    'Familiars learn 5% faster',
  ),
  page(
    'colours',
    'Rare colours',
    RARE_COLOURS.length,
    (state) => state.rareColours,
    { trips: 1.03 },
    '+3% trip speed',
  ),
  page(
    'notes',
    'Notes from the road',
    PLACES.reduce((sum, { notes }) => sum + notes.length, 0),
    (state) => state.notes,
    { trips: 1.03 },
    '+3% trip speed',
  ),
  page(
    'artefacts',
    'Artefacts',
    RUINS.reduce((sum, { artefacts }) => sum + artefacts.length, 0),
    (state) => state.artefacts,
    { digLuck: 1.05 },
    '+5% luck in digs',
  ),
  page(
    'blueprints',
    'Blueprints',
    RUINS.length,
    (state) => state.blueprints,
    { itemCost: 0.98 },
    '−2% item costs',
  ),
  page(
    'wonders',
    'Wonders',
    RUINS.length,
    (state) => state.wonders,
    { rareFinds: 1.05 },
    '+5% chance of rare finds',
  ),
  page(
    'texts',
    'Lost texts',
    TEXT_COUNT,
    (state) => state.texts,
    { researchCost: 0.98 },
    '−2% research costs',
  ),
  page(
    'plants',
    'Garden plants',
    GARDEN_PLANTS.length,
    (state) => state.plants,
    { gathering: 1.02 },
    '+2% materials gathered',
  ),
  page(
    'spells',
    'Spells',
    SPELLS.length,
    (state) => state.spellsKnown,
    { magic: 1.02 },
    '+2% mana from Magic upgrades',
  ),
  page(
    'words',
    'Words on items',
    WORDS.length,
    (state) => state.words,
    { enchanting: 1.01 },
    '+1% enchantment strength',
  ),
  page(
    'pairs',
    'Rituals that go together',
    RITUAL_PAIRS.length,
    (state) => state.pairs,
    { candles: 1.02 },
    'Candles come 2% faster',
  ),
  page(
    'dreams',
    'Bad dreams',
    DREAMS.length,
    (state) => state.dreamsBeaten,
    { buildings: 1.02 },
    '+2% building output',
  ),
  page(
    'legends',
    'Legendary items',
    LEGENDS_NEEDED,
    (state) => state.legends,
    { equipment: 1.01 },
    '+1% equipment strength',
  ),
  page('titles', 'Titles', TITLES.length, (state) => state.titles, { xp: 1.01 }, '+1% skill XP'),
  page(
    'festivals',
    'From the festivals',
    FESTIVAL_FINDS.length,
    (state) => state.festivalFinds,
    { xp: 1.01 },
    '+1% skill XP',
  ),
  page(
    'tellings',
    'Linnet’s book',
    TELLINGS.length,
    (state) => state.tellings,
    { taskSpeed: 1.02 },
    '+2% task speed',
  ),
  // Secrets never give anything. See secrets.data.ts.
  page('secrets', 'Secrets', SECRET_COUNT, (state) => state.secrets),
];
