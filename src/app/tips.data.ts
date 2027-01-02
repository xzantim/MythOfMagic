import type { AnimationService } from './animation.service';
import { COPIES_FOR_RANK, LEAD_SECONDS, MOST_LEADS, RUINS } from './archaeology.data';
import type { ArchaeologyService } from './archaeology.service';
import {
  Dig,
  Find,
  FindKind,
  LEVELS_PER_STROKE,
  findAt,
  hintAt,
  isWhole,
  pickStrokes,
  strokesFor,
  wholeFinds,
} from './dig';
import { GODS_TO_READ, SCORE_LINES, STRENGTH_NEEDED } from './divinity.data';
import type { DivinityService } from './divinity.service';
import type { AttributeService } from './attribute.service';
import type { DelveService } from './delve.service';
import type { DreamService } from './dream.service';
import type { FamiliarService } from './familiar.service';
import {
  Amounts,
  FAMILIES,
  MAX_IMPROVEMENTS,
  RESOURCE_NAMES,
  ResourceId,
  RING_FINGERS,
  TASKS,
  listAmounts,
} from './game.data';
import type { GameService } from './game.service';
import type { GuildPlanner } from './guild-planner.service';
import type { GuildService } from './guild.service';
import { GUILDS_LEVEL } from './guilds.data';
import { LEVELS_PER_WISDOM } from './perks.data';
import type { PerkService } from './perk.service';
import { CONCENTRATIONS, POTIONS, stepLevel } from './potions.data';
import { SEALS, SEALS_FOR } from './prestige.data';
import type { PrestigeService } from './prestige.service';
import { CANDLE_SECONDS, RITUAL_SECONDS } from './rituals.data';
import { SHAPING_REST } from './shaping.data';
import type { ShapingService } from './shaping.service';
import type { StoryService } from './story.service';
import { STORES, Store, storeOf } from './storage.data';
import { WORKS } from './works.data';
import type { StorageService } from './storage.service';
import type { GuideId, ViewState } from './view-state';
import type { ListeningPlanner } from './listening-planner.service';
import type { ListeningService } from './listening.service';
import type { MomentService } from './moment.service';
import type { WispService } from './wisp.service';

/** What a tip can look at to decide whether its moment has come, and what it says. */
export interface TipContext {
  game: GameService;
  view: ViewState;
  animation: AnimationService;
  archaeology: ArchaeologyService;
  attributes: AttributeService;
  delve: DelveService;
  divinity: DivinityService;
  dreams: DreamService;
  familiars: FamiliarService;
  guilds: GuildService;
  guildPlanner: GuildPlanner;
  moments: MomentService;
  perks: PerkService;
  prestige: PrestigeService;
  shaping: ShapingService;
  storage: StorageService;
  story: StoryService;
  temple: ListeningService;
  templePlanner: ListeningPlanner;
  wisps: WispService;
}

/**
 * A bubble that points at something on the page. It waits until the player is there and its moment
 * has come, so what they do decides which tip comes next.
 */
export interface Tip {
  /** Starts with the id of its guide, such as 'equipment.worn'. */
  id: string;
  title: string;
  /** One paragraph each. Short, because the bubble must not cover what it talks about. */
  text: (now: TipContext) => string[];
  /** The data-tour attribute of what it points at. */
  target: (now: TipContext) => string;
  /** The data-tour attribute of something bigger that the bubble must not cover either. */
  beside?: string;
  /** Whether its moment has come. Without this, it comes as soon as the player is there. */
  when?: (now: TipContext) => boolean;
  /** Whether the player has done what it asks. Then it goes away by itself. */
  isDone?: (now: TipContext) => boolean;
}

/** The tips for one screen, or for one area of it. */
interface TipGroup {
  isHere: (now: TipContext) => boolean;
  tips: Tip[];
}

/** Everything that the game explains about a part of it, on the first visits there. */
export interface Guide {
  id: GuideId;
  /** Whether the player is at that screen. */
  isHere: (view: ViewState) => boolean;
  /** Whether the player knows their way already, because they played before there were tips. */
  isKnown: (now: TipContext) => boolean;
  groups: TipGroup[];
}

// --- The basics ----------------------------------------------------------------------------------

/** A store counts as nearly full from this share on. */
const NEARLY_FULL = 0.9;

/** The first store that has hardly any room left for something, and what that is. */
function fullStore({ game }: TipContext): { store: Store; id: ResourceId } | undefined {
  const caps = game.caps();
  for (const resource of game.resources) {
    const { id } = resource;
    if (game.amounts()[id] < caps[id] * NEARLY_FULL) continue;
    return { store: STORES.find((store) => store.id === storeOf(resource))!, id };
  }
  return undefined;
}
const isQueuePaused = ({ game }: TipContext) => game.queuePaused() && game.queue().length > 0;
/** For what a new player needs to know soon, but not in the first moments after the tutorial. */
const isCalm = ({ view }: TipContext) => view.waitingNews() !== 'all';
/** The highest level in gathering. */
const gatherLevel = ({ game }: TipContext) =>
  Math.max(...FAMILIES.map(({ skill }) => game.levels()[skill].level));
/** From this level on, the player has seen how levels work. */
const KNOWS_LEVELS = 10;
const herbLore = ({ game }: TipContext) => game.research.find(({ id }) => id === 'herbLore')!;
const hasEmpowered = ({ game }: TipContext) => game.deedState().totals.empowered > 0;

/** What matters on every tab, or comes too early for a guide of its own. Each has its own moment. */
const BASICS: Guide = {
  id: 'basics',
  isHere: () => true,
  isKnown: ({ game }) => {
    const { caught, empowered, rewritten } = game.deedState().totals;
    return rewritten > 0 || (empowered > 0 && caught >= 3);
  },
  groups: [
    {
      isHere: () => true,
      tips: [
        {
          id: 'basics.wisp',
          title: 'A wandering wisp',
          text: () => [
            'Tap this light, and it gives you mana or materials.',
            'Another one comes every so often. They wait for you, so you don’t have to hurry.',
          ],
          target: () => 'wandering-wisp',
          when: ({ wisps }) => wisps.waiting() > 0,
          isDone: ({ wisps }) => wisps.waiting() === 0,
        },
        {
          id: 'basics.event',
          title: 'Something’s happened',
          text: () => [
            'Small things happen while you work. Tap here to see what it is, and choose what to do.',
            'Each choice says what you could get. There’s no hurry: it waits until you have time.',
          ],
          target: () => 'moment',
          when: ({ moments }) => !!moments.waiting(),
          isDone: ({ moments }) => !moments.waiting(),
        },
        {
          id: 'basics.pause',
          title: 'Your queue is paused',
          text: () => [
            'If you start a task yourself, or tap Stop, the queue pauses. You don’t lose what’s in it. If the task before it wasn’t finished, the rest of it waits there too.',
            'When you want it to go on, tap Carry on.',
          ],
          target: () => 'queue',
          when: isQueuePaused,
          isDone: (now) => !isQueuePaused(now),
        },
        {
          id: 'basics.queue',
          title: 'Change your queue',
          text: () => [
            'You can choose how many times to do each task, take one out, or have the whole queue repeat.',
            'If you choose “until full”, the task ends when its store is full.',
          ],
          target: () => 'queue',
          beside: 'queue-open',
          when: ({ game, view }) => view.queueOpen() && game.queue().length > 0,
        },
        {
          id: 'basics.room',
          title: 'No more room',
          text: () => [
            'Your task waits, because you can’t store what it makes. You get no XP until there’s room.',
            'Tap here to send half of it to the valley. The people there can use it, and they thank you with a bonus that grows with every gift.',
          ],
          target: () => 'valley',
          when: ({ game }) => {
            const task = game.activeTask();
            return game.isWaiting() && !!task && !!game.valleyWorkFor(task.produces);
          },
          isDone: ({ game }) => !game.isWaiting(),
        },
        {
          id: 'basics.stores',
          title: 'Nearly full',
          text: (now) => {
            const { store, id } = fullStore(now)!;
            return [
              `You can hardly store any more ${RESOURCE_NAMES[id].toLowerCase()}. Once the store is full, the task that makes them waits, and you get no XP from it.`,
              `Use some up, send some to the valley, or make your ${store.name} bigger under Stores on the Buildings tab.`,
            ];
          },
          target: () => 'inventory',
          when: (now) => !!fullStore(now),
          isDone: ({ storage }) => STORES.some(({ id }) => storage.levels()[id] > 0),
        },
        {
          id: 'basics.chance',
          title: 'It can go wrong',
          text: () => [
            'This doesn’t work every time, and then you get nothing for it. You still learn something, and the higher your level, the less often it happens.',
          ],
          target: () => 'active-task',
          when: (now) =>
            isCalm(now) &&
            now.game.activeTask()?.successChance !== undefined &&
            gatherLevel(now) < KNOWS_LEVELS,
        },
        {
          id: 'basics.stair',
          title: 'A staircase under the hill',
          text: () => [
            'The map you dug up shows a way down. You’ll find it here, under The Stair.',
            'Monsters wait on it, and you fight them with spells. You can’t lose anything there, and what you win helps everywhere else.',
          ],
          target: () => 'tab.Explore',
          when: ({ attributes, delve, view }) =>
            attributes.isOpen() && !delve.hasSeen() && view.activeTab() !== 'Explore',
          isDone: ({ delve }) => delve.hasSeen(),
        },
        {
          id: 'basics.research',
          title: 'Something to learn',
          text: () => [
            'You have what you need to learn Herb lore. It gives you a lot more mana from the herbs you consume.',
            'Research makes you better at everything it teaches, until you rewrite the myth.',
          ],
          target: () => 'tab.Research',
          when: (now) => {
            const cost = now.game.researchCost(herbLore(now));
            const isThere = now.view.activeTab() === 'Research';
            return isCalm(now) && !isThere && !!cost && now.game.canAfford(cost);
          },
          isDone: ({ game }) => game.ranks().herbLore > 0,
        },
      ],
    },
    {
      isHere: ({ view }) => view.activeTab() === 'Gather' && view.gatherArea() === 'gather',
      tips: [
        {
          id: 'basics.levels',
          title: 'You’re getting better',
          text: () => [
            'Every task trains a skill, and here you can see how far you are from the next level. With a higher level you can work with better materials.',
          ],
          target: () => 'skill',
          when: (now) => isCalm(now) && gatherLevel(now) > 1 && gatherLevel(now) < KNOWS_LEVELS,
        },
        {
          id: 'basics.lineUp',
          title: 'One task after another',
          text: () => [
            'If you tap a card, that task starts straight away. If you tap + Queue, it waits for its turn.',
            'The queue goes on while the game is closed, so fill it before you leave.',
          ],
          target: ({ view }) =>
            `queue.gather.${FAMILIES.find(({ id }) => id === view.family())!.raw}1`,
          when: (now) =>
            isCalm(now) &&
            now.game.owned().garden1 > 0 &&
            !!now.game.activeTask() &&
            now.game.queue().length === 0,
          isDone: ({ game }) => game.queue().length > 0,
        },
      ],
    },
    {
      isHere: ({ view }) => view.activeTab() === 'Buildings',
      tips: [
        {
          id: 'basics.inventory',
          title: 'What you have',
          text: () => [
            'Each card shows what a building costs, and how much of that you have. Everything you own is here too.',
            'Tap something to see what it’s for.',
          ],
          target: () => 'inventory',
          when: (now) =>
            isCalm(now) && now.game.owned().garden1 > 0 && now.game.owned().camp1 === 0,
        },
        {
          id: 'basics.work',
          title: 'Nothing goes to waste',
          text: () => [
            'When a store is full, what these buildings make goes into a work for the whole valley. It gives you a bonus for each level.',
            'Old buildings help as much as new ones, so it’s worth buying more of them.',
          ],
          target: () => 'work',
          when: ({ game, view }) =>
            WORKS.some((work) => work.line === view.buildingLine() && game.knowsWork(work)),
        },
      ],
    },
    {
      isHere: ({ view }) => view.activeTab() === 'Explore' && view.exploreArea() === 'quests',
      tips: [
        {
          id: 'basics.quests',
          title: 'People need your help',
          text: () => [
            'Each quest shows what somebody needs, and what you get for it. Pick one and tap Take it on.',
            'There’s no time limit.',
          ],
          target: () => 'quest-offers',
          when: ({ game }) => !game.hasTakenQuest(),
          isDone: ({ game }) => game.hasTakenQuest(),
        },
        {
          id: 'basics.yourQuest',
          title: 'Your quest',
          text: () => [
            'What you do from now on counts towards this. Once it’s ready, come back here and hand it in.',
          ],
          target: () => 'your-quests',
          when: ({ game }) => game.hasTakenQuest() && game.deedState().totals.helped === 0,
        },
      ],
    },
    {
      isHere: ({ view }) => view.activeTab() === 'Magic' && view.magicArea() === 'upgrades',
      tips: [
        {
          id: 'basics.empower',
          title: 'Empower your Wisps',
          text: ({ game }) => [
            `You have ${game.owned().wisp} Wisps, so you can pay to empower them. After that, all of them make twice as much.`,
            'It works for your other upgrades and your buildings too, once you have enough of them.',
          ],
          target: () => 'empower.wisp',
          when: ({ game }) => game.canEmpower(game.upgrades[0]),
          isDone: hasEmpowered,
        },
      ],
    },
    {
      isHere: ({ view }) =>
        view.activeTab() === 'Crafting' &&
        view.craftingArea() === 'processing' &&
        view.processingArea() === 'refine',
      tips: [
        {
          id: 'basics.refine',
          title: 'Refining',
          text: () => [
            'Here you turn materials into essence. You need it for enchantments and runes, and you can turn essence from herbs into mana.',
            'It fails most of the time at first, so don’t be put off. It gets better as your level goes up.',
          ],
          target: () => 'area.refine',
        },
      ],
    },
    {
      isHere: ({ view }) =>
        view.activeTab() === 'Crafting' &&
        view.craftingArea() === 'processing' &&
        view.processingArea() === 'tools',
      tips: [
        {
          id: 'basics.tools',
          title: 'A tool of your own',
          text: () => [
            'Wake a tool, and it weaves, saws or smelts by itself, whatever you’re doing. It’s half as fast as you, and you learn nothing from it.',
          ],
          target: () => 'tools.sleeping',
          when: ({ animation }) => animation.isOpen() && animation.tools().length === 0,
          isDone: ({ animation }) => animation.tools().length > 0,
        },
        {
          id: 'basics.toolMana',
          title: 'It lives on your mana',
          text: () => [
            'While it works, it takes a part of the mana that comes in, and here you can see what’s left. If you’re saving up for something, let it rest.',
          ],
          target: () => 'tools.mana',
          when: ({ animation }) => animation.tools().length > 0,
        },
      ],
    },
  ],
};

// --- Archaeology ---------------------------------------------------------------------------------

/** What each find looks like in the ground, for a player who has uncovered a part of it. */
const SHAPES: Record<FindKind, string> = {
  shards: 'This is half of a pot of shards. The other half is right beside it.',
  cache: 'This is part of a cache. A cache fills three tiles in a row.',
  artefact:
    'This is part of an artefact. An artefact fills two to five tiles, and each has its own shape.',
  page: 'This is part of a blueprint page. A page fills four tiles, in a square.',
  map: 'This is a lead. It fills only one tile.',
  wonder: 'This is a wonder.',
};
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const LEAD_STROKES = strokesFor(1, true) - strokesFor(1, false);
/** When the player is this short of strokes, they should finish what they have started. */
const FEW_STROKES = 4;

/** The empty tiles that the player has opened, with how many tiles around each have something. */
const emptyTiles = (dig: Dig | null) =>
  (dig?.open ?? [])
    .filter((tile) => !findAt(dig!, tile))
    .map((tile) => ({ tile, hint: hintAt(dig!, tile) }));
/** The first tile with a number, which the player is most likely to look at. */
const numbered = (dig: Dig | null) => emptyTiles(dig).filter(({ hint }) => hint > 0);
const blank = (dig: Dig | null) => emptyTiles(dig).find(({ hint }) => hint === 0);
/** Something that the player has uncovered, but not all of it. */
const started = (dig: Dig | null): Find | undefined =>
  dig?.finds.find(
    (find) => !isWhole(dig, find) && find.tiles.some((tile) => dig.open.includes(tile)),
  );
const openTileOf = (dig: Dig, find: Find) => find.tiles.find((tile) => dig.open.includes(tile));
/** What the player has got out whole, without the pickaxe damaging it. */
const saved = (dig: Dig | null) => (dig ? wholeFinds(dig).filter(({ chipped }) => !chipped) : []);
const slab = (dig: Dig | null) => dig?.slabs.find((tile) => !dig.open.includes(tile));
const used = (dig: Dig | null) => (dig ? dig.strokes - dig.strokesLeft : 0);
const timesDug = ({ game }: TipContext) => game.deedState().totals.dug;

const isAtDig = ({ view }: TipContext, area: string) =>
  view.activeTab() === 'Explore' && view.exploreArea() === 'dig' && view.digArea() === area;

const ARCHAEOLOGY: Guide = {
  id: 'archaeology',
  isHere: (view) => view.activeTab() === 'Explore' && view.exploreArea() === 'dig',
  isKnown: (now) => timesDug(now) >= 5,
  groups: [
    {
      isHere: (now) => isAtDig(now, 'site') && now.archaeology.isDigging(),
      tips: [
        {
          id: 'archaeology.ground',
          title: 'What’s down there',
          text: ({ game }) => [
            // A wonder stays a surprise.
            `There are ${NUMBERS[game.dig()!.finds.filter(({ kind }) => kind !== 'wonder').length]} things buried here. Most of them are bigger than one tile, so you have to open a few tiles to get one out.`,
          ],
          target: () => 'dig-ground',
        },
        {
          id: 'archaeology.strokes',
          title: 'Your strokes',
          text: ({ game }) => [
            `Opening a tile takes one stroke. You have ${game.dig()!.strokesLeft} left, and when they run out, the dig is over.`,
          ],
          target: () => 'strokes',
        },
        {
          id: 'archaeology.first',
          title: 'Open a tile',
          text: () => [
            'Tap a tile somewhere near the middle. An open tile tells you about the tiles around it, and there are more of those than at the edge.',
          ],
          target: () => 'dig-ground',
          isDone: ({ game }) => used(game.dig()) > 0,
        },
        {
          id: 'archaeology.few',
          title: 'Nearly out of strokes',
          text: ({ game }) => [
            `You have ${game.dig()!.strokesLeft} left. Try to finish what you’ve started, because you don’t get anything that’s still partly covered.`,
          ],
          target: () => 'strokes',
          when: ({ game }) =>
            (game.dig()?.strokesLeft ?? 0) <= FEW_STROKES && !!started(game.dig()),
        },
        {
          id: 'archaeology.part',
          title: 'You’ve hit something',
          text: ({ game }) => [
            SHAPES[started(game.dig())!.kind],
            'Open the rest of it too. Once you have it all, there’s a gold line around it.',
          ],
          target: ({ game }) => `tile.${openTileOf(game.dig()!, started(game.dig())!)}`,
          beside: 'dig-ground',
          when: ({ game }) => !!started(game.dig()),
        },
        {
          id: 'archaeology.whole',
          title: 'That’s all of it',
          text: () => [
            'The gold line means that this is yours, whatever happens next.',
            'The numbers around it still count these tiles. Take them off when you work out where to dig next.',
          ],
          target: ({ game }) => `tile.${saved(game.dig())[0].tiles[0]}`,
          beside: 'dig-ground',
          when: ({ game }) => saved(game.dig()).length > 0,
        },
        {
          id: 'archaeology.number',
          title: 'What the number means',
          text: ({ game }) => {
            const { hint } = numbered(game.dig())[0];
            return [
              `This tile is empty, but ${NUMBERS[hint]} of the tiles around it ${hint === 1 ? 'has' : 'have'} something in ${hint === 1 ? 'it' : 'them'}. Corners count too.`,
              'Open one of those next. The higher the number, the better your chances.',
            ];
          },
          target: ({ game }) => `tile.${numbered(game.dig())[0].tile}`,
          beside: 'dig-ground',
          when: ({ game }) => numbered(game.dig()).length > 0,
        },
        {
          id: 'archaeology.blank',
          title: 'Nothing here',
          text: () => [
            'There’s no number on this tile, so there’s nothing in any of the tiles around it. You don’t have to open those.',
          ],
          target: ({ game }) => `tile.${blank(game.dig())!.tile}`,
          beside: 'dig-ground',
          when: ({ game }) => !!blank(game.dig()),
        },
        {
          id: 'archaeology.compare',
          title: 'Put the numbers together',
          text: () => [
            'Look for a covered tile next to two or three high numbers. There’s probably something in it.',
            'Once you’ve found as much around a number as it says, the other tiles there are empty.',
          ],
          target: () => 'dig-ground',
          when: ({ game }) => numbered(game.dig()).length > 1,
        },
        {
          id: 'archaeology.slab',
          title: 'A stone slab',
          text: () => [
            'There’s a slab on this tile, so it takes two strokes to open. Leave it alone unless the numbers tell you there’s something under it.',
          ],
          target: ({ game }) => `tile.${slab(game.dig())}`,
          beside: 'dig-ground',
          when: ({ game }) => used(game.dig()) >= 3 && slab(game.dig()) !== undefined,
        },
        {
          id: 'archaeology.pick',
          title: 'The pickaxe',
          text: ({ game }) => [
            `You can switch to the pickaxe here. For ${NUMBERS[pickStrokes(game.dig()!)]} strokes, it opens a tile and the four beside it, slabs too.`,
            'Be careful with the tile you tap: a blueprint page or an artefact under it is ruined, and you only get half of a pot or a cache. If the tile is open already, nothing gets broken.',
          ],
          target: () => 'dig-tools',
          when: ({ game }) => used(game.dig()) >= 5,
        },
      ],
    },
    {
      isHere: (now) => isAtDig(now, 'site') && !now.archaeology.isDigging(),
      tips: [
        {
          id: 'archaeology.ruin',
          title: 'A house under the grass',
          text: () => [
            'The mound behind your kiln turns out to be a buried house. Nobody in the valley can tell you who lived there.',
            'Digging here is a small game of its own. You’ll get tips along the way, just when you need them.',
          ],
          target: () => 'ruin',
          when: ({ game }) => !game.lastHaul(),
        },
        {
          id: 'archaeology.start',
          title: 'Your first dig',
          text: () => [
            'Tap Dig to start. It’s free, you can do it as often as you like, and your active task carries on in the meantime.',
          ],
          target: () => 'start-dig',
          when: (now) => timesDug(now) === 0,
        },
        {
          id: 'archaeology.haul',
          title: 'What you brought home',
          text: () => [
            'After a dig, you see here what you found. It’s fine if that isn’t much: you get better at reading the numbers, and every dig gives you Archaeology XP.',
            `You also get one more stroke for every ${LEVELS_PER_STROKE} levels.`,
          ],
          target: () => 'haul',
          when: ({ game }) => !!game.lastHaul(),
        },
        {
          id: 'archaeology.leads',
          title: 'Leads',
          text: () => [
            `A lead is a clue to a better place to dig. You get one every ${LEAD_SECONDS / 60} minutes, even while the game is closed, and you can keep ${MOST_LEADS}.`,
          ],
          target: () => 'leads',
          when: (now) => timesDug(now) > 0,
        },
        {
          id: 'archaeology.useLead',
          title: 'Follow a lead',
          text: () => [
            `With a lead, there’s more in the ground, and you get ${LEAD_STROKES} more strokes and twice the XP. Try it for your next dig.`,
          ],
          target: () => 'dig-with-lead',
          when: (now) => timesDug(now) > 0 && now.archaeology.leads() > 0,
          isDone: ({ game }) => !!game.dig()?.rich,
        },
        {
          id: 'archaeology.crew',
          title: 'Your crew',
          text: () => [
            'If you don’t feel like digging, your crew can do it for you with one tap. They find less than you would, and they use up all your leads at once.',
          ],
          target: () => 'crew',
          when: (now) => timesDug(now) > 1 && now.archaeology.leads() > 0,
        },
        {
          id: 'archaeology.hidden',
          title: 'More ruins',
          text: ({ archaeology }) => [
            `There are ${NUMBERS[RUINS.length] ?? RUINS.length} ruins in all, and each has better things in it than the last.`,
            archaeology.leadsToHidden() === 0
              ? `To look for the next one, you only need Archaeology level ${archaeology.hidden()!.level}. Your scraps of map have saved you all the leads.`
              : `To look for the next one, you need Archaeology level ${archaeology.hidden()!.level} and ${archaeology.leadsToHidden() === 1 ? '1 lead' : `${archaeology.leadsToHidden()} leads`}. So keep a few leads once you get close to that level.`,
            ...(archaeology.waitsForChapter()
              ? [`This one also waits for chapter ${archaeology.waitsForChapter()} of the story.`]
              : []),
          ],
          target: () => 'hidden-ruin',
          when: (now) => timesDug(now) > 1 && !!now.archaeology.hidden(),
        },
        {
          id: 'archaeology.luck',
          title: 'Wonders',
          text: () => [
            'Once in a very long while, there’s a wonder in the ground. It gives you a powerful permanent bonus, and you’ll see it shining.',
            'Your luck gets better with your level, and with every dig in a row where you find everything.',
          ],
          target: () => 'luck',
          when: (now) => timesDug(now) > 2,
        },
        {
          id: 'archaeology.helper',
          title: 'Bring a familiar',
          text: () => [
            'A familiar can help you dig. Each one does that in its own way, and you can read how once you’ve chosen it here.',
          ],
          target: () => 'helper',
          when: ({ familiars }) => familiars.found().length > 0,
        },
        {
          id: 'archaeology.dreams',
          title: 'Something walks here at night',
          text: () => [
            'Most ruins have a bad dream. You can try to see it off under Dreams, in a fight of about a minute.',
            'You don’t lose anything if it beats you.',
          ],
          target: () => 'area.dreams',
          when: ({ dreams }) => dreams.isAwake(),
        },
      ],
    },
    {
      isHere: (now) => isAtDig(now, 'blueprints'),
      tips: [
        {
          id: 'archaeology.blueprints',
          title: 'Blueprints',
          text: () => [
            'Every ruin hides the pages of one blueprint. When you’ve dug up all of them, you can make what’s on it.',
            'Some blueprints are for equipment, and others for machines with a permanent bonus. Both take shards, which you dig up too.',
          ],
          target: () => 'area.blueprints',
        },
      ],
    },
    {
      isHere: (now) => isAtDig(now, 'finds'),
      tips: [
        {
          id: 'archaeology.finds',
          title: 'Artefacts',
          text: () => [
            'Your artefacts are on this shelf. Each one gives you a small permanent bonus.',
            `If you find the same one again, that’s good news: with ${COPIES_FOR_RANK[1]} and with ${COPIES_FOR_RANK[2]} of them, the bonus gets bigger.`,
          ],
          target: () => 'area.finds',
        },
      ],
    },
  ],
};

// --- Equipment -----------------------------------------------------------------------------------

const staff = (game: GameService) => game.items.find(({ id }) => id === 'staff1')!;
const hasMade = ({ game }: TipContext) => game.crafted().length > 0;
const canMakeStaff = ({ game }: TipContext) => game.canAfford(game.craftCost(staff(game)));
const hasRing = ({ game }: TipContext) =>
  game.items.some((item) => item.slot === 'finger' && game.isCrafted(item));

/** What the player is still short of, such as "5 pine planks and 40 mana". */
function missing(game: GameService, cost: Amounts): string {
  const parts = listAmounts(cost)
    .map(({ id, amount }) => ({ id, short: Math.ceil(amount - game.amounts()[id]) }))
    .filter(({ short }) => short > 0)
    .map(({ id, short }) => {
      const name = RESOURCE_NAMES[id].toLowerCase();
      return `${short} ${short === 1 ? name.replace(/s$/, '') : name}`;
    });
  return [parts.slice(0, -1).join(', '), parts.at(-1)].filter(Boolean).join(' and ');
}

const isAtEquipment = ({ view }: TipContext, area: string) =>
  view.activeTab() === 'Equipment' && view.equipmentArea() === area;
const isAtBench = (view: ViewState) =>
  view.activeTab() === 'Crafting' && view.craftingArea() === 'equipment';
const isAtCrafting = ({ view }: TipContext, area: string) =>
  isAtBench(view) && view.benchArea() === area;

const EQUIPMENT: Guide = {
  id: 'equipment',
  isHere: (view) => view.activeTab() === 'Equipment' || isAtBench(view),
  isKnown: ({ game }) => game.deedState().totals.crafted >= 4,
  groups: [
    {
      isHere: (now) => isAtEquipment(now, 'wearing'),
      tips: [
        {
          id: 'equipment.worn',
          title: 'What you’re wearing',
          text: () => [
            `You can wear one thing in your hand, on your head, on your body, on your back, on your feet and round your neck, and ${RING_FINGERS} rings.`,
            'Everything you wear helps you all the time, whatever you’re doing.',
          ],
          target: () => 'worn',
        },
        {
          id: 'equipment.go',
          title: 'Nothing to wear yet',
          text: () => [
            'You make your equipment yourself. This button takes you to the Crafting tab, where you can see what there is to make.',
          ],
          target: () => 'make',
          when: (now) => !hasMade(now),
          isDone: ({ view }) => isAtBench(view),
        },
        {
          id: 'equipment.swap',
          title: 'Changing',
          text: () => [
            'Tap something to take it off or put it on. When you make something better, it goes on by itself.',
          ],
          target: () => 'worn',
          when: hasMade,
        },
        {
          id: 'equipment.rings',
          title: 'Rings',
          text: () => [
            `You have ${RING_FINGERS} fingers, and the bonuses of all your rings add up. Bands and signets go on your fingers as well, but a signet also makes you worse at something.`,
          ],
          target: () => 'worn',
          when: hasRing,
        },
      ],
    },
    {
      isHere: (now) => isAtCrafting(now, 'make'),
      tips: [
        {
          id: 'equipment.first',
          title: 'Start with a staff',
          text: ({ game }) => [
            'Every card shows the bonus you get and what the item costs.',
            `A Pine staff is a good first choice. It gives you ${Math.round(staff(game).bonus.amount * 100)}% more mana from your Magic upgrades, and you need mana for everything else.`,
          ],
          target: () => 'staff1',
          when: (now) => !hasMade(now),
        },
        {
          id: 'equipment.cost',
          title: 'What you still need',
          text: ({ game }) => [
            `You’re still short of ${missing(game, game.craftCost(staff(game)))}.`,
            'You make planks and bars under Processing, from pine and copper. Come back when you have it all.',
          ],
          target: () => 'staff1',
          when: (now) => !hasMade(now) && !canMakeStaff(now),
        },
        {
          id: 'equipment.make',
          title: 'You can make it now',
          text: () => ['You have everything you need for the Pine staff. Tap the card to make it.'],
          target: () => 'staff1',
          when: (now) => !hasMade(now) && canMakeStaff(now),
          isDone: hasMade,
        },
        {
          id: 'equipment.made',
          title: 'You’re using it already',
          text: () => [
            'You put on what you make straight away, unless you have something better. The Equipment tab shows what you’re wearing.',
            'Now and then, something turns out finer than usual, and then its bonus is bigger too.',
          ],
          target: () => 'tab.Equipment',
          when: hasMade,
        },
        {
          id: 'equipment.level',
          title: 'Your Crafting level',
          text: () => [
            'Every item you make gives you XP in Crafting, and so does every enchantment. You get more for higher tiers.',
            'With each level, items cost a little less, and they turn out fine, superb or even legendary more often.',
          ],
          target: () => 'crafting-level',
          when: hasMade,
        },
        {
          id: 'equipment.rewrite',
          title: 'If you start again',
          text: () => [
            'Later on, you can rewrite the myth and start again from the beginning. You then lose your items, with their improvements, enchantments and words.',
            'You keep your Crafting level, so your next equipment is cheaper and better from the first item on.',
          ],
          target: () => 'crafting-level',
          when: hasMade,
        },
        {
          id: 'equipment.more',
          title: 'Three ways to make it better',
          text: () => [
            'You can improve an item, enchant it, and write a word on it. All three work at the same time.',
            'Have a look at Improve first. It’s the easiest.',
          ],
          target: () => 'bench-areas',
          when: hasMade,
          isDone: ({ view }) => view.benchArea() !== 'make',
        },
      ],
    },
    {
      isHere: (now) => isAtCrafting(now, 'improve') && hasMade(now),
      tips: [
        {
          id: 'equipment.improve',
          title: 'Improve',
          text: () => [
            `You can improve an item up to ${MAX_IMPROVEMENTS} times. Each time, its bonus gets a bit bigger, and the next improvement costs a bit more.`,
          ],
          target: () => 'area.improve',
        },
        {
          id: 'equipment.birch',
          title: 'A second material',
          text: () => [
            'Improving takes something extra. For a Pine staff that’s birch, which you can chop from level 3 in Woodcutting.',
            'Other items need fieldcaps or tin. You can get those from level 3 as well.',
          ],
          target: () => 'bench-areas',
        },
      ],
    },
    {
      isHere: (now) => isAtCrafting(now, 'enchant') && hasMade(now),
      tips: [
        {
          id: 'equipment.enchant',
          title: 'Enchant',
          text: () => [
            'An enchantment gives an item a second bonus, and you choose which one. You can make it stronger later.',
            'An item holds only one. If you put another one on it, the first is gone.',
          ],
          target: () => 'area.enchant',
        },
        {
          id: 'equipment.essence',
          title: 'What it takes',
          text: () => [
            'You need essence, which you get when you refine materials under Processing.',
            'You also need something rare, such as a rough gem. Those turn up now and then while you gather or refine.',
          ],
          target: () => 'bench-areas',
        },
      ],
    },
    {
      isHere: (now) => isAtCrafting(now, 'write') && hasMade(now),
      tips: [
        {
          id: 'equipment.write',
          title: 'Write a word',
          text: () => [
            'A magic word gives an item two more bonuses. You write it with runes, which you carve under Runecrafting.',
            'The same word only works on one item at a time, so give each item a different one.',
            'Runes of a higher tier make a stronger word. You can choose which ones to use.',
          ],
          target: () => 'area.write',
        },
      ],
    },
    {
      isHere: (now) => isAtEquipment(now, 'outfits'),
      tips: [
        {
          id: 'equipment.outfits',
          title: 'Outfits',
          text: () => [
            'Save what you’re wearing as an outfit, and you can put it all back on with one tap.',
            'An outfit can also go on by itself for the tasks you choose.',
          ],
          target: () => 'area.outfits',
        },
      ],
    },
    {
      isHere: (now) => isAtEquipment(now, 'familiars'),
      tips: [
        {
          id: 'equipment.familiars',
          title: 'Familiars',
          text: () => [
            'Animals may find you while you work, and stay with you. The clues here tell you where to look for each of them.',
            'Take one along and it helps you. The others can go on trips for you, on the Explore tab.',
          ],
          target: () => 'area.familiars',
        },
      ],
    },
  ],
};

// --- Guilds --------------------------------------------------------------------------------------

const isAtGuilds = ({ view }: TipContext) =>
  view.activeTab() === 'Explore' && view.exploreArea() === 'guilds';

const GUILDS: Guide = {
  id: 'guilds',
  isHere: (view) => view.activeTab() === 'Explore' && view.exploreArea() === 'guilds',
  isKnown: ({ game, guilds }) => guilds.part() > 0 || game.deedState().totals.rewritten > 0,
  groups: [
    {
      isHere: (now) => isAtGuilds(now) && !now.guildPlanner.isOpen(),
      tips: [
        {
          id: 'guilds.what',
          title: 'Five guilds',
          text: () => [
            'Farmers, builders, rangers, mages and scholars each have a guild. You can join one, and it gives you a series of quests with permanent bonuses.',
          ],
          target: () => 'area.guilds',
        },
        {
          id: 'guilds.closed',
          title: 'Not yet',
          text: ({ guildPlanner }) => [
            `They want to see some work from you first. Your skills need ${GUILDS_LEVEL} levels between them, and you have ${guildPlanner.totalLevel()}.`,
            'The first levels of a skill go quickly, so try the ones you haven’t used much.',
          ],
          target: () => 'guilds-closed',
        },
      ],
    },
    {
      isHere: (now) => isAtGuilds(now) && now.guildPlanner.canJoin(),
      tips: [
        {
          id: 'guilds.choose',
          title: 'You can join a guild',
          text: () => [
            'Each guild cares about a different kind of work, and that’s what its quests are about. Pick one whose work you like doing.',
          ],
          target: () => 'guild-focus',
        },
        {
          id: 'guilds.bonuses',
          title: 'What you get',
          text: () => [
            'A guild has six parts for you, and each gives you a permanent bonus. Tap here to see them all.',
            'If you finish all six before you rewrite the myth, you also get a permanent title.',
          ],
          target: () => 'guild-bonuses',
        },
        {
          id: 'guilds.one',
          title: 'One at a time',
          text: () => [
            'You stay with your guild until you rewrite the myth, so have a look at all five before you tap Join.',
            'You won’t miss out on the others. After each rewrite, you can choose again.',
          ],
          target: () => 'guild-join',
        },
      ],
    },
    {
      isHere: (now) => isAtGuilds(now) && !!now.guilds.current(),
      tips: [
        {
          id: 'guilds.ready',
          title: 'All done',
          text: () => [
            'You’ve done everything on the list. Tap Hand it in for your bonus, and your guild tells you one of its stories.',
          ],
          target: () => 'guild',
          when: ({ guildPlanner }) => guildPlanner.isReady(),
          isDone: ({ guilds }) => guilds.part() > 0,
        },
        {
          id: 'guilds.part',
          title: 'Your guild quest',
          text: () => [
            'This is what your guild wants you to do now. It works like any other quest: do what’s on the list, then come back and hand it in.',
            'It doesn’t take up one of your three places for quests.',
          ],
          target: () => 'guild',
          when: ({ guilds }) => !!guilds.active(),
        },
        {
          id: 'guilds.later',
          title: 'What comes after',
          text: () => [
            'These are all the parts, with the bonus for each. The next one opens when your skills have enough levels between them.',
          ],
          target: () => 'guild-parts',
        },
        {
          id: 'guilds.ask',
          title: 'Ask about the Waking',
          text: ({ guilds }) => [
            `The guilds remember things that aren’t in your book. You can ask ${guilds.current()!.speaker} about them here, and there’s more to ask as you get further.`,
          ],
          target: () => 'guild-ask',
        },
      ],
    },
  ],
};

// --- Alchemy and Runecrafting -------------------------------------------------------------------

const levelOf = (task: string) => TASKS.find(({ id }) => id === task)!.level;

const isAtAlchemy = (view: ViewState) =>
  view.activeTab() === 'Crafting' && view.craftingArea() === 'alchemy';
const isAtRunes = (view: ViewState) =>
  view.activeTab() === 'Crafting' && view.craftingArea() === 'carve';

const BREWING: Guide = {
  id: 'brewing',
  isHere: (view) => (isAtAlchemy(view) && view.alchemyArea() === 'brew') || isAtRunes(view),
  isKnown: ({ game }) => {
    const { brewed, carved, rewritten } = game.deedState().totals;
    return (brewed > 0 && carved > 0) || rewritten > 0;
  },
  groups: [
    {
      isHere: ({ view }) => isAtAlchemy(view),
      tips: [
        {
          id: 'brewing.potions',
          title: 'Potions',
          text: () => [
            'Potions give you a bonus for a while, and each one helps with something different. Once you’ve brewed one, you use it under Potions on the Magic tab.',
            `You brew them from materials you can gather from level ${levelOf('gather.berry1')} on.`,
          ],
          target: () => 'area.alchemy',
        },
      ],
    },
    {
      isHere: ({ view }) => isAtRunes(view),
      tips: [
        {
          id: 'brewing.runes',
          title: 'Runes',
          text: () => [
            'You need runes to write words on your equipment, and to cast spells on the Magic tab. Later, some of the circles take them too.',
          ],
          target: () => 'area.carve',
        },
      ],
    },
  ],
};

// --- Mana shaping --------------------------------------------------------------------------------

/** Walks the player through their first game, and then says what they got for it. */
const SHAPING_GUIDE: Guide = {
  id: 'shaping',
  isHere: (view) => view.activeTab() === 'Magic' && view.magicArea() === 'shaping',
  // It came later than the rest, so nobody knows it yet.
  isKnown: () => false,
  groups: [
    {
      // Nobody wants to read while they have to remember something.
      isHere: ({ shaping }) => !shaping.run(),
      tips: [
        {
          id: 'shaping.chart',
          title: 'Shape your mana',
          text: () => [
            'This star chart has come back on one of the empty pages of your book, and it shapes your mana into a bonus. Its sections light up in a pattern, and you repeat it.',
            'Every round adds one more. The further you get, the stronger your bonus is and the longer it lasts.',
          ],
          target: () => 'shaping-chart',
        },
        {
          id: 'shaping.goal',
          title: 'Choose a path',
          text: () => [
            'Each path is a different bonus. Choose what would help you most right now.',
          ],
          target: () => 'shaping-goals',
          when: ({ shaping }) => shaping.isRested(),
        },
        {
          id: 'shaping.start',
          title: 'Ready?',
          text: () => [
            'Tap here and watch the chart. There’s no hurry once it’s your turn.',
            'A mistake ends the game, but you keep what you’ve reached. You can also stop after any round.',
          ],
          target: () => 'shaping-start',
          when: ({ shaping }) => shaping.isRested(),
          isDone: ({ shaping }) => !!shaping.run(),
        },
        {
          id: 'shaping.bonus',
          title: 'Your bonus',
          text: () => [
            'This is what you’ve shaped, and how long it lasts. You can also see it beside your rituals, on every tab.',
            `You can shape again after ${SHAPING_REST / 60} minutes. A new bonus takes the place of the old one, even if it’s weaker.`,
          ],
          target: () => 'shaping-bonus',
          when: ({ shaping }) => !!shaping.active(),
        },
      ],
    },
  ],
};

// --- Potions, and making them stronger ----------------------------------------------------------

/** The weakest potion of the kind that the player is looking at. */
const firstPotion = (view: ViewState) => POTIONS.find(({ family }) => family.id === view.family())!;
/** The first step that gives a potion a drawback. */
const RISKY = CONCENTRATIONS.find(({ drawbacks }) => drawbacks.length > 0)!;

const POTION_GUIDE: Guide = {
  id: 'potions',
  isHere: (view) =>
    (isAtAlchemy(view) && view.alchemyArea() === 'concentrate') ||
    (view.activeTab() === 'Magic' && view.magicArea() === 'potions'),
  // Concentrating came later than potions, so even experienced players may not know it.
  isKnown: () => false,
  groups: [
    {
      isHere: ({ view }) => view.activeTab() === 'Crafting',
      tips: [
        {
          id: 'potions.concentrate',
          title: 'Stronger potions',
          text: () => [
            'Here you boil several bottles of a potion down into one that’s stronger. These buttons choose how strong.',
            'Every step is made from the one before it, and needs a higher Alchemy level.',
          ],
          target: () => 'steps',
        },
        {
          id: 'potions.tiers',
          title: 'Low tiers stay useful',
          text: () => [
            'A potion of a low tier does one thing, and does it well. Higher tiers do several things at once, but each of them less strongly.',
            'So for one job, a concentrated potion of a low tier can be better than the newest one you can brew.',
          ],
          target: ({ view }) => `boil.${firstPotion(view).id}`,
        },
        {
          id: 'potions.drawbacks',
          title: 'Drawbacks',
          text: () => [
            `From ${RISKY.name} on, a potion also makes something worse. You can see it in red on the card.`,
            'Every Alchemy level above the one it needs makes that a little smaller. The perk Fine filter takes off a lot at once.',
          ],
          target: ({ view }) => `boil.${firstPotion(view).id}`,
          when: ({ view }) => Number(view.step()) >= RISKY.step,
        },
      ],
    },
    {
      isHere: ({ view }) => view.activeTab() === 'Magic',
      tips: [
        {
          id: 'potions.use',
          title: 'What’s working now',
          text: ({ prestige }) => [
            `${prestige.potionPlaces() > 1 ? 'Two tonics, two oils and two tinctures' : 'One tonic, one oil and one tincture'} can work at the same time. Each potion helps with something different, so choose the ones that fit what you’re doing.`,
            `From Alchemy level ${stepLevel(POTIONS[0], 1)} on, you can make them stronger under Alchemy on the Crafting tab.`,
          ],
          target: () => 'potions-working',
        },
      ],
    },
  ],
};

// --- Mastery -------------------------------------------------------------------------------------

const MASTERY: Guide = {
  id: 'mastery',
  isHere: (view) => view.activeTab() === 'Gather' && view.gatherArea() === 'gather',
  isKnown: ({ game, perks }) => perks.learned().length > 0 || game.deedState().totals.rewritten > 0,
  groups: [
    {
      isHere: () => true,
      tips: [
        {
          id: 'mastery.wisdom',
          title: 'You’ve earned some wisdom',
          text: () => [
            'The more you work with a material, the higher your mastery of it, and that gives you bonuses.',
            `Every ${LEVELS_PER_WISDOM} mastery levels also earn you a point of wisdom. Tap here to spend it on a perk.`,
          ],
          target: () => 'mastery',
          when: ({ perks }) => perks.wisdom() > 0,
          isDone: ({ perks }) => perks.learned().length > 0,
        },
      ],
    },
  ],
};

// --- Story ---------------------------------------------------------------------------------------

/** What the first rewrite needs. It opens the second task. */
const FIRST_SEAL = SEALS[SEALS_FOR.sideTask - 1];

const STORY: Guide = {
  id: 'story',
  isHere: (view) => view.activeTab() === 'Story',
  isKnown: ({ game, story }) => story.finished() > 3 || game.deedState().totals.rewritten > 0,
  groups: [
    {
      isHere: ({ view }) => view.storyArea() === 'chapters',
      tips: [
        {
          id: 'story.rituals',
          title: 'Your first rituals',
          text: () => [
            `A ritual burns one candle and helps you for ${RITUAL_SECONDS / 60} minutes. You get a new candle about every ${CANDLE_SECONDS / 60} minutes.`,
            'You’ll find your rituals here on every tab. On a phone, tap this line to open them.',
          ],
          target: () => 'progress',
          when: ({ game, prestige }) =>
            prestige.hasRituals() && game.deedState().totals.rewritten === 0,
          // On a phone the rituals open right under this line, where the bubble would cover them.
          isDone: ({ game, view }) => view.panelOpen() || game.deedState().totals.performed > 0,
        },
        {
          id: 'story.areas',
          title: 'More than the story',
          text: () => [
            'You draw your circles under Waking, and each one makes you stronger. You keep them when you rewrite.',
            'Deeds and titles are goals with permanent rewards. If you ever do something odd, you may find a secret too.',
          ],
          target: () => 'story-areas',
          // There's enough to read here before the first chapter.
          when: (now) => isCalm(now) && now.story.finished() > 0,
        },
      ],
    },
    {
      isHere: ({ view }) => view.storyArea() === 'rewrite',
      tips: [
        {
          id: 'story.rewrite',
          title: 'Rewriting the myth',
          text: () => [
            `With your skills at level ${FIRST_SEAL.level} on average, none below ${FIRST_SEAL.lowest}, and chapter ${FIRST_SEAL.chapter} written, you can start again at level 1 with empty stores. Your items go too, but you keep your Crafting level, story, circles, familiars and finds.`,
            'The second time is much faster, and you can do two tasks at once. You’ll do this several times before you can perform the Waking.',
          ],
          target: () => 'area.rewrite',
        },
      ],
    },
  ],
};

// --- The lodge, after the Waking -----------------------------------------------------------------

const LODGE: Guide = {
  id: 'lodge',
  isHere: (view) => view.activeTab() === 'Story' && view.storyArea() === 'lodge',
  isKnown: () => false,
  groups: [
    {
      isHere: () => true,
      tips: [
        {
          id: 'lodge.strength',
          title: 'How strong a god you’ll be',
          text: () => [
            `The Waking alone gives you a strength of ${SCORE_LINES[0].points}. Everything else on this list adds to it, for as long as you’re in this book.`,
            'You don’t have to finish it all. If your gods are stronger you’ll need fewer of them, but each one takes longer.',
          ],
          target: () => 'god-strength',
        },
        {
          id: 'lodge.pantheon',
          title: 'Nine empty chairs',
          text: () => [
            'Each time you pass the book on, you take one of these seats. Its god stays permanently, and makes every later book faster.',
            'Each seat also changes one thing about how the game works. Read the cards before you choose, because you can only choose one at a time.',
          ],
          target: () => 'pantheon',
          when: ({ divinity }) => divinity.gods().length === 0,
        },
        {
          id: 'lodge.together',
          title: 'Your pantheon',
          text: () => [
            'Here you can see how much faster everything is with your gods, and how strong they are together.',
            'You aren’t the only one who has noticed the thing outside the circle. They’re getting ready for it.',
          ],
          target: () => 'pantheon-strength',
          when: ({ divinity }) => divinity.gods().length > 0,
        },
        {
          id: 'lodge.around',
          title: 'Your gods are all around you',
          text: () => [
            'Every new god writes you a page, at the top of the Story tab, and has a shrine in the picture of your valley, on the Buildings tab.',
            'You’ll also meet them in events and in what people say. Some of your older chapters have a new note in the margin.',
          ],
          target: () => 'pantheon',
          when: ({ divinity }) => divinity.gods().length > 0,
        },
        {
          id: 'lodge.tenth',
          title: 'The last ritual',
          text: () => [
            `Once you’ve performed the Waking in this book, and you and your gods have a strength of ${STRENGTH_NEEDED} together, you can draw the tenth circle. You’ll find it under Waking, below the other nine.`,
            'There’s more than one way for the story to end. The stronger your gods are, and the more you have of everything you keep permanently, the better it ends.',
          ],
          target: () => 'pantheon-strength',
          when: ({ divinity }) => divinity.gods().length >= GODS_TO_READ,
        },
      ],
    },
  ],
};

// --- Character -----------------------------------------------------------------------------------

const CHARACTER: Guide = {
  id: 'character',
  isHere: (view) => view.activeTab() === 'Character',
  // The keepsake only comes with the first rewrite, so its tips are new to experienced players too.
  isKnown: () => false,
  groups: [
    {
      isHere: ({ view }) => view.characterArea() === 'you',
      tips: [
        {
          id: 'character.book',
          title: 'Everything about you',
          text: () => [
            'This page shows your levels, what you’re wearing and what all your bonuses add up to. Your collection book is here too.',
            'If you miss a message, you can read it in the Log, next to Character.',
          ],
          target: () => 'area.book',
        },
        {
          id: 'character.training',
          title: 'You can train now',
          text: () => [
            'Tap Training to choose what you want to be better at. It carries on alongside your tasks, even while the game is closed.',
          ],
          target: () => 'area.training',
          when: ({ attributes }) => attributes.isOpen(),
        },
        {
          id: 'character.keepsake',
          title: 'A burnt stick',
          text: () => [
            'The stick you drew your first circle with has stayed with you. Tap Keepsake to have a look at it.',
            'You can make something out of it, and work on it again after each new seal. You keep it when you rewrite.',
          ],
          target: () => 'area.keepsake',
          when: ({ game }) => game.keepsakeSteps() > 0,
        },
        {
          id: 'character.sign',
          title: 'A sign for your keepsake',
          text: () => [
            'You found your keepsake in the crate, together with the book. Your new god has a sign for it.',
            'A sign makes everything faster, and also has a power of its own. You can put it on with a few planks, bars and rolls of cloth.',
          ],
          target: () => 'area.keepsake',
          when: ({ game }) => game.newSigns().length > 0,
        },
      ],
    },
    {
      isHere: ({ view }) => view.characterArea() === 'training',
      tips: [
        {
          id: 'character.regimen',
          title: 'Five things to be good at',
          text: () => [
            'Might hits harder, and Wits makes your spells stronger. With more Grit you can take more, and with Will and Grace you can cast more often.',
            'If you can’t decide, Grit and Wits are a good start for the Stair.',
          ],
          target: () => 'regimens',
        },
      ],
    },
  ],
};

const STAIR: Guide = {
  id: 'stair',
  isHere: (view) => view.activeTab() === 'Explore' && view.exploreArea() === 'stair',
  // It came later than the rest, so nobody knows it yet.
  isKnown: () => false,
  groups: [
    {
      // Nobody wants to read during a fight.
      isHere: ({ delve }) => !delve.descent(),
      tips: [
        {
          id: 'stair.start',
          title: 'The way down',
          text: () => [
            'Each floor has a few monsters, and each fight is about half a minute. You don’t lose anything if one of them beats you.',
            'The first time a monster shows you a new move, everything waits until you’ve cast the spell that stops it. So go down and try.',
          ],
          target: () => 'stair-start',
        },
        {
          id: 'stair.spells',
          title: 'What to bring',
          text: () => [
            'Every monster is weak to one type of spell, and you find out which by trying. So it helps to bring a few different types.',
          ],
          target: () => 'stair-spells',
        },
        {
          id: 'stair.margins',
          title: 'Something to write with',
          text: () => [
            'The monsters leave lampblack behind. Tap Margins to spend it on small improvements for the rest of the game. You keep them in every book.',
          ],
          target: () => 'stair-parts',
          when: ({ delve }) => delve.lampblack() >= 5,
        },
        {
          id: 'stair.trophies',
          title: 'Something for the shelf',
          text: () => [
            'Every tenth floor has a trophy, and each one is a strong bonus for the whole game. Tap Trophies to see yours.',
            'You can also go down with empty hands. If you clear a trophy’s floor that way, it gets a laurel and becomes half as strong again.',
          ],
          target: () => 'stair-parts',
          when: ({ delve }) => delve.best() >= 10,
        },
        {
          id: 'stair.wiped',
          title: 'There was writing here',
          text: () => [
            'Isaura wiped the spells off this wall. Tap Her writing if you’d like to find out what they were.',
          ],
          target: () => 'stair-parts',
          when: ({ delve }) => delve.best() >= 12,
        },
      ],
    },
  ],
};

const TEMPLE: Guide = {
  id: 'temple',
  isHere: (view) => view.activeTab() === 'Buildings' && view.buildingLine() === 'listening',
  isKnown: ({ temple }) => temple.finished() > 3,
  groups: [
    {
      // Before that, there's only a heap of stones, and nothing to point at.
      isHere: ({ templePlanner }) => templePlanner.isOpen(),
      tips: [
        {
          id: 'temple.stages',
          title: 'A hundred small things',
          text: () => [
            'You rebuild this place in a hundred stages, and each one is only a few small jobs. Every stage makes something a little better, permanently.',
            'Nothing here ever starts again, whatever happens to the rest of your work.',
          ],
          target: () => 'temple-progress',
        },
        {
          id: 'temple.jobs',
          title: 'What it takes',
          text: () => [
            'Some things you bring here. You can hand them over bit by bit. Other things you do anywhere in the game, and they count as you go along.',
            'If there’s a job you don’t enjoy, look for a button that lets El do it. It just takes her longer.',
          ],
          target: () => 'temple-jobs',
          when: ({ temple }) => temple.finished() > 0,
        },
        {
          id: 'temple.rooms',
          title: 'More than one room',
          text: () => [
            'Tap a room to see what you’ve made of it. The view of the valley on the Buildings tab shows the whole of it.',
          ],
          target: () => 'temple-rooms',
          when: ({ temple }) => temple.rooms() > 0,
        },
        {
          id: 'temple.papers',
          title: 'Something to keep',
          text: () => ['You can read this again whenever you like. It’s with your lost texts now.'],
          target: () => 'temple-progress',
          // The thatcher's papers are the first ones that the player finds.
          when: ({ temple }) => temple.heard().includes('hob'),
        },
      ],
    },
  ],
};

export const GUIDES: Guide[] = [
  BASICS,
  ARCHAEOLOGY,
  EQUIPMENT,
  GUILDS,
  BREWING,
  POTION_GUIDE,
  SHAPING_GUIDE,
  MASTERY,
  STORY,
  LODGE,
  CHARACTER,
  STAIR,
  TEMPLE,
];
