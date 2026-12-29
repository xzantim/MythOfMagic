import { isOver, wholeFinds } from './dig';
import { Amounts, RESOURCE_NAMES, ResourceId, TASKS } from './game.data';
import type { GameService } from './game.service';
import { CHAPTERS } from './story.data';
import { Tab } from './tab-icon';
import type { ViewState } from './view-state';

/** A place on the screen: a tab, and what has to be chosen there to get to it. */
export interface Place {
  tab: Tab;
  areas?: Partial<
    Pick<
      { [K in keyof ViewState]: string },
      | 'magicArea'
      | 'craftingArea'
      | 'processingArea'
      | 'exploreArea'
      | 'family'
      | 'buildingLine'
      | 'gatherArea'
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
  /** The words for it are under the same id in tutorial-texts.data.ts. */
  id: string;
  /** Whether the player has done it. A step without this only explains something. */
  isDone?: (game: GameService) => boolean;
  advice?: (game: GameService) => Advice;
  /** Whether there is nothing to do or to see here now, so that the tutorial goes past it. */
  isSkipped?: (game: GameService) => boolean;
  /** Whether a wandering wisp has to come for this. */
  bringsWisp?: boolean;
  /** The tips of tips.data.ts that say the same. Whoever has done this step doesn't need them. */
  teaches?: string[];
}

/** A few steps that belong together. The player can start with any part from Settings. */
export interface TutorialPart {
  id: string;
  name: string;
  steps: TutorialStep[];
}

/** Only points at something, without asking the player to do anything. */
const show =
  (target: string, place?: Place): (() => Advice) =>
  () => ({ text: '', place, target });

/** What the first wisp costs, and what one herb gives. */
export const FIRST_MANA = 15;
export const MANA_PER_HERB = 5;
/** What the first chapter of the story asks for. */
const FIRST_WORD = CHAPTERS[0].goal.amount;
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

/** The building that the tutorial works towards. */
const garden = (game: GameService) =>
  game.buildingLines.find(({ id }) => id === 'garden')!.tiers[0];
const wisps = (game: GameService) => game.owned().wisp;
const hasGarden = (game: GameService) => game.owned().garden1 > 0;
const totals = (game: GameService) => game.deedState().totals;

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

  // The first time that something goes wrong is the moment to say why.
  const oops =
    game.lastResult() === 'failed'
      ? 'That one went wrong. It happens less often as your level goes up. '
      : '';
  if (game.activeTaskId() === process.id) {
    return { text: `${oops}${have} of ${need} made.`, progress: { have, need } };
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
    place: {
      tab: 'Crafting',
      areas: { craftingArea: 'processing', processingArea: 'process', ...areas },
    },
    target: process.id,
  };
}

/** The first dig. It says one thing at a time, because the tips wait until the tutorial is over. */
function digUp(game: GameService): Advice {
  const place: Place = { tab: 'Explore', areas: { exploreArea: 'dig' } };
  const dig = game.dig();
  if (!dig || isOver(dig)) return { text: 'Tap Dig. It’s free.', place, target: 'start-dig' };
  const lit = dig.known.find((tile) => !dig.open.includes(tile));
  if (lit !== undefined) {
    return {
      text: 'Your wisp can see something down there. Tap the tile with the ◆.',
      place,
      target: `tile.${lit}`,
    };
  }
  const { strokesLeft } = dig;
  const strokes = `You have ${strokesLeft} ${strokesLeft === 1 ? 'stroke' : 'strokes'} left.`;
  let text = 'Tap a tile somewhere near the middle.';
  if (wholeFinds(dig).length > 0) {
    text =
      'The gold line means it’s yours. A number tells you how many of the tiles around it hide something, so dig there.';
  } else if (dig.open.length > 0) {
    text = 'There’s more of it. Open the tiles next to it until all of it is out.';
  }
  return { text: `${text} ${strokes}`, place, target: 'dig-ground' };
}

/** Whatever is still missing for the first chapter. */
function gatherMore(game: GameService): Advice {
  const have = Math.floor(totals(game).gathered);
  const text = `You’ve gathered ${have} of ${FIRST_WORD} materials.`;
  const progress = { have, need: FIRST_WORD };
  if (game.activeTaskId()?.startsWith('gather.')) return { text, target: 'active-task', progress };
  return { ...FORAGE, text: `${text} Tap Forage herbs.`, progress };
}

/**
 * The tutorial. It has to get a new player to the fun quickly, so nearly every step is something to
 * do, and it takes about five minutes: the first mana and the first Wisp, a dig while the wood comes
 * in, a building, and then the first chapter of the story. Everything else has tips of its own, in
 * tips.data.ts, for when it first matters. A new feature that the player has to know about belongs
 * there, unless nobody can play without it.
 */
export const TUTORIAL_PARTS: TutorialPart[] = [
  {
    id: 'wisp',
    name: 'The wisp wakes',
    steps: [
      {
        id: 'forage',
        isDone: (game) =>
          wisps(game) > 0 ||
          game.amounts().mana + game.amounts().plant1 * MANA_PER_HERB >= FIRST_MANA,
        advice: (game) => {
          const advice = getFirstMana(game);
          if (advice.target !== FORAGE.target) return advice;
          return {
            ...advice,
            place: { ...FORAGE.place!, areas: { ...FORAGE.place!.areas, tapMode: 'start' } },
          };
        },
      },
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
    ],
  },
  {
    id: 'house',
    name: 'The house under the hill',
    steps: [
      // The wood comes in while the player digs, so that they never have to sit and wait for it.
      {
        id: 'chop',
        isDone: (game) =>
          game.activeTaskId() === 'gather.log1' || game.amounts().log1 >= 6 || hasGarden(game),
        advice: () => CHOP,
      },
      {
        id: 'dig',
        isDone: (game) => totals(game).dug > 0,
        advice: digUp,
        teaches: ['ruin', 'start', 'ground', 'strokes', 'first', 'part', 'whole', 'number'].map(
          (id) => `archaeology.${id}`,
        ),
      },
      {
        id: 'haul',
        isSkipped: (game) => totals(game).dug === 0,
        advice: show('haul', { tab: 'Explore', areas: { exploreArea: 'dig' } }),
      },
    ],
  },
  {
    id: 'garden',
    name: 'Something of your own',
    steps: [
      {
        id: 'planks',
        isDone: (game) => hasGarden(game) || has(game, game.cost(garden(game)), 'plank1'),
        advice: (game) => makeGoods(game, 'plank1', game.cost(garden(game)).plank1!),
      },
      {
        id: 'light',
        isDone: (game) => totals(game).caught > 0,
        isSkipped: (game) => totals(game).caught > 0,
        advice: () => ({
          text: 'Tap the wandering light. It brings you a present.',
          target: 'wandering-wisp',
        }),
        bringsWisp: true,
        teaches: ['basics.wisp'],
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
    ],
  },
  {
    id: 'word',
    name: 'The first word',
    steps: [
      {
        id: 'gather',
        isDone: (game) => totals(game).gathered >= FIRST_WORD,
        isSkipped: (game) => totals(game).gathered >= FIRST_WORD,
        advice: gatherMore,
      },
      {
        id: 'word',
        advice: show('chapter', { tab: 'Story', areas: { storyArea: 'chapters' } }),
      },
      { id: 'goal', advice: show('waking', { tab: 'Story', areas: { storyArea: 'chapters' } }) },
    ],
  },
];

export const TUTORIAL: TutorialStep[] = TUTORIAL_PARTS.flatMap(({ steps }) => steps);
/** Steps from the very beginning of the longer tutorial that this one took the place of. */
export const OLD_FIRST_STEPS = [
  'book',
  'waking',
  'tabs',
  'task',
  'levels',
  'inventory',
  'restBook',
];
