import { ItemLineId } from './game.data';
import { Effects } from './paths.data';

export type RuinId =
  | 'house'
  | 'mill'
  | 'kilns'
  | 'milestone'
  | 'hall'
  | 'cistern'
  | 'barrow'
  | 'observatory'
  | 'archive'
  | 'workshop';
/** The lines of equipment that only a blueprint teaches the player to make. */
export type AncientLineId = 'crook' | 'greaves' | 'mantle' | 'crown' | 'locket';
export type DeviceId = 'wheel' | 'road' | 'clock' | 'mirror' | 'stones';
export type BlueprintId = AncientLineId | DeviceId;

/** Something from a ruin that goes on the shelf at home. */
export interface Artefact {
  id: string;
  name: string;
  text: string;
}

/**
 * The best thing in a ruin. Hardly anyone finds one by looking, so it changes everything when they
 * do. There is only one of each.
 */
export interface Wonder {
  name: string;
  text: string;
  effect: keyof Effects;
  /** What it multiplies that by, for good. */
  factor: number;
  rewardText: string;
}

/** A place to dig. */
export interface Ruin {
  id: RuinId;
  name: string;
  description: string;
  /** The colour of the ground there. */
  earth: string;
  /** The Archaeology level that the player needs before they can look for it. */
  level: number;
  /** The leads that it takes to find it. */
  leads: number;
  /** The blueprint that lies here in pages, and how many pages it has. */
  blueprint: BlueprintId;
  pages: number;
  /** The four things to find, in the order of RARITIES. */
  artefacts: Artefact[];
  /** What the artefacts from here improve, for good. */
  effect: keyof Effects;
  effectText: string;
  wonder: Wonder;
}

/** An ancient machine. The player mends it with shards, one rank at a time, and it stays mended. */
export interface Device {
  id: DeviceId;
  name: string;
  description: string;
  /** What each rank multiplies, or null for the old road, which brings leads sooner. */
  effect: keyof Effects | null;
  /** What each rank adds: 0.01 is 1%. */
  step: number;
  text: string;
}

export const MAX_ARCHAEOLOGY = 100;

/** A new lead turns up this often, also while the game is closed. */
export const LEAD_SECONDS = 15 * 60;
/** New leads stop coming when the player has this many. Scraps of map can still add more. */
export const MOST_LEADS = 12;
/** A scrap of map from a trip makes the next hidden ruin this many leads easier to find. */
export const LEADS_PER_SCRAP = 2;
/** Enough to try them out straight away. */
export const FIRST_LEADS = 3;

/** The XP for a perfect dig in the first ruin. Each ruin after it gives 30% more than the last. */
const FIRST_DIG_XP = 100;
const DIG_XP_GROWTH = 1.3;
/** This share of the XP is for the work, and the rest for what the player digs up. */
export const XP_FOR_WORK = 0.4;
/** Finding everything in a dig gives this much more XP, and as much more shards. */
export const SWEEP_BONUS = 1.5;
/** A dig that follows a lead gives this much more XP. */
export const LEAD_XP = 2;
/**
 * What a cache holds, as the hours that a familiar would be away for it. Without a lead it is small,
 * because a player can dig as often as they like.
 */
export const CACHE_HOURS = 0.08;
export const LEAD_CACHE_HOURS = 1;

/** The copies of an artefact that it takes to have it cracked, mended and whole. */
export const COPIES_FOR_RANK = [1, 3, 6];
export const RANK_NAMES = ['cracked', 'mended', 'whole'];
/**
 * A ruin has one artefact of each rarity. The weight says how often it turns up, compared with the
 * others. Each of its three ranks adds the step to what the ruin improves, so what turns up often
 * is only a small help.
 */
export const RARITIES = [
  { name: 'Common', weight: 60, step: 0.002 },
  { name: 'Uncommon', weight: 29, step: 0.005 },
  { name: 'Rare', weight: 9, step: 0.015 },
  { name: 'Legendary', weight: 2, step: 0.05 },
];

/** One dig in this many has a wonder in it, for a player without any luck. */
export const WONDER_ODDS = 1_000;
/** What luck is made of. Each part multiplies the chance of a wonder, and helps with rare artefacts. */
export const LEVEL_LUCK = 3;
export const LEAD_LUCK = 2;
/** Every dig in a row where the player finds everything adds this much, up to the most. */
export const SWEEP_LUCK = 0.1;
export const MOST_SWEEPS = 10;

/** One wisp in this many leads the player to a dig, where luck is this many times as good. */
export const WISPS_PER_TRAIL = 15;
export const TRAIL_LUCK = 5;

export const DEVICE_RANKS = 10;

const artefact = (id: string, name: string, text: string): Artefact => ({ id, name, text });

/** The ruins in the order that the player finds them. */
export const RUINS: Ruin[] = [
  {
    id: 'house',
    name: 'The turf house',
    earth: '#7a5434',
    description:
      'The green hump behind your kiln, where you hang the washing, has a chimney. It’s a house.',
    level: 1,
    leads: 0,
    blueprint: 'crook',
    pages: 4,
    artefacts: [
      artefact('spoon', 'Horn spoon', 'Worn flat on one side. Its owner was left-handed.'),
      artefact(
        'lamp',
        'Clay lamp',
        'It still smells of fish oil. Your wisp got inside and wouldn’t come out until supper.',
      ),
      artefact('comb', 'Bone comb', 'There’s a red hair in it. You put it back exactly as it was.'),
      artefact(
        'hearthstone',
        'Marked hearthstone',
        'Nine circles, scratched with a nail. The first is quite good. The second has been started four times.',
      ),
    ],
    effect: 'gathering',
    effectText: 'materials gathered',
    wonder: {
      name: 'The ember that never went out',
      text: 'It has been glowing under the ash for eleven hundred years. You hold it in your bare hands, and every plant on the hill turns to face you.',
      effect: 'gathering',
      factor: 2,
      rewardText: '×2 materials gathered',
    },
  },
  {
    id: 'mill',
    name: 'The drowned mill',
    earth: '#4a6a70',
    description:
      'It lay at the bottom of the pond until you opened the sluice. The eels have been very decent about it.',
    level: 8,
    leads: 2,
    blueprint: 'wheel',
    pages: 5,
    artefacts: [
      artefact('sack', 'Lead sack-seal', 'Stamped with an ear of wheat and the word “OURS”.'),
      artefact('eel', 'Pewter eel', 'A weight for a net, or a joke. It weighs exactly a pound.'),
      artefact(
        'ledger',
        'Slate ledger',
        'Forty sacks in, thirty-eight out, every week for nine years. Under it, in chalk: “mice”.',
      ),
      artefact(
        'pin',
        'Millwright’s pin',
        'It’s iron, but there isn’t a speck of rust on it. It turns a little when nobody is holding it.',
      ),
    ],
    effect: 'buildings',
    effectText: 'building output',
    wonder: {
      name: 'The miller’s giant',
      text: 'He’s asleep under the wheel, knees to his chin. You say good morning. He says “How many sacks?” and gets up.',
      effect: 'buildings',
      factor: 3,
      rewardText: '×3 building output',
    },
  },
  {
    id: 'kilns',
    name: 'The kiln field',
    earth: '#9c4f33',
    description: 'Eleven kilns in a row. The last one is still slightly warm.',
    level: 16,
    leads: 3,
    blueprint: 'greaves',
    pages: 6,
    artefacts: [
      artefact('tile', 'Glazed tile', 'Blue. You’ve tried to mix that blue since, and can’t.'),
      artefact(
        'thumb',
        'Pot with a thumbprint',
        'Your own thumb fits the mark exactly. You try not to think about that.',
      ),
      artefact(
        'cat',
        'Tile with paw prints',
        'A cat crossed it while it was wet. It was in no hurry.',
      ),
      artefact(
        'crucible',
        'White crucible',
        'You heated it until the tongs bent, and it still came out cold.',
      ),
    ],
    effect: 'refining',
    effectText: 'essence refined',
    wonder: {
      name: 'The kiln god’s left hand',
      text: 'A hand made of fire, baked hard in a kiln. It takes the crucible away from you, kindly, and shows you how it’s done.',
      effect: 'refining',
      factor: 2,
      rewardText: '×2 essence refined',
    },
  },
  {
    id: 'milestone',
    name: 'The buried crossroads',
    earth: '#7d6b3f',
    description: 'Four paved roads meet under a field of turnips. None of them is on your map.',
    level: 25,
    leads: 4,
    blueprint: 'road',
    pages: 7,
    artefacts: [
      artefact(
        'nail',
        'Boot nail',
        'The ruts are full of them. A lot of people were in a hurry to leave.',
      ),
      artefact(
        'toll',
        'Toll token',
        'Good for one cart, one ox and “any reasonable quantity of geese”.',
      ),
      artefact('stone', 'Milestone', 'It says four miles to a town you’ve never heard of.'),
      artefact(
        'compass',
        'Stubborn compass',
        'It doesn’t point north. You followed it for an afternoon and ended up back at your own door.',
      ),
    ],
    effect: 'rareFinds',
    effectText: 'chance of rare finds',
    wonder: {
      name: 'The fifth road',
      text: 'It isn’t on any map. Everything that gets lost ends up on this road sooner or later, and now the road leads to your door.',
      effect: 'rareFinds',
      factor: 3,
      rewardText: '×3 chance of rare finds',
    },
  },
  {
    id: 'hall',
    name: 'The weavers’ hall',
    earth: '#74477c',
    description: 'The roof came down in one piece, so everything under it is where it was left.',
    level: 35,
    leads: 5,
    blueprint: 'mantle',
    pages: 8,
    artefacts: [
      artefact('weight', 'Loom weight', 'You have about sixty of these now. This is the nicest.'),
      artefact('shears', 'Bronze shears', 'Still sharp, as you found out.'),
      artefact('dye', 'Cake of purple dye', 'A smear of it has been on your elbow for two weeks.'),
      artefact(
        'cloth',
        'Unfinished cloth',
        'It shows a valley with the lights going out, one row at a time. The last row is only half woven.',
      ),
    ],
    effect: 'processing',
    effectText: 'goods processed',
    wonder: {
      name: 'The loom that dreams',
      text: 'It has been weaving in the dark all this time, with nobody to tell it to stop. The cloth goes on for miles. It’s all in your size.',
      effect: 'processing',
      factor: 2,
      rewardText: '×2 goods processed',
    },
  },
  {
    id: 'cistern',
    name: 'The black cistern',
    earth: '#46587a',
    description:
      'A water tank under the hill, sixty steps deep and quite dry. Your voice comes back a moment late, sounding slightly bored.',
    level: 45,
    leads: 6,
    blueprint: 'clock',
    pages: 9,
    artefacts: [
      artefact('cup', 'Tin cup on a chain', 'The chain is much longer than it needs to be.'),
      artefact(
        'coin',
        'Wishing coin',
        'There were hundreds on the bottom, all from the same year. It must have been a bad one.',
      ),
      artefact(
        'float',
        'Bronze float',
        'A little boat with a rower in it. He’s facing the wrong way.',
      ),
      artefact(
        'drop',
        'Drop of still water',
        'It has kept its shape since you picked it up. You carry it about in an egg cup.',
      ),
    ],
    effect: 'taskSpeed',
    effectText: 'task speed',
    wonder: {
      name: 'The saved hour',
      text: 'Somebody saved an hour for later, and never came back for it. It’s about the size of a plum, and you can hear it ticking.',
      effect: 'taskSpeed',
      factor: 1.5,
      rewardText: '×1.5 task speed',
    },
  },
  {
    id: 'barrow',
    name: 'The long barrow',
    earth: '#5f7440',
    description:
      'A grassy mound with a stone door, like the ones the dead are buried in. You knocked first, to be polite, and the door opened.',
    level: 56,
    leads: 7,
    blueprint: 'crown',
    pages: 10,
    artefacts: [
      artefact('bead', 'Amber bead', 'There’s a gnat inside it, looking surprised.'),
      artefact('jug', 'Honey jug', 'The honey is still good. You only had a little.'),
      artefact(
        'horse',
        'Small clay horse',
        'It was lying by the smallest place in the row. You’ve mended its leg.',
      ),
      artefact(
        'mask',
        'Sleeping mask',
        'A gold face with its eyes shut. Some mornings you could swear they were open last night.',
      ),
    ],
    effect: 'alchemy',
    effectText: 'potions brewed',
    wonder: {
      name: 'The sleeper’s armour',
      text: 'An empty suit of armour that stands up as you come in, and then kneels to you. You don’t know what you did to deserve that. It seems to.',
      effect: 'equipment',
      factor: 1.5,
      rewardText: '×1.5 equipment strength',
    },
  },
  {
    id: 'observatory',
    name: 'The sunken observatory',
    earth: '#46549a',
    description:
      'A tower built downwards into the ground. From the bottom you can see the stars, even at noon.',
    level: 67,
    leads: 8,
    blueprint: 'mirror',
    pages: 11,
    artefacts: [
      artefact(
        'chart',
        'Star chart',
        'It’s accurate, apart from one extra star that somebody must have been fond of.',
      ),
      artefact(
        'lens',
        'Chipped lens',
        'Look through it and it’s always a little later in the year.',
      ),
      artefact(
        'stool',
        'Observer’s stool',
        'Three legs, one replaced. The cushion was made by somebody who loved the person who sat here.',
      ),
      artefact(
        'orrery',
        'Bent orrery',
        'A model of the worlds, with one world too many. That’s the only one still going round.',
      ),
    ],
    effect: 'runecrafting',
    effectText: 'runes carved',
    wonder: {
      name: 'The star that fell',
      text: 'They built the tower downwards to get to it. It’s very old and very tired, and it asks if it can come home with you.',
      effect: 'enchanting',
      factor: 2,
      rewardText: '×2 enchantment strength',
    },
  },
  {
    id: 'archive',
    name: 'The scraped archive',
    earth: '#948668',
    description:
      'Nine thousand scrolls without a word on them. The Unwriter has been here before you, and took its time.',
    level: 79,
    leads: 9,
    blueprint: 'locket',
    pages: 12,
    artefacts: [
      artefact('stylus', 'Bone stylus', 'Chewed at one end, like yours.'),
      artefact(
        'ticket',
        'Reader’s ticket',
        'Overdue by eleven hundred years. You’ve decided not to mention it.',
      ),
      artefact('blade', 'Snapped knife tip', 'Notched. You know the knife this came off.'),
      artefact(
        'page',
        'The page it missed',
        'Folded very small and pushed into a crack. It says “If you can read this, it didn’t work on you either.”',
      ),
    ],
    effect: 'magic',
    effectText: 'mana from Magic upgrades',
    wonder: {
      name: 'The first word',
      text: 'The Unwriter had to leave one, or there would’ve been nothing to scrape. You read it aloud, once, and all the lamps in the valley come on.',
      effect: 'magic',
      factor: 5,
      rewardText: '×5 mana from Magic upgrades',
    },
  },
  {
    id: 'workshop',
    name: 'The first workshop',
    earth: '#99702a',
    description:
      'It has your bench, your shelf and your window. It’s older than the hill on top of it.',
    level: 92,
    leads: 10,
    blueprint: 'stones',
    pages: 13,
    artefacts: [
      artefact('apron', 'Scorched apron', 'The burns are in the same places as on yours.'),
      artefact(
        'broom',
        'Worn broom',
        'The floor has to be swept before you draw the first circle. Somebody else knew that too.',
      ),
      artefact(
        'stick',
        'Burnt stick',
        'It fits your hand. You’ve put it down four times now, and you don’t remember picking it up.',
      ),
      artefact(
        'book',
        'Empty book cover',
        'Only the cover is left. It’s warm, and exactly the same size as your own book.',
      ),
    ],
    effect: 'xp',
    effectText: 'skill XP',
    wonder: {
      name: 'Your own shadow, older',
      text: 'It’s sitting at the bench, waiting for you to finish reading. “There you are,” it says. “Sit down. I’ll show you the rest.”',
      effect: 'xp',
      factor: 2,
      rewardText: '×2 skill XP',
    },
  },
];

export const ALL_ARTEFACTS = RUINS.flatMap(({ artefacts }) => artefacts);

export const DEVICES: Device[] = [
  {
    id: 'wheel',
    name: 'Mill wheel',
    description: 'It turns without any water, now that it has got the idea.',
    effect: 'buildings',
    step: 0.03,
    text: 'building output',
  },
  {
    id: 'road',
    name: 'Old road',
    description:
      'You’ve relaid it as far as the ridge. News comes along it, and so do people with maps.',
    effect: null,
    step: 0.05,
    text: 'leads found',
  },
  {
    id: 'clock',
    name: 'Water clock',
    description: 'It runs a little fast. As long as you can see it, so do you.',
    effect: 'taskSpeed',
    step: 0.01,
    text: 'task speed',
  },
  {
    id: 'mirror',
    name: 'Sun mirror',
    description: 'It catches the light of every wisp in the valley and sends it round again.',
    effect: 'magic',
    step: 0.03,
    text: 'mana from Magic upgrades',
  },
  {
    id: 'stones',
    name: 'Speaking stones',
    description:
      'Two stones that finish each other’s sentences. They’ll finish yours, too, if you let them.',
    effect: 'xp',
    step: 0.01,
    text: 'skill XP',
  },
];

/** The kinds of ancient equipment, in the words that the Blueprints screen uses. */
export const ANCIENT_LINES: { id: AncientLineId; name: string; description: string }[] = [
  {
    id: 'crook',
    name: 'Crook',
    description: 'Held in the hand. More mana from Magic, and faster tasks.',
  },
  {
    id: 'greaves',
    name: 'Greaves',
    description: 'Worn on the feet. More materials gathered, and faster tasks.',
  },
  {
    id: 'mantle',
    name: 'Mantle',
    description: 'Worn on the body. More skill XP, and more materials gathered.',
  },
  {
    id: 'crown',
    name: 'Crown',
    description: 'Worn on the head. Better refining, and more skill XP.',
  },
  {
    id: 'locket',
    name: 'Locket',
    description: 'Worn round the neck. More mana from Magic, and more rare finds.',
  },
];

/** The shards that a device's next rank costs. */
export const deviceCost = (rank: number): number => 40 * (rank + 1);

export const isAncientLine = (line: ItemLineId | BlueprintId): line is AncientLineId =>
  ANCIENT_LINES.some(({ id }) => id === line);

/** The place of a ruin in the list, from 0. The later ones are harder and give more. */
export const ruinIndex = (id: RuinId): number => RUINS.findIndex((ruin) => ruin.id === id);

/** The XP for finding everything in a ruin, before the bonuses. */
export const digXp = (index: number): number => FIRST_DIG_XP * DIG_XP_GROWTH ** index;

/** The shards in one pot. */
export const potShards = (index: number): number => 6 + 2 * index;

/** The XP from this level to the next: one or two good digs at first, and thirteen at the end. */
function xpToNext(level: number): number {
  const best = RUINS.filter((ruin) => ruin.level <= level).length - 1;
  return Math.round((1.5 + 0.12 * level) * digXp(best));
}

/** LEVEL_XP[5] is all the XP that it takes to reach level 5. */
const LEVEL_XP = [0, 0];
for (let level = 1; level < MAX_ARCHAEOLOGY; level++) {
  LEVEL_XP.push(LEVEL_XP[level] + xpToNext(level));
}
export const xpForArchaeology = (level: number): number => LEVEL_XP[level];
/** The level that some XP gives. */
export function archaeologyLevel(xp: number): number {
  let level = 1;
  while (level < MAX_ARCHAEOLOGY && LEVEL_XP[level + 1] <= xp) level++;
  return level;
}

/** How lucky a dig is. 1 is no luck at all, and 2 makes a wonder twice as likely. */
export function luckFor(level: number, rich: boolean, sweeps: number): number {
  const fromLevel = 1 + ((LEVEL_LUCK - 1) * (level - 1)) / (MAX_ARCHAEOLOGY - 1);
  const fromSweeps = 1 + SWEEP_LUCK * Math.min(sweeps, MOST_SWEEPS);
  return fromLevel * (rich ? LEAD_LUCK : 1) * fromSweeps;
}

/** Picks one of a ruin's artefacts. The rarer it is, the more luck helps. */
export function pickArtefact({ artefacts }: Ruin, luck: number, chance: number): Artefact {
  const weights = RARITIES.map(({ weight }, index) => weight * luck ** (index / 3));
  let left = chance * weights.reduce((sum, each) => sum + each, 0);
  return artefacts.find((_, index) => (left -= weights[index]) < 0) ?? artefacts[0];
}

/** How well mended an artefact is: 0 if the player has none, up to 3. */
export const artefactRank = (copies: number): number =>
  COPIES_FOR_RANK.filter((needed) => copies >= needed).length;
