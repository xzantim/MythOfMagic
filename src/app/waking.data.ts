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
  /** How many seals must be open, so that every telling has its own circles. */
  seals: number;
  cost: Amounts;
  /** What it multiplies for good. */
  effects: Partial<Effects>;
  rewardText: string;
}

/** More of the mana that the player makes by magic, and from herbs and essence. */
const mana = (factor: number): Partial<Effects> => ({ magic: factor, herbalism: factor });

/**
 * The circles in order. Each asks for about as much of its tier as a few items would cost. Two fit
 * in each of the first two tellings, and one in each telling after that. They come about halfway
 * through a telling, because the chapters behind them wait for them: see pacing.spec.ts.
 */
export const CIRCLES: Circle[] = [
  {
    name: 'Circle of Breath',
    page: 'Draw it on a floor you have swept yourself. Breathe out until it closes.',
    sign: 'When you breathe in, the air in the whole room moves towards you.',
    level: 15,
    seals: 0,
    cost: { mana: 20_000, plant3: 100, berry3: 40 },
    effects: { taskSpeed: 1.02 },
    rewardText: '+2% task speed',
  },
  {
    name: 'Circle of Shadow',
    page: 'Stand in it at noon. Leave when your shadow does.',
    sign: 'Your shadow can walk about without you, and sometimes gets up before you do.',
    level: 35,
    seals: 0,
    cost: { mana: 1e6, log5: 250, oil5: 30 },
    effects: mana(1.05),
    rewardText: '+5% mana from Magic, herbs and essence',
  },
  {
    name: 'Circle of Names',
    page: 'Write down the name of everything inside it. Do not leave out the ants.',
    sign: 'Plants, trees and stones can tell you their real names.',
    level: 42,
    seals: 1,
    cost: { mana: 3e7, plantRune5: 80, cloth5: 120 },
    effects: { xp: 1.03 },
    rewardText: '+3% skill XP',
  },
  {
    name: 'Circle of the Hearth',
    page: 'Light nothing. Wait for it to be warm.',
    sign: 'You give off warmth, and lamps light up when you walk into a room.',
    level: 76,
    seals: 1,
    cost: { mana: 3e9, bar8: 150, oil8: 70 },
    effects: { gathering: 1.03 },
    rewardText: '+3% materials gathered',
  },
  {
    name: 'Circle of Weather',
    page: 'Draw it in the open. It will rain. Ask it to stop, and mean it.',
    sign: 'The weather listens to you. If you ask the rain to stop, it does.',
    level: 78,
    seals: 2,
    cost: { mana: 6e9, stone8: 300, tincture8: 120 },
    effects: mana(1.1),
    rewardText: '+10% mana from Magic, herbs and essence',
  },
  {
    name: 'Circle of Bones',
    page: 'Lie down in it. You will be heavier when you get up, so mind the floorboards.',
    sign: 'You’re as heavy as a hill, and if you stand still for long enough, plants grow round your feet.',
    level: 100,
    seals: 3,
    cost: { mana: 3e11, metalEssence10: 200, plank10: 500 },
    effects: { taskSpeed: 1.03 },
    rewardText: '+3% task speed',
  },
  {
    name: 'Circle of Doors',
    page: 'Leave it by the side you did not come in by. There are more than two.',
    sign: 'You can be in three places at the same time.',
    level: 108,
    seals: 4,
    cost: { mana: 5e12, timber11: 1_500, bar11: 750, woodRune11: 400 },
    effects: { xp: 1.05 },
    rewardText: '+5% skill XP',
  },
  {
    name: 'Circle of Sleep',
    page: 'Give it a night of yours. It will not give it back.',
    sign: 'You never sleep any more, but everybody near you sleeps well.',
    level: 120,
    seals: 5,
    cost: { mana: 3e13, cloth12: 1_500, tonic12: 750, feyDew: 250 },
    effects: { gathering: 1.05 },
    rewardText: '+5% materials gathered',
  },
  {
    name: 'Circle of the Name',
    page: 'Write your own in the middle. This is the last time it will only be yours.',
    sign: 'Whenever somebody says your name, wherever they are, you can hear them.',
    level: 135,
    seals: 6,
    cost: { mana: 1e14, berry14: 3_000, plank14: 1_500, metalRune14: 800 },
    effects: { xp: 1.05, taskSpeed: 1.03 },
    rewardText: '+5% skill XP and +3% task speed',
  },
];

/** The lamps on the circle outside the other nine. There is one for each god in the lodge. */
export const LAMPS = 9;
/** It gives nothing but a way out, to the First Dream. It isn't one of the nine, and each book needs a new one. */
export const TENTH_CIRCLE: Circle = {
  name: 'Tenth Circle',
  page: 'Draw it round the other nine, and leave room for a gate. Count everybody first.',
  sign: 'There’s a gate on the hill now, in the tenth circle. The thing that has been pushing all this time is right outside it, and it’s waiting for you.',
  level: 0,
  seals: 0,
  cost: { oil21: 500 },
  effects: {},
  rewardText: 'You can face the First Dream in this book',
};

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

/** The gifts belong to the last telling, so all the seals must be open. */
export const GIFT_SEALS = 7;
/** The first three come from tiers that a player gets to soon, so that the last telling starts with them. */
export const GIFTS: Gift[] = [
  {
    id: 'cloth',
    name: 'Something to kneel on',
    text: 'A cloth so wide that it covers the whole hill, for you to kneel on.',
    cost: { cloth18: 6_000 },
  },
  {
    id: 'plank',
    name: 'A door with no house',
    text: 'You set it up in the middle of the field. There’s nothing behind it, but you can feel a wind blowing through the keyhole.',
    cost: { plank21: 8_000 },
  },
  {
    id: 'bar',
    name: 'A lamp with no wick',
    text: 'It takes sixty people to raise it. By evening it’s shining, although there’s nothing in it that could burn.',
    cost: { bar23: 10_000 },
  },
  {
    id: 'berry',
    name: 'A meal for a stranger',
    text: 'You lay a place on the hill and pour a glass of something good. In the morning the plate is empty and the glass has been washed.',
    cost: { berry25: 15_000, tonic25: 3_000, feyDew: 1_200 },
  },
  {
    id: 'timber',
    name: 'A fire that isn’t lit',
    text: 'You stack the wood as high as a barn. It will light by itself when the Waking begins.',
    cost: { timber25: 15_000, oil25: 3_000, amber: 1_200 },
  },
  {
    id: 'stone',
    name: 'A step up',
    text: 'A single stone step in the grass, with a word of power cut into it. You’ll stand on it to say the word.',
    cost: { stone26: 15_000, metalRune26: 3_000, roughGems: 1_200 },
  },
  {
    id: 'plantEssence',
    name: 'All that ever grew',
    text: 'All the essence of everything that grows. The ground drinks it in, and the grass on the hill turns green.',
    cost: { plantEssence26: 2_500 },
  },
  {
    id: 'woodEssence',
    name: 'All that ever stood',
    text: 'All the essence of every tree. When you pour it out, the leaves move in all nine valleys, and there isn’t any wind.',
    cost: { woodEssence27: 2_500 },
  },
  {
    id: 'metalEssence',
    name: 'All that ever lay still',
    text: 'All the essence of metal and stone. You feel the hill settle and become firm under your feet.',
    cost: { metalEssence27: 2_500 },
  },
];

/** The last step, once all the gifts are there. Every skill must be at the highest level there is. */
export const WAKING_LEVEL = 200;
export const WAKING_COST: Amounts = { mana: 1e19 };
/** What the player is like afterwards. */
export const AWAKE: { effects: Partial<Effects>; rewardText: string } = {
  effects: { ...mana(2), xp: 1.25, taskSpeed: 1.25 },
  rewardText: 'Mana from Magic, herbs and essence ×2, +25% skill XP and +25% task speed',
};

/** What the player is, by the number of circles that they have drawn. The Character screen shows it. */
export const STANDINGS: string[] = [
  'A person with a book',
  'Someone the air moves for',
  'Someone with a restless shadow',
  'A friend of the plants',
  'A source of warmth',
  'Someone the weather listens to',
  'As heavy as a hill',
  'Someone who can be in three places',
  'Someone who never sleeps',
  'Someone people lower their voices for',
];
export const AWAKE_STANDING = 'Awake, and holding up the world';
/** After one of the two best endings, in which every god lets go of the world. */
export const FREE_STANDING = 'Awake, with nothing left to hold up';

/** A small thing that the player notices between the circles. */
export interface Omen {
  /** Shows once every skill is at this level. */
  level: number;
  text: string;
}

/** From here on, the Circle of Doors can be left by a third side. Only an omen hints at it. */
export const DRAUGHT_LEVEL = 165;
export const DOORS = CIRCLES.findIndex(({ name }) => name === 'Circle of Doors');
/** From this circle on, the player never sleeps. */
export const SLEEP = CIRCLES.findIndex(({ name }) => name === 'Circle of Sleep');

export const OMENS: Omen[] = [
  {
    level: 6,
    text: 'You were laying the table, and without thinking you drew the first circle in spilt salt.',
  },
  { level: 10, text: 'The wisps have started to follow you from room to room.' },
  {
    level: 22,
    text: 'You blew out a candle on the other side of the room, and you hadn’t even stood up.',
  },
  {
    level: 28,
    text: 'The dog next door used to bark at you. Now it sits down when you walk past.',
  },
  {
    level: 45,
    text: 'You woke up in the night, saying a list of nine gifts out loud. You couldn’t remember any of them in the morning.',
  },
  {
    level: 52,
    text: 'You cut your hand on a chisel. Before the cut closed, a little light came out of it.',
  },
  {
    level: 70,
    text: 'Two people have thanked you for favours you’d only been thinking about doing.',
  },
  { level: 86, text: 'You’ve noticed that milk never goes sour in your house any more.' },
  { level: 95, text: 'A moth flew past three burning lamps so it could sit on your sleeve.' },
  {
    level: 100,
    text: 'Someone asked how old you are, and it took you a moment to remember.',
  },
  { level: 112, text: 'You looked in the mirror, and there was a soft light all round you.' },
  {
    level: 118,
    text: 'Someone has left a bowl of apples on your doorstep. The note says “For the lamp person”, in a child’s handwriting.',
  },
  {
    level: 130,
    text: 'You leaned on the table, and your hand went straight through the wood. It didn’t hurt, and the table is fine.',
  },
  { level: 135, text: 'When you laughed out loud today, a wind got up in the next valley.' },
  {
    level: 145,
    text: 'A cobbler forty miles away was wondering whether to write to you, and you heard him think it.',
  },
  {
    level: 150,
    text: 'You counted all the stars last night. You counted them again before it got light, and there was one fewer.',
  },
  {
    level: 158,
    text: 'You went out this morning and noticed on the path that you’d never opened the door.',
  },
  {
    level: 163,
    text: 'People in the market lower their voices when you come near. You can hear every word all the same.',
  },
  {
    level: DRAUGHT_LEVEL,
    text: 'Your book was lying open on the table, and a cold wind was blowing out of the drawing of the seventh circle.',
  },
  {
    level: 167,
    text: 'The sun was shining today, and you had no shadow at all. It came back at supper time.',
  },
  {
    level: 174,
    text: 'You tried to remember your childhood, and you remembered the hills being made instead.',
  },
  {
    level: 178,
    text: 'A farmer in the next valley was hoping for rain. It started before you’d finished thinking about it.',
  },
  {
    level: 180,
    text: 'You laid the table for supper without thinking about it. When you looked, you’d put out nine plates.',
  },
  {
    level: 183,
    text: 'You’ve noticed you breathe in time with the ground under your feet.',
  },
  {
    level: 187,
    text: 'All the lamps in your house went dim at the same moment tonight. You held out your hand, and they got bright again.',
  },
  {
    level: 194,
    text: 'You know what every family in the nine valleys is having for supper, without having to ask.',
  },
];
