import type { FamiliarId } from './familiars.data';
import type { Drawing } from './picture';

/** What the player reads when an ordinary young familiar climbs out of an egg. */
export const YOUNG_NOTES: Record<FamiliarId, string> = {
  hedgehog:
    'Its prickles are still soft. Your own hedgehog shows it how to roll itself up into a ball.',
  squirrel: 'It buries the eggshell straight away, to eat later. Your squirrel is very proud.',
  bat: 'It hangs from your sleeve and squeaks. Your bat squeaks back, and teaches it to find its way by the echo.',
  salamander:
    'It crawls into the warm ashes and falls asleep. Your salamander lets it have the best place beside the crucible.',
  spider:
    'Its first web is crooked and has a hole in it. Your spider helps it to mend it, and the third one is good.',
  moth: 'It flies into the lamp, the window and your forehead. Your moth leads it round the room until it can steer.',
  cat: 'It walks across your notes and leaves small inky paw prints behind. Your cat walks next to it and leaves big ones.',
  stag: 'Its legs are far too long for it. Your stag walks beside it, very slowly, until it can stand on its own.',
  owl: 'It wants to read straight away, but it’s holding the book upside down. Your owl turns it round.',
  dragon:
    'It breathes out a very small ring of smoke. Your dragon breathes out a slightly bigger one.',
  snake:
    'You can’t see it at all until it yawns. Your snake can, and winds itself round it to keep it warm.',
  bee: 'There’s a tiny brass key in the shell. Your bee winds up the young one for its first flight.',
  toad: 'It licks the shell, the nest and your thumb. Your toad stops it before it can get to the bottles.',
  badger:
    'It has started to dig a hole before it’s completely out of the shell. Your badger helps it.',
  beetle:
    'Its light is no bigger than a grain of rice. Your beetle walks slowly in front of it, so that it can see where the floor ends.',
};

/** What the player reads when a familiar in a rare colour climbs out. */
export const RARE_NOTES: Record<FamiliarId, string> = {
  hedgehog:
    'A hedgehog with silver spines. Everything that it brushes against has a little silver dust on it afterwards.',
  squirrel: 'It’s as white as fresh snow, and its nose is always cold.',
  bat: 'Its wings are as red as the sky after sunset. It flies out every evening while there’s still some light.',
  salamander: 'The coals burn blue wherever it has slept, and they’re twice as hot as usual.',
  spider: 'It spins threads of real gold. You find a new web in the window every morning.',
  moth: 'Its wings are dark blue. There’s a spot on each of them, and at night the spots shine like stars.',
  cat: 'Its fur is as red as the ink that teachers use. When it finds a spelling mistake in your notes, it sits down on it.',
  stag: 'Its coat shines like the first light of the morning, and it’s warm to the touch.',
  owl: 'Its white feathers give off a little light, just enough for you to read by.',
  dragon: 'It’s bright red from its nose to its tail, and it knows how beautiful it is.',
  snake: 'It’s made of clear purple glass, so for once you can see where it is.',
  bee: 'It’s made of copper instead of brass. It hums on a lower note than yours, and it’s a little faster.',
  toad: 'Your own toad turns blue when it tastes the wrong thing. This one is always blue, and it’s perfectly healthy.',
  badger:
    'Its fur is the colour of honey. It’s very fond of honey too, and you’ve had to put a lock on the cupboard.',
  beetle:
    'Its wings are pink, and so is its light. Everybody looks well in it, and nobody wants to go to bed.',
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
