import type { RuinId } from './archaeology.data';
import type { FamiliarId } from './familiars.data';
import type { FamilyId, ItemLineId, SlotId, TaskId } from './game.data';
import type { PlantId } from './garden.data';
import type { StoryArea } from './view-state';
import type { Tab } from './tab-icon';
import type { PlaceId } from './wayfaring.data';

/** What is going on right now, as far as the secrets care. SecretWatcher works it out every second. */
export interface Scene {
  /** The hour on the player's own clock, from 0 to 23. */
  hour: number;
  /** Whether a new day has just begun while the player was here. */
  isNewDay: boolean;
  tab: Tab;
  storyArea: StoryArea;
  /** How many of the tabs in the bar the player has opened in the last few seconds. */
  tabsLately: number;
  /** The task that the player is busy with, how many tasks go on beside it, and what is in the queue. */
  task: TaskId | null;
  sideTasks: number;
  queue: TaskId[];
  foragingLevel: number;
  /** The highest tier that the player has the materials for. */
  tier: number;
  worn: Partial<Record<SlotId, { line: ItemLineId; tier: number }>>;
  rings: ItemLineId[];
  /** The familiars that the player knows, the ones that travel along, and the ones in the dig. */
  met: FamiliarId[];
  party: FamiliarId[];
  diggers: FamiliarId[];
  /** Where the player is digging, where trips have gone, and where the eggs come from. */
  ruin: RuinId | null;
  trips: PlaceId[];
  eggs: PlaceId[];
  /** Whether nothing more fits, neither mana nor any plant, log or ore. */
  isFull: boolean;
  /** How many the player has of each kind of upgrade and building. */
  owned: number[];
  /** The kinds of potions that work now, and whether there is oil in the lamps. */
  potions: FamilyId[];
  hasLamps: boolean;
  /** The rows of runes that did nothing. */
  tried: string[];
  /** How strong the player is in a bad dream, compared with it, or null while there is no fight. */
  fight: number | null;
  /** What is fully grown on each plot, row by row. null is a plot with nothing ripe on it. */
  garden: (PlantId | null)[][];
  /** The plots that have nothing planted on them, as [row, column]. */
  bare: [number, number][];
  wisps: number;
  /** Whether something that has happened still waits for an answer. */
  hasMoment: boolean;
}

/**
 * A small story that starts when the player does something odd. To add one, write what has to be
 * going on in `when`, and raise SECRET_COUNT in secret.service.ts. Never give one a reward: then
 * everybody would have to look them all up.
 */
export interface Secret {
  id: string;
  title: string;
  /** What has to be going on. */
  when: (now: Scene) => boolean;
  /** How long it has to go on, in seconds. Without this, a moment is enough. */
  seconds?: number;
  text: string[];
  /** For a player who asks. */
  clue: string;
}

const MINUTE = 60;
const isNight = ({ hour }: Scene): boolean => hour >= 21 || hour < 5;
const isSame = (list: unknown[]): boolean => new Set(list).size === 1;
const countOf = <T>(list: T[], thing: T): number => list.filter((each) => each === thing).length;

/** Whether the player has left a plot free with something ripe on all eight sides. */
const hasSeat = ({ garden, bare }: Scene): boolean =>
  bare.some(([row, column]) =>
    [-1, 0, 1].every((down) =>
      [-1, 0, 1].every(
        (right) => (down === 0 && right === 0) || !!garden[row + down]?.[column + right],
      ),
    ),
  );

/** Spells never look like this, but it was worth a try. */
const isMirrored = (runes: string): boolean =>
  runes.length === 5 && [...runes].reverse().join('') === runes && !isSame([...runes]);

export const SECRETS: Secret[] = [
  // Things about the clock.
  {
    id: 'midnightCat',
    title: 'What the cat digs for',
    when: ({ hour, diggers }) => hour === 0 && diggers.includes('cat'),
    text: [
      'It’s past midnight, and you’re digging by lamplight with a cat made of ink. You can only see it when it blinks.',
      'It ignores everything you uncover. Then it scratches in a corner that you had written off, sits down in the hole and looks satisfied. You check the hole later. It’s exactly the size of the cat.',
    ],
    clue: 'Midnight is a good hour for digging, if you bring somebody who can see in the dark and has been known to sit on your notes.',
  },
  {
    id: 'owlHours',
    title: 'Office hours',
    when: ({ hour, party }) => hour >= 2 && hour < 4 && party.includes('owl'),
    text: [
      'The clock says it’s far too late. Your owl, on the other hand, has just had breakfast.',
      'It has tidied your desk, sharpened three pencils and put the difficult books on top. You realise that it thinks you finally keep sensible hours.',
    ],
    clue: 'One of your familiars wonders why you’re never at your desk between two and four in the morning.',
  },
  {
    id: 'noonSundial',
    title: 'Twelve, more or less',
    when: ({ hour, garden }) => hour === 12 && garden.flat().includes('sundial'),
    text: [
      'You check the sundial flower against the clock in the kitchen. The flower says noon. The clock says four minutes past.',
      'You change the clock. The flower has been doing this for longer.',
    ],
    clue: 'There’s a flower that tells the time. Have a look at it at noon, once it’s fully grown.',
  },
  {
    id: 'newDay',
    title: 'Still here',
    when: ({ isNewDay }) => isNewDay,
    text: [
      'Somewhere in the valley a bell rings twelve times. You were in the middle of something, so it’s now tomorrow and you never went to bed.',
      'You write the new date at the top of the page. The ink from yesterday is still wet.',
    ],
    clue: 'Be here when one day turns into the next.',
  },
  {
    id: 'nightObservatory',
    title: 'Good seeing',
    when: (now) => now.ruin === 'observatory' && isNight(now),
    text: [
      'By day the observatory is a cold room with a hole in the roof. Tonight the hole is full of stars, and you understand why they put it there.',
      'You put the trowel down for a while. The finds have waited this long and don’t seem to mind.',
    ],
    clue: 'One of the ruins was never meant to be visited in daylight.',
  },
  // Things about clothes.
  {
    id: 'sameRings',
    title: 'A matching set',
    when: ({ rings }) => rings.length === 10 && isSame(rings),
    text: [
      'You put on the last one and hold up both hands. Ten fingers, ten of the same kind of ring.',
      'It looks very smart. It also turns out that you can’t pick up a pen, fasten a button or scratch your nose. The innkeeper’s daughter asks if you’re in a club.',
    ],
    clue: 'You have ten fingers, and rings come in three kinds. Somebody was always going to try it.',
  },
  {
    id: 'dressingGown',
    title: 'Not expecting visitors',
    when: ({ worn, rings, task }) =>
      task !== null &&
      rings.length === 0 &&
      worn.body?.line === 'robe' &&
      Object.keys(worn).length === 1,
    seconds: MINUTE,
    text: [
      'You’ve been at work for a while now in a robe and nothing else. No boots, no hat, not a single ring.',
      'It’s a magical robe with a long and serious name, but from the road it looks like a dressing gown. The postman says good morning and studies the hedge.',
    ],
    clue: 'Some mornings you can’t be bothered to get dressed properly before you start work. A robe will do.',
  },
  {
    id: 'oldClothes',
    title: 'They still fit',
    when: ({ worn, tier }) => {
      const items = Object.values(worn);
      return tier >= 6 && items.length === 5 && items.every((item) => item.tier === 1);
    },
    text: [
      'You found your very first things at the bottom of the chest and put them all on, just to see.',
      'The sleeves are shorter than you remember, and there’s a stain from the first tonic you ever dropped. In one pocket is a list in your own handwriting. It says: “Find out what the book is for.”',
    ],
    clue: 'Do you still have the first things you ever made? Try all of them on again, now that you own something better.',
  },
  {
    id: 'barefoot',
    title: 'Dew',
    when: ({ worn, task, tier }) =>
      tier >= 3 &&
      !!task?.startsWith('gather.plant') &&
      Object.keys(worn).length === 4 &&
      !worn.feet,
    seconds: MINUTE,
    text: [
      'You left your boots by the door this morning. The grass is wet and extremely cold, and after a minute you stop noticing.',
      'You can feel where the good plants grow. The ground is a little warmer there. No book mentions this, probably because the authors had shoes on.',
    ],
    clue: 'Dress properly, then leave your boots by the door and go and pick some plants.',
  },
  {
    id: 'maskedDream',
    title: 'Mistaken identity',
    when: ({ fight, worn }) => fight !== null && worn.head?.line === 'mask',
    text: [
      'The bad dream comes up to you, stops and looks at your mask. It walks round you once. You get the feeling that it’s checking a list.',
      'Then it decides that you’re probably the right person and carries on. It does seem less sure of itself.',
    ],
    clue: 'Would a bad dream know who you were if it couldn’t see your face?',
  },
  {
    id: 'thirteen',
    title: 'Unlucky for some',
    when: ({ worn }) => {
      const items = Object.values(worn);
      return items.length === 5 && items.every((item) => item.tier === 13);
    },
    text: [
      'Everything you have on is the thirteenth of its kind. You notice this at the top of a ladder.',
      'You climb down slowly. Nothing happens. You walk around the ladder instead of under it, spill no salt, and get to bed without a scratch. You’re almost disappointed.',
    ],
    clue: 'Count up from the first hood, the first boots and so on, until you get to an unlucky number. Then wear nothing but those.',
  },
  // Things about familiars.
  {
    id: 'mothLamp',
    title: 'The moth and the lamp',
    when: (now) => isNight(now) && now.hasLamps && now.party.includes('moth'),
    text: [
      'You fill the lamps with good oil and light them, and then you remember who’s travelling with you.',
      'Your moth sits down in front of the brightest one and doesn’t move for an hour. You ask what it sees in there. It says, as far as you can tell, that it’s a very good lamp.',
    ],
    clue: 'It’s dark out. Put some oil in your lamps, and think about who would enjoy that most.',
  },
  {
    id: 'toadPotions',
    title: 'A second opinion',
    when: ({ party, potions }) => party.includes('toad') && potions.length === 3,
    text: [
      'There’s tonic in you, oil on your things and tincture all over the workshop. Your toad goes round and tastes all three.',
      'It turns green, which is normal, then slightly less green, then green again. It gives you to understand that the second one needs salt.',
    ],
    clue: 'Your toad would like to try a tonic, an oil and a tincture, and compare them. It needs all three at once.',
  },
  {
    id: 'dayOff',
    title: 'A day off',
    when: ({ met, party, trips, diggers }) =>
      met.length >= 5 && party.length + trips.length + diggers.length === 0,
    seconds: 5 * MINUTE,
    text: [
      'Nobody is travelling with you today, nobody is on a trip and nobody is digging. All of your familiars are at home, and it’s much too quiet.',
      'You look in through the window. They’re all asleep in one heap in front of the stove. You can count nine ears and somebody’s tail, and you can’t work out how that adds up.',
    ],
    clue: 'Your familiars work hard. Has it ever happened that all of them were at home at the same time, for five minutes?',
  },
  {
    id: 'sameTrips',
    title: 'Small world',
    when: ({ trips }) => trips.some((place) => countOf(trips, place) >= 3),
    text: [
      'You’ve sent three of them to the same place, separately, and forgotten to tell them.',
      'They meet at the gate. There’s an awkward moment. Then they share out the sandwiches and agree to come home at different times, so that you won’t feel bad about it.',
    ],
    clue: 'What would three familiars say to each other if they all happened to be sent on a trip to the same place?',
  },
  {
    id: 'sameEggs',
    title: 'From the same place',
    when: ({ eggs }) => eggs.length === 3 && isSame(eggs),
    text: [
      'Three eggs in the nest, and all three came from the same place. You wonder if somebody there has started to notice.',
      'A week later a note arrives with no name on it. “If you’re taking the eggs,” it says, “please also take the goose.”',
    ],
    clue: 'There’s room for three eggs in the nest. See what happens if they’re all from round the same corner.',
  },
  // Things about having a lot.
  {
    id: 'allFull',
    title: 'Mind the shelf',
    when: ({ isFull }) => isFull,
    text: [
      'The barrels are full, the racks are full, the bins are full, and the cistern makes a noise when you walk past it.',
      'You have one spoon left to put away. You carry it round the workshop for ten minutes, and in the end you put it in your pocket.',
    ],
    clue: 'Fill everything up: the mana, and every plant, log and ore that you know. Then try to find room for one more spoon.',
  },
  {
    id: 'bakersDozen',
    title: 'A baker’s dozen',
    when: ({ owned }) => countOf(owned, 13) >= 4,
    text: [
      'You count your things, because it’s raining. There are thirteen of this, thirteen of that, thirteen of those and thirteen of the ones at the back.',
      'You count again and get the same answer. The baker in the village says there’s nothing strange about it, and adds one more roll to your bag.',
    ],
    clue: 'A baker would like it if you had exactly thirteen of something. And of three other things that you can buy more than once.',
  },
  // Things about work.
  {
    id: 'oldFriends',
    title: 'Where you started',
    when: ({ task, foragingLevel }) => task === 'gather.plant1' && foragingLevel >= 60,
    seconds: 10 * MINUTE,
    text: [
      'You could be anywhere in the valley, picking things that glow. You’re back at the first patch instead, picking the first plant you ever picked.',
      'It took you all morning to fill a basket, back then. You fill one before you’ve finished the thought, and then you sit on the wall for a bit.',
    ],
    clue: 'When you’re good at foraging, really good, spend ten minutes with the very first plant again.',
  },
  {
    id: 'doingNothing',
    title: 'Nothing at all',
    when: ({ task, sideTasks, queue, tab, storyArea, foragingLevel }) =>
      foragingLevel >= 10 &&
      task === null &&
      sideTasks + queue.length === 0 &&
      tab === 'Story' &&
      storyArea === 'chapters',
    seconds: 3 * MINUTE,
    text: [
      'You haven’t picked, chopped, mined, brewed or carved anything for three minutes. You’ve just sat here with the book.',
      'The kettle ticks as it cools down. A bee comes in, looks at everything and goes out again. You write in the margin: “Quiet. Nothing to report.” It’s your favourite note of the week.',
    ],
    clue: 'Stop working. Don’t line anything up for later, either. Just sit with your story for three minutes.',
  },
  {
    id: 'toBeSure',
    title: 'To be on the safe side',
    when: ({ queue }) => queue.some((task) => countOf(queue, task) >= 3),
    text: [
      'You read through your list of things to do. The same job is on it three times.',
      'You remember writing the first one. The second is in a different ink. The third is underlined, and next to it you’ve written: “Don’t forget this one, like last time.”',
    ],
    clue: 'Put a job on your list. Then put it on again, in case you forget. And once more.',
  },
  {
    id: 'lostSpectacles',
    title: 'Where did I put them?',
    when: ({ tabsLately }) => tabsLately === 8,
    text: [
      'You’ve been through every room in the house in under a quarter of a minute, opened every door and looked behind every pot.',
      'Your spectacles are on your nose. The squirrel in the garden has watched the whole thing, and it knows exactly how you feel.',
    ],
    clue: 'Run through all the tabs as if you’d lost something. You have about fifteen seconds.',
  },
  // Things about magic.
  {
    id: 'stutter',
    title: 'Say it again',
    when: ({ tried }) => tried.some((runes) => isSame([...runes])),
    text: [
      'You put down a rune, then the same rune, then the same one again. Then you wait.',
      'For a moment there’s a feeling in the air as if somebody were about to answer. Then it goes away. You suppose that saying a thing louder doesn’t make it clearer, in this language either.',
    ],
    clue: 'Try for a spell with only one kind of rune. It won’t work, but at least you’ll have made your point.',
  },
  {
    id: 'mirror',
    title: 'Both ways round',
    when: ({ tried }) => tried.some(isMirrored),
    text: [
      'You lay out five runes that read the same from the left and from the right. The result is rather beautiful, and it does nothing.',
      'Then every rune turns over, all at once, and lies still again. It still does nothing. You’re fairly sure that it did it backwards, though.',
    ],
    clue: 'Try a row of five runes that reads the same in a mirror. It isn’t a spell, but it’s very neat.',
  },
  {
    id: 'optimist',
    title: 'The optimist',
    when: ({ fight }) => fight !== null && fight < 0.3,
    text: [
      'You walk up to a bad dream that’s at least three times as strong as you are, and you tell it to leave.',
      'It’s so surprised that it nearly does. For the rest of the week the wisps are very polite to you.',
    ],
    clue: 'Pick a fight that you can’t possibly win. Bad dreams don’t often see that sort of confidence.',
  },
  // Things about the garden.
  {
    id: 'lawn',
    title: 'A lawn',
    when: ({ garden }) => {
      const ripe = garden.flat();
      return ripe.some((plant) => plant !== null && countOf(ripe, plant) >= 9);
    },
    text: [
      'You own a book on gardening, a bag of rare seeds and a small piece of enchanted ground. You’ve grown nine of the same thing on it.',
      'Two neighbours stop at the fence and look at it for some time. “Well,” says one of them, “it’s very even.”',
    ],
    clue: 'Not every garden has to be interesting. What about nine of the same plant?',
  },
  {
    id: 'seat',
    title: 'Somewhere to sit',
    when: hasSeat,
    text: [
      'Everything round it is in full bloom, but there’s one plot in the middle where you didn’t plant anything. You put a chair there.',
      'It’s the best seat in the valley. You can’t get out without treading on something, so you stay for the afternoon.',
    ],
    clue: 'Leave one plot in your garden free, let everything on all eight sides of it ripen, and bring a chair.',
  },
  // Things that wait.
  {
    id: 'lunchBreak',
    title: 'A long lunch',
    when: ({ ruin }) => ruin !== null,
    seconds: 10 * MINUTE,
    text: [
      'You were in the middle of a dig, and then you remembered something, and that was ten minutes ago.',
      'When you come back there’s a robin sitting on the trowel. It has found two worms and a button, and it has laid them out in a neat row, as you do.',
    ],
    clue: 'Begin a dig, then go and do something else for ten minutes. Somebody might carry on without you.',
  },
  {
    id: 'wispQueue',
    title: 'An orderly queue',
    when: ({ wisps }) => wisps >= 3,
    seconds: 10 * MINUTE,
    text: [
      'Three wisps have been waiting for you for ten minutes. At first they bobbed about in the usual way. Now they’ve formed a queue.',
      'A moth tried to push in. There was some flickering, and it went to the back.',
    ],
    clue: 'Wisps are patient. If you leave three of them waiting for ten minutes, they’ll sort themselves out.',
  },
  {
    id: 'waiting',
    title: 'It can wait',
    when: ({ hasMoment }) => hasMoment,
    seconds: 15 * MINUTE,
    text: [
      'Something happened a quarter of an hour ago, and it’s still waiting for you to do something about it.',
      'It has sat down. It has looked at its feet, had a biscuit and read the spines of all your books. It isn’t offended. It would just like to know if you’ve seen it.',
    ],
    clue: 'When something happens and wants an answer, don’t give it one. See how long it stays. Fifteen minutes should do.',
  },
];
