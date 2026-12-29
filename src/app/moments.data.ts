import type { RuinId } from './archaeology.data';
import type { SeatId } from './divinity.data';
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
  /** Only happens once all of these gods are in the lodge. */
  gods?: SeatId[];
  /** Only happens once so many stages of the Listening Temple are finished. */
  stages?: number;
  /** Only happens once so many circles are drawn in this book. */
  circles?: number;
  /** Whether the player sleeps in it, so that it can't happen after the Circle of Sleep. */
  hasSleep?: boolean;
  title: string;
  text: string;
  choices: [MomentChoice, MomentChoice];
}

/** The first one comes soon, so that a new player knows about them. */
export const FIRST_MOMENT_SECONDS = 3 * 60;
/** While the tutorial is open, nothing happens. The next thing comes at least this long after it. */
export const AFTER_TUTORIAL_SECONDS = 60;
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
    text: 'A hare is sitting in the middle of your patch, eating the best of the plants. It isn’t afraid of you at all.',
    choices: [
      {
        name: 'Watch what it eats',
        reward: 'xp',
        text: 'Hares know which plants are good. You make a note of the ones that it picks.',
      },
      {
        name: 'Shoo it off',
        reward: 'goods',
        text: 'It hops away, and there’s still plenty left for you to pick.',
      },
    ],
  },
  {
    id: 'garden',
    skill: 'foraging',
    title: 'An old garden',
    text: 'Behind the brambles, everything grows in a straight row beside a line of flat stones. Somebody had a garden here once.',
    choices: [
      {
        name: 'Pick the row',
        reward: 'goods',
        text: 'The plants have grown thick and strong here. You fill your basket, and leave a few for seed.',
      },
      {
        name: 'Lift a stone',
        reward: 'lead',
        text: 'It’s a doorstep. Where there’s a garden, there was a house, so you mark the place on your map.',
      },
    ],
  },
  {
    id: 'dew',
    skill: 'foraging',
    title: 'Late dew',
    text: 'It’s long past noon, but one side of the hill is still wet with dew, and the drops are glowing.',
    choices: [
      {
        name: 'Collect the dew',
        reward: 'rare',
        text: 'You go from leaf to leaf with a small bottle. There’s something rare in these drops.',
      },
      {
        name: 'Pick on the wet side',
        reward: 'goods',
        text: 'The plants have grown to twice their usual size in this dew.',
      },
    ],
  },
  {
    id: 'creak',
    skill: 'woodcutting',
    title: 'A creaking tree',
    text: 'You haven’t touched this tree yet, and it’s already creaking. It might fall by itself at any moment.',
    choices: [
      {
        name: 'Look for the crack',
        reward: 'xp',
        text: 'You find the crack and see which way the tree is leaning. Now you know how to fell one like this safely.',
      },
      {
        name: 'One swing, then run',
        reward: 'luck',
        text: 'It comes down exactly where you wanted it, and it takes the next tree with it.',
        badLuck: 'It falls into the river, and the current carries it away.',
      },
    ],
  },
  {
    id: 'bees',
    skill: 'woodcutting',
    title: 'Bees in the trunk',
    text: 'This trunk is warm, and it smells of honey. There’s a nest of wild bees inside.',
    choices: [
      {
        name: 'Leave them in peace',
        reward: 'mana',
        text: 'The bees fly round you in a golden cloud, and there’s mana in the air for as long as they stay.',
      },
      {
        name: 'Take the next tree',
        reward: 'goods',
        text: 'There are no bees in that one. It’s a good straight tree, too.',
      },
    ],
  },
  {
    id: 'fly',
    skill: 'woodcutting',
    title: 'A fly in the resin',
    text: 'There’s a lump of fresh resin on the bark, and a fly is stuck in it. It’s still alive.',
    choices: [
      {
        name: 'Let it out',
        reward: 'xp',
        text: 'It takes a steady hand and a very small knife. The fly cleans its wings and flies off.',
      },
      {
        name: 'Look for more resin',
        reward: 'rare',
        text: 'There’s more on the back of the trunk, and some of it has already hardened into something rare.',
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
        text: 'There’s a wide seam on the other side that nobody has ever touched.',
        badLuck: 'There’s nothing behind it except a small cave and an angry bat.',
      },
      {
        name: 'Stay with this seam',
        reward: 'goods',
        text: 'The cold air keeps you fresh, and you get more done than usual.',
      },
    ],
  },
  {
    id: 'chisel',
    skill: 'mining',
    title: 'Old marks',
    text: 'Someone has worked this rock before you, long ago. You can tell from the chisel marks that they were left-handed.',
    choices: [
      {
        name: 'Copy the strokes',
        reward: 'xp',
        text: 'It feels wrong at first, but it’s a better way to hold the chisel, and you’ll remember it.',
      },
      {
        name: 'Follow them in',
        reward: 'lead',
        text: 'The marks lead to a wall that somebody built. There must be a ruin behind it, so you mark it on your map.',
      },
    ],
  },
  {
    id: 'warmRock',
    skill: 'mining',
    title: 'Warm rock',
    text: 'One patch of the rock is as warm as fresh bread. There must be mana behind it.',
    choices: [
      {
        name: 'Rest your back on it',
        reward: 'mana',
        text: 'The warmth goes right through you. When you get up again, your lamp is burning much more brightly.',
      },
      {
        name: 'Tap round the edge',
        reward: 'rare',
        text: 'A few bright stones come loose and fall into your hand.',
      },
    ],
  },
  {
    id: 'white',
    skill: 'refining',
    title: 'White hot',
    text: 'The crucible has gone from red to white. You could pour it now. In another minute it might be even better, or it might be spoiled.',
    choices: [
      {
        name: 'Pour it now',
        reward: 'goods',
        text: 'It runs into the mould smoothly. You’ve picked a good moment.',
      },
      {
        name: 'Wait a bit longer',
        reward: 'luck',
        text: 'You count to nine and pour. You’ve never made anything so pure.',
        badLuck: 'You count to nine, but at eight it boils over, and all of it is lost.',
      },
    ],
  },
  {
    id: 'frost',
    skill: 'refining',
    title: 'A skin on the melt',
    text: 'A thin skin has formed on the melt, with patterns in it like frost on a window.',
    choices: [
      {
        name: 'Copy the patterns',
        reward: 'xp',
        text: 'You fill two pages of your notebook with drawings. By the end you understand what causes them.',
      },
      {
        name: 'Skim it off',
        reward: 'rare',
        text: 'When it cools down, there’s something small and rare in it that wasn’t in the recipe.',
      },
    ],
  },
  {
    id: 'crooked',
    skill: 'processing',
    title: 'A crooked bench',
    text: 'Everything that you’ve made in the last hour leans a little to the left.',
    choices: [
      {
        name: 'Find out why',
        reward: 'xp',
        text: 'One leg of the bench is shorter than the others. From now on you’ll check that first.',
      },
      {
        name: 'Turn the work round',
        reward: 'goods',
        text: 'Now the mistakes cancel each other out, and the whole batch can be used after all.',
      },
    ],
  },
  {
    id: 'brush',
    skill: 'processing',
    title: 'The wisp wants to help',
    text: 'A wisp has picked up your small brush, and it’s waiting for you to tell it what to do.',
    choices: [
      {
        name: 'Let it sweep',
        reward: 'mana',
        text: 'It sweeps under the bench and finds a good deal of spilled mana there.',
      },
      {
        name: 'Let it hold the lamp',
        reward: 'goods',
        text: 'You hadn’t noticed how dark it had got. With better light, you work much faster.',
      },
    ],
  },
  {
    id: 'neighbour',
    skill: 'processing',
    title: 'A knock at the door',
    text: 'A neighbour has come to borrow a hammer. They look as if they’d like to stay for a bit.',
    choices: [
      {
        name: 'Offer them some tea',
        reward: 'lead',
        text: 'They tell you that their pig has dug up an old wall, and they show you where it is on the map.',
      },
      {
        name: 'Ask them to help',
        reward: 'goods',
        text: 'The work goes much faster with two of you. They forget to take the hammer.',
      },
    ],
  },
  {
    id: 'blue',
    skill: 'alchemy',
    title: 'The wrong jar',
    text: 'You’ve put in a spoonful from the wrong jar, and the potion has turned bright blue.',
    choices: [
      {
        name: 'Write it down',
        reward: 'xp',
        text: 'You write down exactly what you did, and what happened. That’s how new recipes are found.',
      },
      {
        name: 'Keep stirring',
        reward: 'luck',
        text: 'The blue fades, and there’s far more in the pot than before.',
        badLuck: 'It turns as hard as stone, with the spoon still in it.',
      },
    ],
  },
  {
    id: 'rain',
    skill: 'alchemy',
    title: 'A cloud over the pot',
    text: 'A small grey cloud has formed over your pot, and the workshop smells of rain.',
    choices: [
      {
        name: 'Open the window',
        reward: 'mana',
        text: 'The cloud drifts out into the yard and rains mana over your lamps.',
      },
      {
        name: 'Put the lid on',
        reward: 'goods',
        text: 'It rains inside the pot for ten minutes. When you lift the lid, the pot is full.',
      },
    ],
  },
  {
    id: 'letter',
    skill: 'runecrafting',
    title: 'A new rune',
    text: 'Your hand has just carved a rune that you’ve never seen before.',
    choices: [
      {
        name: 'Find out what it means',
        reward: 'xp',
        text: 'You compare it with all the others. It’s an old rune for “beginning”, and you understand the rest a little better now.',
      },
      {
        name: 'Carve it again quickly',
        reward: 'goods',
        text: 'You repeat it while your hand still remembers how, and you finish a whole tray.',
      },
    ],
  },
  {
    id: 'answer',
    skill: 'runecrafting',
    title: 'An answer',
    text: 'You read a rune out loud to check it, and a voice in the next room reads it back to you.',
    choices: [
      {
        name: 'Go and look',
        reward: 'lead',
        text: 'There’s nobody there. But one of the floorboards is loose, and somebody has hidden a map under it.',
      },
      {
        name: 'Read another one',
        reward: 'mana',
        text: 'You read out the whole tray, and the voice repeats every rune. By the end, the room is full of light.',
      },
    ],
  },
];
