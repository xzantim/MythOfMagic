import type { DeedState } from './deeds.data';
import { SEAT_IDS } from './divinity.data';
import { CROSSES } from './garden.data';
import { SLOTS } from './game.data';
import { FAMILIARS } from './familiars.data';
import { GUILDS, GuildId } from './guilds.data';
import { JOURNAL_PAGES } from './journal.data';
import { CHAINS } from './quest-chains.data';
import type { EndingId } from './endings.data';
import type { Effects } from './paths.data';

/** Everything that a title can look at. */
export interface TitleState extends DeedState {
  /** How many deeds the player has done. */
  deeds: number;
  /** How often the player has finished the whole quest line of each guild. */
  guildLines: Record<GuildId, number>;
  /** The most days in a row that the player has ever come back. */
  mostDays: number;
  /** 1 once they have seen off the First Dream. */
  endings: EndingId[];
  /** How many stages of the Listening Temple are finished. */
  templeStages: number;
}

/**
 * A step above a deed: harder to get, with a stronger bonus. The player keeps it permanently. All of
 * their titles count at once, and they can choose one to go by.
 */
export interface Title {
  id: string;
  name: string;
  description: string;
  /** The guild that gives it, for the ones that a guild gives. */
  guild?: GuildId;
  effects: Partial<Effects>;
  rewardText: string;
  goal: number;
  /** How far the player is. They get the title when this reaches the goal. */
  have: (state: TitleState) => number;
}

/** What each guild's title does. */
const GUILD_REWARDS: Record<GuildId, Pick<Title, 'name' | 'effects' | 'rewardText'>> = {
  farmers: {
    name: 'Friend of the Farmers',
    effects: { gathering: 1.05, herbalism: 1.1 },
    rewardText: '+5% materials gathered and +10% mana from herbs and essence',
  },
  builders: {
    name: 'Ally of the Builders',
    effects: { buildings: 1.1, itemCost: 0.95 },
    rewardText: '+10% building output and −5% item costs',
  },
  rangers: {
    name: 'Companion of the Rangers',
    effects: { trips: 1.1, taskSpeed: 1.02 },
    rewardText: '+10% trip speed and +2% task speed',
  },
  mages: {
    name: 'Confidant of the Mages',
    effects: { magic: 1.1, enchanting: 1.04 },
    rewardText: '+10% mana from Magic upgrades and +4% enchantment strength',
  },
  scholars: {
    name: 'Fellow of the Scholars',
    effects: { digLuck: 1.1, xp: 1.02 },
    rewardText: '+10% luck in digs and +2% skill XP',
  },
};

const GUILD_TITLES: Title[] = GUILDS.map(({ id, name }) => ({
  id: `guild.${id}`,
  guild: id,
  description: `Finish the whole quest line of ${name.replace(/^The/, 'the')} in one telling`,
  goal: 1,
  have: ({ guildLines }) => Math.min(1, guildLines[id]),
  ...GUILD_REWARDS[id],
}));

/** For coming back every day. The goal is the number of days in a row. */
export const VISIT_TITLES: Title[] = [
  {
    id: 'days7',
    name: 'The Early Riser',
    effects: { taskSpeed: 1.02 },
    rewardText: '+2% task speed',
    goal: 7,
  },
  {
    id: 'days14',
    name: 'The Light in the Window',
    effects: { xp: 1.03 },
    rewardText: '+3% skill XP',
    goal: 14,
  },
  {
    id: 'days30',
    name: 'As Sure as Sunrise',
    effects: { taskSpeed: 1.03, xp: 1.03 },
    rewardText: '+3% task speed and +3% skill XP',
    goal: 30,
  },
].map((title) => ({
  ...title,
  description: `Come back ${title.goal} days in a row`,
  have: ({ mostDays }: TitleState) => mostDays,
}));

/** Saves hold the ids, so don't change those. */
export const TITLES: Title[] = [
  ...GUILD_TITLES,
  {
    id: 'allGuilds',
    name: 'Friend of All Five Guilds',
    description: 'Get the title of every guild',
    effects: { taskSpeed: 1.03, xp: 1.03 },
    rewardText: '+3% task speed and +3% skill XP',
    goal: GUILDS.length,
    have: ({ guildLines }) => Object.values(guildLines).filter((lines) => lines > 0).length,
  },
  {
    id: 'valleys',
    name: 'Pride of the Valleys',
    description: 'Complete 150 quests',
    effects: { gathering: 1.05 },
    rewardText: '+5% materials gathered',
    goal: 150,
    have: ({ totals }) => totals.helped,
  },
  {
    id: 'wayfarer',
    name: 'Master of the Open Road',
    description: 'Welcome familiars home from 250 trips',
    effects: { trips: 1.15 },
    rewardText: '+15% trip speed',
    goal: 250,
    have: ({ totals }) => totals.trips,
  },
  {
    id: 'creatures',
    name: 'Speaker to Animals',
    description: 'Raise a familiar to level 30, the highest there is',
    effects: { learning: 1.15 },
    rewardText: 'Familiars learn 15% faster',
    goal: 30,
    have: ({ familiarLevel }) => familiarLevel,
  },
  {
    id: 'delver',
    name: 'Delver in Deep Places',
    description: 'Finish 400 digs, including your crew’s',
    effects: { leads: 1.1 },
    rewardText: 'Leads come 10% faster',
    goal: 400,
    have: ({ totals }) => totals.dug,
  },
  {
    id: 'flame',
    name: 'Keeper of the Flame',
    description: 'Perform 300 rituals',
    effects: { candles: 1.1 },
    rewardText: 'Candles come 10% faster',
    goal: 300,
    have: ({ totals }) => totals.performed,
  },
  {
    id: 'crucible',
    name: 'Master of the Crucible',
    description: 'Refine 300,000 drops of essence',
    effects: { refining: 1.1 },
    rewardText: '+10% essence refined',
    goal: 300_000,
    have: ({ totals }) => totals.refined,
  },
  {
    id: 'brewer',
    name: 'Brewer Royal',
    description: 'Brew 250,000 potions',
    effects: { potions: 1.05 },
    rewardText: '+5% potion strength',
    goal: 250_000,
    have: ({ totals }) => totals.brewed,
  },
  {
    id: 'runes',
    name: 'Reader of Stones',
    description: 'Carve 200,000 runes',
    effects: { words: 1.1 },
    rewardText: '+10% word strength',
    goal: 200_000,
    have: ({ totals }) => totals.carved,
  },
  {
    id: 'learned',
    name: 'Learned Beyond Reason',
    description: 'Complete 1,000 ranks of research',
    effects: { researchCost: 0.93 },
    rewardText: '−7% research costs',
    goal: 1_000,
    have: ({ totals }) => totals.researched,
  },
  {
    id: 'deeds',
    name: 'Doer of Deeds',
    description: 'Do 65 deeds',
    effects: { itemCost: 0.93 },
    rewardText: '−7% item costs',
    goal: 65,
    have: ({ deeds }) => deeds,
  },
  {
    id: 'legend',
    name: 'Maker of Legends',
    description: 'Make a legendary item',
    effects: { equipment: 1.03 },
    rewardText: '+3% equipment strength',
    goal: 1,
    have: ({ totals }) => totals.legendary,
  },
  {
    id: 'spellbook',
    name: 'Author of the Spellbook',
    description: 'Discover every spell',
    effects: { runecrafting: 1.1 },
    rewardText: '+10% runes carved',
    goal: 24,
    have: ({ spellsKnown }) => spellsKnown,
  },
  {
    id: 'dreams',
    name: 'Guardian of Quiet Nights',
    description: 'See off all nine bad dreams',
    effects: { rareFinds: 1.1 },
    rewardText: '+10% chance of rare finds',
    goal: 9,
    have: ({ dreamsBeaten }) => dreamsBeaten,
  },
  {
    id: 'garden',
    name: 'Keeper of the Garden',
    description: 'Find every cross in your garden',
    effects: { potions: 1.05 },
    rewardText: '+5% potion strength',
    goal: CROSSES.length,
    have: ({ plantsCrossed }) => plantsCrossed,
  },
  {
    id: 'colours',
    name: 'Keeper of Every Colour',
    description: 'Find every familiar in its rare colour',
    effects: { learning: 1.1 },
    rewardText: 'Familiars learn 10% faster',
    goal: FAMILIARS.length,
    have: ({ rareColours }) => rareColours,
  },
  {
    id: 'undaunted',
    name: 'The Undaunted',
    description: 'Finish 30 challenge ranks in total',
    effects: { xp: 1.03 },
    rewardText: '+3% skill XP',
    goal: 30,
    have: ({ challengeRanks }) => challengeRanks,
  },
  {
    id: 'teller',
    name: 'Teller of the Tale',
    description: 'Rewrite the myth 10 times',
    effects: { magic: 1.1, herbalism: 1.1 },
    rewardText: '+10% mana from Magic, herbs and essence',
    goal: 10,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'crafts',
    name: 'Master of Seven Crafts',
    description: 'Reach level 175 in every skill',
    effects: { taskSpeed: 1.03 },
    rewardText: '+3% task speed',
    goal: 175,
    have: ({ lowestLevel }) => lowestLevel,
  },
  {
    id: 'quicker',
    name: 'Quicker Than Ink',
    description: 'Reach level 150 in every skill within 5 hours of a rewrite',
    effects: { taskSpeed: 1.03 },
    rewardText: '+3% task speed',
    goal: 150,
    have: ({ lowestLevel, runSeconds }) => (runSeconds <= 5 * 3_600 ? lowestLevel : 0),
  },
  {
    id: 'waker',
    name: 'Waker of the World',
    description: 'Perform the Waking',
    effects: { taskSpeed: 1.05, xp: 1.05 },
    rewardText: '+5% task speed and +5% skill XP',
    goal: 1,
    have: ({ woken }) => woken,
  },
  ...VISIT_TITLES,
];

/** A title for one of the endings. It gives no bonus. */
const endingTitle = (id: string, ending: EndingId, name: string, description: string): Title => ({
  id,
  name,
  description,
  effects: {},
  rewardText: 'A name to go by',
  goal: 1,
  have: ({ endings }) => (endings.includes(ending) ? 1 : 0),
});

/**
 * One for each way that the last ritual can end, one from the bottom of the Long Stair, and two from the
 * Listening Temple. They aren't in the list above, so the collection book is full without them, and the
 * list on the Story tab only shows them once they're there.
 */
export const LAST_TITLES: Title[] = [
  endingTitle('lastAwake', 'disaster', 'The Last One Awake', 'See the tenth circle break'),
  endingTitle(
    'nightWatch',
    'moderate',
    'The Night Watch',
    'Let the First Dream in, and sit up with it',
  ),
  endingTitle('company', 'good', 'Good Company', 'Let the First Dream in, and let go of the world'),
  endingTitle(
    'everyone',
    'utopian',
    'Room for Everyone',
    'Let the First Dream in, and wake everybody who ever lived',
  ),
  {
    id: 'strongEnough',
    name: 'Strong Enough',
    description: 'Write the end of Isaura’s last page',
    effects: {},
    rewardText: 'A name to go by',
    goal: 1,
    have: ({ stairEnded }) => stairEnded,
  },
  {
    id: 'secondChair',
    name: 'Kettle for Two',
    description: 'Finish half of the Listening Temple',
    effects: {},
    rewardText: 'A name to go by',
    goal: 50,
    have: ({ templeStages }) => templeStages,
  },
  {
    id: 'answered',
    name: 'Somebody Who Answered',
    description: 'Finish the Listening Temple, and light the great lamp',
    effects: {},
    rewardText: 'A name to go by',
    goal: 100,
    have: ({ templeStages }) => templeStages,
  },
];
/**
 * The one for the animated tools. They came long after the collection book, so it isn't in the list for
 * that either: a full book has to stay full.
 */
export const TOOLS_TITLE: Title = {
  id: 'quietWorkshop',
  name: 'Keeper of the Quiet Workshop',
  description: 'Make 250,000 goods with animated tools',
  effects: { toolUpkeep: 0.9 },
  rewardText: '−10% mana for your tools',
  goal: 250_000,
  have: ({ totals }) => totals.animated,
};
/** These came after the collection book too, so they aren't in it either. */
export const NEWER_TITLES: Title[] = [
  {
    id: 'everyValley',
    name: 'A Friend in Every Valley',
    description: 'Complete 100 quests',
    effects: { gathering: 1.03 },
    rewardText: '+3% materials gathered',
    goal: 100,
    have: ({ totals }) => totals.helped,
  },
  {
    id: 'lastStitch',
    name: 'Finished to the Last Stitch',
    description:
      'Wear something in all six slots, each improved to +10 and enchanted to the highest level your seals allow',
    effects: { equipment: 1.03 },
    rewardText: '+3% equipment strength',
    goal: SLOTS.length,
    have: ({ finishedItems }) => finishedItems,
  },
  {
    id: 'finder',
    name: 'The One Who Looked It Up',
    description: 'Write every page of your research journal',
    effects: { researchCost: 0.97 },
    rewardText: '−3% research costs',
    goal: JOURNAL_PAGES.length,
    have: ({ journalPages }) => journalPages,
  },
  {
    id: 'listener',
    name: 'Keeper of Other People’s Stories',
    description: 'Finish all seven of the longer stories from quests',
    effects: { xp: 1.02 },
    rewardText: '+2% skill XP',
    goal: CHAINS.length,
    have: ({ storiesTold }) => storiesTold,
  },
  {
    id: 'village',
    name: 'Pillar of the Village',
    description: 'Raise the apothecary, the log road or the mana channels to level 35',
    effects: { buildings: 1.05 },
    rewardText: '+5% building output',
    goal: 35,
    have: ({ bestWork }) => bestWork,
  },
  {
    id: 'oldHand',
    name: 'The Old Hand',
    description: 'Raise your mastery of 100 materials to level 50',
    effects: { taskSpeed: 1.02 },
    rewardText: '+2% task speed',
    goal: 100,
    have: ({ mastered }) => mastered,
  },
];
/** The one for a full pantheon, which would give away the end of the first book. */
export const GODS_TITLE: Title = {
  id: 'nineChairs',
  name: 'Head of a Long Table',
  description: 'Have all 9 gods in your pantheon',
  effects: { magic: 1.05, herbalism: 1.05 },
  rewardText: '+5% mana from Magic, herbs and essence',
  goal: SEAT_IDS.length,
  have: ({ gods }) => gods,
};
/** The titles that the collection book doesn't count. */
export const EXTRA_TITLES: Title[] = [...LAST_TITLES, TOOLS_TITLE, ...NEWER_TITLES, GODS_TITLE];
export const ALL_TITLES: Title[] = [...TITLES, ...EXTRA_TITLES];
