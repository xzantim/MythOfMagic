import type { FamiliarId } from './familiars.data';
import type { Drawing } from './picture';

/** What the player reads when an ordinary young familiar climbs out of an egg. */
export const YOUNG_NOTES: Record<FamiliarId, string> = {
  hedgehog:
    'Its prickles are still soft. Yours shows it how to roll through a leaf pile, and then does it nine more times to be sure.',
  squirrel:
    'It buries the eggshell straight away. Yours is so proud that it nearly tells you where its own nuts are.',
  bat: 'It hangs from your sleeve and squeaks at the wall. Yours squeaks back until it finds the door.',
  salamander:
    'It goes to sleep in the ashes. Yours gives up the warm side of the crucible for the night, which you’ve never seen before.',
  spider:
    'Its first web has four corners. Yours unpicks it, waits, and lets it have another go. The third one is good.',
  moth: 'It flies into the lamp, the window and you. Yours leads it round the room until it can hover.',
  cat: 'It leaves four small inky paw prints on your notes. Yours adds four large ones, to show how it’s done.',
  stag: 'It’s all legs. Yours walks it round the yard at half speed and pretends to be interested in the fence.',
  owl: 'It holds the book upside down. Yours turns it over without a word.',
  dragon:
    'It breathes out a very small smoke ring. Yours, who is still growing, tells it that this will come with age.',
  snake:
    'You can’t see it at all until it yawns. Yours can, and they spend an hour winding round the banister.',
  bee: 'You find a tiny brass key in the shell. Yours winds the young one up and listens to its wings with great care.',
  toad: 'It tastes the shell, the nest and your thumb. Yours gives it a list of things not to lick.',
  badger:
    'It has dug a hole in the nest before you’ve put the lid down. Yours inspects the hole and makes it a little deeper.',
};

/** What the player reads when a familiar in a rare colour climbs out. */
export const RARE_NOTES: Record<FamiliarId, string> = {
  hedgehog:
    'Every prickle shines like a polished pin. It rolls into the hedge, comes out silver from end to end, and moves in with yours.',
  squirrel:
    'It’s as white as the hills in January. When it sits still on the windowsill you keep trying to brush it off.',
  bat: 'Its wings are the colour of the sky just after the sun has gone. It comes out ten minutes early every evening, to match.',
  salamander:
    'The coals burn blue wherever it has slept. The kettle boils in half the time, and the tea tastes the same.',
  spider:
    'It spins gold thread. You’ve asked whether it does this for a living, and it has pretended not to hear.',
  moth: 'It’s dark blue with a few white specks. They move over its wings in the course of the night, just as the stars do.',
  cat: 'It must have walked through the other inkwell. It corrects your spelling by sitting on the mistake.',
  stag: 'It walks into the yard at dawn, and you can’t tell where the sunlight stops and the stag begins.',
  owl: 'It’s so white that you can read by it. It has noticed, and it turns towards your page before you ask.',
  dragon:
    'It’s red all over and very pleased about it. The other one has stopped saying that it’s still growing, and stands up straighter.',
  snake:
    'You can see it, for once. It’s the purple of a good gemstone, and it lies along the shelf where the light comes in.',
  bee: 'Somebody used copper this time. It hums a little lower than yours, and it flies a little faster.',
  toad: 'Yours has gone blue twice. This one came out that way, and it has no plans to change.',
  badger:
    'It’s the colour of honey, and it has already been into yours. There’s a paw print on the jar and another on the ceiling.',
};

export const EGG_DRAWING: Drawing = {
  tint: '#e6dcc2',
  parts: [
    ['bark', 'M3 33c8 5 34 5 42 0-1 9-9 14-21 14S4 42 3 33z'],
    ['dark', 'M24 3c9 0 15 14 15 23 0 8-7 13-15 13S9 34 9 26C9 17 15 3 24 3z'],
    ['tint', 'M23 4c8 0 13 13 13 21 0 7-6 12-13 12s-13-5-13-12C10 17 15 4 23 4z'],
    ['gold', 'M17 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0zM26 22a3 3 0 1 0 6 0 3 3 0 1 0-6 0z'],
    ['gold', 'M15 27a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM25 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z'],
    ['shine', 'M16 12c-3 4-4 8-4 12 1-5 3-9 6-13z'],
    ['wood', 'M2 33c9 6 35 6 44 0l-2 6c-9 6-31 6-40 0z'],
    ['bark line', 'M7 40l9-3M20 43l10-4M33 42l8-4'],
  ],
};
