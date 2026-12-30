import type { RitualId } from './rituals.data';
import type { Effects } from './paths.data';
import type { PictureId } from './pictures.data';

/** How many chapters the player has to finish before the tab opens. */
export const VOID_CHAPTER = 1;
/** This many of the daily pages wait for the player, so that a weekend away costs nothing. */
export const MOST_DAILY_PAGES = 3;

/** The kinds of boat, from the most ordinary to the best. */
export type Tier = 0 | 1 | 2 | 3 | 4 | 5;
export const GOLD: Tier = 5;

export interface BoatKind {
  tier: Tier;
  name: string;
  /** The same in a sentence. */
  one: string;
  /** How many of 1,000 calls bring one, before the promises below. */
  per1000: number;
  /** The chance in percent that one of these comes back as the next kind when the player pushes it. */
  push: number;
  /** One at least this good comes within this many calls. */
  within?: number;
}

export const BOATS: BoatKind[] = [
  { tier: 0, name: 'Driftwood', one: 'a driftwood boat', per1000: 459, push: 40 },
  { tier: 1, name: 'Firefly', one: 'a firefly boat', per1000: 280, push: 32 },
  { tier: 2, name: 'Moonlit', one: 'a moonlit boat', per1000: 160, push: 24 },
  { tier: 3, name: 'Starlit', one: 'a starlit boat', per1000: 80, push: 16, within: 18 },
  { tier: 4, name: 'Ember', one: 'an ember boat', per1000: 20, push: 0.8, within: 48 },
  { tier: 5, name: 'First morning', one: 'a first morning', per1000: 1, push: 0 },
];

/** Turns a number from 0 up to 1 into a kind of boat. The best ones are at the bottom end. */
export function tierFor(roll: number): Tier {
  let left = roll * 1000;
  for (const { tier, per1000 } of [...BOATS].reverse()) {
    if (left < per1000) return tier;
    left -= per1000;
  }
  return 0;
}

/** What a prize does. The ones that take time grow with what the player can make by then. */
export type Gives =
  | { kind: 'mana'; minutes: number }
  /** Work in some skills, shared out evenly. Without any it's the player's current task. */
  | { kind: 'work'; minutes: number; in?: WorkIn }
  /** XP in the skills with the lowest levels: this long in each. */
  | { kind: 'xp'; minutes: number; skills: number }
  | { kind: 'rares'; hours: number }
  | { kind: 'shards'; pots: number }
  | { kind: 'leads' | 'candles' | 'footnotes' | 'wisps'; count: number }
  | { kind: 'familiar'; hours: number }
  | { kind: 'bottles'; count: number; all?: true }
  | { kind: 'eggs'; count: number; rare?: true }
  | { kind: 'blueprint' | 'spade' | 'mend' | 'hands' | 'flame' | 'telling' }
  | { kind: 'ritual'; id: RitualId; hours: number }
  /** Better equipment: one item goes up a quality, or gets the best one, or all of them do. */
  | { kind: 'quality'; to: 'next' | 'legendary' | 'all' }
  | { kind: 'folios'; share: number }
  | { kind: 'levels'; count: number }
  | { kind: 'allLevels'; above: number }
  | { kind: 'wonders'; count: number }
  /**
   * A bonus that lasts. `more` is what each one after the first does, if that's something else. `most`
   * of them count in full. A few more come after that, but they fade. If it's firm, none do.
   */
  | {
      kind: 'bonus';
      effects: Partial<Effects>;
      more?: Partial<Effects>;
      until: 'rewrite' | 'ever';
      most: number;
      isFirm?: true;
    }
  | { kind: 'space'; share: number; most: number };

export type WorkIn =
  'foraging' | 'woodcutting' | 'mining' | 'gathering' | 'processing' | 'runecrafting';

export interface Prize {
  id: string;
  tier: Tier;
  picture: PictureId;
  /** What's in the boat. */
  name: string;
  /** What the player gets from it. */
  text: string;
  /** What it says on the note that came along, or what the player notices about it. */
  note: string;
  gives: Gives;
}

/** Everything that the lamp makes better. */
const everything = (factor: number): Partial<Effects> => ({
  taskSpeed: factor,
  xp: factor,
  magic: factor,
  herbalism: factor,
  buildings: factor,
  gathering: factor,
  refining: factor,
  processing: factor,
  alchemy: factor,
  runecrafting: factor,
});

/**
 * What can be in a boat. Everything in one kind of boat is worth about the same: ten minutes of
 * work in driftwood, an hour with a firefly, four in the moonlight, twelve in starlight and a day in
 * an ember. VoidCaller knows when the player can use each of them, and only those come.
 */
export const PRIZES: Prize[] = [
  {
    id: 'jar',
    tier: 0,
    picture: 'mana',
    name: 'A jar of somebody’s mana',
    text: '15 minutes’ worth of your mana',
    note: '“Best before the lamps go out.”',
    gives: { kind: 'mana', minutes: 15 },
  },
  {
    id: 'apronful',
    tier: 0,
    picture: 'plant5',
    name: 'An apron full of herbs',
    text: '10 minutes of foraging, done for you',
    note: '“These were for the soup.”',
    gives: { kind: 'work', minutes: 10, in: 'foraging' },
  },
  {
    id: 'kindling',
    tier: 0,
    picture: 'log5',
    name: 'A bundle of firewood',
    text: '10 minutes of woodcutting, done for you',
    note: '“It’s dry, I promise.”',
    gives: { kind: 'work', minutes: 10, in: 'woodcutting' },
  },
  {
    id: 'bucket',
    tier: 0,
    picture: 'ore5',
    name: 'A bucket with a hole in it',
    text: '10 minutes of mining, done for you',
    note: '“Most of it should still be in there.”',
    gives: { kind: 'work', minutes: 10, in: 'mining' },
  },
  {
    id: 'spelling',
    tier: 0,
    picture: 'learning',
    name: 'A child’s spelling book',
    text: '10 minutes’ worth of XP in your lowest skill',
    note: 'Somebody has corrected the teacher.',
    gives: { kind: 'xp', minutes: 10, skills: 1 },
  },
  {
    id: 'tin',
    tier: 0,
    picture: 'wisp',
    name: 'A biscuit tin with a light in it',
    text: '2 wandering wisps',
    note: '“They don’t like to be alone.”',
    gives: { kind: 'wisps', count: 2 },
  },
  {
    id: 'planks',
    tier: 0,
    picture: 'plank7',
    name: 'A few good planks',
    text: '10 minutes of processing, done for you',
    note: '“Too short for the roof, and too good to burn.”',
    gives: { kind: 'work', minutes: 10, in: 'processing' },
  },
  {
    id: 'jug',
    tier: 0,
    picture: 'shards',
    name: 'What’s left of a blue jug',
    text: 'The shards of 3 pots',
    note: '“Sorry about the jug.”',
    gives: { kind: 'shards', pots: 3 },
  },
  {
    id: 'halfMap',
    tier: 0,
    picture: 'leads',
    name: 'Half a map',
    text: '1 lead',
    note: 'You’d need the other half to know what it’s a map of.',
    gives: { kind: 'leads', count: 1 },
  },
  {
    id: 'candleEnd',
    tier: 0,
    picture: 'candles',
    name: 'Most of a candle',
    text: '1 candle',
    note: 'There are tooth marks in it. They’re quite small.',
    gives: { kind: 'candles', count: 1 },
  },
  {
    id: 'blanket',
    tier: 0,
    picture: 'hedgehog',
    name: 'A very small blanket',
    text: 'An hour’s worth of experience for a familiar',
    note: '“She’s grown out of it. She’s enormous now.”',
    gives: { kind: 'familiar', hours: 1 },
  },
  {
    id: 'swallow',
    tier: 0,
    picture: 'tonic7',
    name: 'Two bottles, already opened',
    text: '2 bottles of your best tonic',
    note: '“For whoever’s next.”',
    gives: { kind: 'bottles', count: 2 },
  },
  {
    id: 'fullLamp',
    tier: 1,
    picture: 'magic',
    name: 'A lamp, filled to the brim',
    text: '90 minutes’ worth of your mana',
    note: '“We had more than we needed that year.”',
    gives: { kind: 'mana', minutes: 90 },
  },
  {
    id: 'basket',
    tier: 1,
    picture: 'gathering',
    name: 'A shopping basket, still full',
    text: 'An hour of gathering: plants, wood and ore',
    note: '“Take it all. We’re leaving.”',
    gives: { kind: 'work', minutes: 60, in: 'gathering' },
  },
  {
    id: 'exercise',
    tier: 1,
    picture: 'xp',
    name: 'An exercise book',
    text: '30 minutes’ worth of XP in each of your two lowest skills',
    note: '“See me after class,” it says at the bottom, in red.',
    gives: { kind: 'xp', minutes: 30, skills: 2 },
  },
  {
    id: 'tobacco',
    tier: 1,
    picture: 'amber',
    name: 'A tobacco tin that rattles',
    text: '2 hours’ worth of rare finds',
    note: '“Not tobacco. Don’t tell him.”',
    gives: { kind: 'rares', hours: 2 },
  },
  {
    id: 'shoes',
    tier: 1,
    picture: 'taskSpeed',
    name: 'A pair of dancing shoes',
    text: '+3% task speed until you rewrite',
    note: 'The soles are worn right through.',
    gives: { kind: 'bonus', effects: { taskSpeed: 1.03 }, until: 'rewrite', most: 10 },
  },
  {
    id: 'toolbox',
    tier: 1,
    picture: 'bar7',
    name: 'A toolbox, neatly packed',
    text: 'An hour of processing, done for you',
    note: '“Please put everything back where you found it.”',
    gives: { kind: 'work', minutes: 60, in: 'processing' },
  },
  {
    id: 'crossMap',
    tier: 1,
    picture: 'digLuck',
    name: 'A map with a lot of crosses on it',
    text: '5 leads',
    note: '“Not here. Not here either.”',
    gives: { kind: 'leads', count: 5 },
  },
  {
    id: 'candleBox',
    tier: 1,
    picture: 'candleCrown',
    name: 'A box of candles',
    text: '4 candles',
    note: '“For the long evenings.”',
    gives: { kind: 'candles', count: 4 },
  },
  {
    id: 'whistle',
    tier: 1,
    picture: 'owl',
    name: 'A whistle that only animals hear',
    text: '6 hours’ worth of experience for a familiar',
    note: 'You blow it. Somewhere behind you, something sits down.',
    gives: { kind: 'familiar', hours: 6 },
  },
  {
    id: 'dinner',
    tier: 1,
    picture: 'pot',
    name: 'A whole dinner service, in pieces',
    text: 'The shards of 15 pots',
    note: '“It was like that when I got here.”',
    gives: { kind: 'shards', pots: 15 },
  },
  {
    id: 'pieces',
    tier: 1,
    picture: 'plantRune7',
    name: 'The pieces of a board game',
    text: 'An hour of runecrafting, done for you',
    note: 'The rules are missing. You wonder who was winning.',
    gives: { kind: 'work', minutes: 60, in: 'runecrafting' },
  },
  {
    id: 'thanks',
    tier: 1,
    picture: 'words',
    name: 'A thank-you letter',
    text: '5 footnotes',
    note: 'It doesn’t say who it’s for, so you keep it.',
    gives: { kind: 'footnotes', count: 5 },
  },
  {
    id: 'cart',
    tier: 2,
    picture: 'wheel',
    name: 'A cart with the horse’s name on it',
    text: '4 hours of your current task, all at once',
    note: '“She pulls to the left. So do I.”',
    gives: { kind: 'work', minutes: 240 },
  },
  {
    id: 'diary',
    tier: 2,
    picture: 'learning',
    name: 'The last page of a diary',
    text: '+20% skill XP until you rewrite',
    note: '“Learned to skate today. At my age!”',
    gives: { kind: 'bonus', effects: { xp: 1.2 }, until: 'rewrite', most: 6 },
  },
  {
    id: 'gloves',
    tier: 2,
    picture: 'steadiness',
    name: 'A pair of gardening gloves',
    text: '+25% materials gathered until you rewrite',
    note: 'They’ve kept the shape of somebody’s hands. They fit you.',
    gives: { kind: 'bonus', effects: { gathering: 1.25 }, until: 'rewrite', most: 6 },
  },
  {
    id: 'plumb',
    tier: 2,
    picture: 'buildings',
    name: 'A mason’s plumb line',
    text: '+25% building output until you rewrite',
    note: '“If it isn’t straight, blame the hill.”',
    gives: { kind: 'bonus', effects: { buildings: 1.25 }, until: 'rewrite', most: 6 },
  },
  {
    id: 'window',
    tier: 2,
    picture: 'mirror',
    name: 'A window that remembers the sun',
    text: '+30% mana from Magic upgrades until you rewrite',
    note: 'The glass is still warm on one side.',
    gives: { kind: 'bonus', effects: { magic: 1.3 }, until: 'rewrite', most: 6 },
  },
  {
    id: 'hour',
    tier: 2,
    picture: 'hourglass',
    name: 'An afternoon that was put by',
    text: 'The Hourglass ritual for 8 hours, without a candle',
    note: '“Don’t spend it all on work.”',
    gives: { kind: 'ritual', id: 'hourglass', hours: 8 },
  },
  {
    id: 'cellar',
    tier: 2,
    picture: 'oil7',
    name: 'A crate from a good cellar',
    text: '8 bottles each of your best tonic, oil and tincture',
    note: 'Every label is in a different hand.',
    gives: { kind: 'bottles', count: 8, all: true },
  },
  {
    id: 'hatbox',
    tier: 2,
    picture: 'worldEgg',
    name: 'A hatbox full of straw',
    text: 'An egg for the nest',
    note: '“This way up,” it says on every side.',
    gives: { kind: 'eggs', count: 1 },
  },
  {
    id: 'surveyor',
    tier: 2,
    picture: 'thirdEye',
    name: 'A surveyor’s notebook',
    text: '12 leads',
    note: 'The last drawing is of a hill that looks a lot like yours.',
    gives: { kind: 'leads', count: 12 },
  },
  {
    id: 'plans',
    tier: 2,
    picture: 'researchCost',
    name: 'A page of somebody’s plans',
    text: 'A page that’s missing from one of your blueprints',
    note: '“It works. I just can’t say why.”',
    gives: { kind: 'blueprint' },
  },
  {
    id: 'collar',
    tier: 2,
    picture: 'cat',
    name: 'A collar with a bell on it',
    text: 'A whole day’s worth of experience for a familiar',
    note: '“Answers to anything, if there’s fish.”',
    gives: { kind: 'familiar', hours: 24 },
  },
  {
    id: 'shell',
    tier: 3,
    picture: 'paperMoon',
    name: 'A shell with the sea in it',
    text: '+2% task speed and skill XP, permanently',
    note: 'You hold it to your ear. Behind the waves, somebody’s laughing.',
    gives: { kind: 'bonus', effects: { taskSpeed: 1.02, xp: 1.02 }, until: 'ever', most: 10 },
  },
  {
    id: 'cupboard',
    tier: 3,
    picture: 'storage',
    name: 'The key to a cupboard',
    text: '+5% room in every store, permanently',
    note: 'You never find the cupboard. But there’s more room than there was.',
    gives: { kind: 'space', share: 0.05, most: 10 },
  },
  {
    id: 'summer',
    tier: 3,
    picture: 'harvest',
    name: 'A long summer’s day',
    text: '12 hours of your current task, all at once',
    note: '“We didn’t go in until ten.”',
    gives: { kind: 'work', minutes: 720 },
  },
  {
    id: 'warmEgg',
    tier: 3,
    picture: 'stag',
    name: 'An egg, still warm',
    text: 'An egg that’s sure to have a rare colour',
    note: '“Please keep turning it.”',
    gives: { kind: 'eggs', count: 1, rare: true },
  },
  {
    id: 'file',
    tier: 3,
    picture: 'staff7',
    name: 'A jeweller’s file',
    text: 'The best item you’re wearing goes up one quality',
    note: '“It only needed another evening.”',
    gives: { kind: 'quality', to: 'next' },
  },
  {
    id: 'spade',
    tier: 3,
    picture: 'openEye',
    name: 'A spade with a glowing handle',
    text: 'A wonder is 50 times as likely in your next dig at a ruin that still has one',
    note: '“It’s mostly pots. But not always.”',
    gives: { kind: 'spade' },
  },
  {
    id: 'glue',
    tier: 3,
    picture: 'roughGems',
    name: 'A mender’s apology',
    text: 'One of your artefacts goes up a rank',
    note: '“I should have done this for nothing, years ago.”',
    gives: { kind: 'mend' },
  },
  {
    id: 'smallAnvil',
    tier: 3,
    picture: 'itemCost',
    name: 'An anvil the size of a thumb',
    text: '−3% item costs, permanently',
    note: 'It’s as heavy as a big one.',
    gives: { kind: 'bonus', effects: { itemCost: 0.97 }, until: 'ever', most: 10 },
  },
  // These three can always come, for a player who has everything else in starlight.
  {
    id: 'lake',
    tier: 3,
    picture: 'mirrorLake',
    name: 'A lake, folded small',
    text: '12 hours’ worth of your mana',
    note: '“Unfold it outdoors.”',
    gives: { kind: 'mana', minutes: 720 },
  },
  {
    id: 'orchard',
    tier: 3,
    picture: 'nightOrchard',
    name: 'The deeds to an orchard',
    text: '12 hours of gathering: plants, wood and ore',
    note: '“The hill behind it is yours too. Mind the wasps.”',
    gives: { kind: 'work', minutes: 720, in: 'gathering' },
  },
  {
    id: 'minutes',
    tier: 3,
    picture: 'owlParliament',
    name: 'The minutes of a very long meeting',
    text: '2 hours’ worth of XP in each of your three lowest skills',
    note: '“It was decided that you should know.”',
    gives: { kind: 'xp', minutes: 120, skills: 3 },
  },
  {
    id: 'heart',
    tier: 4,
    picture: 'mythHeart',
    name: 'Something that’s still beating',
    text: '+6% task speed and skill XP, permanently',
    note: '“It isn’t mine. Keep it going.”',
    gives: { kind: 'bonus', effects: { taskSpeed: 1.06, xp: 1.06 }, until: 'ever', most: 6 },
  },
  {
    id: 'spareDay',
    tier: 4,
    picture: 'clock',
    name: 'A day that nobody used',
    text: '24 hours of your current task, all at once',
    note: '“I was saving it.”',
    gives: { kind: 'work', minutes: 1440 },
  },
  {
    id: 'chalk',
    tier: 4,
    picture: 'attributes',
    name: 'A teacher’s last piece of chalk',
    text: 'Your lowest skill goes up 8 levels, as far as your limit allows',
    note: 'You try it on the door. It knows how to spell.',
    gives: { kind: 'levels', count: 8 },
  },
  {
    id: 'threeEggs',
    tier: 4,
    picture: 'phoenixNest',
    name: 'A nest of three',
    text: '3 eggs that are sure to have rare colours',
    note: '“They’ll want to stay together.”',
    gives: { kind: 'eggs', count: 3, rare: true },
  },
  {
    id: 'thumbprint',
    tier: 4,
    picture: 'equipment',
    name: 'Somebody’s best work',
    text: 'The best item you’re wearing becomes legendary',
    note: 'There’s no name on it anywhere, only a thumbprint.',
    gives: { kind: 'quality', to: 'legendary' },
  },
  {
    id: 'halfStory',
    tier: 4,
    picture: 'inkwell',
    name: 'Half of a story',
    text: 'Half as many folios as you can keep from one telling',
    note: 'It stops just where it was getting good.',
    gives: { kind: 'folios', share: 0.5 },
  },
  {
    id: 'pond',
    tier: 4,
    picture: 'candles',
    name: 'A candle that won’t go out',
    text: 'The Harvest ritual for 2 days, without a candle of your own',
    note: '“Tried water. Tried the pond.”',
    gives: { kind: 'ritual', id: 'harvest', hours: 48 },
  },
  {
    id: 'lamp',
    tier: 5,
    picture: 'lantern',
    name: 'A lamp that’s still burning',
    text: 'Double task speed, skill XP and everything you make, permanently. It lasts through every rewrite, and through every book',
    note: '“If somebody finds this: it was lovely here.”',
    gives: {
      kind: 'bonus',
      effects: everything(2),
      more: everything(1.5),
      until: 'ever',
      most: 3,
      isFirm: true,
    },
  },
  {
    id: 'week',
    tier: 5,
    picture: 'starWheel',
    name: 'A week that nobody used',
    text: '7 days of your current task, all at once',
    note: '“We were going to go to the sea.”',
    gives: { kind: 'work', minutes: 10_080 },
  },
  {
    id: 'hands',
    tier: 5,
    picture: 'arcaneGolem',
    name: 'Two more pairs of hands',
    text: 'Two more tasks alongside your own, both at full speed, permanently',
    note: 'They already know where everything is.',
    gives: { kind: 'hands' },
  },
  {
    id: 'newspaper',
    tier: 5,
    picture: 'moonwell',
    name: 'Something wrapped in newspaper',
    text: '2 wonders that you’re missing, from ruins you’ve found',
    note: 'The news was good that day.',
    gives: { kind: 'wonders', count: 2 },
  },
  {
    id: 'otherTelling',
    tier: 5,
    picture: 'words',
    name: 'A whole other telling',
    text: 'Twice the folios you can keep from one telling, and as many glyphs as you’ve ever earned',
    note: 'It’s in your handwriting. You don’t remember any of it.',
    gives: { kind: 'telling' },
  },
  {
    id: 'lifesWork',
    tier: 5,
    picture: 'everyKey',
    name: 'Somebody’s life’s work',
    text: 'Everything you’re wearing becomes legendary, and the best of it stays with you when you rewrite',
    note: '“I never made another. I didn’t need to.”',
    gives: { kind: 'quality', to: 'all' },
  },
  {
    id: 'flame',
    tier: 5,
    picture: 'morrowStar',
    name: 'A flame from the first morning',
    text: 'All four rituals burn without candles until you rewrite',
    note: 'Every other flame in the room leans towards it.',
    gives: { kind: 'flame' },
  },
  {
    id: 'knew',
    tier: 5,
    picture: 'secondDawn',
    name: 'Everything that somebody knew',
    text: 'Every skill rises to 5 levels above your best one, as far as your limit allows',
    note: 'You wake up knowing how to skate.',
    gives: { kind: 'allLevels', above: 5 },
  },
];

export const PRIZE_BY_ID = new Map(PRIZES.map((prize) => [prize.id, prize]));

/**
 * What the lasting prizes past their `most` are worth, one after the other. After these that prize
 * doesn't come any more, and the others in its kind of boat take its place.
 */
export const FADING = [0.9, 0.8, 0.7];
type Lasting = Extract<Gives, { kind: 'bonus' | 'space' }>;

/** How much the next one of a lasting prize counts for, or 0 if the player can't get any more. */
export function strengthOfNext(gives: Lasting, count: number): number {
  if (count < gives.most) return 1;
  return gives.kind === 'bonus' && gives.isFirm ? 0 : (FADING[count - gives.most] ?? 0);
}

/** How many full ones `count` of a lasting prize are worth. */
export function worthOf(gives: Lasting, count: number): number {
  if (count <= gives.most) return count;
  if (gives.kind === 'bonus' && gives.isFirm) return gives.most;
  return FADING.slice(0, count - gives.most).reduce((sum, each) => sum + each, gives.most);
}

/** Once the Listening Temple is finished, a boat has an answer in it once in this many days. */
export const ANSWER_DAYS = 7;

/** How likely each of these is to turn up a loose page: 150 is once in 150 times. Luck can double it. */
export const PAGE_ODDS = { wisp: 150, moment: 100, dig: 60, trip: 60 };
export type PageSource = keyof typeof PAGE_ODDS;

/** The scenes on the step, in the order that they come. The texts are in void.text.ts. */
export type VoidSceneId = 'step' | 'arden' | 'el';
export const VOID_SCENE_IDS: VoidSceneId[] = ['step', 'arden', 'el'];
/** After this chapter the player knows how long Arden has been at it. */
export const ARDEN_CHAPTER = 29;
/** Arden comes out after this many pushes in one day. */
export const ARDEN_PUSHES = 3;

/**
 * What each day of the reward week brings, on top of more task speed. The seventh is the gift of rare
 * things, with a page. Missing a day doesn't start the week again.
 */
export interface DayReward {
  name: string;
  picture: PictureId;
  gives: Extract<Gives, { kind: 'work' | 'xp' }> | 'refining' | 'gift';
}
export const DAY_REWARDS: DayReward[] = [
  {
    name: 'Materials',
    picture: 'gathering',
    gives: { kind: 'work', minutes: 15, in: 'gathering' },
  },
  { name: 'XP', picture: 'xp', gives: { kind: 'xp', minutes: 10, skills: 1 } },
  { name: 'Goods', picture: 'processing', gives: { kind: 'work', minutes: 20, in: 'processing' } },
  { name: 'XP', picture: 'xp', gives: { kind: 'xp', minutes: 10, skills: 2 } },
  { name: 'Essence', picture: 'refining', gives: 'refining' },
  { name: 'XP', picture: 'xp', gives: { kind: 'xp', minutes: 10, skills: 7 } },
  { name: 'A gift', picture: 'storage', gives: 'gift' },
];
export const REFINING_MINUTES = 25;
