import type { RuinId } from './archaeology.data';
import type { PictureId } from './pictures.data';
import {
  Gift,
  Need,
  brew,
  buy,
  carve,
  chop,
  dig,
  empower,
  enchant,
  events,
  floors,
  forage,
  give,
  improve,
  learn,
  mana,
  mine,
  process,
  refine,
  research,
  ritual,
  store,
  sweep,
  train,
  trips,
  wisps,
  write,
} from './quests.data';

export type GuildId = 'farmers' | 'builders' | 'rangers' | 'mages' | 'scholars';

/** One thing that a part asks for, and what to do instead when the player can't do it now. */
export interface GuildNeed {
  need: Need;
  instead?: Need;
}

/** One part of a guild's quest line. The parts come in order. */
export interface GuildPart {
  title: string;
  needs: GuildNeed[];
  /** What the player keeps permanently, each time that they finish this part. */
  bonus: Gift;
}

export interface Guild {
  id: GuildId;
  name: string;
  /** For the middle of a sentence, such as "a friend of the farmers". */
  members: string;
  /** Who speaks for the guild. */
  speaker: string;
  about: string;
  /** What the guild is good at. */
  focus: string;
  picture: PictureId;
  parts: GuildPart[];
  /** What the player can ask the speaker about while they are in the guild. */
  topics: Topic[];
}

/** Something to ask a guild about. What they say is in guild-stories.data.ts. */
export interface Topic {
  id: string;
  /** What the player asks about, after the word "about". */
  about: string;
  /** What the player must have found out first, so that nobody gives the story away. */
  after: TopicKey;
  /** How many of the guild's own stories they must have heard, when the answer builds on those. */
  stories: number;
}

/** Every text from a ruin, a number of circles, stages of the Temple, a finished chapter or the Waking. */
export type TopicKey =
  { ruin: RuinId } | { circles: number } | { stages: number } | { chapter: string } | 'woken';

/** How often the bonus of the same part adds up, over several tellings. */
export const MOST_PART_RANKS = 3;
/** In the first telling, the guilds notice the player at this many levels in all skills together. */
export const GUILDS_LEVEL = 40;

/** How a quest line fits in a telling. */
interface Pace {
  /** How long the telling takes a perfect player without a break. The parts ask for a share of it. */
  hours: number;
  /** How many levels the skills need together before the second part opens, the third, and so on. */
  opens: number[];
}

/**
 * One for each number of open seals. The levels are what a player has after about 12, 24, 36, 48
 * and 60% of the telling, so whoever does the parts as they come is done after about 70%. The
 * numbers come from pacing.spec.ts, so change them when the XP changes.
 */
export const PACES: Pace[] = [
  { hours: 4.2, opens: [60, 75, 95, 120, 140] },
  { hours: 3.5, opens: [135, 220, 320, 425, 525] },
  { hours: 3.3, opens: [215, 380, 520, 635, 720] },
  { hours: 2.5, opens: [255, 415, 560, 675, 780] },
  { hours: 2.5, opens: [400, 590, 760, 875, 950] },
  { hours: 2.5, opens: [410, 615, 775, 880, 965] },
  { hours: 3, opens: [650, 900, 1_030, 1_140, 1_235] },
  { hours: 4, opens: [700, 950, 1_090, 1_200, 1_300] },
];
/** The minutes in the list of parts are for a telling of this many hours. */
const LISTED_HOURS = 5;

export const paceFor = (seals: number): Pace => PACES[Math.min(seals, PACES.length - 1)];

/** Makes a need longer or shorter, to fit the telling. Numbers of things stay the same. */
export function fitNeed(need: Need, { hours }: Pace): Need {
  return 'minutes' in need ? { ...need, minutes: (need.minutes * hours) / LISTED_HOURS } : need;
}

const part = (title: string, bonus: Gift, ...needs: (GuildNeed | Need)[]): GuildPart => ({
  title,
  bonus,
  needs: needs.map((each) => ('need' in each ? each : { need: each })),
});
/** Something that not everybody can do in every telling, and what to do then. */
const or = (need: Need, instead: Need): GuildNeed => ({ need, instead });
const topic = (id: string, about: string, after: TopicKey, stories = 0): Topic => ({
  id,
  about,
  after,
  stories,
});
/** Every guild has something to say about these two. */
const aboutKeeper = (stories: number): Topic =>
  topic('keeper', 'the one who did the Waking before', { chapter: 'Whose dream it is' }, stories);
/** Once there's a second lamp in the gate, people start to talk about it. */
const aboutTemple = topic('temple', 'the temple on the hill', { stages: 12 });
const aboutNow = (stories: number): Topic => topic('awake', 'how things are now', 'woken', stories);
const plus = (id: Gift['id'], percent: number): Gift => ({ id, amount: percent / 100 });

/**
 * The guilds. The first five parts take about 4% of a telling each, and the last one about 8%.
 * Saves hold the number of a part, so don't change their order. The words are in guild-texts.data.ts.
 */
export const GUILDS: Guild[] = [
  {
    id: 'farmers',
    name: 'The Farmers’ Guild',
    members: 'the farmers',
    speaker: 'Marge Allerby',
    about: 'who runs the guild from her kitchen',
    focus: 'Foraging, herbs and what you brew from them',
    picture: 'plants',
    parts: [
      part('The Long Field', plus('gathering', 2), forage(8), buy(10)),
      part('Something for the hedge', plus('herbalism', 4), give('plants', 'second', 4), forage(8)),
      part('Cows with opinions', plus('alchemy', 3), brew('plants', 8), learn('greenThumb')),
      part('Sacks and more sacks', plus('gathering', 2), give('plants', 'made', 7), store(1)),
      part(
        'The wet week',
        plus('potions', 2),
        forage(8),
        or(events(1), train('alchemy', 5)),
        mana(8),
      ),
      part(
        'Harvest home',
        plus('herbalism', 5),
        forage(12),
        brew('plants', 8),
        give('plants', 'raw', 4),
      ),
    ],
    topics: [
      topic('aldery', 'Nan Aldery', { ruin: 'house' }, 2),
      topic('mill', 'the Mill Company', { ruin: 'mill' }, 3),
      topic('weather', 'the rain', { circles: 5 }),
      aboutTemple,
      aboutKeeper(0),
      aboutNow(0),
    ],
  },
  {
    id: 'builders',
    name: 'The Builders’ Guild',
    members: 'the builders',
    speaker: 'Osric Dunne',
    about: 'who has never finished his own house',
    focus: 'Buildings, processing and the things you make',
    picture: 'buildings',
    parts: [
      part('Measure twice', plus('buildings', 4), process('wood', 8), buy(10)),
      part('What holds it up', plus('processing', 2), mine(6), give('metals', 'second', 5)),
      part('Scaffolding', plus('itemCost', 2), process('metals', 8), store(1)),
      part(
        'Halfway across',
        plus('buildings', 4),
        give('wood', 'made', 8),
        or(empower(1), process('plants', 5)),
      ),
      part(
        'Snags',
        plus('processing', 3),
        or(improve(8), process('wood', 5)),
        or(floors(3), process('plants', 7)),
      ),
      part(
        'Opening day',
        plus('buildings', 5),
        process('wood', 9),
        process('metals', 9),
        give('metals', 'made', 6),
      ),
    ],
    topics: [
      topic('vell', 'Corin Vell', { ruin: 'kilns' }, 1),
      topic('teasel', 'Orla Teasel', { ruin: 'hall' }, 5),
      topic('floorboards', 'your floorboards', { circles: 6 }),
      aboutTemple,
      aboutKeeper(0),
      aboutNow(6),
    ],
  },
  {
    id: 'rangers',
    name: 'The Rangers’ Guild',
    members: 'the rangers',
    speaker: 'Wren Hallow',
    about: 'who walks the boundary',
    focus: 'The woods, familiars and their trips, and what turns up by chance',
    picture: 'trips',
    parts: [
      part('Six white stones', plus('rareFinds', 3), chop(8), wisps(1)),
      part('Out and back', plus('trips', 3), or(trips(1), forage(6)), chop(7)),
      part(
        'Something in the woods',
        plus('learning', 3),
        or(events(1), train('foraging', 5)),
        give('wood', 'second', 7),
      ),
      part('The long way round', plus('rareFinds', 4), or(trips(1), chop(6)), forage(7)),
      part('Night watch', plus('trips', 4), wisps(2), give('wood', 'raw', 7)),
      part(
        'The seventh stone',
        plus('taskSpeed', 1),
        chop(11),
        train('foraging', 9),
        train('woodcutting', 4),
      ),
    ],
    topics: [
      topic('holloway', 'Perrin Holloway', { ruin: 'milestone' }, 3),
      topic('marrin', 'Hale Marrin', { ruin: 'barrow' }, 5),
      topic('doors', 'being in three places', { circles: 7 }),
      aboutTemple,
      aboutKeeper(4),
      aboutNow(6),
    ],
  },
  {
    id: 'mages',
    name: 'The Mages’ Guild',
    members: 'the mages',
    speaker: 'Magister Sarn',
    about: 'who teaches the first-years',
    focus: 'Mana, essence, enchantments, runes and rituals',
    picture: 'magic',
    parts: [
      part('The stub of a candle', plus('refining', 2), refine('plants', 8), mana(8)),
      part('First-years', plus('magic', 3), or(enchant(2), refine('wood', 4)), refine('metals', 8)),
      part(
        'By another light',
        plus('runecrafting', 3),
        or(ritual('moonwell'), mana(10)),
        carve('plants', 9),
      ),
      part(
        'Spelling',
        plus('enchanting', 2),
        or(write(1), carve('metals', 4)),
        give('wood', 'essence', 8),
      ),
      part(
        'The quiet room',
        plus('candles', 3),
        or(ritual('hourglass'), mana(10)),
        refine('wood', 9),
      ),
      part(
        'Lighting the next one',
        plus('magic', 5),
        refine('plants', 9),
        carve('metals', 9),
        mana(15),
      ),
    ],
    topics: [
      topic('finch', 'Aldous Finch', { ruin: 'observatory' }, 2),
      topic('hearth', 'the lamps', { circles: 4 }, 1),
      topic('sleep', 'not sleeping', { circles: 8 }, 5),
      aboutTemple,
      aboutKeeper(5),
      aboutNow(5),
    ],
  },
  {
    id: 'scholars',
    name: 'The Scholars’ Guild',
    members: 'the scholars',
    speaker: 'Professor Crewe',
    about: 'who has the trench next to yours',
    focus: 'Digs, research and old writing',
    picture: 'researchCost',
    parts: [
      part('The trench next door', plus('leads', 3), dig(3), forage(4)),
      part(
        'The reading list',
        plus('researchCost', 2),
        or(research(1), train('refining', 5)),
        dig(3),
      ),
      part('Labels', plus('digLuck', 3), dig(3), give('plants', 'made', 6)),
      part(
        'A second opinion',
        plus('researchCost', 2),
        or(research(2), train('processing', 6)),
        carve('wood', 6),
      ),
      part('The missing page', plus('digLuck', 4), sweep(1), give('wood', 'rune', 8)),
      part(
        'The argument',
        plus('xp', 1),
        dig(5),
        carve('plants', 9),
        or(research(1), train('runecrafting', 5)),
      ),
    ],
    topics: [
      topic('list', 'the list in the archive', { ruin: 'archive' }, 3),
      topic('workshop', 'the first workshop', { ruin: 'workshop' }),
      topic('names', 'what things are called', { circles: 3 }),
      aboutTemple,
      aboutKeeper(2),
      aboutNow(2),
    ],
  },
];

export const PARTS = 6;
/** The ids of what the guilds have to tell. The words are in guild-stories.data.ts. */
export const storyId = (guild: GuildId, part: number): string => `guild.${guild}.${part}`;
export const ALL_GUILDS_STORY_ID = 'guild.all';
/**
 * That story says that the one who woke the world is getting tired, so it waits for the chapter in which
 * the player meets them: “Whose dream it is”.
 */
export const ALL_GUILDS_CHAPTER = 28;
export const topicId = (guild: GuildId, topic: string): string => `talk.${guild}.${topic}`;
export const guildOf = (id: GuildId): Guild => GUILDS.find((guild) => guild.id === id)!;
