import type { RuinId } from './archaeology.data';
import type { TotalId } from './totals.service';

/** A lost text without its words, which are in lore-words.data.ts. */
export interface LostTitle {
  id: string;
  title: string;
}

/** Something that one of the earlier makers left behind for whoever could read it. */
export interface LostText extends LostTitle {
  /** What it says, one paragraph at a time. */
  lines: string[];
  /** What the player makes of it. */
  note?: string;
}

/** The texts from one ruin, in the order that the player finds them. Together they tell one story. */
export interface RuinTexts {
  ruin: RuinId;
  texts: LostTitle[];
}

/** A text that turns up while the player is doing something else. */
export interface StrayText extends LostTitle {
  /** It turns up once the player has made or done this many, counted over their whole life. */
  goal: { total: TotalId; amount: number };
  /** The ruin of whoever left it. It waits until the player has found their first text there. */
  ruin?: RuinId;
}

/** The first dig in a ruin always finds a text. After that, one dig in this many does. */
export const DIGS_PER_TEXT = 4;

/**
 * Those who tried the Waking before the player. The story says that there were eight of them: five
 * got to the fifth circle, two to the seventh and one to the eighth. The Unwriter's own part comes
 * out in the chapters, so nothing here may name them.
 */
export const RUIN_TEXTS: RuinTexts[] = [
  {
    ruin: 'house',
    texts: [
      {
        id: 'house1',
        title: 'Inside a cupboard door',
      },
      {
        id: 'house2',
        title: 'A letter that wasn’t sent',
      },
      {
        id: 'house3',
        title: 'The other side of the cupboard door',
      },
    ],
  },
  {
    ruin: 'mill',
    texts: [
      {
        id: 'mill1',
        title: 'Minutes of the Mill Company, the first',
      },
      {
        id: 'mill2',
        title: 'Minutes of the Mill Company, the thirty-first',
      },
      {
        id: 'mill3',
        title: 'Minutes of the Mill Company, the last',
      },
    ],
  },
  {
    ruin: 'kilns',
    texts: [
      {
        id: 'kilns1',
        title: 'Firing log, kiln one',
      },
      {
        id: 'kilns2',
        title: 'Firing log, kiln nine',
      },
      {
        id: 'kilns3',
        title: 'Firing log, kiln eleven',
      },
    ],
  },
  {
    ruin: 'milestone',
    texts: [
      {
        id: 'milestone1',
        title: 'The toll book, in spring',
      },
      {
        id: 'milestone2',
        title: 'The toll book, at harvest',
      },
      {
        id: 'milestone3',
        title: 'The toll book, last page',
      },
    ],
  },
  {
    ruin: 'hall',
    texts: [
      {
        id: 'hall1',
        title: 'An apprentice’s letter home',
      },
      {
        id: 'hall2',
        title: 'Another letter home',
      },
      {
        id: 'hall3',
        title: 'Pinned to the back of the cloth',
      },
    ],
  },
  {
    ruin: 'cistern',
    texts: [
      {
        id: 'cistern1',
        title: 'Cut into the steps',
      },
      {
        id: 'cistern2',
        title: 'A wall of wishes',
      },
      {
        id: 'cistern3',
        title: 'At the foot of the stair',
      },
    ],
  },
  {
    ruin: 'barrow',
    texts: [
      {
        id: 'barrow1',
        title: 'Cut into the doorpost',
      },
      {
        id: 'barrow2',
        title: 'Sixty-one notches',
      },
      {
        id: 'barrow3',
        title: 'Low down, by the smallest place in the row',
      },
    ],
  },
  {
    ruin: 'observatory',
    texts: [
      {
        id: 'observatory1',
        title: 'Observing log, volume 1',
      },
      {
        id: 'observatory2',
        title: 'Observing log, volume 19',
      },
      {
        id: 'observatory3',
        title: 'Observing log, last volume',
      },
    ],
  },
  {
    ruin: 'archive',
    texts: [
      {
        id: 'archive1',
        title: 'The librarian’s daybook',
      },
      {
        id: 'archive2',
        title: 'A notice to readers',
      },
      {
        id: 'archive3',
        title: 'A list in a neat hand',
      },
    ],
  },
  {
    ruin: 'workshop',
    texts: [
      {
        id: 'workshop1',
        title: 'Pencil marks on the door frame',
      },
      {
        id: 'workshop2',
        title: 'A slate by the door',
      },
      {
        id: 'workshop3',
        title: 'Under the bench',
      },
    ],
  },
];

/**
 * Each of the eight left a word. They come out from under the player's own chisel as the runes add
 * up. The numbers are lower than what the Waking asks for, so everyone finds them all. Each waits until
 * the player has heard of its maker, or the note beside it would mean nothing to them.
 */
export const RUNE_TEXTS: StrayText[] = [
  {
    id: 'glow',
    title: 'Glow, in the beekeeper’s hand',
    goal: { total: 'carved', amount: 10 },
    ruin: 'house',
  },
  {
    id: 'reap',
    title: 'Reap, in forty hands',
    goal: { total: 'carved', amount: 75 },
    ruin: 'mill',
  },
  {
    id: 'temper',
    title: 'Temper, in the potter’s hand',
    goal: { total: 'carved', amount: 300 },
    ruin: 'kilns',
  },
  {
    id: 'wright',
    title: 'Wright, in the weaver’s hand',
    goal: { total: 'carved', amount: 1_000 },
    ruin: 'hall',
  },
  {
    id: 'ken',
    title: 'Ken, in the stargazer’s hand',
    goal: { total: 'carved', amount: 2_500 },
    ruin: 'observatory',
  },
  {
    id: 'wend',
    title: 'Wend, in the surveyor’s hand',
    goal: { total: 'carved', amount: 5_000 },
    ruin: 'milestone',
  },
  {
    id: 'stead',
    title: 'Stead, in the shepherd’s hand',
    goal: { total: 'carved', amount: 9_000 },
    ruin: 'barrow',
  },
  {
    id: 'steep',
    title: 'Steep, in a hand you nearly know',
    goal: { total: 'carved', amount: 13_000 },
    ruin: 'archive',
  },
];

/**
 * Those that turn up beside the animated tools. The collection book doesn't count these, because they
 * came after it: a full book has to stay full.
 */
export const TOOL_TEXTS: StrayText[] = [
  {
    id: 'hook',
    title: 'On the back of a hook',
    goal: { total: 'animated', amount: 50 },
  },
  {
    id: 'cooper',
    title: 'A cooper’s daybook',
    goal: { total: 'animated', amount: 1_000 },
  },
  {
    id: 'chisel',
    title: 'Pinned under a chisel',
    goal: { total: 'animated', amount: 20_000 },
  },
];

/** The rest turn up all over the game. */
export const STRAY_TEXTS: StrayText[] = [
  {
    id: 'label',
    title: 'A label under a label',
    goal: { total: 'brewed', amount: 50 },
    ruin: 'house',
  },
  {
    id: 'drawing',
    title: 'Something your familiar found',
    goal: { total: 'trips', amount: 10 },
  },
  {
    id: 'hum',
    title: 'What the wisp was humming',
    goal: { total: 'caught', amount: 15 },
  },
  {
    id: 'candles',
    title: 'A candlemaker’s bill',
    goal: { total: 'performed', amount: 20 },
  },
  {
    id: 'boundary',
    title: 'Under the foundations',
    goal: { total: 'bought', amount: 500 },
    ruin: 'milestone',
  },
];
