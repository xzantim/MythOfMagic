import { Amounts, EMPOWERMENTS, RESOURCE_NAMES, ResourceId, TASKS } from './game.data';
import type { GameService } from './game.service';
import { LEVELS_PER_WISDOM } from './perks.data';
import { SEED_LEVEL } from './garden.data';
import { SEALS, SEALS_FOR } from './prestige.data';
import { GIFT_EVERY, MOST_QUESTS } from './quests.data';
import { Tab } from './tab-icon';
import type { ViewState } from './view-state';
import { CIRCLES, GIFTS } from './waking.data';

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
      | 'gatherArea'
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
/** Small numbers in words, for the middle of a sentence. */
const COUNTS: Record<number, string> = { 3: 'three', 9: 'nine', 10: 'ten' };
/** What the first rewrite needs. It opens the second task. */
const FIRST_SEAL = SEALS[SEALS_FOR.sideTask - 1];
const FORAGE: Advice = {
  text: 'Tap Forage herbs.',
  place: { tab: 'Gather', areas: { gatherArea: 'gather', family: 'plants' } },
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
/** People only bring quests to someone who has made something, or been seen digging. */
const hasQuests = (game: GameService) => {
  const { crafted, dug, rewritten } = game.deedState().totals;
  return crafted + dug + rewritten > 0;
};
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
        ? 'Your Wisps are making more. If you don’t want to wait, forage some herbs and consume them.'
        : 'Wait for a herb and then consume it.';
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
      text: `You need ${rawNeed} ${RESOURCE_NAMES[raw].toLowerCase()}. Tap ${gather.name}.`,
      place: { tab: 'Gather', areas: { gatherArea: 'gather', ...areas } },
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

/**
 * The story and the goal, then everything up to the first equipment, the first dig and the first
 * quest, and then past the other screens. A new feature that the player has to know about needs a
 * place here too.
 */
export const TUTORIAL: TutorialStep[] = [
  {
    id: 'book',
    title: 'How it starts',
    text: [
      'Your valley has been getting darker for years. The river runs slow, bread doesn’t rise like it used to, and nobody knows why.',
      'Now you’ve found an old book. The pages are blank, except for two with a ritual on them, called the Waking. You can read here how you found it, and new chapters appear as you play.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Story', areas: { storyArea: 'chapters' } },
      target: 'chapter',
    }),
  },
  {
    id: 'waking',
    title: 'Your goal',
    text: [
      `You don’t know what the Waking does, but you’ve decided to perform it. That’s the goal of the game. It takes ${COUNTS[CIRCLES.length]} circles and then ${COUNTS[GIFTS.length]} gifts, so you’ll be busy for a long time.`,
      `For the first circle you need level ${CIRCLES[0].level} in every skill, and some materials. You can always see here how far you are.`,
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
      'You need mana to make and buy things, and at first you get it from herbs.',
      'You collect herbs, wood and metal on the Gather tab.',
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
      'This bar shows what you’re doing. The task repeats until you stop it or run out of materials, even while the game is closed. For now, you can do one task at a time.',
      'Each task trains a skill. As your level goes up, you can work with better materials, and those appear at the top of the list.',
    ],
    advice: () => ({ text: '', target: 'active-task' }),
  },
  {
    id: 'inventory',
    title: 'Your inventory',
    text: [
      'This is everything you own. Tap something to see what it’s for.',
      'You can only store so much of each thing, and anything over that is lost. You can make more room on the Buildings tab, under Stores.',
    ],
    advice: () => ({ text: '', target: 'inventory' }),
  },
  {
    id: 'mana',
    title: 'Turn herbs into mana',
    text: [
      'To get the mana out of your herbs, you have to consume them. You do that on the Magic tab, under Make mana.',
      `Each herb gives you ${MANA_PER_HERB} mana. You need ${FIRST_MANA} for your first upgrade.`,
    ],
    isDone: (game) => game.amounts().mana >= FIRST_MANA || wisps(game) > 0,
    advice: getFirstMana,
  },
  {
    id: 'wisp',
    title: 'Buy your first Wisp',
    text: [
      `Magic upgrades make mana for you all the time, so you don’t have to rely on herbs. The first one is a Wisp, and it costs ${FIRST_MANA} mana.`,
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
    text: ['Your Wisp is making mana now. Next you need wood, for your first building.'],
    isDone: (game) =>
      game.activeTaskId() === 'gather.log1' || game.amounts().log1 >= 10 || hasGarden(game),
    advice: () => ({
      text: 'Tap Chop pine.',
      place: { tab: 'Gather', areas: { gatherArea: 'gather', family: 'wood', tapMode: 'start' } },
      target: 'gather.log1',
    }),
  },
  {
    id: 'visitors',
    title: 'Wandering wisps and small events',
    text: [
      'Now and then a wandering wisp appears somewhere on the screen. Tap it, and it gives you mana or materials.',
      'There are small events, too. When a button for one pops up, tap it and choose what to do. You don’t have to hurry, because wisps and events both wait for you.',
    ],
  },
  {
    id: 'wisps',
    title: 'Get more Wisps',
    text: [
      `While you chop, spend your mana on more Wisps until you have ${WISPS}. Each one costs a little more than the last.`,
      `Once you have ${EMPOWERMENTS[0].owned} of an upgrade, you can pay to empower it, and then all of them make twice as much.`,
    ],
    isDone: (game) => wisps(game) >= WISPS,
    advice: (game) => ({
      text: `You have ${wisps(game)} of ${WISPS} Wisps.`,
      place: { tab: 'Magic', areas: { magicArea: 'upgrades' } },
      target: 'wisp',
      progress: { have: wisps(game), need: WISPS },
    }),
  },
  {
    id: 'planks',
    title: 'Saw some planks',
    text: [
      'On the Processing tab, you can turn two logs and a little mana into a plank. Sometimes it goes wrong and you lose the logs. That happens less often as your level goes up.',
    ],
    isDone: (game) => hasGarden(game) || has(game, game.cost(garden(game)), 'plank1'),
    advice: (game) => makeGoods(game, 'plank1', game.cost(garden(game)).plank1!),
  },
  {
    id: 'garden',
    title: 'Your first building',
    text: [
      'Buildings gather materials for you, whatever task you’re doing. A Herb garden grows herbs.',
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
      'You have your first building. Next, you’ll make a Pine staff, which gives you more mana from your Magic upgrades.',
      'It has some copper in it, so mine copper and then smelt it into a bar.',
    ],
    isDone: (game) => hasStaff(game) || has(game, game.craftCost(staff(game)), 'bar1'),
    advice: (game) => makeGoods(game, 'bar1', game.craftCost(staff(game)).bar1!),
  },
  {
    id: 'morePlanks',
    title: 'Planks for the staff',
    text: ['The staff needs planks as well, so chop some more pine and saw it.'],
    isDone: (game) => hasStaff(game) || has(game, game.craftCost(staff(game)), 'plank1'),
    advice: (game) => makeGoods(game, 'plank1', game.craftCost(staff(game)).plank1!),
  },
  {
    id: 'staff',
    title: 'Make your first equipment',
    text: [
      'You make staffs, clothes and rings on the Equipment tab, under Crafting. You’ll start using your first staff as soon as you’ve made it.',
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
    title: 'Make your equipment better',
    text: [
      'You’re using your staff now. Improve makes an item stronger, and Enchant gives it a second bonus. Every now and then, something you make turns out better than usual and is stronger from the start.',
      'With Write, you put a magic word on an item for another bonus. You need essence to enchant and runes to write, and you make both on the Processing tab.',
      'Once you’ve made a few items, you can save what you’re wearing under Outfits. Then one tap changes everything, or an outfit goes on by itself for the tasks you choose.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Equipment', areas: { equipmentArea: 'crafting' } },
      target: 'crafting-areas',
    }),
  },
  {
    id: 'processing',
    title: 'Essence, potions and runes',
    text: [
      'Refine turns materials into essence, and Runecrafting turns essence into runes. Alchemy makes potions, which give you a bonus for a while. You use those on the Magic tab.',
      'Runes also cast spells. Try them in different rows under Spells on the Magic tab, and see what you discover.',
      'Each of these is a skill of its own. The circles need a high level in all of them, so don’t leave any out.',
    ],
    advice: () => ({ text: '', place: { tab: 'Processing' }, target: 'processing-areas' }),
  },
  {
    id: 'queue',
    title: 'Queue and mastery',
    text: [
      'With Queue, you can line up a few tasks to do one after another. That’s useful when you’re going to be away for a while.',
      `The more you work with a material, the higher your mastery of it, and that gives you bonuses. Every ${LEVELS_PER_WISDOM} mastery levels earn you a point of wisdom, which you can spend on perks at the bottom of this page.`,
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Gather', areas: { gatherArea: 'gather' } },
      target: 'queue',
    }),
  },
  {
    id: 'ruin',
    title: 'Go on a dig',
    text: [
      'The grassy mound behind your kiln turns out to be a buried house. Whoever lived there tried to perform the Waking too, long before you.',
      'Go and see what they left behind. Digging is free, and your active task carries on in the meantime.',
    ],
    isDone: (game) => game.dig() !== null || hasDug(game),
    advice: () => ({ ...DIG, text: 'Tap Dig.', target: 'start-dig' }),
  },
  {
    id: 'dig',
    title: 'How to dig',
    text: [
      'Tap a tile to uncover it. The number tells you how many of the eight tiles around it have something in them, so dig next to the high numbers.',
      'The dig is over when you run out of strokes. You keep everything that you’ve uncovered completely.',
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
    title: 'Leads and finds',
    text: [
      'A lead is a clue to a better place to dig. You get a new one every 15 minutes. You can use it yourself, send your crew, or save up leads to find another ruin.',
      'You can find artefacts, blueprints and things that people wrote long ago. If you’re very lucky, you’ll find a wonder, which gives you a powerful permanent bonus.',
    ],
    advice: () => ({ ...DIG, text: '', target: 'leads' }),
  },
  {
    id: 'trips',
    title: 'Familiars',
    text: [
      'Sometimes an animal finds you while you work, and becomes your familiar. Choose one to take along on the Equipment tab, and it helps you with your tasks.',
      'You can send the others on trips from here. They bring back materials, and sometimes a lead or an egg. An egg hatches in a few hours, and some hold a familiar in a rare colour. Familiars can help you dig, too.',
    ],
    advice: () => ({ text: '', place: { tab: 'Explore' }, target: 'area.trips' }),
  },
  {
    id: 'quests',
    title: 'Take on a quest',
    text: [
      `People in the valleys need help with all sorts of things. You can take on ${COUNTS[MOST_QUESTS]} quests at once, and there’s no time limit.`,
      `You get a reward for each quest, and a permanent bonus for every ${COUNTS[GIFT_EVERY]} you finish.`,
    ],
    isDone: (game) => game.hasTakenQuest(),
    advice: (game) => ({
      text: hasQuests(game)
        ? 'Pick a quest and tap Take it on.'
        : 'The first quests come once you’ve made an item or been on a dig.',
      place: { tab: 'Explore', areas: { exploreArea: 'quests' } },
      target: 'quest-offers',
    }),
  },
  {
    id: 'guilds',
    title: 'Guilds',
    text: [
      'Farmers, builders, rangers, mages and scholars each have a guild. You can join one of them in every telling, and you stay with it until you rewrite the myth.',
      'A guild gives you a series of quests. Each one earns you a permanent bonus, and there’s a permanent title at the end. They’ll also tell you old stories, and some of those are about the Waking.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Explore', areas: { exploreArea: 'guilds' } },
      target: 'area.guilds',
    }),
  },
  {
    id: 'dreams',
    title: 'Bad dreams',
    text: [
      'Most of the ruins have a bad dream that still walks about at night, and you can try to see it off here. The fight takes about a minute. It goes by itself, but you do better if you cast at the right moments.',
      'Each dream has a weakness: a potion, a word and a familiar that help against it. You lose nothing if it beats you, so you can always try again.',
    ],
    advice: () => ({
      text: '',
      place: { tab: 'Explore', areas: { exploreArea: 'dreams' } },
      target: 'area.dreams',
    }),
  },
  {
    id: 'plots',
    title: 'Your garden',
    text: [
      `From level ${SEED_LEVEL} in Foraging, you find seeds while you forage. You plant those in your own garden on the Gather tab, and every plant gives you a small bonus once it’s fully grown.`,
      'Two plants next to an empty plot can cross into something new. The seed book there has a clue for each one, and nothing ever withers.',
    ],
    // Only the tab, because the garden isn't there until the player has found some seeds.
    advice: () => ({ text: '', place: { tab: 'Gather' }, target: 'tab.Gather' }),
  },
  {
    id: 'progress',
    title: 'Your progress',
    text: [
      'This shows what you need for the next chapter of the story, and how your quests and your guild are going. If something is ready or waits for you on another tab, it’s at the top. Tap it to go there.',
      'It also shows your momentum. Wisps, events, digs, trips and quests each make you a little faster for 15 minutes, and give you more XP. The more different things you do, the bigger the bonus.',
    ],
    advice: () => ({ text: '', target: 'progress' }),
  },
  {
    id: 'research',
    title: 'Research',
    text: [
      'Research makes you better at things: faster tasks, more mana, cheaper items and so on. You pay for each rank with mana and materials.',
    ],
    advice: () => ({ text: '', place: { tab: 'Research' }, target: 'tab.Research' }),
  },
  {
    id: 'story',
    title: 'Back to the story',
    text: [
      'The blank pages in your book will slowly fill up with the Myth of Magic, the story of how the world was first woken up. Come back to this tab for new chapters.',
      'You also draw your circles here, under Waking, and each one makes you permanently stronger. Deeds are small goals with permanent rewards, and titles are harder ones that give you more. Anything you dig up with writing on it goes under Lost texts. And if you ever do something odd, you may find a secret.',
    ],
    advice: () => ({ text: '', place: { tab: 'Story' }, target: 'story-areas' }),
  },
  {
    id: 'rewrite',
    title: 'Rewriting the myth',
    text: [
      `At level ${FIRST_SEAL.level} in every skill and chapter ${FIRST_SEAL.chapter} of the story, you can rewrite the myth. That means starting again, with your skills back at level 1 and your stores empty. But you’ll be much faster the second time, you can run a second task alongside the first, and an apprentice helps with the buying.`,
      'You keep the story, your circles, your familiars and what you’ve dug up. You’ll rewrite the myth several times before you can perform the Waking.',
    ],
    advice: () => ({ text: '', place: { tab: 'Story' }, target: 'area.rewrite' }),
  },
  {
    id: 'character',
    title: 'Character and Log',
    text: [
      'Character shows your levels, your equipment and what all your bonuses add up to. It also has your collection book, with everything there is to find. If you miss a message, you can read it in the Log, next to it.',
    ],
    advice: () => ({ text: '', target: 'tab.Character' }),
  },
  {
    id: 'settings',
    title: 'You’re ready',
    text: [
      'Under Settings, you can turn on the sound, install the game like an app, make a backup of it, or start this tutorial again. Before you stop playing, start a task. It carries on without you, and you’ll see what you got when you come back.',
      'Each day in a row that you come back makes your tasks a little faster, and after a week there’s a gift. Five times a year the valleys have a festival, which you’ll find on the Explore tab.',
      'A good next step is to build a camp and a mine, which gather wood and metal for you. After that, work towards your first circle.',
    ],
    advice: () => ({ text: '', target: 'tab.Settings' }),
  },
];
