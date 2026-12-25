import { EMPOWERMENTS, TASKS } from './game.data';
import { SEED_LEVEL } from './garden.data';
import { LEVELS_PER_WISDOM } from './perks.data';
import { SEALS, SEALS_FOR } from './prestige.data';
import { GIFT_EVERY, MOST_QUESTS } from './quests.data';
import { FIRST_MANA, MANA_PER_HERB, WISPS } from './tutorial.data';
import { CIRCLES, GIFTS } from './waking.data';

export interface TutorialText {
  title: string;
  /** One paragraph each. Short, because the card covers a part of a phone. */
  text: string[];
  /** Some ideas for what to do next, as a list under the text. */
  ideas?: string[];
}

/** Small numbers in words, for the middle of a sentence. */
const COUNTS: Record<number, string> = { 3: 'three', 9: 'nine', 10: 'ten' };
const levelOf = (task: string) => TASKS.find(({ id }) => id === task)!.level;
/** What the first rewrite needs. It opens the second task. */
const FIRST_SEAL = SEALS[SEALS_FOR.sideTask - 1];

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
      'Your valley has been getting darker for years. The river runs slow, bread doesn’t rise like it used to, and nobody knows why.',
      'Then you found an old book. The pages are blank, except for two with a ritual on them, called the Waking. You can read here how it happened, and new chapters appear as you play.',
    ],
  },
  waking: {
    title: 'Your goal',
    text: [
      `You don’t know what the Waking does, but you’ve decided to perform it. That’s the goal of the game. It takes ${COUNTS[CIRCLES.length]} circles and then ${COUNTS[GIFTS.length]} gifts, so you’ll be busy for a long time.`,
      `You can draw the first circle at level ${CIRCLES[0].level} in every skill. This always shows how far you are.`,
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
      `With a higher level, you can work with better materials. At level ${levelOf('gather.plant2')}, for example, you can forage moonpetals.`,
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
      'You’ve started your first task, and it carries on while you read this. It even carries on while the game is closed.',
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
  empower: {
    title: 'Something to aim for',
    text: [
      `Once you have ${EMPOWERMENTS[0].owned} Wisps, you can pay to empower them, and then all of them make twice as much.`,
      'You don’t have to do that now. It works for your other upgrades and your buildings too, so keep it in mind.',
    ],
  },
  planks: {
    title: 'Saw some planks',
    text: [
      'On the Processing tab, you turn what you’ve gathered into something you can build with. It takes two logs and a little mana to saw a plank.',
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
  stores: {
    title: 'Room for your materials',
    text: [
      'You can only store so much of each thing. Once a store is full, anything more is lost.',
      'You can make your stores bigger here. There’s no need yet, but come back when your inventory says that something is full.',
    ],
  },
  restBuilding: {
    title: 'Next: a second building',
    text: [
      'You gather materials, turn them into something better, and buy things that work for you. Most of the game goes like that.',
      'In the next part, you do it all once more for a second building, this time with metal.',
    ],
  },

  // A second building.
  plan: {
    title: 'A Pine camp',
    text: [
      'A camp brings in wood, like your garden brings in herbs. That’s your next building.',
      'The card shows what it costs and how much of that you have. It takes planks again, and some copper bars.',
    ],
  },
  pine: {
    title: 'More wood',
    text: [
      'Start with the planks. You need some more pine for those, and it takes a minute or two.',
      'You can have a look at a few other things while you chop.',
    ],
  },
  progress: {
    title: 'What to do next',
    text: [
      'If you’re not sure what to do, look here. It shows what you need for the next chapter of the story.',
      'Later you’ll also see your quests here, and anything on another tab that’s ready for you. Tap it to go there.',
    ],
  },
  visitors: {
    title: 'Wandering wisps and small events',
    text: [
      'Now and then, a wandering wisp appears somewhere on the screen. Tap it, and it gives you mana or materials.',
      'There are small events too, where you choose what to do. Wisps and events both wait for you, so you don’t have to hurry.',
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
    title: 'Smelt some copper bars',
    text: [
      'Now for the bars. You mine copper on the Gather tab, and smelt it on the Processing tab.',
      'Mining sometimes goes wrong too. If it does, you just try again.',
    ],
  },
  camp: {
    title: 'Build the camp',
    text: [
      'Once you have the planks and the bars, you can put up your Pine camp. You may have to wait for the mana first.',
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
  queueList: {
    title: 'Change your queue',
    text: [
      'Tap the line to open the list. You can choose how many times to do each task, take one out, or have the whole queue repeat.',
      'If you choose “until full”, the task ends when its store is full. If you run out of materials for a task, the rest of it waits in the queue until you have more.',
    ],
  },
  queuePause: {
    title: 'If you change your mind',
    text: [
      'You can still tap a card to start that task straight away, or tap Stop. The queue then pauses, and you don’t lose what’s in it. If the task before it wasn’t finished, the rest of it waits there too.',
      'When you want it to go on, tap Carry on in this line.',
    ],
  },
  restQueue: {
    title: 'Next: research and quests',
    text: [
      'The queue also goes on while the game is closed, so it’s a good idea to fill it before you leave.',
      'In the next part, you get better at what you do and help somebody out.',
    ],
  },

  // Research, quests and essence.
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
  processing: {
    title: 'Refine some essence',
    text: [
      'Under Refine, you turn materials into essence. You need it for enchantments and runes, and essence from herbs also gives you mana.',
      'It fails most of the time at first, so don’t be put off. Try it with some herbs.',
    ],
  },
  runes: {
    title: 'Potions and runes',
    text: [
      'Alchemy makes potions, which give you a bonus for a while. Runecrafting makes runes, for spells and for your equipment.',
      `You use potions and spells on the Magic tab. You need materials from level ${levelOf('gather.berry1')} for both, so come back for them later.`,
    ],
  },
  mastery: {
    title: 'Mastery',
    text: [
      'The more you work with a material, the higher your mastery of it, and that gives you bonuses.',
      `Every ${LEVELS_PER_WISDOM} mastery levels earn you a point of wisdom. You spend it on perks here.`,
    ],
  },
  restStronger: {
    title: 'Next: a look ahead',
    text: [
      `You’ve seen all the skills now. The first circle needs level ${CIRCLES[0].level} in every one of them, so do a bit of each.`,
      'The last part is a short look at what comes later. You don’t have to remember it all.',
    ],
  },

  // What comes later.
  gear: {
    title: 'Equipment',
    text: [
      'On this tab, you make staffs, clothes and rings. Each of them makes you better at something for as long as you wear it.',
      'It’s a good place to go after this. The first time you’re there, some tips show you how it works.',
    ],
  },
  outside: {
    title: 'Old ruins, guilds and familiars',
    text: [
      'On the Explore tab, you can also dig in old ruins and join a guild. Both come with tips for your first visit.',
      'Later, animals may find you while you work and become your familiars. You can send them on trips from there.',
    ],
  },
  plots: {
    title: 'Your garden',
    text: [
      `From level ${SEED_LEVEL} in Foraging, you find seeds. You plant those in your own garden on the Gather tab, and every plant gives you a small bonus once it’s fully grown.`,
    ],
  },
  story: {
    title: 'Back to the story',
    text: [
      'Come back to this tab when there’s a new chapter. You also draw your circles here, under Waking, and each one makes you permanently stronger.',
      'Deeds and titles are goals with permanent rewards. And if you ever do something odd, you may find a secret.',
    ],
  },
  rewrite: {
    title: 'Rewriting the myth',
    text: [
      `Much later, at level ${FIRST_SEAL.level} in every skill and chapter ${FIRST_SEAL.chapter} of the story, you can rewrite the myth. You start again at level 1 with empty stores, but you keep your story, circles, familiars and finds.`,
      'The second time is much faster, and you can do two tasks at once. You’ll rewrite the myth several times before you can perform the Waking.',
    ],
  },
  character: {
    title: 'Character and Log',
    text: [
      'Character shows your levels, your equipment and what all your bonuses add up to. Your collection book is there too.',
      'If you miss a message, you can read it in the Log, next to it.',
    ],
  },
  away: {
    title: 'Going away for a while',
    text: [
      'Your task and your queue carry on while the game is closed, so start something before you leave.',
      'If you’re gone for an hour or more, you’ll see what you got when you come back.',
    ],
  },
  settings: {
    title: 'Settings',
    text: [
      'Here you can make a backup of your game, turn on the sound, or install the game like an app.',
      'You can also go through any part of this tutorial again, or see the tips again.',
    ],
  },
  ready: {
    title: 'You’re ready',
    text: ['That’s all you need to know. If you’d like some ideas for what to do now:'],
    ideas: [
      `Buy Wisps until you have ${EMPOWERMENTS[0].owned}, and empower them.`,
      'Build a Copper mine.',
      'Make a Pine staff on the Equipment tab, for more mana.',
      'Go on your first dig, on the Explore tab.',
      `Get your skills to level ${levelOf('gather.log2')}, for better materials.`,
    ],
  },
};
