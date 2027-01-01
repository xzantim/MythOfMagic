import type { PictureId } from './pictures.data';

export type PerkId =
  | 'nothingWasted'
  | 'fullShelves'
  | 'brighterLure'
  | 'standingOrders'
  | 'slowWax'
  | 'sideWork'
  | 'lightTouch'
  | 'secondFamiliar'
  | 'secondNature'
  | 'heirloom'
  | 'oldHand'
  | 'goodCorks'
  | 'slowSimmer'
  | 'fineFilter'
  | 'doubleMeaning'
  | 'fifthSpell'
  | 'secondThoughts'
  | 'fairSwap'
  | 'cartWisp'
  | 'bookmark'
  | 'teachingHand'
  | 'invitation';

/** Something to learn with wisdom. A perk changes a rule of the game, and stays for ever. */
export interface Perk {
  id: PerkId;
  name: string;
  /** The drawing beside its name. */
  picture: PictureId;
  description: string;
  /** How much wisdom it costs. */
  cost: number;
}

/** This many mastery levels, of any materials, make the player one wiser. */
export const LEVELS_PER_WISDOM = 50;

/** The share of its materials that a failed loop gives back with Nothing wasted. */
export const WASTE_RETURNED = 0.5;
/** Full shelves gives this many of each material that has reached this mastery level. */
export const SHELF_AMOUNT = 200;
export const SHELF_MASTERY = 25;
/** How much more wisps bring with Brighter lure, and how many more can wait. */
export const LURE_FACTOR = 2;
export const LURE_WISPS = 1;
/** How much longer Slow wax makes a ritual. */
export const WAX_FACTOR = 1.5;
/** How fast a side task goes, next to the same task as the active one. */
export const SIDE_SPEED = 0.5;
/** The same for the second task with Side work. */
export const SIDE_WORK_SPEED = 1;
/** How much the second familiar helps and learns, next to the first. */
export const SECOND_FAMILIAR_SHARE = 0.5;

/** What A light touch leaves of the mana that animated tools need. */
export const TOUCH_SHARE = 0.85;

/** How much longer a potion works with Good corks. */
export const CORK_FACTOR = 2;
/** The share of the ordinary bottles that concentrating still takes with Slow simmer. */
export const SIMMER_SHARE = 0.7;
/** The share that Fine filter takes off the drawbacks of a concentrated potion. */
export const FILTER_SOFTENING = 0.5;
/** On how many items the same word works, without and with Double meaning. */
export const WORD_USES = 1;
export const MORE_WORD_USES = 2;
/** The share of a store that A bookmark keeps through a rewrite. */
export const BOOKMARK_SHARE = 0.25;
/** The most of a new store that it fills. In a full one, the tasks would only wait. */
export const BOOKMARK_MOST = 0.5;
/** The share of the XP from one skill's work that A teaching hand passes on. */
export const TEACHING_SHARE = 1 / 3;

/**
 * A moment when the player takes one of some new perks for free. The others then join the ordinary
 * ones, for wisdom. It fills the quiet start of a telling, before the path splits: see pacing.spec.ts.
 */
export interface PerkChoice {
  /** How many seals must be open, so which telling it is. */
  seals: number;
  /** The levels of all skills together. The lowest level would stay low for long, and then jump. */
  levels: number;
  perks: PerkId[];
}

/** In order. Saves hold how many the player has had, so only add to the end. */
export const PERK_CHOICES: PerkChoice[] = [
  { seals: 2, levels: 350, perks: ['secondThoughts', 'fairSwap', 'cartWisp'] },
  { seals: 4, levels: 500, perks: ['bookmark', 'teachingHand', 'invitation'] },
];

/**
 * All of them together cost less wisdom than the highest mastery of everything gives, so a player can
 * have them all without mastering everything.
 */
export const PERKS: Perk[] = [
  {
    id: 'nothingWasted',
    name: 'Nothing wasted',
    picture: 'refining',
    description: 'When a task fails, you get half of the materials back',
    cost: 2,
  },
  {
    id: 'fullShelves',
    name: 'Full shelves',
    picture: 'storage',
    description:
      'Stores hold 50% more. You start each telling with 200 of every material at mastery 25 or higher',
    cost: 3,
  },
  {
    id: 'brighterLure',
    name: 'Brighter lure',
    picture: 'wisp',
    description: 'Wandering wisps bring twice as much, and up to four of them wait for you',
    cost: 4,
  },
  {
    id: 'standingOrders',
    name: 'Standing orders',
    picture: 'researchCost',
    description:
      'Your tasks and your queue survive a rewrite, and carry on once your levels are high enough',
    cost: 5,
  },
  {
    id: 'goodCorks',
    name: 'Good corks',
    picture: 'tonic2',
    description: 'Each bottle of a potion lasts 20 minutes instead of 10',
    cost: 5,
  },
  {
    id: 'slowSimmer',
    name: 'Slow simmer',
    picture: 'tincture4',
    description:
      'A Strong potion takes 2 bottles instead of 3, so the stronger ones cost less in the end too',
    cost: 5,
  },
  {
    id: 'fifthSpell',
    name: 'Five on one hand',
    picture: 'words',
    description: 'Bring a fifth spell on the Long Stair',
    cost: 6,
  },
  {
    id: 'slowWax',
    name: 'Slow wax',
    picture: 'lantern',
    description: 'Rituals last 15 minutes instead of 10',
    cost: 6,
  },
  {
    id: 'sideWork',
    name: 'Side work',
    picture: 'tools5',
    description: 'Your second task runs at full speed instead of half',
    cost: 7,
  },
  {
    id: 'fineFilter',
    name: 'Fine filter',
    picture: 'oil5',
    description:
      'Halves the drawbacks of concentrated potions. With a high enough Alchemy level, they disappear completely',
    cost: 7,
  },
  {
    id: 'secondFamiliar',
    name: 'Two for the road',
    picture: 'boots1',
    description: 'Take a second familiar along. It helps and learns half as much',
    cost: 8,
  },
  {
    id: 'lightTouch',
    name: 'A light touch',
    picture: 'toolUpkeep',
    description: 'Your animated tools need 15% less mana',
    cost: 8,
  },
  {
    id: 'secondNature',
    name: 'Second nature',
    picture: 'foraging',
    description: 'Tasks with a material at mastery 50 never fail',
    cost: 8,
  },
  {
    id: 'doubleMeaning',
    name: 'Double meaning',
    picture: 'woodRune9',
    description: 'The same word works on two of your items at once',
    cost: 9,
  },
  {
    id: 'heirloom',
    name: 'Heirloom',
    picture: 'locket',
    description: 'Keep one item when you rewrite, exactly as it is',
    cost: 10,
  },
  {
    id: 'oldHand',
    name: 'Old hand',
    picture: 'steadiness',
    description:
      'Once a material is at mastery 50, working with it raises your mastery of the next one of the same kind',
    cost: 13,
  },
  {
    id: 'secondThoughts',
    name: 'Second thoughts',
    picture: 'boots3',
    description: 'Once in each telling, you can change to the other way where your path splits',
    cost: 5,
  },
  {
    id: 'fairSwap',
    name: 'A fair swap',
    picture: 'metals',
    description:
      'Once an hour, when a store is three quarters full, swap half of what’s in it for a third as much of something else of the same kind and tier',
    cost: 6,
  },
  {
    id: 'cartWisp',
    name: 'Something in the cart',
    picture: 'wood',
    description:
      'Every cart that comes home from the valley brings a wandering wisp, if there’s room for one',
    cost: 6,
  },
  {
    id: 'bookmark',
    name: 'A bookmark',
    picture: 'researchCost',
    description:
      'Mark one store. A quarter of everything in it comes along when you rewrite, as far as it fills half of the new store',
    cost: 7,
  },
  {
    id: 'teachingHand',
    name: 'A teaching hand',
    picture: 'learning',
    description: 'Choose two skills. The second gets a third of the XP that work brings the first',
    cost: 7,
  },
  {
    id: 'invitation',
    name: 'A standing invitation',
    picture: 'goose',
    description:
      'Invite somebody from the valleys. They always have a quest for you on the board, if there’s one you can do',
    cost: 6,
  },
];
