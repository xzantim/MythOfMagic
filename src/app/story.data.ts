import { TotalId } from './totals.service';

/** What the player has done towards the Waking, which can also finish a chapter. */
export type WakingGoal = 'drawn' | 'given' | 'woken' | 'ended';

export interface Goal {
  total: TotalId | WakingGoal;
  amount: number;
}

/**
 * One part of the story. The player reads it once they have made enough of something. Its words are in
 * chapter-texts.data.ts.
 */
export interface Chapter {
  title: string;
  /**
   * What finishes this chapter: a total, or a step of the Waking. Neither ever goes down, so the
   * story doesn't either.
   */
  goal: Goal;
  /** What it asked for before the chapters were spread out. A save from then keeps its chapters. */
  goalBefore?: Goal;
}

/**
 * What each book opens with: the evenings before the player finds the book. The first one is for a new
 * game, and the last one is for every book after the others. The words are in introduction.data.ts.
 */
export const OPENING_NAMES = [
  'The last lit window',
  'Another lit window',
  'Two lights on the hill',
  'Boots in the morning',
  'The lost umbrella',
  'A light at the bottom',
];
export const INTRODUCTION_NAME = OPENING_NAMES[0];
/** Which of them a book opens with, after so many that the player has passed on. */
export const openingAfter = (booksPassedOn: number): number =>
  Math.min(booksPassedOn, OPENING_NAMES.length - 1);

/** How the book came to the player, before the first chapter. */
export const PROLOGUE = [
  'You found the book at the bottom of a crate of unsold almanacs. Every page was blank except for two in the middle. A wisp, a small living light, was asleep between them.',
  'Those two pages describe a ritual. The left one shows nine circles, one inside another. The right one is a list of everything the ritual needs, but the writing is too faint to read. Only the title is clear: the Waking.',
  'You meant to have a quick look and go to bed. When you looked up again it was morning, and you had drawn the first circle on the kitchen table in flour. You couldn’t remember doing it.',
  'That frightened you, so you tried to get rid of the book. You shut it in a drawer, then put it on top of the wardrobe, and once you left it in a neighbour’s shed. Each time you went back for it within the hour.',
  'But you keep thinking about its title. The valley has been getting darker for years, and since the spring there have been people who go to bed and can’t be woken. If anything can help them, it might be a ritual called the Waking. So you’ve stopped fighting the book. You aren’t nearly strong enough for it yet, and you’ll have to learn magic from the beginning.',
  'The wisp is awake, and it’s tugging at your sleeve. Magic starts with mana, and mana comes from herbs. It wants you to go out and pick some.',
];

/**
 * The chapters in order. The comments say in which telling the player gets to each. Its total is more
 * than most players have at the end of the telling before, so that the chapters come one at a time,
 * and less than they have at the end of its own, so that no seal has to wait for the story. Players
 * differ a lot, so a chapter also waits for its telling: see sealsForChapter() in prestige.data.ts. The
 * numbers come from pacing.spec.ts, so change them when the XP changes.
 */
export const CHAPTERS: Chapter[] = [
  // The first telling.
  {
    title: 'The first word',
    // Low enough to come at the end of the tutorial.
    goal: { total: 'gathered', amount: 20 },
    goalBefore: { total: 'gathered', amount: 100 },
  },
  {
    title: 'Cloth, plank and bar',
    goal: { total: 'processed', amount: 30 },
    goalBefore: { total: 'processed', amount: 150 },
  },
  {
    title: 'Under the washing',
    goal: { total: 'dug', amount: 5 },
  },
  {
    title: 'Lights on the hill',
    goal: { total: 'bought', amount: 75 },
    goalBefore: { total: 'bought', amount: 75 },
  },
  {
    title: 'A swept floor',
    goal: { total: 'drawn', amount: 1 },
  },
  {
    title: 'What the fire leaves',
    goal: { total: 'refined', amount: 140 },
    goalBefore: { total: 'refined', amount: 100 },
  },
  {
    title: 'The kitchen shelf',
    goal: { total: 'brewed', amount: 170 },
    goalBefore: { total: 'brewed', amount: 60 },
  },
  {
    title: 'Noon',
    goal: { total: 'drawn', amount: 2 },
  },
  {
    title: 'The Unwriter',
    goal: { total: 'refined', amount: 320 },
    goalBefore: { total: 'bought', amount: 250 },
  },
  // The second telling.
  {
    title: 'The second telling',
    goal: { total: 'rewritten', amount: 1 },
    goalBefore: { total: 'crafted', amount: 80 },
  },
  {
    title: 'Even the ants',
    goal: { total: 'drawn', amount: 3 },
  },
  {
    title: 'The first alphabet',
    goal: { total: 'carved', amount: 1_900 },
    goalBefore: { total: 'carved', amount: 400 },
  },
  {
    title: 'Whose hand',
    goal: { total: 'refined', amount: 2_300 },
    goalBefore: { total: 'refined', amount: 2_000 },
  },
  {
    title: 'What the others left',
    goal: { total: 'dug', amount: 75 },
    goalBefore: { total: 'dug', amount: 60 },
  },
  {
    title: 'Something like a cat',
    goal: { total: 'drawn', amount: 4 },
  },
  // The third telling.
  {
    title: 'A thistle that dreams',
    goal: { total: 'gathered', amount: 2_500_000 },
    goalBefore: { total: 'gathered', amount: 1_000_000 },
  },
  {
    title: 'A word with the rain',
    goal: { total: 'drawn', amount: 5 },
  },
  {
    title: 'The workshop at the end',
    goal: { total: 'processed', amount: 17_000 },
    goalBefore: { total: 'processed', amount: 20_000 },
  },
  // The fourth telling.
  {
    title: 'What people keep',
    goal: { total: 'bought', amount: 2_300 },
    goalBefore: { total: 'bought', amount: 1_600 },
  },
  {
    title: 'Floorboards',
    goal: { total: 'drawn', amount: 6 },
  },
  {
    title: 'The eight',
    goal: { total: 'refined', amount: 14_500 },
    goalBefore: { total: 'refined', amount: 9_000 },
  },
  // The fifth telling.
  {
    title: 'Mythwood',
    goal: { total: 'gathered', amount: 60_000_000 },
    goalBefore: { total: 'gathered', amount: 15_000_000 },
  },
  {
    title: 'The light in the trench',
    goal: { total: 'dug', amount: 160 },
    goalBefore: { total: 'dug', amount: 150 },
  },
  {
    title: 'More than two sides',
    goal: { total: 'drawn', amount: 7 },
  },
  {
    title: 'The missing chapter',
    goal: { total: 'refined', amount: 21_000 },
    goalBefore: { total: 'refined', amount: 15_000 },
  },
  // The sixth telling.
  {
    title: 'Nine lamps',
    goal: { total: 'crafted', amount: 175 },
    goalBefore: { total: 'crafted', amount: 500 },
  },
  {
    title: 'A night of yours',
    goal: { total: 'drawn', amount: 8 },
  },
  {
    title: 'Whose dream it is',
    goal: { total: 'bought', amount: 5_300 },
    goalBefore: { total: 'bought', amount: 3_500 },
  },
  // The seventh telling.
  {
    title: 'Practice',
    goal: { total: 'processed', amount: 175_000 },
    goalBefore: { total: 'processed', amount: 450_000 },
  },
  {
    title: 'The bottom of the trench',
    goal: { total: 'dug', amount: 230 },
    goalBefore: { total: 'dug', amount: 300 },
  },
  {
    title: 'The Circle of the Name',
    goal: { total: 'drawn', amount: 9 },
  },
  {
    title: 'Good advice',
    goal: { total: 'refined', amount: 60_000 },
    goalBefore: { total: 'refined', amount: 75_000 },
  },
  // The last telling.
  {
    title: 'The first things',
    goal: { total: 'gathered', amount: 1_200_000_000 },
    goalBefore: { total: 'gathered', amount: 220_000_000 },
  },
  {
    title: 'Nine valleys lend a hand',
    goal: { total: 'given', amount: 4 },
  },
  {
    title: 'The night before',
    goal: { total: 'given', amount: 9 },
  },
  {
    title: 'The Waking',
    goal: { total: 'woken', amount: 1 },
  },
  // The epilogue. All of it opens once the last ritual has ended the cycle.
  {
    title: 'The child with the book',
    goal: { total: 'ended', amount: 1 },
    goalBefore: { total: 'crafted', amount: 1_100 },
  },
  {
    title: 'Borrowed tools',
    goal: { total: 'ended', amount: 1 },
    goalBefore: { total: 'refined', amount: 200_000 },
  },
  {
    title: 'Two endings',
    goal: { total: 'ended', amount: 1 },
    goalBefore: { total: 'performed', amount: 150 },
  },
  {
    title: 'The hand in the margin',
    goal: { total: 'ended', amount: 1 },
    goalBefore: { total: 'enchanted', amount: 6_000 },
  },
  {
    title: 'What everybody knows',
    goal: { total: 'ended', amount: 1 },
    goalBefore: { total: 'crafted', amount: 1_800 },
  },
];
