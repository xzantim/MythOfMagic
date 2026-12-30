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
    'Since the Waking, there’s been a lodge at the top of the hill. Nobody built it. There’s a long table inside, a stove and nine chairs. You try one of them, and it’s exactly your size. So are the other eight.',
    'On the wall there’s a very long list in the old maker’s handwriting. This isn’t the first world. Every world before it had one god to look after it, and every one of them grew tired. Then everything fell asleep and died, and a new world was made, with just enough trouble in it that somebody would grow strong enough to be the next god. The last name on the list is yours. You think of the herbs at Moonwell Pass, and of the valley that the grey sage came from, a long way under the ones that you know. Now you can see how far down it goes.',
    'You’ve seen how tired the old maker was. If you do this alone, it will end in the same way. Nobody on the list ever had any help. The other eight chairs have never been used.',
    'But you’ve got your book. All its pages are blank again, except for the two in the middle, just as they were when you found it in a crate of unsold almanacs. You never discovered who had put it there. Now you understand that it was you. You can sit down here, and leave the book for your younger self to find. When they’ve performed the Waking, they’ll climb the hill and take the next chair, and then there will be two of you. It’s also how your name could be in the Myth before you’d written it there.',
    'You’d be glad of the help. On quiet nights you can feel something pushing against the ninth circle from the outside. It hasn’t got in yet, but it’s heavy, and it never stops. And a long way behind it, low in the north, there’s still that patch of sky without any stars. It’s there at the end of every world on the list. Nobody has written down what it is.',
  ],
};

/** One for each time that they begin again. The last one is for every time after that. */
export const TIMES: LodgeText[] = [
  {
    title: 'The second time',
    text: [
      'You found the book at the bottom of a crate of unsold almanacs. Every page was blank, except for two in the middle, and a wisp was asleep between them. {Keepsake} was in the crate as well, and it fitted your hand as if you’d made it. The wisp opened one eye and looked at you. It seemed to have been expecting you.',
      'You’ve never done any magic before, but some of it comes easily. Your hands know where to break the stem of a herb. Now and then you hear a voice behind you, telling you to mind the step, or to turn the fire down. It sounds just like your own voice.',
      'There’s never anybody there. You say thank you all the same, and the lamp on the table burns a little brighter.',
    ],
  },
  {
    title: 'The third time',
    text: [
      'There are notes in the margins of the book, and they’re in your own handwriting. You don’t remember writing them. The oldest ones explain which herbs to pick first. Later ones correct the mistakes in the first ones.',
      'Under the last note you write: “Who are you?” In the morning there’s an answer. “I’m you,” it says. “You’ve done all this twice before. Keep going. It works.”',
      'One of the notes is different. “Something was pushing against the circle again tonight,” it says, and the date on it is still years away. Below that you’ve added: “We held it. It took both of us.”',
    ],
  },
  {
    title: 'The fourth time',
    text: [
      '“You again,” said the woman at the market when you showed her the book you’d found. Then she looked puzzled, because she was sure that she’d never seen you before. She let you have it for nothing.',
      'There’s a patch of sky beyond the ninth valley without any stars in it. The notes in the margins say that you’ve measured it three times already, by holding your hands up against the sky. You do the same. It’s wider than it was the last time.',
      'That evening there’s no wind at all, but the flames of all three lamps on your table lean over to one side, as if something had pushed against the house. After a moment they stand up straight again.',
    ],
  },
  {
    title: 'The fifth time',
    text: [
      'The wisp was already awake when you opened the book. It started to tug at your sleeve before you’d even paid for it.',
      'At dusk, when the wind is right, you can hear voices from the top of the hill, and all of them are yours. “Push!” one of them shouts. “All together!” Something very large moves back a step. Then it’s quiet, and somebody up there fills a kettle.',
      'You notice that you’ve been pushing too, with both hands flat against the kitchen wall.',
    ],
  },
  {
    title: 'One more time',
    text: [
      'This time you didn’t try to hide the book, or to give it away. You put it on the kitchen table, fetched the flour, and asked the wisp where the two of you should start.',
      'There’s hardly any room left in the margins. You’ve written notes on your notes. But the oldest one is still there, the one about which herbs to pick first, and it’s still good advice.',
      'Before you begin, you look up at the hill. There’s a light in every window of the lodge. Somebody up there has seen you looking, and lifts one hand in a small wave. You wave back.',
    ],
  },
];

/** Once the last ritual has ended the cycle. */
export const CYCLE_OVER: LodgeText = {
  title: 'A quiet hill',
  text: [
    'Nothing is pushing against the circle any more. In the evenings there’s a light in every window of the lodge, and if you stand in your kitchen with the door open you can hear them up there, arguing about whose turn it is to do the washing-up.',
    'Nobody has to find the book any more, and nobody has to be the next name on the list. The First Dream has its own cushion beside the stove. It still can’t believe how many of you there are. On some nights something takes hold of all the lamps at once, from a long way off, and pulls. Whoever’s turn it is gets up and holds on, and nobody gets heavy. After a while it lets go. It’ll be back, and there’ll be somebody up.',
    'You can pass the book on again if you’d like to. This time it isn’t for the sake of the world. You just liked the beginning so much.',
  ],
};

/** What the player reads after they have passed on so many books. */
export const lodgeText = (booksPassedOn: number, isOver = false): LodgeText =>
  isOver
    ? CYCLE_OVER
    : booksPassedOn === 0
      ? LODGE_OPENS
      : TIMES[Math.min(booksPassedOn, TIMES.length) - 1];
