import { Amounts, RESOURCE_NAMES, ResourceId, TASKS } from './game.data';
import type { GameService } from './game.service';
import { Tab } from './tab-icon';
import type { ViewState } from './view-state';

/** A place on the screen: a tab, and what has to be chosen there to get to it. */
export interface Place {
  tab: Tab;
  areas?: Partial<
    Pick<
      { [K in keyof ViewState]: string },
      | 'magicArea'
      | 'processingArea'
      | 'exploreArea'
      | 'family'
      | 'buildingLine'
      | 'gatherArea'
      | 'tapMode'
      | 'storyArea'
      | 'equipmentArea'
      | 'craftingArea'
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
  /** The words for it are under the same id in tutorial-texts.data.ts. */
  id: string;
  /** Whether the player has done it. A step without this only explains something. */
  isDone?: (game: GameService) => boolean;
  /** Whether the player can leave it for later. It then never waits for them. */
  isOptional?: boolean;
  advice?: (game: GameService) => Advice;
  /** Whether this is the end of a part, where the player can take a break. */
  isRest?: boolean;
}

/** A few steps that belong together. The player can stop after each part and carry on later. */
export interface TutorialPart {
  id: string;
  name: string;
  steps: TutorialStep[];
}

/** Only points at something, without asking the player to do anything. */
const show =
  (target: string, place?: Place): (() => Advice) =>
  () => ({ text: '', place, target });

export const WISPS = 5;
/** What the first wisp costs, and what one herb gives. */
export const FIRST_MANA = 15;
export const MANA_PER_HERB = 5;
const FORAGE: Advice = {
  text: 'Tap Forage herbs.',
  place: { tab: 'Gather', areas: { gatherArea: 'gather', family: 'plants' } },
  target: 'gather.plant1',
};

const CHOP: Advice = {
  text: 'Tap Chop pine.',
  place: { tab: 'Gather', areas: { gatherArea: 'gather', family: 'wood', tapMode: 'start' } },
  target: 'gather.log1',
};

/** The upgrades and items that the tutorial works towards. */
const garden = (game: GameService) =>
  game.buildingLines.find(({ id }) => id === 'garden')!.tiers[0];
const camp = (game: GameService) => game.buildingLines.find(({ id }) => id === 'camp')!.tiers[0];
const wisps = (game: GameService) => game.owned().wisp;
const hasGarden = (game: GameService) => game.owned().garden1 > 0;
const hasCamp = (game: GameService) => game.owned().camp1 > 0;

const herbLore = (game: GameService) => game.research.find(({ id }) => id === 'herbLore')!;
/** People only bring quests to someone who has put something up, or is known for other things. */
const hasQuests = (game: GameService) => {
  const { crafted, dug, rewritten } = game.deedState().totals;
  return hasGarden(game) || hasCamp(game) || crafted + dug + rewritten > 0;
};
const hasRefined = (game: GameService) =>
  !!game.activeTaskId()?.startsWith('refine.') || game.deedState().totals.refined > 0;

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

/** Says when the player has enough Wisps to empower them. Until then it only points at them. */
function empowerWisps(game: GameService): Advice {
  const place: Place = { tab: 'Magic', areas: { magicArea: 'upgrades' } };
  const wisp = game.upgrades[0];
  if (!game.canEmpower(wisp)) return { text: '', place, target: 'wisp' };
  const need = game.nextEmpowerment(wisp)!.cost.mana ?? 0;
  const have = Math.floor(game.amounts().mana);
  const text = `You have ${wisps(game)} Wisps, so you can empower them`;
  return {
    text: have < need ? `${text} once you have ${need} mana.` : `${text} now.`,
    place,
    target: 'empower.wisp',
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

/** How to line up a task behind the one that is going on. */
function lineUp(game: GameService): Advice {
  // With nothing going on, the task would start straight away and the player would see no queue.
  if (!game.activeTask()) return FORAGE;
  const isChopping = game.activeTaskId() === 'gather.log1';
  const task = isChopping ? 'gather.ore1' : 'gather.log1';
  return {
    text: `Tap + Queue below ${isChopping ? 'Mine copper' : 'Chop pine'}.`,
    place: {
      tab: 'Gather',
      areas: { gatherArea: 'gather', family: isChopping ? 'metals' : 'wood', tapMode: 'start' },
    },
    target: `queue.${task}`,
  };
}

/** Points at the queue. If the player has emptied it, there is nothing to see until they fill it. */
const showQueue = (game: GameService): Advice =>
  game.queue().length > 0 ? { text: '', target: 'queue' } : lineUp(game);

/** How to pick enough herbs, for something that uses the herbs themselves. */
function pickHerbs(game: GameService, need: number): Advice {
  const have = Math.floor(game.amounts().plant1);
  const progress = { have, need };
  if (game.activeTaskId() !== 'gather.plant1') {
    return { ...FORAGE, text: `You need ${need} herbs. Tap Forage herbs.`, progress };
  }
  return { text: `Forage herbs: ${have} of ${need} so far.`, progress };
}

/** Waits for the mana, if the player should hold on to their herbs. */
function saveMana(game: GameService, need: number): Advice {
  if (wisps(game) === 0) return getMana(game, need);
  const have = Math.floor(game.amounts().mana);
  return {
    text: `You have ${have} of ${need} mana. Your Wisps are making more.`,
    progress: { have, need },
  };
}

/**
 * The main tutorial: the story and the goal, then gathering, mana, the first two buildings, the
 * queue, research, the first quest, the first essence and a look at crafting. Testers found it too fast once, so each
 * step is about one thing, and what the player does comes between what they read. It only shows what
 * they can use straight away. Everything that comes later has tips of its own, in tips.data.ts, for
 * the first visit there. A new feature that the player has to know about needs a place in one of
 * the two.
 */
export const TUTORIAL_PARTS: TutorialPart[] = [
  {
    id: 'book',
    name: 'The book and your first herbs',
    steps: [
      {
        id: 'book',
        advice: show('chapter', { tab: 'Story', areas: { storyArea: 'chapters' } }),
      },
      {
        id: 'waking',
        advice: show('waking', { tab: 'Story', areas: { storyArea: 'chapters' } }),
      },
      {
        id: 'tabs',
        advice: show('tabs'),
      },
      {
        id: 'forage',
        isDone: (game) => game.activeTaskId() === 'gather.plant1' || wisps(game) > 0,
        advice: () => ({
          ...FORAGE,
          place: { ...FORAGE.place!, areas: { ...FORAGE.place!.areas, tapMode: 'start' } },
        }),
      },
      {
        id: 'task',
        advice: show('active-task'),
      },
      {
        id: 'levels',
        advice: show('skill', { tab: 'Gather', areas: { gatherArea: 'gather' } }),
      },
      {
        id: 'inventory',
        advice: show('inventory'),
      },
      { id: 'restBook', isRest: true },
    ],
  },
  {
    id: 'building',
    name: 'Mana and your first building',
    steps: [
      {
        id: 'mana',
        isDone: (game) => game.amounts().mana >= FIRST_MANA || wisps(game) > 0,
        advice: getFirstMana,
      },
      {
        id: 'wisp',
        isDone: (game) => wisps(game) > 0,
        // Somebody who has skipped the step before doesn't have the mana yet.
        advice: (game) =>
          game.amounts().mana < FIRST_MANA
            ? getFirstMana(game)
            : {
                text: 'Buy a Wisp.',
                place: { tab: 'Magic', areas: { magicArea: 'upgrades' } },
                target: 'wisp',
              },
      },
      {
        id: 'rate',
        advice: show('inventory'),
      },
      {
        id: 'chop',
        isDone: (game) =>
          game.activeTaskId() === 'gather.log1' || game.amounts().log1 >= 10 || hasGarden(game),
        advice: () => CHOP,
      },
      {
        id: 'wisps',
        isDone: (game) => wisps(game) >= WISPS,
        advice: (game) => ({
          text: `You have ${wisps(game)} of ${WISPS} Wisps.`,
          place: { tab: 'Magic', areas: { magicArea: 'upgrades' } },
          target: 'wisp',
          progress: { have: wisps(game), need: WISPS },
        }),
      },
      {
        id: 'empower',
        isOptional: true,
        isDone: (game) => game.empowered().wisp > 0,
        advice: empowerWisps,
      },
      {
        id: 'planks',
        isDone: (game) => hasGarden(game) || has(game, game.cost(garden(game)), 'plank1'),
        advice: (game) => makeGoods(game, 'plank1', game.cost(garden(game)).plank1!),
      },
      {
        id: 'garden',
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
      // The player reads the next steps while the wood for the second building comes in.
      {
        id: 'pine',
        isDone: (game) =>
          game.activeTaskId() === 'gather.log1' ||
          hasCamp(game) ||
          has(game, game.cost(camp(game)), 'plank1'),
        advice: () => CHOP,
      },
      {
        id: 'stores',
        advice: show('area.stores', { tab: 'Buildings', areas: { buildingLine: 'stores' } }),
      },
      { id: 'restBuilding', isRest: true },
    ],
  },
  {
    id: 'camp',
    name: 'A second building',
    steps: [
      {
        id: 'plan',
        advice: show('camp1', { tab: 'Buildings', areas: { buildingLine: 'camp' } }),
      },
      { id: 'progress', advice: show('progress') },
      { id: 'visitors' },
      {
        id: 'morePlanks',
        isDone: (game) => hasCamp(game) || has(game, game.cost(camp(game)), 'plank1'),
        advice: (game) => makeGoods(game, 'plank1', game.cost(camp(game)).plank1!),
      },
      {
        id: 'bar',
        isDone: (game) => hasCamp(game) || has(game, game.cost(camp(game)), 'bar1'),
        advice: (game) => makeGoods(game, 'bar1', game.cost(camp(game)).bar1!),
      },
      {
        id: 'camp',
        isDone: hasCamp,
        advice: (game) => {
          const cost = game.cost(camp(game));
          if (!has(game, cost, 'bar1')) return makeGoods(game, 'bar1', cost.bar1!);
          if (!has(game, cost, 'plank1')) return makeGoods(game, 'plank1', cost.plank1!);
          if (!has(game, cost, 'mana')) return getMana(game, cost.mana!);
          return {
            text: 'Buy a Pine camp.',
            place: { tab: 'Buildings', areas: { buildingLine: 'camp' } },
            target: 'camp1',
          };
        },
      },
      { id: 'restCamp', isRest: true },
    ],
  },
  {
    id: 'queue',
    name: 'Lining up tasks',
    steps: [
      {
        id: 'lineUp',
        // The first task may have started already. The one before it then waits to come back.
        isDone: (game) => game.queue().length > 0,
        advice: lineUp,
      },
      { id: 'queueNext', advice: showQueue },
      { id: 'queueList', advice: showQueue },
      { id: 'queuePause', advice: showQueue },
      { id: 'restQueue', isRest: true },
    ],
  },
  {
    id: 'stronger',
    name: 'Research, quests and crafting',
    steps: [
      {
        id: 'research',
        isDone: (game) => game.ranks().herbLore > 0,
        advice: (game) => {
          const cost = game.researchCost(herbLore(game));
          if (cost && !has(game, cost, 'plant1')) return pickHerbs(game, cost.plant1!);
          if (cost && !has(game, cost, 'mana')) return saveMana(game, cost.mana!);
          return { text: 'Learn Herb lore.', place: { tab: 'Research' }, target: 'herbLore' };
        },
      },
      {
        id: 'quests',
        isDone: (game) => game.hasTakenQuest(),
        advice: (game) => ({
          text: hasQuests(game)
            ? 'Pick a quest and tap Take it on.'
            : 'The first quests come once you have a building.',
          place: { tab: 'Explore', areas: { exploreArea: 'quests' } },
          target: 'quest-offers',
        }),
      },
      {
        id: 'questGoing',
        advice: show('your-quests', { tab: 'Explore', areas: { exploreArea: 'quests' } }),
      },
      {
        id: 'processing',
        isDone: hasRefined,
        advice: (game) => {
          const need = TASKS.find(({ id }) => id === 'refine.plant1')!.cost!.plant1!;
          if (game.amounts().plant1 < need) return pickHerbs(game, need);
          return {
            text: 'Tap Refine herbs.',
            place: {
              tab: 'Processing',
              areas: { processingArea: 'refine', family: 'plants', tapMode: 'start' },
            },
            target: 'refine.plant1',
          };
        },
      },
      {
        id: 'crafting',
        advice: show('staff1', {
          tab: 'Equipment',
          areas: { equipmentArea: 'crafting', craftingArea: 'make' },
        }),
      },
      { id: 'ready', advice: show('progress') },
    ],
  },
];

export const TUTORIAL: TutorialStep[] = TUTORIAL_PARTS.flatMap(({ steps }) => steps);
