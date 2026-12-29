import { CIRCLES } from './waking.data';

export interface TutorialText {
  title: string;
  /** One paragraph each. Short, because the card covers a part of a phone. */
  text: string[];
}

/** Small numbers in words, for the middle of a sentence. */
const COUNTS: Record<number, string> = { 9: 'nine' };

/**
 * What the tutorial says at each step of TUTORIAL. The browser only fetches this for a player who
 * takes the tutorial. It's only what the player needs for what they do now: the rest has tips.
 */
export const TUTORIAL_TEXTS: Record<string, TutorialText> = {
  // The wisp wakes.
  forage: {
    title: 'Pick some herbs',
    text: [
      'The wisp from your book tugs at your sleeve and pulls you outside. Magic starts with mana, and mana comes from herbs.',
    ],
  },
  mana: {
    title: 'Turn them into mana',
    text: ['Consume your herbs, and feel the magic come out of them.'],
  },
  wisp: {
    title: 'Call another wisp',
    text: ['Your wisp would like some company. Each one makes mana for you all the time.'],
  },

  // The house under the hill.
  chop: {
    title: 'Chop some wood',
    text: [
      'Now for something to build with. A task repeats by itself, so you can do other things in the meantime.',
    ],
  },
  dig: {
    title: 'What’s under the hill?',
    text: [
      'While you chop, your washing pole sinks into the mound behind your kiln. It’s hollow! There’s an old house down there.',
    ],
  },
  haul: {
    title: 'Somebody was here before you',
    text: [
      'Here’s what you brought home. Whoever lived in that house three hundred years ago knew about the Waking too. What happened to them?',
      'You can dig as often as you like, and find out more.',
    ],
  },

  // Something of your own.
  planks: {
    title: 'Saw some planks',
    text: ['On the Crafting tab, you make your logs into something you can build with.'],
  },
  light: {
    title: 'What was that?',
    text: ['A wandering wisp! They drift by now and then, and they always bring something.'],
  },
  garden: {
    title: 'Your first building',
    text: ['A Herb garden grows herbs for you, whatever else you’re doing.'],
  },

  // The first word.
  gather: {
    title: 'Something stirs in the book',
    text: ['Its blank pages answer to your magic. Gather a little more, and see what happens.'],
  },
  word: {
    title: 'The book begins to write',
    text: [
      'A word has come back on one of the blank pages. Read it here. There’s a new chapter each time you reach the goal at the top of your list.',
    ],
  },
  goal: {
    title: 'Wake the valley',
    text: [
      `This is what it’s all for. The Waking takes ${COUNTS[CIRCLES.length]} circles, and you can draw the first at level ${CIRCLES[0].level} in every skill.`,
      'That’s a long way off, so here’s a short list of things to try first. Tips explain the rest.',
    ],
  },
};
