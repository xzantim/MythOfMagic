import type { AttributeId } from './attributes.data';
import type { PictureId } from './pictures.data';
import type { RuinId } from './archaeology.data';
import type { FamiliarId } from './familiars.data';
import { FLOORS_PER_BOSS, FLOORS_PER_START } from './delve.data';

/**
 * The spells, the monsters and the numbers of a fight on the Long Stair. The browser only fetches these
 * once the player opens the Stair, so nothing that the game needs from the start may import them.
 */

// --- Spells --------------------------------------------------------------------------------------

export type SpellType = 'light' | 'ember' | 'rain' | 'thorn' | 'stone' | 'name';
export const TYPE_NAMES: Record<SpellType, string> = {
  light: 'Light',
  ember: 'Ember',
  rain: 'Rain',
  thorn: 'Thorn',
  stone: 'Stone',
  name: 'Name',
};

/** Saves hold the ids, so don't change those. */
export type CombatSpellId =
  | 'spark'
  | 'pebble'
  | 'ward'
  | 'cinder'
  | 'snare'
  | 'bramble'
  | 'secondWind'
  | 'coldDrop'
  | 'steady'
  | 'callIt'
  | StrongId;
/** The strong ones aren't on any wall. Each has a way of its own to learn it. */
export type StrongId = 'noon' | 'kiln' | 'pour' | 'hedge' | 'hill' | 'wholeName';

export interface CombatSpell {
  id: CombatSpellId;
  name: string;
  picture: PictureId;
  /** What it does, short enough for a small button. */
  text: string;
  /** Spells with a type hurt. The others help the player. */
  type?: SpellType;
  /** The floor that the player has to clear to learn it. The strong ones have a clue instead. */
  floor?: number;
  clue?: string;
  /** What it takes from a monster, next to an ordinary attack. */
  force?: number;
  stamina: number;
  /** The seconds before the player can cast it again. */
  wait: number;
}

const attack = (
  id: CombatSpellId,
  name: string,
  type: SpellType,
  picture: PictureId,
  floor: number,
): CombatSpell => ({
  id,
  name,
  type,
  picture,
  floor,
  text: TYPE_NAMES[type],
  stamina: 6,
  wait: 6,
});

const strong = (
  id: StrongId,
  name: string,
  type: SpellType,
  picture: PictureId,
  clue: string,
  floor?: number,
): CombatSpell => ({
  id,
  name,
  type,
  picture,
  floor,
  clue,
  force: 2.6,
  text: `Strong ${TYPE_NAMES[type]}`,
  stamina: 14,
  wait: 15,
});

// prettier-ignore
export const COMBAT_SPELLS: CombatSpell[] = [
  attack('spark', 'Spark', 'light', 'candles', 0),
  attack('pebble', 'Pebble', 'stone', 'stone1', 0),
  { id: 'ward', name: 'Ward', picture: 'woodRune1', text: 'Stops a heavy blow', floor: 0, stamina: 5, wait: 7 },
  attack('cinder', 'Cinder', 'ember', 'metalEssence1', 1),
  { id: 'snare', name: 'Snare', picture: 'cloth1', text: 'Stops a quick blow', floor: 2, stamina: 5, wait: 9 },
  attack('bramble', 'Bramble', 'thorn', 'berry1', 3),
  { id: 'secondWind', name: 'Second wind', picture: 'tonic1', text: 'Gives you health', floor: 4, stamina: 14, wait: 25 },
  attack('coldDrop', 'Cold drop', 'rain', 'feyDew', 5),
  { id: 'steady', name: 'Steady', picture: 'plantRune1', text: 'Stops fear', floor: 6, stamina: 4, wait: 9 },
  attack('callIt', 'Call it by name', 'name', 'words', 8),
  strong('noon', 'Noon', 'light', 'amber', 'You’ll know it once you’ve drawn your second circle.'),
  strong('kiln', 'Kiln breath', 'ember', 'metalEssence4', 'She wrote it down on floor 10.', 10),
  strong('pour', 'Ask it to pour', 'rain', 'mana', 'She wrote it down on floor 20.', 20),
  strong('hedge', 'Old hedge', 'thorn', 'plantEssence6', 'You’ll find it in the wiped-out writing, from floor 12.'),
  strong('hill', 'Lie down, hill', 'stone', 'stone6', 'You’ll find it in the wiped-out writing, from floor 12.'),
  strong('wholeName', 'Its whole name', 'name', 'inkwell', 'Learn what works well and what works badly on five monsters.'),
];
/** How many spells the player can take along. */
export const SPELL_PLACES = 4;

/**
 * Two spells that she wiped off the wall again. The player finds the runes by trying, as in the spell book,
 * and those rows mean nothing there.
 */
export const WIPED: { id: StrongId; runes: string }[] = [
  { id: 'hedge', runes: 'PWPM' },
  { id: 'hill', runes: 'MMWW' },
];
export const WIPED_FLOOR = 12;
/** So many monsters have to be fully known for Its whole name. */
export const NAMES_NEEDED = 5;

// --- Monsters ------------------------------------------------------------------------------------

/** What a monster can do. It shows which one is coming, and each has its own answer. */
export type Move = 'heavy' | 'quick' | 'fear' | 'mending';

/** Saves hold these ids too. */
export type MonsterId =
  | 'crab'
  | 'drip'
  | 'eel'
  | 'hound'
  | 'echo'
  | 'chain'
  | 'knight'
  | 'boar'
  | 'brooms'
  | 'target'
  | 'ogre'
  | 'sergeant'
  | 'ghost'
  | 'bat'
  | 'jar'
  | 'cheese'
  | 'butler'
  | 'cupboard'
  | 'frames'
  | 'portrait'
  | 'thief'
  | 'velvet'
  | 'marble'
  | 'lady'
  | 'horse'
  | 'scaffold'
  | 'hare'
  | 'stitch'
  | 'notyet'
  | 'onemore';

export interface Monster {
  id: MonsterId;
  name: string;
  weak: SpellType;
  resists: SpellType;
  /** What it does, in this order, over and over. */
  moves: Move[];
  /** The seconds between two of them. */
  every: number;
  /** The first floor that it's on. */
  floor: number;
  isBoss?: boolean;
}

const monster = (
  id: MonsterId,
  name: string,
  weak: SpellType,
  resists: SpellType,
  moves: string,
  every: number,
  floor: number,
): Monster => {
  const names: Record<string, Move> = { h: 'heavy', q: 'quick', f: 'fear', m: 'mending' };
  const isBoss = floor % FLOORS_PER_BOSS === 0;
  return {
    id,
    name,
    weak,
    resists,
    moves: [...moves].map((each) => names[each]),
    every,
    floor,
    isBoss,
  };
};

/** Each type of spell is what five of them are weak to. The moves are heavy, quick, fear and mending. */
// prettier-ignore
export const MONSTERS: Monster[] = [
  monster('crab', 'Bucket Crab', 'stone', 'thorn', 'h', 9, 1),
  monster('drip', 'Drip', 'ember', 'rain', 'qh', 8, 1),
  monster('eel', 'Rope Eel', 'thorn', 'stone', 'qqh', 7, 2),
  monster('hound', 'Moss Hound', 'ember', 'thorn', 'hm', 9, 3),
  monster('echo', 'Echo', 'name', 'light', 'fq', 8, 4),
  monster('chain', 'The Long Chain', 'rain', 'ember', 'hqhm', 9, 10),
  monster('knight', 'Straw Knight', 'ember', 'light', 'hq', 8, 11),
  monster('boar', 'Chalk Boar', 'rain', 'stone', 'hh', 9, 11),
  monster('brooms', 'Broom Swarm', 'ember', 'name', 'qqq', 7, 12),
  monster('target', 'Target With Legs', 'thorn', 'rain', 'qh', 8, 13),
  monster('ogre', 'Sandbag Ogre', 'thorn', 'ember', 'hhm', 10, 14),
  monster('sergeant', 'The Drill Sergeant', 'name', 'stone', 'fhqh', 9, 20),
  monster('ghost', 'Salt Ghost', 'rain', 'light', 'fq', 8, 21),
  monster('bat', 'Hook Bat', 'light', 'thorn', 'qqf', 7, 21),
  monster('jar', 'Jar of Teeth', 'stone', 'ember', 'qh', 8, 22),
  monster('cheese', 'Cheese Golem', 'ember', 'rain', 'hm', 10, 23),
  monster('butler', 'Moth Butler', 'light', 'name', 'qfm', 8, 24),
  monster('cupboard', 'The Locked Cupboard', 'stone', 'thorn', 'hfhm', 9, 30),
  monster('frames', 'Frame Spider', 'light', 'stone', 'qqh', 7, 31),
  monster('portrait', 'Portrait', 'name', 'ember', 'fqf', 8, 31),
  monster('thief', 'Candle Thief', 'rain', 'thorn', 'qmq', 7, 32),
  monster('velvet', 'Velvet Snake', 'thorn', 'name', 'qh', 8, 33),
  monster('marble', 'Marble Dog', 'stone', 'light', 'hhq', 9, 34),
  monster('lady', 'The Lady With No Face', 'light', 'rain', 'fqhm', 9, 40),
  monster('horse', 'Half a Horse', 'name', 'thorn', 'hq', 8, 41),
  monster('scaffold', 'Scaffold Giant', 'stone', 'rain', 'hhm', 10, 41),
  monster('hare', 'Ink Hare', 'rain', 'light', 'qqf', 7, 42),
  monster('stitch', 'Loose Stitch', 'thorn', 'stone', 'qmh', 8, 43),
  monster('notyet', 'Not Yet', 'light', 'ember', 'ffq', 8, 44),
  monster('onemore', 'One More', 'name', 'thorn', 'hfqm', 9, 50),
];

/** What each ten floors look like. After the last one they come round again, with older monsters. */
export const PLACES: { name: string; scene: RuinId; sky: string }[] = [
  { name: 'The Wet Steps', scene: 'cistern', sky: '#2b3560' },
  { name: 'The Practice Yard', scene: 'hall', sky: '#5a4a3a' },
  { name: 'The Cold Larder', scene: 'barrow', sky: '#2c4a5c' },
  { name: 'The Unlit Gallery', scene: 'archive', sky: '#4a2f4c' },
  { name: 'The Unfinished', scene: 'workshop', sky: '#3c4048' },
];
export const FLOORS_PER_ROUND = PLACES.length * FLOORS_PER_BOSS;
export const placeOf = (floor: number) =>
  PLACES[Math.floor((floor - 1) / FLOORS_PER_BOSS) % PLACES.length];
/** How many times the player has been through all the places before this floor. */
export const roundOf = (floor: number): number => Math.floor((floor - 1) / FLOORS_PER_ROUND);

/** Who can be on a floor: those of its place that the player gets to that far down. */
export function monstersOn(floor: number, rank: Rank): Monster[] {
  const inRound = ((floor - 1) % FLOORS_PER_ROUND) + 1;
  const first = Math.floor((inRound - 1) / FLOORS_PER_BOSS) * FLOORS_PER_BOSS + 1;
  const last = roundOf(floor) > 0 ? first + FLOORS_PER_BOSS - 1 : inRound;
  return MONSTERS.filter(
    (each) => !!each.isBoss === (rank === 'boss') && each.floor >= first && each.floor <= last,
  );
}

/** What the monsters look like each time round. After the last of these, the colours start again. */
export interface Variant {
  name: string;
  /** The colour that is mixed in, and how much of it. */
  colour: string;
  share: number;
  glow?: boolean;
}
export const VARIANTS: Variant[] = [
  { name: '', colour: '#000000', share: 0 },
  { name: 'Old', colour: '#231c3a', share: 0.45 },
  { name: 'Lamplit', colour: '#ffc24a', share: 0.6, glow: true },
  { name: 'Moonstruck', colour: '#a9c4ff', share: 0.65, glow: true },
];
export const variantOf = (floor: number): Variant => VARIANTS[roundOf(floor) % VARIANTS.length];

/** From the second time round, some monsters have something extra. */
export type Quirk = 'armoured' | 'hasty' | 'twinned';
export const QUIRKS: Record<Quirk, { name: string; text: string }> = {
  armoured: { name: 'armoured', text: 'It’s hard to hurt without a spell.' },
  hasty: { name: 'hasty', text: 'It moves more often.' },
  twinned: { name: 'twinned', text: 'There’s another one behind it.' },
};
export const QUIRK_CHANCE = 0.35;
export const ARMOUR = 0.4;
export const HASTE = 0.75;
/** What each of two twins has of the life of one. */
export const TWIN_LIFE = 0.6;

/** A monster that is so much weaker than the player's hands may not want to fight. */
export const SCARED_RATIO = 1.5;
export const SCARED_CHANCE = 0.25;

/** How often the player beats something before they know its weakness by heart. Wits helps. */
export const beatenToKnow = (wits: number): number => Math.max(3, Math.round(10 - wits / 10));

/** The larger kinds have more life, and hit a little harder. */
export type Rank = 'usual' | 'large' | 'boss';
export const RANKS: Record<Rank, { life: number; force: number }> = {
  usual: { life: 1, force: 1 },
  large: { life: 1.6, force: 1.1 },
  boss: { life: 2.2, force: 1.1 },
};

/** Who waits on a floor, in order. */
export function ranksOn(floor: number): Rank[] {
  if (floor % FLOORS_PER_BOSS === 0) return ['boss'];
  return floor % FLOORS_PER_START === 0 ? ['usual', 'large'] : ['usual', 'usual', 'usual'];
}

/** From the second ten floors on, every fifth floor has a rule of its own, and more lampblack. */
export type TwistId = 'dry' | 'dark' | 'crowd' | 'rush' | 'soft';
export interface Twist {
  id: TwistId;
  name: string;
  text: string;
  /** What it multiplies the lampblack by. */
  worth: number;
}
export const TWISTS: Twist[] = [
  { id: 'dry', name: 'Nothing to drink', text: 'You can’t use any bottles here.', worth: 1.5 },
  {
    id: 'dark',
    name: 'The lamp’s gone out',
    text: 'You can’t see which spells work well, so you’ll have to remember.',
    worth: 1.5,
  },
  { id: 'crowd', name: 'Four in a row', text: 'There’s one more monster than usual.', worth: 1.75 },
  { id: 'rush', name: 'In a hurry', text: 'Everything here attacks more often.', worth: 2 },
  {
    id: 'soft',
    name: 'Soft hands',
    text: 'Without a spell, you hardly do any damage.',
    worth: 2,
  },
];
export const FIRST_TWIST = 13;
export const FLOORS_PER_TWIST = 5;
export function twistOn(floor: number): Twist | null {
  const at = (floor - FIRST_TWIST) / FLOORS_PER_TWIST;
  return at >= 0 && Number.isInteger(at) ? TWISTS[at % TWISTS.length] : null;
}
/** What is left of the player's own blows on a floor with soft hands. */
export const SOFT_HANDS = 0.35;

/** Lampblack for playing well: for each move that the player stops, up to a limit, and for not being hit. */
export const STOP_PRAISE = 0.1;
export const MOST_STOP_PRAISE = 0.6;
export const CLEAN_PRAISE = 0.5;

/** How strong the monsters on a floor are. It never stops growing. */
export const floorStrength = (floor: number): number => (14 + 1.6 * floor) * 1.002 ** floor;

// --- A fight -------------------------------------------------------------------------------------

/** What the player's own strength starts at, before attributes and equipment. */
export const BASE_POWER = 10;
/** The share of the power that comes from one attribute, and not from all five. */
export const MAIN_SHARE = 0.6;
/** How long it takes to beat a monster that is just as strong, without a single spell, in seconds. */
export const BARE_SECONDS = 40;
/** What an attack takes from a monster that is just as strong as the player. */
export const SPELL_HIT = 0.1;
export const WEAK_FACTOR = 1.5;
export const RESIST_FACTOR = 0.6;
/** The right type leaves a monster off balance for so long. Then everything hurts it more. */
export const OPEN_SECONDS = 3;
export const OPEN_FACTOR = 1.25;

/** How long before a move the monster shows it. */
export const SIGN_SECONDS = 3;
/** The same for a player who wants more time to think. It costs them nothing. */
export const SLOW_SIGN_SECONDS = 5;
/** What a ward leaves of a quick blow. It stays up for as long as a sign lasts. */
export const WARD_QUICK = 0.5;
/** What a blow takes, as a share of the monster's strength. */
export const HEAVY = 0.5;
export const QUICK = 0.32;
/** Fear takes this share of the player's stamina, without any Will. */
export const FEAR = 0.4;
export const FEAR_WILL = 40;
/** How much of its life a monster gets back if nobody interrupts it. */
export const MENDS = 0.15;
/** How much of their health Second wind gives the player. */
export const WIND = 0.2;

/** The shortest time between two spells of any kind. */
export const SPELL_PAUSE = 0.8;
/** The stamina that comes back each second, and what a point of Will adds. */
export const STAMINA_BACK = 1.5;
export const STAMINA_WILL = 0.03;
/** Waits are half as long as usual at twice this much Grace, and so on. */
export const GRACE_WAIT = 150;
export const GRACE_DODGE = 400;
export const MOST_DODGE = 0.2;

/** What the player gets back on the stairs after a floor. */
export const FLOOR_HEALTH = 0.08;
export const FLOOR_STAMINA = 0.35;

/** The share of their health that a player has left after losing. */
export const LOST_HEALTH = 0.25;

/** One bottle of each kind for each time that the player goes down. */
export const BOTTLE_HEALTH = 0.35;
export const BOTTLE_STAMINA = 0.6;
export const BOTTLE_FORCE = 1.3;
export const BOTTLE_SECONDS = 30;

/** What the familiar that travels with the player does here. */
export type Trick =
  | { kind: 'type'; type: SpellType }
  | { kind: 'thorns' | 'drops' | 'sign' | 'snare' | 'dodge' | 'rest' | 'weakness' | 'hands' }
  | { kind: 'waits' | 'bottles' | 'lamp' };
// prettier-ignore
export const TRICKS: Record<FamiliarId, { trick: Trick; text: string }> = {
  hedgehog: { trick: { kind: 'thorns' }, text: 'Anything that hits you gets hurt too.' },
  squirrel: { trick: { kind: 'drops' }, text: 'Finds a quarter more materials.' },
  bat: { trick: { kind: 'sign' }, text: 'Hears what’s coming a second earlier.' },
  salamander: { trick: { kind: 'type', type: 'ember' }, text: 'Makes your Ember spells 15% stronger.' },
  spider: { trick: { kind: 'snare' }, text: 'You can cast Snare again 30% sooner.' },
  moth: { trick: { kind: 'type', type: 'light' }, text: 'Makes your Light spells 15% stronger.' },
  cat: { trick: { kind: 'dodge' }, text: 'You dodge a little more often.' },
  stag: { trick: { kind: 'rest' }, text: 'You get more of your health back on the stairs.' },
  owl: { trick: { kind: 'weakness' }, text: 'Tells you what each monster is weak to.' },
  dragon: { trick: { kind: 'hands' }, text: 'You hit 15% harder.' },
  snake: { trick: { kind: 'type', type: 'rain' }, text: 'Makes your Rain spells 15% stronger.' },
  bee: { trick: { kind: 'waits' }, text: 'You can cast again 8% sooner.' },
  toad: { trick: { kind: 'bottles' }, text: 'Your bottles are 30% stronger.' },
  badger: { trick: { kind: 'type', type: 'stone' }, text: 'Makes your Stone spells 15% stronger.' },
  beetle: { trick: { kind: 'lamp' }, text: 'Knows the way, so you find a quarter more lampblack.' },
};
export const TRICK = {
  type: 1.15,
  thorns: 0.06,
  drops: 1.25,
  sign: 1,
  snare: 0.7,
  dodge: 0.06,
  rest: 0.08,
  hands: 1.15,
  waits: 0.92,
  bottles: 1.3,
  lamp: 1.25,
};
/** The share of their health that nettle tea from the garden gives the player after each floor. */
export const TEA = 0.06;

/** When the player lets the fight go on by itself, one sign in this many is missed. */
export const AUTO_MISSES = 2;
/** And the spells that it casts are this strong, because nobody aims them. Whoever plays gets further. */
export const AUTO_FORCE = 0.7;
/** How long the player waits on the stairs then, and how fast a floor goes that they know. */
export const AUTO_STAIRS = 3;
export const AUTO_SPEED = 2;

/** What a fight teaches, in seconds of training. */
export const LESSONS: Record<AttributeId, number> = {
  might: 15, // for each monster
  grit: 10, // for each blow that a ward stops
  wits: 5, // for each spell of the right type
  will: 10, // for each fear or mending that the player stops
  grace: 10, // for each quick blow that a snare stops
};
