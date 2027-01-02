import { Effects } from './paths.data';
import { TotalId, Totals } from './totals.service';

/** Everything that a deed can look at. */
export interface DeedState {
  totals: Totals;
  rewrites: number;
  pathsDone: number;
  makersDone: number;
  /** How many spells the player has discovered. */
  spellsKnown: number;
  /** How many of the bad dreams the player has seen off. */
  dreamsBeaten: number;
  /** How many crosses the player has found in their garden. */
  plantsCrossed: number;
  /** How many eggs have hatched, and how many rare colours the player has found. */
  eggsHatched: number;
  rareColours: number;
  /** How many challenges have given all of their lasting reward. */
  challengesDone: number;
  /** All the finished ranks of all the challenges together. */
  challengeRanks: number;
  /** All the ranks of all the glyph boosts together. */
  boostRanks: number;
  /** All the levels of all the studies together. */
  studyLevels: number;
  lowestLevel: number;
  highestLevel: number;
  /** What the player has of the rare material that they have most of, and least of. */
  mostRare: number;
  leastRare: number;
  /** The most improvements on one item. */
  bestImprovement: number;
  /** How many different enchantments the player's items have. */
  enchantmentKinds: number;
  /** How many slots have an item in them. Rings don't count here. */
  slotsFilled: number;
  /** The tier of the lowest item that the player wears, or 0 if a slot is empty. */
  outfitTier: number;
  /** How many words are at work on the items that the player wears. */
  wordsWorn: number;
  /** How many rings the player wears. */
  ringsWorn: number;
  /** The tier of the lowest ring that the player wears, or 0 if a finger is bare. */
  ringTier: number;
  /** The mastery levels of all the materials together. */
  masteryLevels: number;
  /** How many familiars the player has found, and the level of the best one. */
  familiars: number;
  familiarLevel: number;
  /** How many notes from the road the player has. */
  notes: number;
  /** How many different artefacts and blueprints the player has from the ruins. */
  artefacts: number;
  blueprints: number;
  wonders: number;
  /** How many digs in a row the player has found everything in. */
  sweeps: number;
  /** How many circles of the Waking the player has drawn, and 1 once they have performed it. */
  circles: number;
  woken: number;
  /** The deepest floor of the Long Stair that the player has cleared, and how many monsters they know. */
  stairFloor: number;
  monstersKnown: number;
  /** 1 once they cleared a landing without being hit, and 1 once they wrote the end of the last page. */
  cleanLandings: number;
  stairEnded: number;
  /** How many trophies have a laurel. */
  laurels: number;
  /** How many times the player has called to the void. Never what came of it, which is luck. */
  voidCalls: number;
  /** How many of the longer stories in quests the player has ever finished. */
  storiesTold: number;
  /** The level of the best of the works, and that of Crafting. */
  bestWork: number;
  craftingLevel: number;
  /** How many pages the research journal has. */
  journalPages: number;
  /** How many lost texts and things from the festivals the player has for the collection book. */
  texts: number;
  festivalFinds: number;
  /** How many materials have the highest mastery level. */
  mastered: number;
  /** How many slots have something from one of the spare lines in them. */
  newLinesWorn: number;
  /** How many slots have an item that is improved and enchanted as far as it goes. */
  finishedItems: number;
  /** How many gods there are in the player's pantheon. */
  gods: number;
  /** How long this run has lasted, or Infinity if that isn't known. */
  runSeconds: number;
}

/** A small bonus for ever, from one of the early deeds. */
export interface DeedBonus {
  effect: keyof Effects;
  factor: number;
  text: string;
}

/** A goal beside the story. Doing it once gives a small bonus or some folios. */
export interface Deed {
  id: string;
  name: string;
  description: string;
  /** Only the deeds for after the first rewrite have folios. The others have a bonus. */
  folios: number;
  bonus?: DeedBonus;
  goal: number;
  /** How far the player is. The deed is done when this reaches the goal. */
  have: (state: DeedState) => number;
}

/** Makes a deed about getting every skill to a level soon after a rewrite. */
function quickDeed(name: string, level: number, hours: number, folios: number): Deed {
  return {
    id: `quick${level}`,
    name,
    description: `Reach level ${level} in every skill within ${hours} hours of a rewrite`,
    folios,
    goal: level,
    have: ({ lowestLevel, runSeconds }) => (runSeconds <= hours * 3_600 ? lowestLevel : 0),
  };
}

/** Makes a deed that gives a small bonus. The player can do these from the first minute. */
function earlyDeed(
  id: string,
  name: string,
  description: string,
  goal: number,
  have: Deed['have'],
  effect: keyof Effects,
  percent: number,
  text: string,
): Deed {
  // For a price, less is better: 2% less is 0.98 times as much.
  const isPrice = ['itemCost', 'researchCost', 'toolUpkeep'].includes(effect);
  const factor = isPrice ? 1 - percent / 100 : 1 + percent / 100;
  const bonus = { effect, factor, text: `${isPrice ? '−' : '+'}${percent}% ${text}` };
  return { id, name, description, goal, have, folios: 0, bonus };
}

/** Looks at how much the player has ever made or done of one thing. */
const total =
  (id: TotalId): Deed['have'] =>
  ({ totals }) =>
    totals[id];

/** The deeds for the first telling, about in the order that a new player does them. */
// prettier-ignore
const EARLY_DEEDS: Deed[] = [
  earlyDeed('gather10', 'A full pocket', 'Gather 10 materials', 10, total('gathered'), 'gathering', 2, 'materials gathered'),
  earlyDeed('buy10', 'Company in the dark', 'Buy 10 upgrades or buildings', 10, total('bought'), 'magic', 3, 'mana from Magic upgrades'),
  earlyDeed('empower1', 'Twice as bright', 'Empower an upgrade or a building', 1, total('empowered'), 'magic', 3, 'mana from Magic upgrades'),
  earlyDeed('rare1', 'Finders keepers', 'Find a rare material', 1, ({ mostRare }) => mostRare, 'rareFinds', 5, 'chance of rare finds'),
  earlyDeed('wisp1', 'A light that follows', 'Catch a wandering wisp', 1, total('caught'), 'magic', 3, 'mana from Magic upgrades'),
  earlyDeed('process10', 'Sawdust', 'Process 10 materials', 10, total('processed'), 'processing', 2, 'goods processed'),
  earlyDeed('craft1', 'Made by hand', 'Craft an item', 1, total('crafted'), 'xp', 1, 'skill XP'),
  earlyDeed('familiar1', 'Somebody to talk to', 'Find a familiar', 1, ({ familiars }) => familiars, 'xp', 1, 'skill XP'),
  earlyDeed('trip1', 'Safe home', 'Welcome a familiar home from a trip', 1, total('trips'), 'rareFinds', 5, 'chance of rare finds'),
  earlyDeed('help1', 'Good neighbours', 'Complete a quest', 1, total('helped'), 'xp', 1, 'skill XP'),
  earlyDeed('refine1', 'What the fire left', 'Refine a drop of essence', 1, total('refined'), 'refining', 2, 'essence refined'),
  earlyDeed('brew1', 'Shake well', 'Brew a potion', 1, total('brewed'), 'alchemy', 2, 'potions brewed'),
  earlyDeed('carve1', 'A straight line', 'Carve a rune', 1, total('carved'), 'runecrafting', 2, 'runes carved'),
  earlyDeed('spell1', 'Sounding it out', 'Discover a spell', 1, ({ spellsKnown }) => spellsKnown, 'runecrafting', 2, 'runes carved'),
  earlyDeed('dream1', 'Not afraid of the dark', 'See off a bad dream', 1, ({ dreamsBeaten }) => dreamsBeaten, 'xp', 1, 'skill XP'),
  earlyDeed('research1', 'A first question', 'Complete a rank of research', 1, total('researched'), 'xp', 1, 'skill XP'),
  earlyDeed('circle1', 'Chalk on your knees', 'Draw the first circle of the Waking', 1, ({ circles }) => circles, 'xp', 2, 'skill XP'),
  earlyDeed('every5', 'A bit of everything', 'Reach level 5 in every skill', 5, ({ lowestLevel }) => lowestLevel, 'taskSpeed', 1, 'task speed'),
  earlyDeed('slots5', 'Dressed for it', 'Wear something on your hand, head, body, back, feet and neck', 6, ({ slotsFilled }) => slotsFilled, 'xp', 2, 'skill XP'),
  earlyDeed('enchant1', 'A word in the wood', 'Enchant an item', 1, total('enchanted'), 'enchanting', 2, 'enchantment strength'),
  earlyDeed('buy100', 'A hundred lights', 'Buy 100 upgrades or buildings', 100, total('bought'), 'buildings', 5, 'building output'),
  earlyDeed('level20', 'Getting the hang of it', 'Reach level 20 in any skill', 20, ({ highestLevel }) => highestLevel, 'taskSpeed', 1, 'task speed'),
  earlyDeed('word1', 'Spelt correctly', 'Write a word on an item', 1, total('inscribed'), 'enchanting', 2, 'enchantment strength'),
  earlyDeed('improve5', 'Better than new', 'Improve an item to +5', 5, ({ bestImprovement }) => bestImprovement, 'itemCost', 2, 'item costs'),
  earlyDeed('gather1000', 'Heavy baskets', 'Gather 1,000 materials', 1_000, total('gathered'), 'gathering', 3, 'materials gathered'),
  earlyDeed('research20', 'Ink on your fingers', 'Complete 20 ranks of research', 20, total('researched'), 'researchCost', 2, 'research costs'),
  earlyDeed('empower10', 'Bright enough to read by', 'Empower upgrades or buildings 10 times', 10, total('empowered'), 'magic', 3, 'mana from Magic upgrades'),
  earlyDeed('outfit3', 'All of a kind', 'Wear items of tier 3 or higher on hand, head, body, back, feet and neck', 3, ({ outfitTier }) => outfitTier, 'xp', 2, 'skill XP'),
  earlyDeed('rings10', 'Heavy hands', 'Wear ten rings at once', 10, ({ ringsWorn }) => ringsWorn, 'enchanting', 2, 'enchantment strength'),
  earlyDeed('kinds5', 'A row of runes', 'Have 5 different enchantments on your items', 5, ({ enchantmentKinds }) => enchantmentKinds, 'enchanting', 3, 'enchantment strength'),
  earlyDeed('refine300', 'Still at the crucible', 'Refine 300 drops of essence', 300, total('refined'), 'refining', 3, 'essence refined'),
  earlyDeed('brew300', 'No more room on the shelf', 'Brew 300 potions', 300, total('brewed'), 'alchemy', 4, 'potions brewed'),
  earlyDeed('words5', 'Head to foot', 'Have five words at work on your items', 5, ({ wordsWorn }) => wordsWorn, 'runecrafting', 4, 'runes carved'),
  earlyDeed('mastery100', 'Old friends', 'Reach 100 mastery levels in total', 100, ({ masteryLevels }) => masteryLevels, 'gathering', 5, 'materials gathered'),
  earlyDeed('every30', 'A sound education', 'Reach level 30 in every skill', 30, ({ lowestLevel }) => lowestLevel, 'taskSpeed', 1, 'task speed'),
  earlyDeed('superb1', 'I meant to do that', 'Make a superb or legendary item', 1, ({ totals }) => totals.superb + totals.legendary, 'equipment', 1, 'equipment strength'),
  earlyDeed('improve10', 'As good as it gets', 'Improve an item to +10', 10, ({ bestImprovement }) => bestImprovement, 'itemCost', 3, 'item costs'),
  earlyDeed('wisp25', 'On first-name terms', 'Catch 25 wandering wisps', 25, total('caught'), 'rareFinds', 5, 'chance of rare finds'),
  earlyDeed('rare50', 'A small hoard', 'Have 50 of each rare material at once', 50, ({ leastRare }) => leastRare, 'rareFinds', 10, 'chance of rare finds'),
  earlyDeed('outfit5', 'Dressed for a legend', 'Wear items of tier 5 or higher on hand, head, body, back, feet and neck', 5, ({ outfitTier }) => outfitTier, 'xp', 2, 'skill XP'),
  earlyDeed('tools100', 'Many hands', 'Make 100 goods with animated tools', 100, total('animated'), 'toolUpkeep', 3, 'mana for your tools'),
  earlyDeed('tools5000', 'Nobody asked them', 'Make 5,000 goods with animated tools', 5_000, total('animated'), 'toolUpkeep', 4, 'mana for your tools'),
];

/** Makes a deed that gives folios. */
const newerDeed = (
  id: string,
  name: string,
  description: string,
  folios: number,
  goal: number,
  have: Deed['have'],
): Deed => ({ id, name, description, folios, goal, have });

/**
 * These came long after the others. They count towards the last ritual, but nobody needs them for it:
 * whoever was ready before still is. None of them gives anything that helps with the void.
 */
// prettier-ignore
export const NEWER_DEEDS: Deed[] = [
  newerDeed('void25', 'Is anybody there?', 'Call to the void 25 times', 2, 25, ({ voidCalls }) => voidCalls),
  newerDeed('void250', 'A regular at the step', 'Call to the void 250 times', 4, 250, ({ voidCalls }) => voidCalls),
  newerDeed('errands10', 'While you’re up', 'Do 10 errands', 1, 10, total('errands')),
  newerDeed('errands50', 'It’s no trouble', 'Do 50 errands', 3, 50, total('errands')),
  newerDeed('story1', 'And then what happened?', 'Finish one of the longer stories that people tell in quests', 2, 1, ({ storiesTold }) => storiesTold),
  newerDeed('story5', 'A good listener', 'Finish five different longer stories from quests', 4, 5, ({ storiesTold }) => storiesTold),
  newerDeed('work10', 'Something for the village', 'Raise the apothecary, the log road or the mana channels to level 10', 1, 10, ({ bestWork }) => bestWork),
  newerDeed('work30', 'They named it after you', 'Raise the apothecary, the log road or the mana channels to level 30', 3, 30, ({ bestWork }) => bestWork),
  newerDeed('cast50', 'Said out loud', 'Cast 50 spells', 2, 50, total('cast')),
  newerDeed('cast500', 'Hoarse', 'Cast 500 spells', 4, 500, total('cast')),
  newerDeed('journal1', 'For the record', 'Write the first page of your research journal', 1, 1, ({ journalPages }) => journalPages),
  newerDeed('journal6', 'Notes in the margin', 'Write 6 pages of your research journal', 3, 6, ({ journalPages }) => journalPages),
  newerDeed('texts25', 'Other people’s handwriting', 'Find 25 lost texts', 2, 25, ({ texts }) => texts),
  newerDeed('texts60', 'A shelf of lost things', 'Find 60 lost texts', 3, 60, ({ texts }) => texts),
  newerDeed('festival4', 'Home with full pockets', 'Bring home 4 different things from the festivals', 2, 4, ({ festivalFinds }) => festivalFinds),
  newerDeed('festival12', 'Last to leave', 'Bring home 12 different things from the festivals', 3, 12, ({ festivalFinds }) => festivalFinds),
  newerDeed('craft20', 'Measure twice', 'Reach Crafting level 20', 2, 20, ({ craftingLevel }) => craftingLevel),
  newerDeed('craft40', 'Cut once', 'Reach Crafting level 40', 4, 40, ({ craftingLevel }) => craftingLevel),
  newerDeed('known1', 'You could do it asleep', 'Raise your mastery of one material to level 50', 2, 1, ({ mastered }) => mastered),
  newerDeed('known25', 'An old friend of everything', 'Raise your mastery of 25 materials to level 50', 4, 25, ({ mastered }) => mastered),
  newerDeed('newLines6', 'Nobody else has one', 'Wear a lantern, spectacles, a coat, shoes and a bell, with anything on your back', 3, 6, ({ newLinesWorn }) => newLinesWorn),
  newerDeed('gods3', 'Three at the table', 'Have 3 gods in your pantheon', 4, 3, ({ gods }) => gods),
  newerDeed('gods9', 'No empty chairs', 'Have all 9 gods in your pantheon', 8, 9, ({ gods }) => gods),
];

export const DEEDS: Deed[] = [
  ...EARLY_DEEDS,
  {
    id: 'rewrite1',
    name: 'Once more',
    description: 'Rewrite the myth',
    folios: 1,
    goal: 1,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'path1',
    name: 'A road taken',
    description: 'Finish a telling on a path',
    folios: 2,
    goal: 1,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'help10',
    name: 'Ask at the house on the hill',
    description: 'Complete 10 quests',
    folios: 2,
    goal: 10,
    have: total('helped'),
  },
  {
    id: 'help50',
    name: 'Known in three valleys',
    description: 'Complete 50 quests',
    folios: 4,
    goal: 50,
    have: total('helped'),
  },
  {
    id: 'maker1',
    name: 'In somebody else’s boots',
    description: 'Finish a telling the way an earlier maker did',
    folios: 3,
    goal: 1,
    have: ({ makersDone }) => makersDone,
  },
  {
    id: 'maker8',
    name: 'Eight last pages',
    description: 'Finish a telling the way each of the eight earlier makers did',
    folios: 10,
    goal: 8,
    have: ({ makersDone }) => makersDone,
  },
  {
    id: 'challenge1',
    name: 'The hard way',
    description: 'Finish a rank of any challenge',
    folios: 2,
    goal: 1,
    have: ({ challengeRanks }) => challengeRanks,
  },
  {
    id: 'ritual10',
    name: 'By candlelight',
    description: 'Perform 10 rituals',
    folios: 1,
    goal: 10,
    have: ({ totals }) => totals.performed,
  },
  quickDeed('Know the way', 55, 3, 2),
  {
    id: 'studies12',
    name: 'Well read',
    description: 'Reach 12 study levels in total',
    folios: 2,
    goal: 12,
    have: ({ studyLevels }) => studyLevels,
  },
  {
    id: 'rewrite5',
    name: 'Fifth telling',
    description: 'Rewrite the myth 5 times',
    folios: 3,
    goal: 5,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'familiar20',
    name: 'Grown up together',
    description: 'Raise a familiar to level 20',
    folios: 3,
    goal: 20,
    have: ({ familiarLevel }) => familiarLevel,
  },
  {
    id: 'spells12',
    name: 'Half a book of them',
    description: 'Discover 12 spells',
    folios: 3,
    goal: 12,
    have: ({ spellsKnown }) => spellsKnown,
  },
  {
    id: 'dreams5',
    name: 'Sleeping better',
    description: 'See off 5 bad dreams',
    folios: 3,
    goal: 5,
    have: ({ dreamsBeaten }) => dreamsBeaten,
  },
  {
    id: 'eggs10',
    name: 'Mind the shells',
    description: 'Hatch 10 eggs',
    folios: 3,
    goal: 10,
    have: ({ eggsHatched }) => eggsHatched,
  },
  {
    id: 'crosses8',
    name: 'Dirt under your nails',
    description: 'Find 8 crosses in your garden',
    folios: 3,
    goal: 8,
    have: ({ plantsCrossed }) => plantsCrossed,
  },
  quickDeed('Skimming', 89, 6, 3),
  {
    id: 'improve1000',
    name: 'Never finished',
    description: 'Improve items 1,000 times',
    folios: 3,
    goal: 1_000,
    have: ({ totals }) => totals.improved,
  },
  {
    id: 'ritual100',
    name: 'A candle in every window',
    description: 'Perform 100 rituals',
    folios: 3,
    goal: 100,
    have: ({ totals }) => totals.performed,
  },
  {
    id: 'path4', // there were only four once
    name: 'Four ways up the hill',
    description: 'Finish a telling on four different paths',
    folios: 5,
    goal: 4,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'path8',
    name: 'Every road',
    description: 'Finish a telling on all eight paths',
    folios: 6,
    goal: 8,
    have: ({ pathsDone }) => pathsDone,
  },
  {
    id: 'challenge4',
    name: 'Nothing up my sleeve',
    description: 'Finish rank 2 of every challenge',
    folios: 5,
    goal: 4,
    have: ({ challengesDone }) => challengesDone,
  },
  quickDeed('By heart', 115, 6, 4),
  {
    id: 'boosts40',
    name: 'Out of glyphs',
    description: 'Buy every rank in the glyph shop',
    folios: 4,
    goal: 40,
    have: ({ boostRanks }) => boostRanks,
  },
  {
    id: 'enchant2500',
    name: 'Runes on everything',
    description: 'Cast 2,500 enchantments',
    folios: 3,
    goal: 2_500,
    have: ({ totals }) => totals.enchanted,
  },
  {
    id: 'brew20000',
    name: 'Purely medicinal',
    description: 'Brew 20,000 potions',
    folios: 3,
    goal: 20_000,
    have: ({ totals }) => totals.brewed,
  },
  {
    id: 'words100',
    name: 'The last word',
    description: 'Write 100 words on items',
    folios: 3,
    goal: 100,
    have: ({ totals }) => totals.inscribed,
  },
  {
    id: 'rings8',
    name: 'More gold than finger',
    description: 'Wear ten rings of tier 8 or higher at once',
    folios: 3,
    goal: 8,
    have: ({ ringTier }) => ringTier,
  },
  {
    id: 'studies120',
    name: 'A library of your own',
    description: 'Reach 120 study levels in total',
    folios: 5,
    goal: 120,
    have: ({ studyLevels }) => studyLevels,
  },
  {
    id: 'rewrite15',
    name: 'Worn at the edges',
    description: 'Rewrite the myth 15 times',
    folios: 5,
    goal: 15,
    have: ({ rewrites }) => rewrites,
  },
  {
    id: 'mastery1500',
    name: 'Knows every leaf',
    description: 'Reach 1,500 mastery levels in total',
    folios: 5,
    goal: 1_500,
    have: ({ masteryLevels }) => masteryLevels,
  },
  {
    id: 'familiars12', // there were twelve of them once
    name: 'A full house',
    description: 'Find 14 familiars',
    folios: 5,
    goal: 14,
    have: ({ familiars }) => familiars,
  },
  {
    id: 'ranks20',
    name: 'Uphill both ways',
    description: 'Finish 20 challenge ranks in total',
    folios: 2,
    goal: 20,
    have: ({ challengeRanks }) => challengeRanks,
  },
  {
    id: 'ranks40',
    name: 'One hand tied',
    description: 'Finish all ten ranks of every challenge',
    folios: 3,
    goal: 40,
    have: ({ challengeRanks }) => challengeRanks,
  },
  {
    id: 'notes21',
    name: 'Letters home',
    description: 'Collect 21 notes from the road',
    folios: 2,
    goal: 21,
    have: ({ notes }) => notes,
  },
  {
    id: 'notes42',
    name: 'Most of what the road said',
    description: 'Collect 42 notes from the road',
    folios: 2,
    goal: 42,
    have: ({ notes }) => notes,
  },
  {
    id: 'sweeps3',
    name: 'A steady hand',
    description: 'Find everything in three digs in a row',
    folios: 1,
    goal: 3,
    have: ({ sweeps }) => sweeps,
  },
  {
    id: 'artefacts12',
    name: 'It’s mostly pots',
    description: 'Find 12 different artefacts',
    folios: 1,
    goal: 12,
    have: ({ artefacts }) => artefacts,
  },
  {
    id: 'blueprints5',
    name: 'Reading other people’s plans',
    description: 'Complete five ancient blueprints',
    folios: 2,
    goal: 5,
    have: ({ blueprints }) => blueprints,
  },
  {
    id: 'wonder1',
    name: 'The light in the trench',
    description: 'Dig up a wonder',
    folios: 5,
    goal: 1,
    have: ({ wonders }) => wonders,
  },
  {
    id: 'artefacts40',
    name: 'No room on the shelf',
    description: 'Find all 40 artefacts',
    folios: 4,
    goal: 40,
    have: ({ artefacts }) => artefacts,
  },
  quickDeed('In one sitting', 160, 16, 5),
  {
    id: 'circles5',
    name: 'Halfway in',
    description: 'Draw five circles of the Waking',
    folios: 2,
    goal: 5,
    have: ({ circles }) => circles,
  },
  {
    id: 'circles9',
    name: 'All nine',
    description: 'Draw every circle of the Waking',
    folios: 4,
    goal: 9,
    have: ({ circles }) => circles,
  },
  {
    id: 'woken1',
    name: 'Good morning',
    description: 'Perform the Waking',
    folios: 10,
    goal: 1,
    have: ({ woken }) => woken,
  },
  quickDeed('Before the kettle boils', 190, 24, 5),
  {
    id: 'studies240',
    name: 'Nothing left to learn',
    description: 'Raise every study to level 20',
    folios: 10,
    goal: 240,
    have: ({ studyLevels }) => studyLevels,
  },
  {
    id: 'stair10',
    name: 'Mind the step',
    description: 'Clear floor 10 of the Long Stair',
    folios: 2,
    goal: 10,
    have: ({ stairFloor }) => stairFloor,
  },
  {
    id: 'stair50',
    name: 'One more',
    description: 'Clear floor 50 of the Long Stair',
    folios: 5,
    goal: 50,
    have: ({ stairFloor }) => stairFloor,
  },
  {
    id: 'stair100',
    name: 'The bottom, more or less',
    description: 'Clear floor 100 of the Long Stair',
    folios: 10,
    goal: 100,
    have: ({ stairFloor }) => stairFloor,
  },
  {
    id: 'stairKnown',
    name: 'They know your knock',
    description: 'Know everything about all 30 monsters on the Long Stair',
    folios: 5,
    goal: 30,
    have: ({ monstersKnown }) => monstersKnown,
  },
  {
    id: 'stairClean',
    name: 'Not a scratch',
    description: 'Clear a landing of the Long Stair, on any tenth floor, without being hit',
    folios: 3,
    goal: 1,
    have: ({ cleanLandings }) => cleanLandings,
  },
  {
    id: 'stairBare',
    name: 'With nothing up your sleeve',
    description:
      'Win a laurel for five of your trophies, by clearing their floors with empty hands',
    folios: 6,
    goal: 5,
    have: ({ laurels }) => laurels,
  },
  ...NEWER_DEEDS,
];

/** The deeds about the pantheon. They would give away the end of the first book. */
export const isAboutGods = ({ id }: Deed): boolean => id.startsWith('gods');
export const isNewer = ({ id }: Deed): boolean => NEWER_DEEDS.some((deed) => deed.id === id);
/** The deeds on the Long Stair, which only players who have found it get to see. */
export const isOnStair = ({ id }: Deed): boolean => id.startsWith('stair');
/** The deeds for the animated tools, which wait until the player can wake one. */
export const isForTools = ({ id }: Deed): boolean => id.startsWith('tools');
