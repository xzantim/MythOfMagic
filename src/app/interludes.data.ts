export type InterludeId =
  | 'bees'
  | 'broom'
  | 'candles'
  | 'river'
  | 'line'
  | 'stars'
  | 'evening'
  | 'market'
  | 'north'
  | 'moonwell'
  | 'watch'
  | 'tools'
  | 'hook';

/**
 * A short scene between two chapters of the story. Unlike a chapter it has no number and nothing
 * waits for it. It just turns up while the player works towards the next chapter.
 */
export interface Interlude {
  id: InterludeId;
  title: string;
  /** The number of the last chapter that must be finished before it. */
  after: number;
  /** The number of the chapter that it must come before. */
  before: number;
  /** The levels that all skills need together. */
  level: number;
  /** Whether it also waits for something that only GameService can see. */
  asks?: true;
  /** The chapter that it comes after for somebody who is past it, if that isn't `after`. */
  place?: number;
  /** What the player can do from then on, for the message about it. */
  opens?: string;
}

/**
 * The first telling has two long waits in its story: before chapter 5, which needs every skill at
 * level 15, and before chapter 8, which needs every skill at level 35. The first five share them out.
 * After that there is one before each circle from the third to the ninth. All of those but Moonwell
 * Pass are about what is in the north, which nobody there has a name for. Keep `level` below 7 times
 * what the circle needs, or one could come too late. The words are in interlude-texts.data.ts.
 *
 * The two at the end are about the animated tools, and wait for other things: see tellInterludes() in
 * game.service.ts.
 */
export const INTERLUDES: Interlude[] = [
  {
    id: 'bees',
    title: 'The neighbour’s bees',
    after: 4,
    before: 5,
    level: 75,
    opens: 'You can face bad dreams now, under Dreams on the Explore tab.',
  },
  { id: 'broom', title: 'Something to sweep with', after: 4, before: 5, level: 100 },
  {
    id: 'candles',
    title: 'Four small candles',
    after: 6,
    before: 8,
    level: 165,
    opens: 'You can perform rituals now. They’re with the progress of the next chapter.',
  },
  { id: 'river', title: 'The river at a walk', after: 6, before: 8, level: 200 },
  { id: 'line', title: 'A line missing', after: 6, before: 8, level: 240 },
  { id: 'stars', title: 'A gap in the stars', after: 10, before: 11, level: 320 },
  { id: 'evening', title: 'The last evening', after: 14, before: 15, level: 460 },
  { id: 'market', title: 'Market day', after: 18, before: 20, level: 780 },
  { id: 'north', title: 'Ten past three', after: 21, before: 24, level: 900 },
  { id: 'moonwell', title: 'Moonwell Pass', after: 24, before: 27, level: 1_000 },
  { id: 'watch', title: 'The north window', after: 28, before: 31, level: 1_120 },
  {
    id: 'tools',
    title: 'A spare pair of hands',
    after: 1,
    before: 9,
    place: 4,
    level: 0,
    asks: true,
    opens: 'You can wake a tool now, under Processing on the Crafting tab.',
  },
  { id: 'hook', title: 'The hook by the window', after: 28, before: 31, level: 0, asks: true },
];
