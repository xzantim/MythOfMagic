import type { MonsterId } from './delve-fight.data';

/** What each monster looks like, for the list of those that the player has met. */
export const MONSTER_TEXTS: Record<MonsterId, string> = {
  crab: 'A bucket from a well. Isaura gave it legs so that it could carry itself, and it took offence.',
  drip: 'A single drop of water, as tall as you are. It has been falling for a very long time and it means to land on somebody.',
  eel: 'Forty yards of wet rope. She only wanted something to climb.',
  hound:
    'It grew on the wall, and one day it got down. It smells of old stone, and it would like you to leave.',
  echo: 'Somebody shouted down the stairs once, and this is what came back. It still doesn’t know what the word was.',
  chain:
    'It held the cup in the black cistern, and it’s much longer than it needed to be. She made it to see how deep the stairs would go. Nobody has ever pulled it up.',
  knight:
    'Straw, a broomstick and a bucket. She won against it so often that she gave it a medal for trying. It has never forgiven her.',
  boar: 'She drew it on the yard wall with a stub of chalk, so that she would have something to run away from. It was a very good drawing.',
  brooms: 'They were told to sweep the yard and never told to stop. You’re on their yard.',
  target: 'It got tired of waiting to be hit, so it grew legs. There isn’t a mark on the middle.',
  ogre: 'Eleven sacks of sand in the shape of a bad temper. If you hit it long enough, it gets lighter, and so do you.',
  sergeant:
    'She made it to shout at her whenever she sat down. It still blows the whistle at every pause, and it has seen nothing yet that it would call standing up straight.',
  ghost:
    'All the salt of a long winter, and it’s still cold. It would like to know who left the door open.',
  bat: 'It lives on the hook where the ham used to be. It has turned everything round in its head, and to its mind you’re the one hanging from the ceiling.',
  jar: 'She collected them for a charm that she never finished. They chatter when it’s cold, and it’s always cold.',
  cheese:
    'It was a small cheese when she put it down here. A mouse lives in its left leg and pays no rent.',
  butler:
    'It keeps the larder and announces visitors. It has announced you to the hams, and they have declined.',
  cupboard:
    'She locked her supper in it, so that she would have to earn it. It has eaten the supper, and the plate, and most of the keys.',
  frames:
    'Four frames that had nothing in them and too much time. It’s looking for something to put in the middle.',
  portrait:
    'Nobody knows who it was painted from. It asks everyone who passes, and it doesn’t like being told that they’ve no idea.',
  thief:
    'It’s the reason that the gallery is dark. It doesn’t need the light. It just can’t bear to see anyone else have it.',
  velvet:
    'It used to keep visitors at a distance from the pictures. It has become much better at that.',
  marble:
    'A good dog, carved to guard the door. She forgot to carve anything that tells it who may come in.',
  lady: 'Isaura painted everything except the face, because she couldn’t decide who it ought to look like. She holds an empty frame up to everyone who comes by, to see if they fit.',
  horse: 'She got as far as the saddle. It has a great deal of courage in front.',
  scaffold:
    'It was put up round something much bigger. That was never built, and nobody told the scaffold.',
  hare: 'She knocked over the inkwell, and it ran. You can follow it anywhere in the house by the footprints.',
  stitch:
    'One thread that came undone, and pulled, and went on pulling. It thinks that you look unfinished too.',
  notyet:
    'An outline and two eyes. Whenever she was about to finish it, she found something else that had to be done first.',
  onemore:
    'She made it when there was nobody left who was strong enough to practise on. It looks a little like her, and it knows only two words.',
};

/** Something that Isaura wrote on the wall, after a floor that the player has cleared. */
export interface StairNote {
  floor: number;
  lines: string[];
}

export const MAP_TEXT = [
  'The map is drawn on the back of a bee record in Nan Aldery’s writing. The drawing isn’t hers. It’s much older, and she must have used it because the other side was blank.',
  'It shows a hill, a door, and a staircase that goes down off the edge of the paper. In the corner somebody has written: “Not ready yet. I. Carrow.”',
];

export const STAIR_NOTES: StairNote[] = [
  {
    floor: 1,
    lines: [
      '“I copied out both pages while Mistress Teasel was in the yard. The left one is easy. It’s the right one that frightens me. It says that whoever does this has to be strong enough.”',
      '“I’m not. So I’ll get strong first, and then I’ll draw the first circle.”',
    ],
  },
  {
    floor: 5,
    lines: [
      '“The things I make to practise on are getting better, so I must be too. My mother called down the stairs that supper was ready. I said that I’d be up after one more floor.”',
    ],
  },
  {
    floor: 10,
    lines: [
      '“Ten floors. I thought that I’d feel ready by now. I’ve let the chain down to see how far it still is, and it hasn’t touched the bottom.”',
      '“One more.”',
      'She never drew a circle. That’s why nobody has ever told you about her. The padlock lies open on the floor behind you, and the stairs go on.',
    ],
  },
  {
    floor: 20,
    lines: [
      '“I can lift the anvil now. I can hold my breath for as long as it takes the kettle to boil. I beat the sergeant twice before breakfast, and it still says that I slouch.”',
      '“How strong is strong enough? The page doesn’t say. I’ve read it so often that the word has started to look wrong.”',
      'Under it she has written down how to ask for rain, in case somebody needs it.',
    ],
  },
  {
    floor: 30,
    lines: [
      '“It has been quiet upstairs for some days. I expect that they’re busy with the harvest. Somebody left my supper on the top step, and when I went up for it, it had a skin of ice.”',
      '“I should have gone up the rest of the way to see. I was only going to do one more.”',
    ],
  },
  {
    floor: 50,
    lines: [
      '“There’s nothing left that can beat me, so I’ve made somebody who can. I gave her my coat.”',
      '“She won. I asked her if she was ready, then. She thought about it for a long time, and do you know what she said?”',
      'You do know. She has said it to you as well.',
    ],
  },
  {
    floor: 75,
    lines: [
      '“I went up today. I climbed all the way to the top and put my hand on the door, and I couldn’t hear anybody. No dog, no mill, not my mother. It was like putting your ear to a wall.”',
      '“If I open it and they’re asleep, then it was my turn, and I was down here. As long as I don’t open it, I might still be in time.”',
      '“So I came back down. One more, and then I’ll look.”',
    ],
  },
];

/** Isaura's last page is on this floor. */
export const LAST_PAGE_FLOOR = 100;
export const LAST_PAGE = {
  lines: [
    '“I know that somebody’s coming down. I’ve heard you on the stairs, a floor at a time. You stop to rest, and then you come on. I used to do one more instead of resting, and it never got me anywhere sooner.”',
    '“I went up again last night, and this time I opened the door. They were all asleep, the whole valley, and somebody had put a blanket over my mother. There was earth on it, as fine as flour. I was in time to brush it off, and to tuck her in again. That’s all that I was in time for.”',
    '“I came back for my coat, and to finish this page, because I don’t want anybody else to stand down here and wonder. I’ve got as far as this:”',
  ],
  start: 'You are strong enough when',
  after:
    'Her coat isn’t here, and the chalk is on the step. Far above you, the door at the top of the stairs is standing open, and it’s a warm evening.',
  done: 'You put the chalk down beside your own words. It’s a different hand from hers, but it’s the same page.',
};
