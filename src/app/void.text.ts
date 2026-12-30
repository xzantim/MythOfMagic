import type { VoidSceneId } from './void.data';

// These are apart from void.data.ts, so that they only load with the screen that shows them.

/** Once the Listening Temple is finished, one boat a week has an answer in it, and the ink is wet. */
export const ANSWERS = [
  'There’s a letter in the boat as well, and the ink is still wet. “We can see your lamp from here,” it says.',
  'There’s a letter in the boat as well, and the ink is still wet. “Is it always this loud at your end?”',
  'There’s a letter in the boat as well, and the ink is still wet. “We’ve started leaving a window open.”',
  'There’s a letter in the boat as well, and the ink is still wet. “Which one are you? We’re the greenish one.”',
  'There’s a letter in the boat as well, and the ink is still wet. “My brother says that you aren’t there. Please write back.”',
  'There’s a letter in the boat as well, and the ink is still wet. “We held on last night. All of us. We thought you’d like to know.”',
];

/** What the player says, which gets shorter with each call on the same day. */
export const PLEAS = [
  '“Please. I’m not strong enough.”',
  '“A little more. Then I’ll stop.”',
  '“I could do so much with more.”',
  '“More.”',
];
/** What the button says for each of those. */
export const CALLS = ['Call to the void', 'Just one more', 'One more, then bed', 'Only this one'];
/** What it's like on the step, after so many calls on one day. The last one is for a player with no pages. */
export const MOODS = [
  'It’s very quiet past the gate tonight.',
  'It takes your eyes a moment to get used to the lamp again.',
  'Your tea has gone cold. You don’t remember making it.',
  'The wisp has sat down on the almanac, to keep it shut.',
];
export const NO_PAGES = 'You’re already holding tomorrow’s page. It won’t tear.';

/** The scenes on the step. The player can read them again there. */
export interface VoidScene {
  id: VoidSceneId;
  title: string;
  text: string[];
  /** What the button below it says. */
  button: string;
}

export const VOID_SCENES: VoidScene[] = [
  {
    id: 'step',
    title: 'The step at night',
    text: [
      'You only went out to bring in the washing. But it’s darker than it should be past the gate. The lane isn’t there, and neither is the village. The dark comes right up to the doorstep, and it moves a little, like water.',
      'There’s still mana on your fingers from the herbs. You’ve picked up one of the unsold almanacs, although you don’t know why, and a page has come loose in your hand. You blow out the lamp and start to draw on the page: a ring, with a gap in it on the side of the dark. Then you’re on your knees. “Please,” you hear yourself say. “I’m not strong enough.”',
      'When you look down, the page has gone. A long way out, a small light turns round and starts to come towards you.',
    ],
    button: 'Stay on the step',
  },
  {
    id: 'arden',
    title: 'Your coat',
    text: [
      '“How many is that tonight?” asks Arden, from the doorway. You say that it’s the first. The wisp looks at you.',
      '“I know that face,” says Arden. “I had it for eleven hundred years. But I had a book that wouldn’t leave me alone. Nobody’s doing this to you but you.”',
      'They hold out your coat until you take it. On the way in you look back at the dark, twice.',
    ],
    button: 'Go in for a while',
  },
  {
    id: 'el',
    title: 'Small, straight writing',
    text: [
      'There’s a note on the step, with a stone on top of it. You know the writing. It’s very small and very straight.',
      '“I heard you last night. You’d left the ring open. I called out like that once, with a taller lamp. So somebody ought to tell you about the boats. Everything in them belonged to somebody. Wherever I’ve been, they called out too, at the end, and their voices had to go somewhere. That’s where you’ve been standing.”',
      '“I won’t tell you to stop. I was never any good at that myself. But keep the lamp by the door, so you can find your way back in.” At the bottom there’s one line standing up, and one lying on the ground.',
    ],
    button: 'Light the lamp again',
  },
];
