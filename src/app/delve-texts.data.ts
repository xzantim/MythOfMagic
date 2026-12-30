import type { MonsterId } from './delve-fight.data';

/** What each monster looks like, for the list of those that the player has met. */
export const MONSTER_TEXTS: Record<MonsterId, string> = {
  crab: 'An old well bucket. Isaura enchanted it to walk so she wouldn’t have to carry it, and it’s been bad-tempered ever since.',
  drip: 'A drop of water as tall as you are. It has been falling down the stairwell for years, and it tries to land on anyone who comes past.',
  eel: 'Forty yards of wet rope. Isaura enchanted it to help her climb, but now it winds itself round anyone it can reach.',
  hound:
    'A guard dog made of moss. It grew on the wall of the stairwell until it pulled itself loose, and now it chases off anyone who comes down.',
  echo: 'Somebody once shouted down the stairs, and the magic down here kept the sound alive. It’s still shouting, but nobody can make out the words any more.',
  chain:
    'This is the chain that held the cup in the black cistern. Isaura kept adding links to measure how deep the stairs go, and nobody has ever pulled it back up.',
  knight:
    'A suit of straw with a broomstick and a bucket. Isaura beat it so often in practice that she gave it a medal for trying, and it still holds a grudge.',
  boar: 'Isaura drew it on the yard wall in chalk, so she’d have something to run away from. She drew it so well that it came to life and charged at her.',
  brooms:
    'Isaura enchanted these brooms to sweep the yard, but she never told them to stop. They’ll sweep you away too, if you let them.',
  target:
    'A practice target that grew legs so it could get out of the way. It works: nobody has ever hit the middle.',
  ogre: 'Old sacks of sand, tied together in the shape of an ogre. Every hit lets some of the sand out, so it gets lighter the longer you fight.',
  sergeant:
    'Isaura made it to shout at her whenever she sat down. It still blows its whistle at anyone who takes a rest, and nobody stands up straight enough for it.',
  ghost:
    'It’s made of salt that was stored in the larder over a long, hard winter. The cold has never left it, and you can feel it from across the room.',
  bat: 'It lives on the hook where the ham used to hang. It’s been upside down for so long that it thinks you’re the one on the ceiling.',
  jar: 'Isaura collected the teeth for a charm she never finished. They chatter when it’s cold, and it’s always cold in the larder.',
  cheese:
    'It was an ordinary cheese when Isaura stored it down here. It hasn’t stopped growing since, and a mouse now lives in its left leg.',
  butler:
    'It looks after the larder and announces visitors. You weren’t invited, so it has announced you as a burglar.',
  cupboard:
    'Isaura locked her supper in it, so she’d have to earn the key. Since then, the cupboard has eaten the supper, the plate and most of the keys.',
  frames:
    'Four empty picture frames that joined together and learned to walk. It’s looking for a picture to put in the middle, and it thinks you’d fit.',
  portrait:
    'Nobody remembers who’s in the picture, not even the portrait. It asks everyone who passes, and it gets angry when they don’t know.',
  thief:
    'It steals the candles, which is why the gallery is so dark. It can see perfectly well without them, but it doesn’t want anyone else to.',
  velvet:
    'A velvet rope that used to keep visitors away from the pictures. It takes the job very seriously, and these days it squeezes.',
  marble:
    'A marble dog that Isaura carved to guard the door. She never taught it who’s allowed in, so it attacks everyone.',
  lady: 'Isaura painted everything except the face, because she couldn’t decide whose it should be. Now the lady holds an empty frame up to everyone she meets, to see if their face fits.',
  horse:
    'Isaura only got as far as the saddle. The front half charges bravely enough, but there’s no back half to follow it.',
  scaffold:
    'This scaffold was put up for a giant statue that was never built. Nobody came to take it down, and in the end it walked off.',
  hare: 'Isaura knocked over her inkwell, and the ink jumped up and ran away. You can see its footprints on every floor from here down.',
  stitch:
    'A loose thread that came undone and never stopped unravelling. Given the chance, it’ll unravel you too.',
  notyet:
    'An outline with two eyes. Isaura kept meaning to finish it, but there was always something else to do first.',
  onemore:
    'Isaura made it when nothing else was strong enough to practise against. It looks a little like her, and the only words it knows are “one more”.',
};

/** Something that Isaura wrote on the wall, after a floor that the player has cleared. */
export interface StairNote {
  floor: number;
  lines: string[];
}

export const MAP_TEXT = [
  'The map is drawn on the back of one of Nan Aldery’s bee records. It’s much older than her writing, so she must have been using it as scrap paper.',
  'It shows a hill with a door in it, and a staircase that goes down off the edge of the paper. In the corner somebody has written: “Not ready yet. I. Carrow.”',
];

export const STAIR_NOTES: StairNote[] = [
  {
    floor: 1,
    lines: [
      '“I copied out both pages while Mistress Teasel was in the yard. The left one’s easy. It’s the right one that frightens me. It says you have to be strong enough to do it.”',
      '“I’m not. So I’ll get strong first, and then I’ll draw the first circle.”',
    ],
  },
  {
    floor: 5,
    lines: [
      '“The monsters I make for practice are getting stronger, so I must be too. My mother called down the stairs to say supper was ready. I told her I’d be up after one more floor.”',
    ],
  },
  {
    floor: 10,
    lines: [
      '“Ten floors. I thought I’d feel ready by now. I let the chain down to see how far there is still to go, and it didn’t reach the bottom.”',
      '“One more.”',
      'Isaura never drew a single circle. That’s why nobody has ever told you about her. The padlock lies open on the floor behind you, and the stairs carry on down.',
    ],
  },
  {
    floor: 20,
    lines: [
      '“I can lift the anvil now. I can hold my breath for as long as it takes the kettle to boil. I beat the sergeant twice before breakfast, and it still told me I was slouching.”',
      '“How strong is strong enough? The page doesn’t say. I’ve read it so many times that it doesn’t look like a word any more.”',
      'Underneath, she’s written down the spell that asks it to rain, in case somebody else needs it.',
    ],
  },
  {
    floor: 30,
    lines: [
      '“It’s been quiet upstairs for a few days. I expect they’re busy with the harvest. Somebody left my supper on the top step, and by the time I went up for it, there was ice on the plate.”',
      '“I should have gone all the way up to look. I was only going to do one more floor.”',
    ],
  },
  {
    floor: 50,
    lines: [
      '“Nothing down here can beat me any more, so I’ve made somebody who can. I gave her my coat.”',
      '“She won. So I asked her if she was ready. She thought about it for a long time, and do you know what she said?”',
      'You do know, because she’s said it to you as well.',
    ],
  },
  {
    floor: 75,
    lines: [
      '“I went up today. I climbed all the way to the top and put my hand on the door, and I couldn’t hear anybody. Not the dog, not the mill, not my mother. There wasn’t a sound.”',
      '“If I open it and they’re all asleep, then it was my turn to help, and I was down here. As long as it’s shut, I can tell myself there’s still time.”',
      '“So I came back down. One more floor, and then I’ll look.”',
    ],
  },
];

/** Isaura's last page is on this floor. */
export const LAST_PAGE_FLOOR = 100;
export const LAST_PAGE = {
  lines: [
    '“I don’t think time gets down this far. I’ve worn out four pairs of boots, and my hair hasn’t grown at all. But now somebody’s coming. I’ve heard you on the stairs, a floor at a time. You stop to rest, and then you carry on. I never stopped. I always did one more floor instead, and it didn’t get me here any sooner.”',
    '“So I went up again, and this time I opened the door. They were all asleep, the whole valley. Somebody had put a blanket over my mother, and it was covered in earth as fine as flour. I brushed it off and tucked her in again. I was too late to do anything else.”',
    '“I came back for my coat, and to finish this page. I don’t want anybody else to stand down here and wonder, like I did. This is as far as I’ve got:”',
  ],
  start: 'You are strong enough when',
  after:
    'Her coat is gone, and the chalk is lying on the step. Far above you, the door at the top of the stairs is open, and warm evening air is coming down.',
  done: 'You put the chalk down beside your own words. The handwriting is different from hers, but the page is finished.',
};
