import { Amounts, ResourceId, TASKS } from './game.data';
import type { GameService } from './game.service';
import { Tab } from './tab-icon';
import type { ViewState } from './view-state';
import { CIRCLES } from './waking.data';

/** A place on the screen: a tab, and what has to be chosen there to get to it. */
export interface Place {
  tab: Tab;
  areas?: Partial<
    Pick<
      { [K in keyof ViewState]: string },
      | 'magicArea'
      | 'processingArea'
      | 'exploreArea'
      | 'digArea'
      | 'family'
      | 'buildingLine'
      | 'equipmentArea'
      | 'craftingArea'
      | 'tapMode'
      | 'storyArea'
    >
  >;
}

/** What the player should do now. */
export interface Advice {
  text: string;
  /** Where to go. The tutorial points at the tab or button that leads there first. */
  place?: Place;
  /** What to point at: the data-tour attribute of something on the page. */
  target?: string;
  /** How far the player is, if there is something to wait for. */
  progress?: { have: number; need: number };
}

export interface TutorialStep {
  id: string;
  title: string;
  /** One paragraph each. Short, because the card covers a part of a phone. */
  text: string[];
  /** Whether the player has done it. A step without this only explains something. */
  isDone?: (game: GameService) => boolean;
  advice?: (game: GameService) => Advice;
}

const WISPS = 5;
/** What the first wisp costs, and what one herb gives. */
const FIRST_MANA = 15;
const MANA_PER_HERB = 5;
const FORAGE: Advice = {
  text: 'Tap Forage herbs.',
  place: { tab: 'Gather', areas: { family: 'plants' } },
  target: 'gather.plant1',
};

/** The upgrades and items that the tutorial works towards. */
const garden = (game: GameService) =>
  game.buildingLines.find(({ id }) => id === 'garden')!.tiers[0];
const staff = (game: GameService) => game.items.find(({ id }) => id === 'staff1')!;
const wisps = (game: GameService) => game.owned().wisp;
const hasGarden = (game: GameService) => game.owned().garden1 > 0;
const hasStaff = (game: GameService) => game.isCrafted(staff(game));

const hasDug = (game: GameService) => game.deedState().totals.dug > 0;
const DIG = { place: { tab: 'Explore' as const, areas: { exploreArea: 'dig', digArea: 'site' } } };

/** Whether the player has all of something that a cost asks for. */
const has = (game: GameService, cost: Amounts, id: ResourceId) =>
  game.amounts()[id] >= (cost[id] ?? 0);

/** How to get some mana: by eating herbs, or else by picking some first. */
function getMana(game: GameService, need: number): Advice {
  const have = Math.floor(game.amounts().mana);
  const progress = { have, need };
  if (game.amounts().plant1 >= 1) {
    return {
      text: `You have ${have} of ${need} mana. Tap Consume herbs for more.`,
      place: { tab: 'Magic', areas: { magicArea: 'actions' } },
      target: 'consume.plant1',
      progress,
    };
  }
  if (wisps(game) > 0 || game.activeTaskId() === 'gather.plant1') {
    const more =
      wisps(game) > 0
        ? 'Your wisps are making more. To get it sooner, forage herbs and consume them.'
        : 'Wait for a herb, and then consume it.';
    return { text: `You have ${have} of ${need} mana. ${more}`, progress };
  }
  return { ...FORAGE, text: 'You need herbs. Tap Forage herbs.' };
}

/** The first mana. It waits until there are enough herbs, so that the player only goes to Magic once. */
function getFirstMana(game: GameService): Advice {
  const need = Math.ceil((FIRST_MANA - game.amounts().mana) / MANA_PER_HERB);
  const have = Math.floor(game.amounts().plant1);
  if (have >= need) {
    return {
      ...getMana(game, FIRST_MANA),
      text: need === 1 ? 'Tap Consume herbs once more.' : `Tap Consume herbs ${need} times.`,
    };
  }
  const progress = { have, need };
  if (game.activeTaskId() !== 'gather.plant1') return { ...FORAGE, progress };
  return {
    text: `Wait until you have ${need} herbs. You have ${have}.`,
    target: 'active-task',
    progress,
  };
}

/** How to make something from raw materials: gather enough of them, and then process them. */
function makeGoods(game: GameService, id: ResourceId, need: number): Advice {
  const process = TASKS.find((task) => task.produces === id && task.skill === 'processing')!;
  const raw = `${process.id.replace('process.', '')}` as ResourceId;
  const gather = TASKS.find((task) => task.produces === raw)!;
  const have = Math.floor(game.amounts()[id]);
  const perLoop = process.cost![raw]!;
  const rawNeed = (need - have) * perLoop;
  const rawHave = Math.floor(game.amounts()[raw]);
  const areas = { family: process.family, tapMode: 'start' };

  if (game.activeTaskId() === process.id) {
    return { text: `${process.name}: ${have} of ${need} made.`, progress: { have, need } };
  }
  if (rawHave < rawNeed) {
    const progress = { have: rawHave, need: rawNeed };
    if (game.activeTaskId() === gather.id) {
      return { text: `${gather.name}: ${rawHave} of ${rawNeed} so far.`, progress };
    }
    return {
      text: `You need ${rawNeed} for this. Tap ${gather.name}.`,
      place: { tab: 'Gather', areas },
      target: gather.id,
      progress,
    };
  }
  const mana = process.cost!.mana!;
  if (game.amounts().mana < mana) return getMana(game, mana);
  return {
    text: `Tap ${process.name}.`,
    place: { tab: 'Processing', areas: { processingArea: 'process', ...areas } },
    target: process.id,
  };
}

/** From the book to the first building, the first item and the first dig, and then past the other screens. */
export const TUTORIAL: TutorialStep[] = [
  {
    id: 'book',
    title: 'The book',
    text: [
      'This is the Story tab, where the game always opens. You’ve found a book with a ritual in it, the Waking, and you can’t leave it alone.',
      'Read how it starts. New chapters appear as you play.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Story', areas: { storyArea: 'chapters' } },
      target: 'chapter',
    }),
  },
  {
    id: 'waking',
    title: 'What it’s all for',
    text: [
      'Performing the Waking is your goal. You need nine circles and nine gifts for it, and you’re nowhere near strong enough yet.',
      `The first circle asks for level ${CIRCLES[0].level} in every skill. This is where you can see how far you are.`,
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Story', areas: { storyArea: 'chapters' } },
      target: 'waking',
    }),
  },
  {
    id: 'forage',
    title: 'Pick some herbs',
    text: [
      'Start small. Everything here runs on mana, and herbs are full of it.',
      'The Gather tab is where you collect herbs, wood and metal.',
    ],
    isDone: (game) => game.activeTaskId() === 'gather.plant1' || wisps(game) > 0,
    advice: () => ({
      ...FORAGE,
      place: { ...FORAGE.place!, areas: { ...FORAGE.place!.areas, tapMode: 'start' } },
    }),
  },
  {
    id: 'task',
    title: 'Your active task',
    text: [
      'This bar shows what you’re doing. It repeats until you stop it, even while the game is closed.',
      'You can do one task at a time, and each one trains a skill. As a skill goes up you reach new materials, and those appear at the top of the list.',
    ],
    advice: () => ({ text: '', target: 'active-task' }),
  },
  {
    id: 'inventory',
    title: 'Your inventory',
    text: [
      'This is everything you own, and how much your stores can hold. Tap something to see what it’s for.',
      'Plants give mana and cloth. Wood becomes planks and metal becomes bars, for buildings and equipment.',
    ],
    advice: () => ({ text: '', target: 'inventory' }),
  },
  {
    id: 'mana',
    title: 'Turn herbs into mana',
    text: [
      `Herbs don’t turn into mana by themselves: you have to consume them. You do that on the Magic tab, under Make mana.`,
      `Each herb gives ${MANA_PER_HERB} mana, and you need ${FIRST_MANA}.`,
    ],
    isDone: (game) => game.amounts().mana >= FIRST_MANA || wisps(game) > 0,
    advice: getFirstMana,
  },
  {
    id: 'wisp',
    title: 'Invite a wisp',
    text: [
      'Magic upgrades make mana for you, all the time. The first one is a Wisp, and it costs 15 mana.',
    ],
    isDone: (game) => wisps(game) > 0,
    advice: () => ({
      text: 'Buy a Wisp.',
      place: { tab: 'Magic', areas: { magicArea: 'upgrades' } },
      target: 'wisp',
    }),
  },
  {
    id: 'chop',
    title: 'Chop some wood',
    text: ['Your wisp is at work. Next you need wood, for your first building.'],
    isDone: (game) =>
      game.activeTaskId() === 'gather.log1' || game.amounts().log1 >= 10 || hasGarden(game),
    advice: () => ({
      text: 'Tap Chop pine.',
      place: { tab: 'Gather', areas: { family: 'wood', tapMode: 'start' } },
      target: 'gather.log1',
    }),
  },
  {
    id: 'wisps',
    title: 'Meanwhile, more wisps',
    text: [
      `Chopping carries on by itself. Spend your mana on wisps until you have ${WISPS}. Each one costs a little more than the last.`,
    ],
    isDone: (game) => wisps(game) >= WISPS,
    advice: (game) => ({
      text: `You have ${wisps(game)} of ${WISPS} wisps.`,
      place: { tab: 'Magic', areas: { magicArea: 'upgrades' } },
      target: 'wisp',
      progress: { have: wisps(game), need: WISPS },
    }),
  },
  {
    id: 'planks',
    title: 'Saw planks',
    text: [
      'On the Processing tab, two logs and a little mana make a plank. Sawing fails now and then, and you lose the logs when it does.',
    ],
    isDone: (game) => hasGarden(game) || has(game, game.cost(garden(game)), 'plank1'),
    advice: (game) => makeGoods(game, 'plank1', game.cost(garden(game)).plank1!),
  },
  {
    id: 'garden',
    title: 'Your first building',
    text: [
      'Buildings gather materials by themselves, whatever your active task is. A garden grows herbs.',
    ],
    isDone: hasGarden,
    advice: (game) => {
      const cost = game.cost(garden(game));
      if (!has(game, cost, 'plank1')) return makeGoods(game, 'plank1', cost.plank1!);
      if (!has(game, cost, 'mana')) return getMana(game, cost.mana!);
      return {
        text: 'Buy a Herb garden.',
        place: { tab: 'Buildings', areas: { buildingLine: 'garden' } },
        target: 'garden1',
      };
    },
  },
  {
    id: 'bar',
    title: 'Smelt a copper bar',
    text: [
      'That’s your first building. Now for something to wear: a Pine staff, which makes your wisps give more mana.',
      'It needs a bit of metal. Mine copper, then smelt it.',
    ],
    isDone: (game) => hasStaff(game) || has(game, game.craftCost(staff(game)), 'bar1'),
    advice: (game) => makeGoods(game, 'bar1', game.craftCost(staff(game)).bar1!),
  },
  {
    id: 'morePlanks',
    title: 'Planks for the staff',
    text: ['The rest of the staff is wood, so it’s back to the pines and the saw.'],
    isDone: (game) => hasStaff(game) || has(game, game.craftCost(staff(game)), 'plank1'),
    advice: (game) => makeGoods(game, 'plank1', game.craftCost(staff(game)).plank1!),
  },
  {
    id: 'staff',
    title: 'Craft your first equipment',
    text: [
      'You make items under Crafting. The first one you make for each slot goes on straight away.',
    ],
    isDone: hasStaff,
    advice: (game) => {
      const cost = game.craftCost(staff(game));
      if (!has(game, cost, 'bar1')) return makeGoods(game, 'bar1', cost.bar1!);
      if (!has(game, cost, 'plank1')) return makeGoods(game, 'plank1', cost.plank1!);
      if (!has(game, cost, 'mana')) return getMana(game, cost.mana!);
      return {
        text: 'Craft the Pine staff.',
        place: { tab: 'Equipment', areas: { equipmentArea: 'crafting', craftingArea: 'make' } },
        target: 'staff1',
      };
    },
  },
  {
    id: 'crafting',
    title: 'Improve and enchant',
    text: [
      'You’re wearing your staff now. Improve makes an item stronger, and Enchant gives it a second bonus.',
      'Enchant uses essence. Write uses runes, to put words on your items for more bonuses. Next you’ll see where both come from.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Equipment', areas: { equipmentArea: 'crafting' } },
      target: 'crafting-areas',
    }),
  },
  {
    id: 'processing',
    title: 'More to make',
    text: [
      'Whatever you make from raw materials starts on the Processing tab. You know Process already.',
      'Refine makes essence. Alchemy makes potions, which you use on the Magic tab. Runecrafting turns essence into runes. Each of them is a skill of its own.',
    ],
    advice: () => ({ text: '', place: { tab: 'Processing' }, target: 'processing-areas' }),
  },
  {
    id: 'ruin',
    title: 'Something under the washing',
    text: [
      'The green hump behind your kiln turns out to be a house. People have tried the Waking before you, and what they left is still in the ground.',
      'You dig on the Explore tab. Digging is free, and your active task carries on meanwhile.',
    ],
    isDone: (game) => game.dig() !== null || hasDug(game),
    advice: () => ({ ...DIG, text: 'Tap Dig.', target: 'start-dig' }),
  },
  {
    id: 'dig',
    title: 'Dig it up',
    text: [
      'Tap tiles to uncover them. A number says how many of the eight tiles around it hide something, so dig near high numbers and stay away from blanks.',
      'You keep whatever you uncover completely before your strokes run out.',
    ],
    isDone: hasDug,
    advice: (game) => ({
      ...DIG,
      text: game.dig() ? 'Uncover as much as you can.' : 'Tap Dig.',
      target: game.dig() ? 'dig-ground' : 'start-dig',
    }),
  },
  {
    id: 'leads',
    title: 'Luck and leads',
    text: [
      'Most finds give a small bonus. Very rarely, the ground glows. That means there’s a wonder in it, which gives a huge permanent bonus.',
      'Leads are clues to better places to dig, and you get a new one every 15 minutes. Use one for a richer, luckier dig, or save them up to find hidden ruins. If you’re busy, your crew can use them for you.',
    ],
    advice: () => ({ ...DIG, text: '', target: 'leads' }),
  },
  {
    id: 'trips',
    title: 'Familiars and trips',
    text: [
      'Now and then an animal finds you while you work, and stays as your familiar. You can see them all on the Equipment tab.',
      'One can come along and help you work. The ones at home can go on trips, here under Trips, and bring back materials and sometimes a lead. Any of them can help you dig, and each is good at something else.',
    ],
    advice: () => ({ text: '', place: { tab: 'Explore' }, target: 'area.trips' }),
  },
  {
    id: 'research',
    title: 'Research',
    text: [
      'Research costs mana and materials. Each rank gives you a bonus that lasts until you rewrite the myth.',
    ],
    advice: () => ({ text: '', target: 'tab.Research' }),
  },
  {
    id: 'story',
    title: 'Back to the story',
    text: [
      'Come back here for new chapters, and to draw a circle when you’re ready. Each one makes you permanently stronger.',
      'Deeds are here too: small goals, each with a reward.',
    ],
    advice: () => ({ text: '', target: 'tab.Story' }),
  },
  {
    id: 'character',
    title: 'Character',
    text: ['This shows your levels, what you’re wearing, and what all your bonuses add up to.'],
    advice: () => ({ text: '', target: 'tab.Character' }),
  },
  {
    id: 'log',
    title: 'Log',
    text: [
      'If you miss a message, you can read it here. The latest ones are at the bottom of every page, too.',
    ],
    advice: () => ({ text: '', target: 'tab.Log' }),
  },
  {
    id: 'settings',
    title: 'You’re ready',
    text: [
      'You can make a backup or see this tutorial again under Settings. Always leave a task running when you go. It carries on while you’re away, and you’ll see what you gained when you come back.',
      'A good next goal is a camp or a mine, so that wood and metal come in by themselves too. After that, the first circle.',
    ],
    advice: () => ({ text: '', target: 'tab.Settings' }),
  },
];
