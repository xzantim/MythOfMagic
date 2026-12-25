/**
 * What the player reads in the lodge. They pass the book on to themselves, on the day that they
 * found it, so the second person is always the "you" of the book that they are in now.
 */
export interface LodgeText {
  title: string;
  text: string[];
}

/** After the first Waking, before they have passed the book on. */
export const LODGE_OPENS: LodgeText = {
  title: 'The lodge on the hill',
  text: [
    'There’s a lodge at the top of the hill that wasn’t there before the Waking. It has a long table, a stove and a great many chairs. You try a few of them. They all fit you.',
    'Your oldest wisp is waiting on the table with a book. It’s yours, but every page is blank again except for the two in the middle. You found it in a crate of unsold almanacs, years ago, and you never did find out who had left it there. The wisp gives you a look. It has been waiting quite a while for you to work this out.',
    'So you could go back to that morning, put the book in the crate, and let yourself find it. That version of you can’t even draw a circle yet. But you could help them along from up here, and one day they’d come up the hill and take a chair.',
    'You’d be glad of the company, to be honest. On quiet nights you can feel something leaning on the outside of the ninth circle, the way a cow leans on a gate. The gate is holding.',
  ],
};

/** One for each time that they begin again. The last one is for every time after that. */
export const TIMES: LodgeText[] = [
  {
    title: 'The second time',
    text: [
      'You found the book in a crate of unsold almanacs. All of its pages were blank except for two in the middle, and there was a wisp asleep in the fold. It opened one eye, saw that it was you, and sighed like someone who has only just sat down and has to get up again.',
      'You’ve never picked herbs in your life, but your hands seem to know where to break the stem. Now and then you hear a voice just behind your ear. It says things like “mind the step”. It sounds a lot like you, only less worried.',
      'You say thank you to the lamp, to be on the safe side. It gets a little brighter.',
    ],
  },
  {
    title: 'The third time',
    text: [
      'There are notes in the margins, and they’re in your handwriting. You don’t remember writing any of them. The oldest ones are mostly about herbs. A later one corrects those in four places, and adds a recipe for glue. You try the glue, and it’s very good.',
      'Under the recipe you write “Who is this?” In the morning there’s an answer. “You know perfectly well,” it says.',
      'One of the notes isn’t about herbs. “Leaning again tonight,” it says, with a date that’s still years away. Below it you’ve added: “Held. Took both of us.”',
    ],
  },
  {
    title: 'The fourth time',
    text: [
      '“You again,” said the woman at the market when you held up the book. Then she looked puzzled, because she’d never seen you before, and she let you have it for nothing.',
      'Past the ninth valley there’s a patch of sky without any stars. According to the margins, you’ve measured it three times: once with a broom, once with a length of washing line and once with a very patient owl. You use your own two hands. It’s a thumb wider than it was last time.',
      'That evening the flames of all three lamps on your table lean over to one side, as if there were a draught. Then they straighten up, one after the other.',
    ],
  },
  {
    title: 'The fifth time',
    text: [
      'The wisp was already awake when you opened the book. It was tugging at your sleeve before you’d even paid.',
      'If the wind is right at dusk, you can hear yourselves up on the hill. It sounds like a family moving a wardrobe. “Towards me,” you say. “No, the other me.” There’s a long creak, and something very large goes back a step. Then one of you fills a kettle.',
      'You find that you’ve been holding your breath, and pushing.',
    ],
  },
  {
    title: 'One more time',
    text: [
      'You didn’t bother with the drawer this time, or the top of the wardrobe, or the neighbour’s shed. You put the book on the kitchen table, got the flour out, and asked the wisp where the two of you had got to.',
      'By now the margins are so full that the notes have notes. The oldest one is about herbs, and it’s still right.',
      'You look up at the hill before you start. There’s a light in every window. One of you has seen you looking, and gives you a small wave, down by the hip.',
    ],
  },
];

/** What the player reads after they have passed on so many books. */
export const lodgeText = (booksPassedOn: number): LodgeText =>
  booksPassedOn === 0 ? LODGE_OPENS : TIMES[Math.min(booksPassedOn, TIMES.length) - 1];
