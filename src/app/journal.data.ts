/** One page of the research journal. Its words are in journal-texts.data.ts. */
export interface JournalPage {
  id: JournalPageId;
  title: string;
  /** How much of all the research the player must have learned for it, in percent. */
  percent: number;
  /**
   * The chapter that they must have finished as well. The page mentions what happens up to there, so
   * without this somebody who only does research could read ahead.
   */
  after: number;
}

export type JournalPageId =
  | 'questions'
  | 'lamps'
  | 'earth'
  | 'nine'
  | 'sums'
  | 'fingers'
  | 'names'
  | 'scales'
  | 'springs'
  | 'dream'
  | 'columns'
  | 'known';

/**
 * The pages in order. A seal is in the way of the higher ranks, so nobody can have more than 37%
 * before the first one, 44% before the second, and then 51%, 62%, 74% and 85%. The chapters here are the ones that
 * those seals ask for anyway, as far as that goes.
 */
export const JOURNAL_PAGES: JournalPage[] = [
  { id: 'questions', title: 'A page for questions', percent: 5, after: 2 },
  { id: 'lamps', title: 'When to light the lamps', percent: 10, after: 4 },
  { id: 'earth', title: 'What earth is made of', percent: 20, after: 6 },
  { id: 'nine', title: 'Nine, and nine again', percent: 25, after: 8 },
  { id: 'sums', title: 'Somebody checks your sums', percent: 35, after: 9 },
  { id: 'fingers', title: 'Three fingers', percent: 40, after: 15 },
  { id: 'names', title: 'Asking politely', percent: 50, after: 18 },
  { id: 'scales', title: 'What heaviness weighs', percent: 60, after: 21 },
  { id: 'springs', title: 'Eight last springs', percent: 70, after: 25 },
  { id: 'dream', title: 'What you’ve been studying', percent: 80, after: 29 },
  { id: 'columns', title: 'Two columns', percent: 90, after: 32 },
  { id: 'known', title: 'What you know about it', percent: 100, after: 33 },
];
