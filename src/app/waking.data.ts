import { Amounts } from './game.data';
import { Effects } from './paths.data';

/**
 * The Waking: the great ritual in the player's book, and the goal of the whole game. It takes nine
 * circles, then nine gifts, and then one word. All of it stays when the player rewrites the myth.
 * It has nothing to do with the short rituals that burn a candle. Those are in rituals.data.ts.
 */
export interface Circle {
  name: string;
  /** What the book says about it, once the player can read that far. */
  page: string;
  /** What is different about the player from then on. */
  sign: string;
  /** Every skill must be at least this level. */
  level: number;
  cost: Amounts;
  /** What it multiplies for good. */
  effects: Partial<Effects>;
  rewardText: string;
}

/** More of the mana that the player makes by magic, and from herbs and essence. */
const mana = (factor: number): Partial<Effects> => ({ magic: factor, herbalism: factor });

/**
 * The circles in order. Each asks for about as much of its tier as a few items would cost. Two fit
 * in each of the first two tellings, and one in each telling after that.
 */
export const CIRCLES: Circle[] = [
  {
    name: 'Circle of Breath',
    page: 'Draw it on a floor you have swept yourself. Breathe out until it closes.',
    sign: 'The air in a room waits for you to breathe in first.',
    level: 15,
    cost: { mana: 20_000, plant3: 100, berry3: 40 },
    effects: { taskSpeed: 1.02 },
    rewardText: '+2% task speed',
  },
  {
    name: 'Circle of Shadow',
    page: 'Stand in it at noon. Leave when your shadow does.',
    sign: 'Your shadow gets up a little before you do.',
    level: 35,
    cost: { mana: 1e6, log5: 250, oil5: 30 },
    effects: mana(1.05),
    rewardText: '+5% mana from Magic, herbs and essence',
  },
  {
    name: 'Circle of Names',
    page: 'Write down the name of everything inside it. Do not leave out the ants.',
    sign: 'Plants tell you what they’re called, and some of them are touchy about it.',
    level: 60,
    cost: { mana: 1e9, plantRune7: 80, cloth7: 120 },
    effects: { xp: 1.03 },
    rewardText: '+3% skill XP',
  },
  {
    name: 'Circle of the Hearth',
    page: 'Light nothing. Wait for it to be warm.',
    sign: 'Lamps come on when you walk in. You haven’t been cold since Tuesday.',
    level: 80,
    cost: { mana: 5e9, bar8: 250, oil8: 120 },
    effects: { gathering: 1.03 },
    rewardText: '+3% materials gathered',
  },
  {
    name: 'Circle of Weather',
    page: 'Draw it in the open. It will rain. Ask it to stop, and mean it.',
    sign: 'The rain asks first.',
    level: 105,
    cost: { mana: 1e12, stone11: 600, tincture11: 250 },
    effects: mana(1.1),
    rewardText: '+10% mana from Magic, herbs and essence',
  },
  {
    name: 'Circle of Bones',
    page: 'Lie down in it. You will be heavier when you get up, so mind the floorboards.',
    sign: 'Where you stand for long enough, things grow.',
    level: 125,
    cost: { mana: 1e14, metalEssence12: 400, plank13: 1_000 },
    effects: { taskSpeed: 1.03 },
    rewardText: '+3% task speed',
  },
  {
    name: 'Circle of Doors',
    page: 'Leave it by the side you did not come in by. There are more than two.',
    sign: 'You were seen in three valleys at the same hour. You were good company in all of them.',
    level: 140,
    cost: { mana: 2e15, timber15: 3_000, bar15: 1_500, woodRune15: 800 },
    effects: { xp: 1.05 },
    rewardText: '+5% skill XP',
  },
  {
    name: 'Circle of Sleep',
    page: 'Give it a night of yours. It will not give it back.',
    sign: 'You don’t sleep any more. Everyone else has started sleeping very well.',
    level: 155,
    cost: { mana: 2e16, cloth18: 3_000, tonic18: 1_500, feyDew: 500 },
    effects: { gathering: 1.05 },
    rewardText: '+5% materials gathered',
  },
  {
    name: 'Circle of the Name',
    page: 'Write your own in the middle. This is the last time it will only be yours.',
    sign: 'When people say your name, they feel you turn round to listen. You do.',
    level: 170,
    cost: { mana: 2e17, berry21: 8_000, plank21: 4_000, metalRune21: 2_500 },
    effects: { xp: 1.05, taskSpeed: 1.03 },
    rewardText: '+5% skill XP and +3% task speed',
  },
];

/** Something that the finished circles ask for. The player gives each one whole, in any order. */
export interface Gift {
  id: string;
  name: string;
  /** What happens to it. */
  text: string;
  cost: Amounts;
}

/** What each gift multiplies for good, whichever it is. */
export const GIFT_EFFECTS: Partial<Effects> = { xp: 1.03 };
export const GIFT_REWARD_TEXT = '+3% skill XP';

/** They ask for the last four tiers, so that each of those has something to make. */
export const GIFTS: Gift[] = [
  {
    id: 'cloth',
    name: 'Something to kneel on',
    text: 'It covers the hill, and there’s some left over for the next hill.',
    cost: { cloth24: 40_000 },
  },
  {
    id: 'plank',
    name: 'A door with no house',
    text: 'You hang it in the middle of the field. There’s a draught under it already.',
    cost: { plank24: 40_000 },
  },
  {
    id: 'bar',
    name: 'A lamp with no wick',
    text: 'It takes sixty people to raise. By evening it’s giving light anyway.',
    cost: { bar24: 40_000 },
  },
  {
    id: 'berry',
    name: 'A meal for a stranger',
    text: 'You set a place, with a glass of something. In the morning somebody has done the washing-up.',
    cost: { berry25: 50_000, tonic25: 10_000, feyDew: 4_000 },
  },
  {
    id: 'timber',
    name: 'A fire that isn’t lit',
    text: 'You stack it as high as a barn. The birds won’t land on it, out of politeness.',
    cost: { timber25: 50_000, oil25: 10_000, amber: 4_000 },
  },
  {
    id: 'stone',
    name: 'A step up',
    text: 'One stair, on its own, in the grass, with a word cut into it. It’s very hard not to step on it.',
    cost: { stone26: 50_000, metalRune26: 10_000, roughGems: 4_000 },
  },
  {
    id: 'plantEssence',
    name: 'All that ever grew',
    text: 'The ground drinks it and lets out a breath.',
    cost: { plantEssence26: 8_000 },
  },
  {
    id: 'woodEssence',
    name: 'All that ever stood',
    text: 'Every tree in nine valleys turns its leaves over at once.',
    cost: { woodEssence27: 8_000 },
  },
  {
    id: 'metalEssence',
    name: 'All that ever lay still',
    text: 'The hill shuffles over to make room, as you would on a bench.',
    cost: { metalEssence27: 8_000 },
  },
];

/** The last step, once all the gifts are there. Every skill must be at the highest level there is. */
export const WAKING_LEVEL = 200;
export const WAKING_COST: Amounts = { mana: 1e20 };
/** What the player is like afterwards. */
export const AWAKE: { effects: Partial<Effects>; rewardText: string } = {
  effects: { ...mana(2), xp: 1.25, taskSpeed: 1.25 },
  rewardText: 'Mana from Magic, herbs and essence ×2, +25% skill XP and +25% task speed',
};

/** What the player sees while performing the Waking, one part at a time. */
export const WAKING_SCENE: string[] = [
  'The nine circles light, the widest first. You’d expected heat. It’s more like the moment in a dark house when you find the wall.',
  'Everything you’ve given goes in, and none of it makes a sound. Down in the valleys people have come out onto their steps with their coats over their nightshirts. Nobody told them to. Up here Arden has hold of Nell’s sleeve, and Linnet is keeping your place in the book with her thumb.',
  'The one who did this before you is very tired. You can feel that now. They’ve held the whole world up by its corners since the first morning, and they’ve been nodding off for an age. Every wisp you ever followed was one of their dreams.',
  '“I can take it from here,” you say.',
  'It’s a light thing in the end, the world. It weighs about as much as a sleeping cat, and it settles in the same way.',
  'There’s a word to say. You’ve been afraid for weeks that you’d get it wrong, but it’s only your name, and you’ve had plenty of practice.',
  'All the lamps in the nine valleys say it back.',
  'You open your eyes. There are a great many of them.',
];

/** The part of the scene that ends with the player saying their name, counted from 0. */
export const NAME_PART = 5;

/** What the player is, by the number of circles that they have drawn. The Character screen shows it. */
export const STANDINGS: string[] = [
  'A person with a book',
  'A person the air makes room for',
  'A person with an early shadow',
  'On speaking terms with the plants',
  'Warm to stand beside',
  'Consulted by the weather',
  'A bit more solid than the hill',
  'In several places, on a good day',
  'Always awake',
  'Very nearly not a person',
];
export const AWAKE_STANDING = 'Awake, and holding up the world';

/** A small thing that the player notices between the circles. */
export interface Omen {
  /** Shows once every skill is at this level. */
  level: number;
  text: string;
}

/** From here on, the Circle of Doors can be left by a third side. Only an omen hints at it. */
export const DRAUGHT_LEVEL = 165;
export const DOORS = CIRCLES.findIndex(({ name }) => name === 'Circle of Doors');

export const OMENS: Omen[] = [
  { level: 6, text: 'You catch yourself drawing the first circle in spilt salt.' },
  { level: 10, text: 'The wisps settle wherever you’re about to look.' },
  {
    level: 22,
    text: 'You blew out a candle from across the room. You were only thinking about bed.',
  },
  { level: 28, text: 'The dog next door used to bark at you. It sits down now.' },
  {
    level: 45,
    text: 'You woke up reciting a list of nine gifts. You couldn’t say what any of them were.',
  },
  { level: 52, text: 'A cut on your hand let out a little light before it closed.' },
  { level: 70, text: 'Two people have thanked you for things you’d only been meaning to do.' },
  { level: 86, text: 'Milk doesn’t go off in your house. It hasn’t for some time.' },
  { level: 95, text: 'A moth flew past three lamps to get to you.' },
  {
    level: 100,
    text: 'Someone asked how old you are, and you had to look at the hill to work it out.',
  },
  { level: 112, text: 'Your reflection was looking at something behind you. It seemed pleased.' },
  {
    level: 118,
    text: 'There’s a bowl of apples on your step. A child says it’s “for the lamp person”.',
  },
  { level: 130, text: 'You put your hand through the table by mistake, and apologised to it.' },
  { level: 135, text: 'When you laugh, it’s windy in the next valley.' },
  {
    level: 145,
    text: 'A cobbler forty miles away was thinking about you, and you heard. It was about boots.',
  },
  { level: 150, text: 'You’ve counted the stars twice now and got the same number.' },
  { level: 158, text: 'You left the house without opening the door. You went back and opened it.' },
  {
    level: 163,
    text: 'In the market they lower their voices as you pass. You can hear them anyway.',
  },
  {
    level: DRAUGHT_LEVEL,
    text: 'There’s a draught in the book. It’s coming from one of your circles.',
  },
  { level: 167, text: 'You no longer cast a shadow. It’s about somewhere, and seems happy.' },
  { level: 174, text: 'You tried to remember being small. You remembered the sea instead.' },
  { level: 178, text: 'A stranger prayed for rain. You’d done it before you’d thought about it.' },
  {
    level: 183,
    text: 'The world breathes out at night. You’ve started breathing along.',
  },
  {
    level: 187,
    text: 'You can feel its whole weight now, just out of reach. Whoever’s holding it is losing their grip.',
  },
  {
    level: 194,
    text: 'You know what everyone in nine valleys is having for supper. You’re trying not to have opinions.',
  },
];
