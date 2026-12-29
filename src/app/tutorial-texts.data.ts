import { AWAY_SPEED, MOST_AWAY_SECONDS } from './away.data';
import { TASKS } from './game.data';
import { GIFT_EVERY, MOST_QUESTS } from './quests.data';
import { FIRST_MANA, MANA_PER_HERB, WISPS } from './tutorial.data';
import { CIRCLES, GIFTS } from './waking.data';

export interface TutorialText {
  title: string;
  /** One paragraph each. Short, because the card covers a part of a phone. */
  text: string[];
}

/** Small numbers in words, for the middle of a sentence. */
const COUNTS: Record<number, string> = { 3: 'three', 9: 'nine', 10: 'ten' };
const levelOf = (task: string) => TASKS.find(({ id }) => id === task)!.level;

/**
 * What the tutorial says at each step of TUTORIAL. The browser only fetches this for a player who
 * takes the tutorial. A step is about one thing, in two short paragraphs at most: testers found it
 * hard to follow when a card explained more than that.
 */
export const TUTORIAL_TEXTS: Record<string, TutorialText> = {
  // The book and your first herbs.
  book: {
    title: 'How it starts',
    text: [
      'Your valley has been getting darker for years. Since the spring, some people have gone to bed and can’t be woken, and nobody knows why.',
      'Then you found an old book. The pages are blank, except for two with a ritual on them, called the Waking. You can read here how it happened, and new chapters appear as you play.',
    ],
  },
  waking: {
    title: 'Your goal',
    text: [
      `The Waking might help the people who are asleep. The goal of the game is to become strong enough to perform it. It takes ${COUNTS[CIRCLES.length]} circles and then ${COUNTS[GIFTS.length]} gifts, so you’ll be busy for a long time.`,
      `For the first circle, you need level ${CIRCLES[0].level} in every skill. This always shows how far you are.`,
    ],
  },
  tabs: {
    title: 'Finding your way',
    text: [
      'These are the tabs of the game. You don’t have to know them all yet, because the tutorial goes to them one at a time.',
      'A glowing ring shows you where to look or tap. If this card is in the way, tap Hide. Take as long as you like: it waits for you.',
    ],
  },
  forage: {
    title: 'Pick some herbs',
    text: [
      'You need mana to make and buy things, and your first mana comes from herbs.',
      'You collect herbs, wood and metal on the Gather tab.',
    ],
  },
  task: {
    title: 'Your active task',
    text: [
      'This bar shows what you’re doing. Each time it fills up, you get a herb, and then it starts again.',
      'It carries on until you stop it or start something else. For now, you can do one task at a time.',
    ],
  },
  levels: {
    title: 'Skills and levels',
    text: [
      'Every task trains a skill. Picking herbs gives you XP in Foraging, and here you can see how far you are from the next level.',
      `With a higher level, you can work with better materials. At level ${levelOf('gather.berry1')}, for example, you can forage fieldcaps.`,
    ],
  },
  inventory: {
    title: 'Your inventory',
    text: [
      'Everything you own is here. On a phone, tap a group to see what’s in it.',
      'If you want to know what something is for, tap it.',
    ],
  },
  restBook: {
    title: 'Next: mana',
    text: [
      'You’ve started your first task, and it carries on while you read this. It even carries on while the game is closed, only a little more slowly.',
      'In the next part, you turn your herbs into mana and put up your first building.',
    ],
  },

  // Mana and your first building.
  mana: {
    title: 'Turn herbs into mana',
    text: [
      'To get the mana out of your herbs, you have to consume them. You do that on the Magic tab, under Make mana.',
      `Each herb gives you ${MANA_PER_HERB} mana. You need ${FIRST_MANA} for your first upgrade.`,
    ],
  },
  wisp: {
    title: 'Buy your first Wisp',
    text: [
      'You don’t want to pick herbs all day. Magic upgrades make mana for you all the time, whatever else you’re doing.',
      `The first one is a Wisp, and it costs ${FIRST_MANA} mana.`,
    ],
  },
  rate: {
    title: 'Mana every second',
    text: [
      'Your Wisp has started work. Next to your mana, you can see how much you get each second.',
      'Almost everything in the game costs mana, so it’s worth raising that number whenever you can.',
    ],
  },
  chop: {
    title: 'Chop some wood',
    text: [
      'Your first building is made of wood. You can leave the herbs for now, because your Wisp doesn’t need them.',
    ],
  },
  wisps: {
    title: 'Get more Wisps',
    text: [
      `While you chop, spend your mana on more Wisps until you have ${WISPS}. Each one costs a little more than the last.`,
      'If you don’t have enough mana yet, wait a moment. It comes in faster with every Wisp you buy.',
    ],
  },
  planks: {
    title: 'Saw some planks',
    text: [
      'On the Crafting tab, you turn what you’ve gathered into something you can build with. It takes two logs and a little mana to saw a plank.',
      'Sometimes it goes wrong and you lose the logs. That happens less often as your level goes up.',
    ],
  },
  garden: {
    title: 'Your first building',
    text: [
      'Buildings gather materials for you, whatever task you’re doing.',
      'You’re going to buy a Herb garden. It grows herbs, so you’ll always have some coming in.',
    ],
  },
  pine: {
    title: 'More wood',
    text: [
      'The next building needs planks too, so go and chop some more pine.',
      'That takes a minute or two. You can read on while you chop.',
    ],
  },
  restBuilding: {
    title: 'Next: a second building',
    text: [
      'You gather materials, turn them into something better, and buy things that work for you. Most of the game goes like that.',
      'You’re chopping wood for the next one already, and that carries on if you take a break.',
    ],
  },

  // A second building.
  plan: {
    title: 'A Pine camp',
    text: [
      'A camp brings in wood, just as your garden brings in herbs. That’s your next building.',
      'The card shows what it costs and how much of that you have. It takes planks again, and a copper bar.',
    ],
  },
  progress: {
    title: 'What to do next',
    text: [
      'If you’re not sure what to do, look here. It shows what you need for the next chapter of the story.',
      'Later you’ll also see your quests here, and anything on another tab that’s ready for you. Tap it to go there.',
    ],
  },
  morePlanks: {
    title: 'Planks for the camp',
    text: [
      'When you have enough pine, saw it into planks, just as you did for the Herb garden.',
      'While you wait, you could buy a few more Wisps.',
    ],
  },
  bar: {
    title: 'Smelt a copper bar',
    text: [
      'Now for the bar. You mine copper on the Gather tab, and smelt it on the Crafting tab.',
      'Mining sometimes goes wrong too. If it does, you just try again.',
    ],
  },
  camp: {
    title: 'Build the camp',
    text: [
      'Once you have the planks and the bar, you can put up your Pine camp. You may have to wait for the mana first.',
    ],
  },
  restCamp: {
    title: 'Next: lining up tasks',
    text: [
      'You now have wood and herbs coming in by themselves. A Copper mine does the same for metal, whenever you’re ready for it.',
      'The next part is short. It shows you how to plan a few tasks ahead, so you don’t have to come back for each one.',
    ],
  },

  // Lining up tasks.
  lineUp: {
    title: 'One task after another',
    text: [
      'If you tap a task’s card, that task starts straight away and takes the place of the one before.',
      'If you tap + Queue below the card, the task waits for its turn instead. Try that now.',
    ],
  },
  queueNext: {
    title: 'What comes next',
    text: [
      'This line shows what comes next. You’ll see it on every tab, as long as something is waiting.',
      'The task you started yourself finishes its loop and then lets the queue go first. When the queue is done, it carries on, so you always have something going.',
    ],
  },
  restQueue: {
    title: 'Next: research and quests',
    text: [
      `The queue also goes on while the game is closed, at ${100 * AWAY_SPEED}% speed and for up to ${MOST_AWAY_SECONDS / 3_600} hours. So it’s a good idea to fill it before you leave.`,
      'In the next part, you get better at what you do and help somebody out.',
    ],
  },

  // Research and quests.
  research: {
    title: 'Research',
    text: [
      'Research makes you better at things, such as working faster or making more mana.',
      'Herb lore is a good one to start with. It gives you a lot more mana from the herbs you consume.',
    ],
  },
  quests: {
    title: 'Take on a quest',
    text: [
      'People in the valleys need help with all sorts of things. Each quest shows what they need and what you get for it.',
      `You can take on ${COUNTS[MOST_QUESTS]} at once, and there’s no time limit.`,
    ],
  },
  questGoing: {
    title: 'Your quest',
    text: [
      'Your quest is up here now. What you do from now on counts towards it. Once it’s ready, come back here and hand it in.',
      `For every ${COUNTS[GIFT_EVERY]} quests you finish, you also get a permanent bonus.`,
    ],
  },
  ready: {
    title: 'You’re ready',
    text: [
      'That’s all you need for now. The rest has tips, and new areas appear on the tabs with a dot. One is Mana shaping on the Magic tab: once you’ve carved a rune, you can play a game there for a bonus.',
      'When you tap Finish, you get a list here of things to do next.',
    ],
  },
};
