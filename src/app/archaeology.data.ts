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
  /**
   * The tiles that it takes up in the ground, from the top row down: 'X./XX' is one tile with two
   * under it. Each artefact has two to five, and its drawing fills them (artefact-drawings.data.ts).
   */
  shape: string;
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
  /** The chapter that they must have finished before they can find it, if that's where it turns up. */
  chapter?: number;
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

const artefact = (id: string, shape: string, name: string, text: string): Artefact => ({
  id,
  shape,
  name,
  text,
});

/** The ruins in the order that the player finds them. */
export const RUINS: Ruin[] = [
  {
    id: 'house',
    name: 'The turf house',
    earth: '#7a5434',
    description:
      'The grassy mound behind your kiln, where you hang the washing. There’s a small house under it, three hundred years old.',
    level: 1,
    leads: 0,
    blueprint: 'crook',
    pages: 4,
    artefacts: [
      artefact(
        'spoon',
        'XXX',
        'Horn spoon',
        'It has a long handle, and the bowl is worn flat on the left. Its owner must have been left-handed.',
      ),
      artefact(
        'lamp',
        'XX',
        'Clay lamp',
        'It still smells of oil. Your wisp has crept inside, and doesn’t want to come out again.',
      ),
      artefact(
        'comb',
        'XX/XX',
        'Bone comb',
        'There are some long red hairs in it. You leave them where they are.',
      ),
      artefact(
        'hearthstone',
        'X.../XXXX',
        'Marked hearthstone',
        'A long corner stone from the edge of the hearth. Nine circles are scratched along it with a nail, because somebody was practising them.',
      ),
    ],
    effect: 'gathering',
    effectText: 'materials gathered',
    wonder: {
      name: 'The ember that never went out',
      text: 'It has been glowing under the ash for three hundred years. When you pick it up it doesn’t burn you, and every plant on the hill turns to face you.',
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
      'It was hidden at the bottom of the pond until you opened the sluice and let the water out.',
    level: 8,
    leads: 2,
    blueprint: 'wheel',
    pages: 5,
    artefacts: [
      artefact(
        'sack',
        'XX',
        'Lead sack-seal',
        'A lead seal, still on its cord. It’s stamped with an ear of wheat and the word “OURS”.',
      ),
      artefact(
        'eel',
        'X../XXX',
        'Pewter lion',
        'A pewter lion, lying down with its paws in front of it. It weighs exactly a pound, so it was probably a weight for the scales.',
      ),
      artefact(
        'ledger',
        'XX/XX',
        'Slate ledger',
        'Forty sacks in and thirty-eight out, every week for nine years. Next to it, somebody has written “mice” in chalk.',
      ),
      artefact(
        'pin',
        'XXXX',
        'Millwright’s pin',
        'A steel pin as long as your arm. It has been under water for centuries, and there isn’t any rust on it. It turns slowly by itself, as if it were still part of the machine.',
      ),
    ],
    effect: 'buildings',
    effectText: 'building output',
    wonder: {
      name: 'The miller’s giant',
      text: 'A giant is lying asleep under the wheel, with his knees drawn up to his chin. You wish him good morning. “How many sacks do you need?” he says, and gets up.',
      effect: 'buildings',
      factor: 3,
      rewardText: '×3 building output',
    },
  },
  {
    id: 'kilns',
    name: 'The kiln field',
    earth: '#9c4f33',
    description: 'Eleven kilns in a row. The last of them is still slightly warm.',
    level: 16,
    leads: 3,
    blueprint: 'greaves',
    pages: 6,
    artefacts: [
      artefact(
        'tile',
        'XX/XX',
        'Glazed tile',
        'A square tile in a deep, clear red. You’ve tried to mix that colour yourself, and you can’t.',
      ),
      artefact(
        'thumb',
        'X./XX',
        'Pot with a thumbprint',
        'The potter has left a thumbprint in the clay. Your own thumb fits it exactly.',
      ),
      artefact(
        'cat',
        'XXX',
        'Tile with paw prints',
        'A long floor tile. A cat walked across it from one end to the other while the glaze was still wet.',
      ),
      artefact(
        'crucible',
        'XXX/.X.',
        'White crucible',
        'A wide bowl on a foot. You heated it until your tongs began to bend, and it was still cold when you took it out of the fire.',
      ),
    ],
    effect: 'refining',
    effectText: 'essence refined',
    wonder: {
      name: 'The kiln god’s left hand',
      text: 'A hand made of living fire. It takes the crucible away from you, gently, and shows you how it should be done.',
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
        'XX',
        'Boot nail',
        'It’s bent, and there are hundreds more like it between the paving stones. A lot of people must have come through here in a hurry.',
      ),
      artefact(
        'toll',
        'XX/XX',
        'Toll token',
        'A round token made of wood. It pays for one cart, one ox and “a reasonable number of geese”.',
      ),
      artefact(
        'stone',
        '.X./.X./XXX',
        'Milestone',
        'It took you all afternoon to dig it out, because it’s still on its stone foot. It says it’s four miles to a town you’ve never heard of.',
      ),
      artefact(
        'compass',
        'XX./.XX',
        'Stubborn compass',
        'It’s on a chain, and its lid is open. It doesn’t point north. You followed the needle for a whole afternoon, and it led you back to your own front door.',
      ),
    ],
    effect: 'rareFinds',
    effectText: 'chance of rare finds',
    wonder: {
      name: 'The fifth road',
      text: 'It isn’t on any map. Everything that gets lost turns up on this road sooner or later, and now it leads to your door.',
      effect: 'rareFinds',
      factor: 3,
      rewardText: '×3 chance of rare finds',
    },
  },
  {
    id: 'hall',
    name: 'The weavers’ hall',
    earth: '#74477c',
    description:
      'The roof broke in two and fell in six hundred years ago. Everything under it is still in its place.',
    level: 35,
    leads: 5,
    blueprint: 'mantle',
    pages: 8,
    artefacts: [
      artefact(
        'weight',
        'X./XX',
        'Loom weight',
        'The weavers used these to keep the threads tight. You’ve found about sixty of them, and this is the most beautiful.',
      ),
      artefact(
        'shears',
        'X../X../XXX',
        'Bronze shears',
        'They’re stuck wide open. You try one of the blades with your thumb. It’s still sharp enough to cut you.',
      ),
      artefact(
        'dye',
        'XX',
        'Cake of red dye',
        'It has dried out and cracked. You still got some of it on your sleeve, and it won’t wash out.',
      ),
      artefact(
        'cloth',
        'XXX/XX.',
        'Unfinished cloth',
        'It shows a valley at night, with a light in every window. From row to row there are fewer lights. The last row is only half finished.',
      ),
    ],
    effect: 'processing',
    effectText: 'goods processed',
    wonder: {
      name: 'The loom that dreams',
      text: 'It has been weaving in the dark all these years, because nobody ever told it to stop. The cloth is miles long, and there isn’t a single mistake in it.',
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
      'A water tank under the hill, sixty steps deep and completely dry. When you call out, the echo takes a long time to come back.',
    level: 45,
    leads: 6,
    blueprint: 'clock',
    pages: 9,
    artefacts: [
      artefact(
        'cup',
        'XXX/..X',
        'Tin cup on a chain',
        'The chain is much longer than it needs to be for a full tank.',
      ),
      artefact(
        'coin',
        'X./XX',
        'Wishing coin',
        'A piece of this one has broken off. There are hundreds more on the bottom, all from the same year. People must have thrown them in to wish for rain.',
      ),
      artefact(
        'float',
        '.X./XXX',
        'Bronze float',
        'A little boat with a rower in it. It used to float on the water, and showed how deep it was.',
      ),
      artefact(
        'drop',
        'X/X',
        'Drop of still water',
        'It doesn’t spill, and it doesn’t dry up. You carry it home in an egg cup.',
      ),
    ],
    effect: 'taskSpeed',
    effectText: 'task speed',
    wonder: {
      name: 'The saved hour',
      text: 'Long ago, somebody saved up an hour for later and never used it. It’s about as big as a plum, and you can hear it ticking.',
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
      'A long, grassy mound with a stone door, like the graves of ancient kings. You knock before you go in, and the door opens by itself.',
    level: 56,
    leads: 7,
    blueprint: 'crown',
    pages: 10,
    artefacts: [
      artefact(
        'bead',
        'XX',
        'Amber bead',
        'It’s still on its string, and there’s a tiny fly inside it.',
      ),
      artefact(
        'jug',
        'XX/XX',
        'Honey jug',
        'You taste it. After a thousand years, the honey is still good.',
      ),
      artefact(
        'horse',
        'XXX/X.X',
        'Small clay horse',
        'It was lying beside the smallest bed. One of its legs has been broken and mended.',
      ),
      artefact(
        'mask',
        'XXX/.X.',
        'Sleeping mask',
        'A golden face with its eyes closed, and ribbons to tie it on. There’s one of them beside every bed.',
      ),
    ],
    effect: 'alchemy',
    effectText: 'potions brewed',
    wonder: {
      name: 'The sleeper’s armour',
      text: 'An empty suit of armour, which stands up as you come in and then kneels in front of you. It has been waiting for somebody to protect.',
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
      'A tower that was built downwards into the ground. From the bottom you can see the stars, even at noon.',
    level: 67,
    leads: 8,
    blueprint: 'mirror',
    pages: 11,
    artefacts: [
      artefact(
        'chart',
        'XXX',
        'Star chart',
        'It’s drawn on a long strip of leather. Every star is in the right place. But there’s one too many, drawn in with a green pencil.',
      ),
      artefact(
        'lens',
        'XX',
        'Chipped lens',
        'It’s in a bronze ring with a handle. Everything you see through it looks as it will in a few weeks’ time.',
      ),
      artefact(
        'stool',
        'X../XXX',
        'Observer’s stool',
        'It has three legs, and one of them has been replaced. Somebody has sewn a soft cushion for it.',
      ),
      artefact(
        'orrery',
        'X.X/XXX',
        'Bent orrery',
        'A model of nine worlds on bent wire arms. Eight of them have stopped, and one is still turning.',
      ),
    ],
    effect: 'runecrafting',
    effectText: 'runes carved',
    wonder: {
      name: 'The star that fell',
      text: 'The tower was built downwards to reach it. It’s a real star, very old and very tired, and it asks if it can come home with you.',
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
      'Nine thousand scrolls, and every one of them is blank. The Unwriter has been here before you.',
    level: 79,
    leads: 9,
    blueprint: 'locket',
    pages: 12,
    artefacts: [
      artefact(
        'stylus',
        'XXX',
        'Bone stylus',
        'A writing tool made of bone. Its owner used to chew on the end.',
      ),
      artefact(
        'ticket',
        'XX',
        'Reader’s ticket',
        'A wooden tag on a string. It belonged to somebody who borrowed the same book again and again. The last loan is a thousand years overdue.',
      ),
      artefact(
        'blade',
        'X./XX',
        'Snapped knife tip',
        'The edge is full of notches. You’ve seen the knife it came from.',
      ),
      artefact(
        'page',
        '.XX/XX.',
        'The page it missed',
        'You dug up a piece of the wall, and there’s a page in it, folded very small and pushed into a crack. It says: “If you can read this, then the knife didn’t find it.”',
      ),
    ],
    effect: 'magic',
    effectText: 'mana from Magic upgrades',
    wonder: {
      name: 'The first word',
      text: 'The Unwriter scraped every word out of nine thousand scrolls, and overlooked one. You read it aloud, and all the lamps in the valley light up.',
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
      'A workshop with a bench, a shelf and a window, all in the same places as in yours. It’s older than the hill that lies on top of it.',
    level: 92,
    leads: 10,
    // “The bottom of the trench”, in which the player digs down to it for the first time.
    chapter: 30,
    blueprint: 'stones',
    pages: 13,
    artefacts: [
      artefact(
        'apron',
        '.X./XXX',
        'Scorched apron',
        'The burns are in the same places as the ones on your own apron.',
      ),
      artefact(
        'broom',
        'XXXX',
        'Worn broom',
        'You have to sweep the floor before you can draw the first circle. Somebody did it here with this broom.',
      ),
      artefact(
        'stick',
        'XXXXX',
        'Burnt stick',
        'A long stick that was used to draw a circle. One end is burnt, and the other fits your hand perfectly.',
      ),
      artefact(
        'book',
        'XX./XXX',
        'Empty book cover',
        'The cover of a book, lying open, without any pages. The top of one side is torn off. It’s exactly the same size as yours.',
      ),
    ],
    effect: 'xp',
    effectText: 'skill XP',
    wonder: {
      name: 'Your own shadow, older',
      text: 'Your own shadow is sitting at the bench, but it’s much older than you are. “There you are,” it says. “Sit down, and I’ll show you the rest.”',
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
    description: 'It turns all by itself, without any water.',
    effect: 'buildings',
    step: 0.03,
    text: 'building output',
  },
  {
    id: 'road',
    name: 'Old road',
    description:
      'You’ve cleared it as far as the ridge. People use it again, and they tell you about the old places they’ve seen on the way.',
    effect: null,
    step: 0.05,
    text: 'leads found',
  },
  {
    id: 'clock',
    name: 'Water clock',
    description:
      'It runs a little faster than other clocks. As long as you’re working beside it, so do you.',
    effect: 'taskSpeed',
    step: 0.01,
    text: 'task speed',
  },
  {
    id: 'mirror',
    name: 'Sun mirror',
    description:
      'A mirror that collects the light of every wisp in the valley, and makes it stronger.',
    effect: 'magic',
    step: 0.03,
    text: 'mana from Magic upgrades',
  },
  {
    id: 'stones',
    name: 'Speaking stones',
    description:
      'Two stones that talk to each other all day. If you sit between them and listen, you learn a great deal.',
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
