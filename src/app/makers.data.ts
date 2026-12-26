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
    description: 'She didn’t tell anyone about it. Your familiars stay at home and don’t help you.',
    rule: 'Wisps, small events and your own digs bring twice as much.',
    effects: {},
    reward: { learning: 1.1 },
    rewardText: 'Familiars learn 10% faster',
    page: {
      id: 'beekeeperPage',
      title: 'Inside the cupboard door, further down',
      lines: [
        'Day 213. Joss knocked while I was on the kitchen floor with chalk on my face. This time I told him to come in. He asked what I was doing, and I told him everything from the beginning. It took until dark.',
        'Then Joss held the lamp, and I drew the sixth circle. While we were busy with it, the bees came home.',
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
        'Present: all forty households, and the giant from under the wheel, who has been given a vote.',
        'Moved by the youngest Fennimore, that she will lie down in the sixth circle, and that the other thirty-nine will sit round the edge and stay with her until it’s done. Carried.',
        'Moved, that somebody sweep the floor. The giant had already done it.',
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
        'Sixth circle. The cat walked across it again while it was wet.',
        'It rang like a bell, just as it did the last time. There are four paw prints in the glaze. I’ve looked at it all morning, and I don’t want to change anything.',
        'I’m keeping it.',
      ],
    },
  },
  {
    id: 'surveyor',
    name: 'Perrin Holloway',
    ruin: 'milestone',
    description: 'She was in too many places at once. Skills gain 25% less XP.',
    rule: 'You can run one more side task.',
    effects: { xp: 0.75 },
    reward: { trips: 1.05 },
    rewardText: 'Trips are 5% faster',
    page: {
      id: 'surveyorPage',
      title: 'The toll book, on a new page',
      lines: [
        'P. Holloway came to the crossing at dusk, all thirty of her. I’d made soup. I told her to come in and sit down, as there was plenty for everyone.',
        'When I came back with the spoons, there was only one of her at the table. She looked up at me and said “bridge”. She’d remembered it. Then she ate nine bowls.',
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
      title: 'Another letter home, on damp paper',
      lines: [
        'Dear Mam,',
        'This morning Mistress Teasel went out into the yard as usual, but she didn’t ask for anything. She told the sky that she was sorry for how she’d spoken to it, and that it could do whatever it liked. Nothing happened, so we had breakfast.',
        'It started to rain at ten. We’ve put every pot in the hall under the leaks, and Mistress Teasel is dancing in the yard. The ink is running, so I’ll finish this tomorrow.',
        'Your Wyn',
      ],
    },
  },
  {
    id: 'shepherd',
    name: 'Hale Marrin',
    ruin: 'barrow',
    description:
      'He had no nights to spare. While you’re away, your tasks run at half their usual speed.',
    rule: 'While the game is open, your tasks are 15% faster.',
    effects: {},
    reward: { xp: 1.02 },
    rewardText: '+2% skill XP',
    page: {
      id: 'shepherdPage',
      title: 'Beside the sixty-second notch',
      lines: [
        '“The cough has gone. We both slept until noon.”',
        'And further down: “He asked me what the circle was for. I said that it wanted a night of mine, and I didn’t have any left. He said that I’d given him sixty-one, and he could give me one back.”',
        '“So we drew the eighth one together.”',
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
      title: 'Observing log, a loose page',
      lines: [
        'Went up for supper when Ilse called me. It was rabbit.',
        'Showed her the table of favourable nights. She looked at it while she was buttering her bread, and told me that I’d forgotten a nought. She’s right. Tonight is as good as any other.',
        'We drew the sixth circle on the kitchen floor when we’d washed up. The sky was cloudy, and it made no difference.',
      ],
      note: 'In green: “I could have told him that years ago, if he’d asked. I.”',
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
      title: 'On the last line of the list',
      lines: [
        'There’s a name again at the top of the list, where the hole was. Somebody has mended the paper and written it in, in pencil, so that its owner can change it.',
        'Then they put the list back on the shelf where it belongs.',
      ],
      note: 'The handwriting is your own.',
    },
  },
];
