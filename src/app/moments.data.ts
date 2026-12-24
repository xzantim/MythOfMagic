import type { RuinId } from './archaeology.data';
import type { FamiliarId } from './familiars.data';
import { SkillId } from './game.data';

/**
 * What a choice gives. 'learn' teaches the familiar that the moment is about. Everything but a lead is worth some seconds of the work that the player is
 * doing, so it stays worth a tap for the whole game. Luck means either a lot of goods or nothing.
 */
export type MomentReward = 'goods' | 'xp' | 'rare' | 'mana' | 'luck' | 'lead' | 'learn';

export interface MomentChoice {
  name: string;
  reward: MomentReward;
  /** What happens then. */
  text: string;
  /** What happens instead when luck lets the player down. */
  badLuck?: string;
}

/** Something small that happens while the player works, with two ways to deal with it. */
export interface Moment {
  id: string;
  /** The work that it happens in. One about a familiar or a ruin fits any work. */
  skill?: SkillId;
  /** Only happens while this familiar travels with the player. */
  familiar?: FamiliarId;
  /** Only happens to a player who dug here last. */
  ruin?: RuinId;
  title: string;
  text: string;
  choices: [MomentChoice, MomentChoice];
}

/** The first one comes soon, so that a new player knows about them. */
export const FIRST_MOMENT_SECONDS = 3 * 60;
/** The next one comes after a time between these two. Only time with the game open counts. */
export const SHORTEST_CALM = 4 * 60;
export const LONGEST_CALM = 8 * 60;

/** How many seconds of work each kind of reward is worth. */
export const MOMENT_SECONDS = {
  goods: 60,
  xp: 60,
  rare: 120,
  mana: 120,
  luck: 140,
  learn: 20 * 60,
};
/** How often it is about the player's familiar or their last ruin, instead of their work. */
export const NEAR_SHARE = 0.35;
/** How often a gamble works. */
export const MOMENT_LUCK = 0.5;

export const MOMENTS: Moment[] = [
  {
    id: 'hare',
    skill: 'foraging',
    title: 'A hare in the patch',
    text: 'There’s a hare sitting in the middle of your patch, eating the best of it. It looks at you as if you were the one intruding.',
    choices: [
      {
        name: 'Let it eat',
        reward: 'xp',
        text: 'You watch which stems it goes for. It knows more about this than you do.',
      },
      {
        name: 'Shoo it off',
        reward: 'goods',
        text: 'It leaves in its own time, and you get what’s left. That’s still an armful.',
      },
    ],
  },
  {
    id: 'garden',
    skill: 'foraging',
    title: 'A straight line',
    text: 'Behind the brambles everything grows in a row, along a line of flat stones. This was a garden once.',
    choices: [
      {
        name: 'Pick the row',
        reward: 'goods',
        text: 'Whoever planted this knew what they were doing. You leave a few for seed, as they’d have wanted.',
      },
      {
        name: 'Lift a stone',
        reward: 'lead',
        text: 'It’s a doorstep. You mark the place on your map.',
      },
    ],
  },
  {
    id: 'dew',
    skill: 'foraging',
    title: 'Late dew',
    text: 'It’s long past noon, and one side of the hill is still wet with dew. It’s glowing slightly.',
    choices: [
      {
        name: 'Collect the dew',
        reward: 'rare',
        text: 'You go from leaf to leaf with a thimble. It takes the rest of the afternoon.',
      },
      {
        name: 'Pick on the wet side',
        reward: 'goods',
        text: 'Everything here has grown twice as big. Your socks are soaked.',
      },
    ],
  },
  {
    id: 'creak',
    skill: 'woodcutting',
    title: 'It creaked first',
    text: 'You haven’t touched this tree yet, and it’s creaking already.',
    choices: [
      {
        name: 'Ask what’s wrong',
        reward: 'xp',
        text: 'There’s an old wind stuck in the fork. You let it out, and the tree shows you where to cut.',
      },
      {
        name: 'One swing, and run',
        reward: 'luck',
        text: 'It comes down exactly where you’d have wanted, and takes its neighbour with it.',
        badLuck: 'It comes down in the river. You wave it goodbye.',
      },
    ],
  },
  {
    id: 'bees',
    skill: 'woodcutting',
    title: 'Somebody’s home',
    text: 'This trunk is warm, and it smells of honey. A bee comes out to see what you want.',
    choices: [
      {
        name: 'Say sorry',
        reward: 'mana',
        text: 'They forgive you. For a while the air round your head is thick and gold.',
      },
      {
        name: 'Take the next tree',
        reward: 'goods',
        text: 'Nobody lives in that one. It’s a good straight tree, too.',
      },
    ],
  },
  {
    id: 'fly',
    skill: 'woodcutting',
    title: 'A fly in the resin',
    text: 'There’s a lump of resin on the bark with a fly inside. The fly blinks.',
    choices: [
      {
        name: 'Let it out',
        reward: 'xp',
        text: 'You’ve never held a knife so steady. The fly walks up your thumb and goes home.',
      },
      {
        name: 'Look for more resin',
        reward: 'rare',
        text: 'It has run all the way down the back of the trunk. These ones have nobody in them. You check.',
      },
    ],
  },
  {
    id: 'draught',
    skill: 'mining',
    title: 'A draught',
    text: 'Cold air is coming out of a crack in the rock, so there must be something behind it.',
    choices: [
      {
        name: 'Break through',
        reward: 'luck',
        text: 'It’s a seam as wide as your arms, and nobody has ever seen it before.',
        badLuck: 'It’s a very small cave with a very cross bat in it.',
      },
      {
        name: 'Stay with this seam',
        reward: 'goods',
        text: 'The draught keeps you cool, and you get through more than you’d expected.',
      },
    ],
  },
  {
    id: 'chisel',
    skill: 'mining',
    title: 'Old marks',
    text: 'Someone has worked this rock before you, with a chisel, left-handed.',
    choices: [
      {
        name: 'Copy the strokes',
        reward: 'xp',
        text: 'It feels wrong at first, and then it suddenly doesn’t. You’ll be sore tomorrow, but you’re better at this.',
      },
      {
        name: 'Follow them in',
        reward: 'lead',
        text: 'The marks stop at a wall, and the wall has a corner. You put it on your map.',
      },
    ],
  },
  {
    id: 'warmRock',
    skill: 'mining',
    title: 'Warm rock',
    text: 'One patch of the rock is as warm as bread. It moves a little when you lean on it.',
    choices: [
      {
        name: 'Rest your back on it',
        reward: 'mana',
        text: 'You wake up an hour later, and the lamp is brighter than when you sat down.',
      },
      {
        name: 'Tap round the edge',
        reward: 'rare',
        text: 'A few bright stones fall out, like crumbs. The rock settles down again.',
      },
    ],
  },
  {
    id: 'white',
    skill: 'refining',
    title: 'White hot',
    text: 'The crucible has gone from red to white. It’s ready now, and it might be even better in a minute.',
    choices: [
      {
        name: 'Pour it now',
        reward: 'goods',
        text: 'It goes into the mould without a hiss. That’s a clean pour.',
      },
      {
        name: 'Wait a bit longer',
        reward: 'luck',
        text: 'You count to nine. What comes out is so pure that you can see your hand through it.',
        badLuck: 'You count to nine. At eight, it goes up the chimney.',
      },
    ],
  },
  {
    id: 'frost',
    skill: 'refining',
    title: 'A skin on the melt',
    text: 'A skin has formed on the melt, with patterns in it like frost on a window.',
    choices: [
      {
        name: 'Copy the patterns',
        reward: 'xp',
        text: 'They fill two pages of your notebook. On the third you see how they’re made.',
      },
      {
        name: 'Skim it off',
        reward: 'rare',
        text: 'It cools into something small and hard that wasn’t in the recipe.',
      },
    ],
  },
  {
    id: 'crooked',
    skill: 'processing',
    title: 'Slightly crooked',
    text: 'Everything you’ve made in the last hour leans a little to the left.',
    choices: [
      {
        name: 'Find out why',
        reward: 'xp',
        text: 'One leg of the bench is short. You’ve been leaning as well.',
      },
      {
        name: 'Lean the other way',
        reward: 'goods',
        text: 'The next lot comes out straight, and quicker than usual, since you’re falling forwards.',
      },
    ],
  },
  {
    id: 'brush',
    skill: 'processing',
    title: 'The wisp wants to help',
    text: 'The wisp has picked up the small brush, and it’s waiting to be told what to do.',
    choices: [
      {
        name: 'Let it sweep',
        reward: 'mana',
        text: 'It finds a surprising amount of mana under the bench.',
      },
      {
        name: 'Let it hold the lamp',
        reward: 'goods',
        text: 'You hadn’t noticed how badly you could see. You get through a whole pile.',
      },
    ],
  },
  {
    id: 'neighbour',
    skill: 'processing',
    title: 'A knock at the door',
    text: 'It’s a neighbour, to borrow a hammer. They don’t seem in a hurry to leave.',
    choices: [
      {
        name: 'Put the kettle on',
        reward: 'lead',
        text: 'They tell you about a wall that their pig dug up. You ask them to show you on the map.',
      },
      {
        name: 'Ask them to help',
        reward: 'goods',
        text: 'The work goes much faster with two of you. They go home without the hammer.',
      },
    ],
  },
  {
    id: 'blue',
    skill: 'alchemy',
    title: 'The wrong jar',
    text: 'That spoonful came out of the wrong jar. The potion has gone a lovely blue.',
    choices: [
      {
        name: 'Write it down',
        reward: 'xp',
        text: 'You’ll know next time. You also know now what the blue one does, and so does the table.',
      },
      {
        name: 'Keep stirring',
        reward: 'luck',
        text: 'It clears, and there’s far more in the pot than you put in.',
        badLuck: 'It sets solid, with the spoon in it.',
      },
    ],
  },
  {
    id: 'rain',
    skill: 'alchemy',
    title: 'A smell of rain',
    text: 'The pot has started to smell of rain, and a small cloud is sitting over it.',
    choices: [
      {
        name: 'Open the window',
        reward: 'mana',
        text: 'The cloud goes out to have a look round, and the lamps in the yard all flare up.',
      },
      {
        name: 'Put the lid on',
        reward: 'goods',
        text: 'It rains inside for ten minutes. When you look again, the pot is full.',
      },
    ],
  },
  {
    id: 'letter',
    skill: 'runecrafting',
    title: 'A new letter',
    text: 'Your hand has just cut a letter that you’ve never seen.',
    choices: [
      {
        name: 'Work out what it says',
        reward: 'xp',
        text: 'It’s the sound that an empty house makes. You can’t think how you’ve managed without a letter for it.',
      },
      {
        name: 'Cut it again, quickly',
        reward: 'goods',
        text: 'Your hand remembers it for a good while before it stops.',
      },
    ],
  },
  {
    id: 'answer',
    skill: 'runecrafting',
    title: 'An answer',
    text: 'You read the rune out loud to check it, and something in the next room reads it back.',
    choices: [
      {
        name: 'Go and look',
        reward: 'lead',
        text: 'Nobody’s there, but one of the floorboards is loose, and there’s a drawing under it.',
      },
      {
        name: 'Read it some more',
        reward: 'mana',
        text: 'You go through the whole tray like that. By the end the room is bright enough to work in without a lamp.',
      },
    ],
  },
];
