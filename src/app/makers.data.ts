import type { LostText } from './lore.data';
import type { Effects } from './paths.data';

export type MakerId =
  'beekeeper' | 'mill' | 'potter' | 'surveyor' | 'weaver' | 'shepherd' | 'astronomer' | 'eighth';

/** One of the eight who tried before the player. A telling can go the way that theirs did. */
export interface Maker {
  id: MakerId;
  name: string;
  /** The ruin with their texts. The player can tell it their way after finding one of those. */
  ruin: 'house' | 'mill' | 'kilns' | 'milestone' | 'hall' | 'barrow' | 'observatory' | 'archive';
  description: string;
  /** The rule that is different. PrestigeService and GameService hold most of them. */
  rule: string;
  effects: Partial<Effects>;
  /** What the player keeps after finishing it once. */
  reward: Partial<Effects>;
  rewardText: string;
  /** The last page of their story, which the player gets with the reward. */
  page: LostText;
}

/** The player finishes a maker's telling by rewriting with every skill at this level. */
export const MAKER_LEVEL = 60;

/** What Nan Aldery's tellings multiply everything by that the player does by hand. */
export const BY_HAND = 2;
/** How fast side tasks go in the Mill Company's, next to the main one. */
export const MILL_SIDE_SPEED = 1.5;
/** How much longer rituals last in Orla Teasel's. */
export const WEAVER_RITUALS = 2;
/** Hale Marrin's task speed with the game open, and while the player is away. */
export const SHEPHERD_HERE = 1.15;
export const SHEPHERD_AWAY = 0.5;
/** Aldous Finch's good time: the first part of every hour, and the task speed in it and after it. */
export const GOOD_PERIOD = 60 * 60;
export const GOOD_SECONDS = 15 * 60;
export const GOOD_SPEED = 2;
export const POOR_SPEED = 0.8;

export const MAKERS: Maker[] = [
  {
    id: 'beekeeper',
    name: 'Nan Aldery',
    ruin: 'house',
    description: 'She didn’t tell anyone. Your familiars stay at home and don’t help you.',
    rule: 'Wisps, small events and your own digs bring twice as much.',
    effects: {},
    reward: { learning: 1.1 },
    rewardText: 'Familiars learn 10% faster',
    page: {
      id: 'beekeeperPage',
      title: 'Inside the cupboard door, lower down',
      lines: [
        'Day 213. Joss knocked. I was on the kitchen floor with chalk on my face, and I said to come in, it’s open. Joss asked what all this was. I told it from the beginning, and that took until dark.',
        'Then Joss held the lamp and I drew the sixth one. The bees came home in the middle of it and sat along the window sill.',
      ],
    },
  },
  {
    id: 'mill',
    name: 'The Mill Company',
    ruin: 'mill',
    description:
      'Two sacks go missing every week. You gather 20% less and skills gain 20% less XP.',
    rule: 'There are plenty of hands, so your side tasks run 50% faster than your main one.',
    effects: { gathering: 0.8, xp: 0.8 },
    reward: { gathering: 1.03 },
    rewardText: '+3% materials gathered',
    page: {
      id: 'millPage',
      title: 'Minutes of the Mill Company, the one after the last',
      lines: [
        'Present: all forty households, and the mice, who are the size of badgers and were given a vote.',
        'Moved by the youngest Fennimore, that one of us lies down in the sixth ring and the other thirty-nine sit round the edge and keep them company. Carried.',
        'Moved, that somebody sweep the floor. It turned out that somebody had.',
      ],
    },
  },
  {
    id: 'potter',
    name: 'Corin Vell',
    ruin: 'kilns',
    description: 'Everything has to be just right. Tasks are 15% slower.',
    rule: 'Your tasks never fail, and you make 25% more essence, goods, potions and runes.',
    effects: {
      taskSpeed: 0.85,
      refining: 1.25,
      processing: 1.25,
      alchemy: 1.25,
      runecrafting: 1.25,
    },
    reward: { itemCost: 0.97 },
    rewardText: 'Items cost 3% less',
    page: {
      id: 'potterPage',
      title: 'Firing log, kiln twelve',
      lines: [
        'Sixth ring. The cat walked across it again while it was wet.',
        'It rang when I tapped it, the same as last time. Four paw marks, the same as last time. I’ve looked at them all morning and I can’t think how I’d make them any better.',
        'Kept it.',
      ],
    },
  },
  {
    id: 'surveyor',
    name: 'Perrin Holloway',
    ruin: 'milestone',
    description: 'There’s a bit less of her in each place. Skills gain 25% less XP.',
    rule: 'You can run one more side task.',
    effects: { xp: 0.75 },
    reward: { trips: 1.05 },
    rewardText: 'Trips are 5% faster',
    page: {
      id: 'surveyorPage',
      title: 'The toll book, on a fresh page',
      lines: [
        'P. Holloway at the crossing by dusk, all thirty of her. I’d put soup on. They couldn’t agree on who should sit down first, so they all did it at once.',
        'When I came back with the spoons, only one chair was taken. She looked up and said “bridge”, very pleased with herself, and then she had nine bowls.',
      ],
    },
  },
  {
    id: 'weaver',
    name: 'Orla Teasel',
    ruin: 'hall',
    description: 'She told the rain to stop. Herbs and essence give half as much mana.',
    rule: 'Rituals last twice as long.',
    effects: { herbalism: 0.5 },
    reward: { candles: 1.05 },
    rewardText: 'Candles come 5% faster',
    page: {
      id: 'weaverPage',
      title: 'A letter home, on damp paper',
      lines: [
        'Dear Mam,',
        'This morning she went out and didn’t ask for anything. She stood in the yard and said that she was sorry, she’d been short with it, and it should do as it liked. Nothing happened, so we had breakfast.',
        'It started at ten. We’ve got every pot in the hall out under the leaks and Mistress Teasel is dancing. The ink’s running, so I’ll finish this tomorrow.',
        'Your Wyn',
      ],
    },
  },
  {
    id: 'shepherd',
    name: 'Hale Marrin',
    ruin: 'barrow',
    description: 'He never had a night to spare. Tasks run at half speed while you’re away.',
    rule: 'While the game is open, your tasks are 15% faster.',
    effects: {},
    reward: { xp: 1.02 },
    rewardText: '+2% skill XP',
    page: {
      id: 'shepherdPage',
      title: 'The sixty-second notch',
      lines: [
        '“Cough’s gone. We both slept until noon.”',
        'And further down: “He asked what the ring was for. I said it wanted a night of mine. He said that he’d had plenty lately and I could have one of his.”',
        '“We drew it together. He did the middle, as he’s small enough to sit in it.”',
      ],
    },
  },
  {
    id: 'astronomer',
    name: 'Aldous Finch',
    ruin: 'observatory',
    description: 'He waited for the right night. Most of the time, tasks are 20% slower.',
    rule: 'For the first 15 minutes of every hour of the telling, your tasks run twice as fast.',
    effects: {},
    reward: { taskSpeed: 1.02 },
    rewardText: '+2% task speed',
    page: {
      id: 'astronomerPage',
      title: 'Observing log, a loose sheet',
      lines: [
        'Went up at six, when Ilse called. It was rabbit.',
        'Showed her the table of favourable nights. She looked at it for about as long as it takes to butter a slice of bread, and said that I’d dropped a nought.',
        'Drew the sixth on the kitchen floor after the washing-up. Cloudy.',
      ],
      note: 'In green: “He never even looked up to check. I.”',
    },
  },
  {
    id: 'eighth',
    name: 'The scraped-out name',
    ruin: 'archive',
    description: 'What was written doesn’t stay. Enchantments and words are half as strong.',
    rule: 'Research costs half as much, and skills gain 30% more XP.',
    effects: { enchanting: 0.5, words: 0.5, researchCost: 0.5, xp: 1.3 },
    reward: { researchCost: 0.95 },
    rewardText: 'Research costs 5% less',
    page: {
      id: 'eighthPage',
      title: 'On the line at the bottom of the list',
      lines: [
        'I’ve written a name over the scraped place at the top. I don’t know if it’s the right one, so I’ve done it in pencil. Whoever it belongs to can change it.',
        'Then I put the list back on the shelf where I found it.',
      ],
      note: 'This one is in your own writing.',
    },
  },
];
