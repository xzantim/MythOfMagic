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
    title: 'Digging with the cat',
    when: ({ hour, diggers }) => hour === 0 && diggers.includes('cat'),
    text: [
      'It’s past midnight, and you’re digging by lamplight with the inkwell cat. It’s so black that you only see it when it opens its eyes.',
      'It isn’t interested in any of your finds. It chooses a corner of its own, digs a small hole, climbs in and goes to sleep. You realise that it only wanted a warm place out of the wind.',
    ],
    clue: 'Go on a dig at midnight, and take the familiar with you that likes to lie on your notes.',
  },
  {
    id: 'owlHours',
    title: 'Office hours',
    when: ({ hour, party }) => hour >= 2 && hour < 4 && party.includes('owl'),
    text: [
      'It’s the middle of the night, and you’re still at your desk. Your owl has only just got up.',
      'It has tidied the desk and sharpened three pencils for you. Owls work at night, and it’s delighted that you’re finally keeping the same hours.',
    ],
    clue: 'One of your familiars wonders why you’re never at your desk between two and four in the morning.',
  },
  {
    id: 'noonSundial',
    title: 'Twelve o’clock',
    when: ({ hour, garden }) => hour === 12 && garden.flat().includes('sundial'),
    text: [
      'You compare the sundial flower with the clock in your kitchen. The flower says that it’s noon. The clock says that it’s four minutes past.',
      'The sun can’t be wrong, so you change the clock.',
    ],
    clue: 'There’s a flower that tells the time. Have a look at it at noon, once it’s fully grown.',
  },
  {
    id: 'newDay',
    title: 'Past midnight',
    when: ({ isNewDay }) => isNewDay,
    text: [
      'A bell rings twelve times somewhere in the valley. You’ve been so busy that a new day has begun without you noticing.',
      'You write the new date at the top of the page. The ink under yesterday’s date is still wet.',
    ],
    clue: 'Be here when one day turns into the next.',
  },
  {
    id: 'nightObservatory',
    title: 'Stars over the observatory',
    when: (now) => now.ruin === 'observatory' && isNight(now),
    text: [
      'By day, you have to go right down to the bottom of the sunken observatory to see any stars. Tonight the whole sky is full of them, and you understand why somebody built it here.',
      'You put down your trowel and look up for a while. The finds have waited for eleven hundred years, and they can wait a little longer.',
    ],
    clue: 'One of the ruins was never meant to be visited in daylight.',
  },
  // Things about clothes.
  {
    id: 'sameRings',
    title: 'A matching set',
    when: ({ rings }) => rings.length === 10 && isSame(rings),
    text: [
      'You put on the last ring and hold up both hands. All ten of them are of the same kind.',
      'It looks splendid. It also means that you can’t bend your fingers, and you have to ask a neighbour to open the door for you.',
    ],
    clue: 'You have ten fingers, and rings come in three kinds. Try wearing ten of the same.',
  },
  {
    id: 'dressingGown',
    title: 'Only a robe',
    when: ({ worn, rings, task }) =>
      task !== null &&
      rings.length === 0 &&
      worn.body?.line === 'robe' &&
      Object.keys(worn).length === 1,
    seconds: MINUTE,
    text: [
      'You’ve been working for a while in a robe and nothing else, without boots, a hat or a single ring.',
      'It’s a powerful magical robe, but from the road it looks just like a dressing gown. The postwoman says good morning and tries not to stare.',
    ],
    clue: 'Some mornings you can’t be bothered to get dressed properly. Try working in just a robe.',
  },
  {
    id: 'oldClothes',
    title: 'They still fit',
    when: ({ worn, tier }) => {
      const items = Object.values(worn);
      return tier >= 6 && items.length === 5 && items.every((item) => item.tier === 1);
    },
    text: [
      'At the bottom of the chest you find the first things that you ever made. You put them all on again, to see if they still fit.',
      'They do, just about. In one of the pockets there’s a list in your own handwriting, from the first week. It says: “Find out what the book is for.”',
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
      'You’ve left your boots by the door and gone out to pick plants. The grass is wet and very cold, but you get used to it quickly.',
      'With bare feet you can feel where the good plants grow, because the mana makes the ground warm there. No book has ever mentioned it. The authors probably kept their shoes on.',
    ],
    clue: 'Dress properly, then leave your boots by the door and go and pick some plants.',
  },
  {
    id: 'maskedDream',
    title: 'Mistaken identity',
    when: ({ fight, worn }) => fight !== null && worn.head?.line === 'mask',
    text: [
      'The bad dream comes towards you, stops, and stares at your mask. It walks all the way round you. It isn’t sure any more that you’re the person it’s looking for.',
      'After a while it decides to fight you anyway, but you can tell that it still has its doubts.',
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
      'Everything that you’re wearing is the thirteenth of its kind. You notice this when you’re standing at the top of a ladder.',
      'You climb down very carefully. Nothing happens to you, all day long. It seems that thirteen isn’t an unlucky number after all.',
    ],
    clue: 'Count up from the first hood, the first boots and so on, until you get to an unlucky number. Then wear nothing but those.',
  },
  // Things about familiars.
  {
    id: 'mothLamp',
    title: 'The moth and the lamp',
    when: (now) => isNight(now) && now.hasLamps && now.party.includes('moth'),
    text: [
      'You fill your lamps with good oil and light them, although the lantern moth is with you.',
      'It sits down in front of the brightest one, and stays there for an hour without moving. It looks very happy.',
    ],
    clue: 'It’s dark out. Put some oil in your lamps, and think about who would enjoy that most.',
  },
  {
    id: 'toadPotions',
    title: 'A second opinion',
    when: ({ party, potions }) => party.includes('toad') && potions.length === 3,
    text: [
      'You have a tonic, an oil and a tincture in use at the same time, and the cellar toad has come to taste all three.',
      'It turns green, then blue, and then green again. It sits down next to the oil. You take that as its recommendation.',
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
      'Nobody is travelling with you today, nobody is on a trip and nobody is digging. All your familiars are at home at the same time.',
      'You look in through the window. They’re asleep in front of the stove, all in one big heap. You close the door again as quietly as you can.',
    ],
    clue: 'Your familiars work hard. Has it ever happened that all of them were at home at the same time, for five minutes?',
  },
  {
    id: 'sameTrips',
    title: 'An unexpected meeting',
    when: ({ trips }) => trips.some((place) => countOf(trips, place) >= 3),
    text: [
      'You’ve sent three of your familiars to the same place, one after another, and you forgot to tell them about each other.',
      'They meet at the gate, and they’re very surprised. Then they share their sandwiches and spend the day together.',
    ],
    clue: 'What happens if three familiars are all on a trip to the same place?',
  },
  {
    id: 'sameEggs',
    title: 'Three from one nest',
    when: ({ eggs }) => eggs.length === 3 && isSame(eggs),
    text: [
      'There are three eggs in the nest at home, and all of them came from the same place.',
      'You wonder if they’re brothers and sisters. You turn them towards each other, so they won’t be strangers when they hatch.',
    ],
    clue: 'There’s room for three eggs in the nest. See what happens if they’re all from round the same corner.',
  },
  // Things about having a lot.
  {
    id: 'allFull',
    title: 'Completely full',
    when: ({ isFull }) => isFull,
    text: [
      'The barrels are full, the racks are full and the bins are full. Even the mana cistern can’t hold another drop.',
      'There’s one spoon left to put away. You carry it round the workshop for ten minutes looking for a place, and in the end you put it in your pocket.',
    ],
    clue: 'Fill everything up: the mana, and every plant, log and ore that you know. Then try to find room for one more spoon.',
  },
  {
    id: 'bakersDozen',
    title: 'A baker’s dozen',
    when: ({ owned }) => countOf(owned, 13) >= 4,
    text: [
      'It’s raining, so you count your things. You have thirteen of one kind, thirteen of the next, and thirteen of two others as well.',
      'You mention it to the baker. She says that thirteen is a perfectly good number, and puts an extra roll in your bag.',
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
      'You could gather the rarest plants in the nine valleys. Instead you’ve gone back to the first patch by the kitchen door, and you’re picking ordinary herbs.',
      'When you began, it took you all morning to fill a basket here. Now it takes a minute. You sit on the wall for a while afterwards and think about how far you’ve come.',
    ],
    clue: 'When you’re good at foraging, really good, spend ten minutes with the very first plant again.',
  },
  {
    id: 'doingNothing',
    title: 'A quiet moment',
    when: ({ task, sideTasks, queue, tab, storyArea, foragingLevel }) =>
      foragingLevel >= 10 &&
      task === null &&
      sideTasks + queue.length === 0 &&
      tab === 'Story' &&
      storyArea === 'chapters',
    seconds: 3 * MINUTE,
    text: [
      'For three minutes you haven’t picked, chopped, mined, brewed or carved anything. You’ve only been sitting here with your book.',
      'The kettle is cooling down. A bee flies in through the window and out again. You can’t remember when you last had a rest, and you decide to do it more often.',
    ],
    clue: 'Stop working. Don’t line anything up for later, either. Just sit with your story for three minutes.',
  },
  {
    id: 'toBeSure',
    title: 'To be on the safe side',
    when: ({ queue }) => queue.some((task) => countOf(queue, task) >= 3),
    text: [
      'You read through your list of jobs, and you’ve written down the same one three times.',
      'Next to the third one you’ve added: “Don’t forget this, like last time.” You can’t remember what happened last time.',
    ],
    clue: 'Put a job on your list. Then put it on again, in case you forget. And once more.',
  },
  {
    id: 'lostSpectacles',
    title: 'Where did I put them?',
    when: ({ tabsLately }) => tabsLately === 8,
    text: [
      'You’ve run through every room in the house in less than a quarter of a minute, looking for your glasses.',
      'They’re on your nose.',
    ],
    clue: 'Run through all the tabs as if you’d lost something. You have about fifteen seconds.',
  },
  // Things about magic.
  {
    id: 'stutter',
    title: 'Three times the same',
    when: ({ tried }) => tried.some((runes) => isSame([...runes])),
    text: [
      'You put down a rune, then the same one again, and then again. You wait for something to happen.',
      'The air hums for a moment, and then it stops. A spell needs different runes to work, just as a word needs different letters.',
    ],
    clue: 'Try for a spell with only one kind of rune.',
  },
  {
    id: 'mirror',
    title: 'Forwards and backwards',
    when: ({ tried }) => tried.some(isMirrored),
    text: [
      'You lay out five runes that read the same from the left and from the right. It isn’t a spell, but it looks beautiful.',
      'Then all five stones turn over by themselves, one after another. You read them again from the other side, and they still say the same thing.',
    ],
    clue: 'Try a row of five runes that reads the same in a mirror. It isn’t a spell, but it’s very neat.',
  },
  {
    id: 'optimist',
    title: 'Against all odds',
    when: ({ fight }) => fight !== null && fight < 0.3,
    text: [
      'You walk up to a bad dream that’s at least three times as strong as you are, and you tell it to go away.',
      'It’s so surprised that it takes a step back. Nobody has ever tried that before. Even if you don’t win, the whole village will talk about it for weeks.',
    ],
    clue: 'Pick a fight with a bad dream that you can’t possibly win.',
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
      'You own a whole bag of rare seeds, and you’ve planted nine of the same thing.',
      'Two neighbours stop at the fence to look at it. They agree that it’s the tidiest garden they’ve ever seen.',
    ],
    clue: 'What about nine of the same plant in your garden?',
  },
  {
    id: 'seat',
    title: 'Somewhere to sit',
    when: hasSeat,
    text: [
      'Everything in your garden is in full bloom, except for one empty plot in the middle. You put a chair there.',
      'There are flowers on all sides of you, and it smells wonderful. You stay there for the whole afternoon.',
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
      'You began a dig, and then something else came up. Ten minutes later you remember it.',
      'When you come back, a robin is sitting on the handle of your trowel. It has pulled two worms out of the loose earth, and it looks at you as if you’d interrupted its lunch.',
    ],
    clue: 'Begin a dig, then go and do something else for ten minutes.',
  },
  {
    id: 'wispQueue',
    title: 'Three patient wisps',
    when: ({ wisps }) => wisps >= 3,
    seconds: 10 * MINUTE,
    text: [
      'Three wisps have been waiting for you for ten minutes. At first they flew about all over the place. Now they’ve lined up in a row.',
      'When you finally look up, they all light up at the same time.',
    ],
    clue: 'Wisps are patient. See what they do if you leave three of them waiting for ten minutes.',
  },
  {
    id: 'waiting',
    title: 'It can wait',
    when: ({ hasMoment }) => hasMoment,
    seconds: 15 * MINUTE,
    text: [
      'Something happened a quarter of an hour ago, and you still haven’t decided what to do about it.',
      'You’ve thought about both possibilities, and made a list of reasons for each. The two lists are exactly the same length.',
    ],
    clue: 'When something happens and wants an answer, don’t give it one for fifteen minutes.',
  },
];
