import type { EndingId } from './endings.data';

/*
 * What the rest of the world says about the Listening Temple. The chapters, the lodge and the quest board
 * use this, and all of them load late. Nobody mentions a number of stages. They say that the roof is on,
 * or that there's smoke from the chimney.
 */

/** Something that is only there once so many stages of the Temple are finished. */
interface Mention {
  from: number;
  text: string;
}

/** One more paragraph in a chapter, and before which of the others it comes. */
interface ChapterMention extends Mention {
  /** Without this, it's the last one. */
  at?: number;
}

/** By the title of the chapter. The numbers fit what can be open by then in a first book. */
export const CHAPTER_MENTIONS: Record<string, ChapterMention> = {
  'The second telling': {
    from: 3,
    text: 'Up on the hill, one lamp is still burning. It’s the one that you lit in the ruin, and it hasn’t noticed that anything has started again.',
  },
  'What the others left': {
    from: 4,
    at: 3,
    text: 'You ask El about it as well, up at the Temple. “That’s a good question,” she says, and for once she doesn’t say anything clever after it. She seems to be hoping that you’ll ask somebody else.',
  },
  'The eight': {
    from: 9,
    text: 'On the way you stop at the Temple, and tell El about the breathing below the deepest valley. She’s quiet for so long that you hold up the lamp to see if she’s still there. “Did they sound tired?” she asks.',
  },
  'Whose dream it is': {
    from: 14,
    text: 'You tell El that you’ve met the one from the Myth. “All by themselves?” she asks. You nod. “There’s only ever one,” says El. “That’s always the mistake.” You ask her what she means by always, and she says that the lamp needs filling.',
  },
  'The bottom of the trench': {
    from: 16,
    text: 'When you tell El that the floor sounds hollow, she drops something. You didn’t know that she could hold things.',
  },
  'The night before': {
    from: 18,
    at: 2,
    text: 'Arden is sitting on the wall behind the workshop. “Who lives up there?” they ask, and point to the one light on the other hill. “A friend,” you say. The light goes out for a moment and comes back, and you’re fairly sure that it was a wave.',
  },
};

/** What the player had carved over the gate of the Temple. */
const OVER_THE_GATE: Record<string, string> = {
  in: '“Come in.”',
  ask: '“Ask us anything.”',
  knock: '“Knock loudly, we’re listening.”',
};

/** The Temple, many years later. It's only there if it was ever finished. */
const EPILOGUE = 'What everybody knows';
const schoolOnTheHill = (motto: string | undefined, isElAway: boolean): string =>
  `From up here you can see the Listening Temple. People travel a long way to visit it, and some of them come from other worlds, by the fifth door. There’s a school in it now, and anybody can go. Over the gate it still says: ${OVER_THE_GATE[motto ?? ''] ?? OVER_THE_GATE['in']} Linnet taught there for years. She says that the best questions always come from the back of the room, where a tall woman sits in the lamplight${isElAway ? ' whenever she’s home,' : ''} and puts up her hand like everybody else.`;

/**
 * The words of a chapter, with what they say about the Temple once so much of it is standing. In the
 * good ending, El goes to look for her people, so then she isn't always there.
 */
export function withTemple(
  title: string,
  text: string[],
  finished: number,
  choices: Record<string, string> = {},
  ending: EndingId | null = null,
): string[] {
  if (title === EPILOGUE && finished >= 100) {
    return [
      ...text.slice(0, 1),
      schoolOnTheHill(choices['motto'], ending === 'good'),
      ...text.slice(1),
    ];
  }
  const mention = CHAPTER_MENTIONS[title];
  if (!mention || finished < mention.from) return text;
  const at = mention.at ?? text.length;
  return [...text.slice(0, at), mention.text, ...text.slice(at)];
}

/**
 * A page for each later book, from the second on. The player gets it once the rooms of all the books
 * before it are standing. In the last one, the whole Temple is.
 */
export const TEMPLE_PAGES: string[][] = [
  // The gate.
  [
    'There’s a gate at the top of the hill, and nobody in the village can tell you who built it. “It’s always been there,” says the carter. “It was there when I was a boy.” Hester looks out of her window for some time. “Yesterday that was a heap of stones,” she says. “I’m nearly sure of it.”',
    'You go up to look at it closely. Whoever cut the arch held the chisel a little too far to the left, and leaned on it at the end of every stroke. You’ve never cut stone in your life, but you know somebody who does everything like that. You hold your hand against the marks, and they fit.',
    '“People will explain anything, if you leave them alone with it for a night,” says the wall. “You always go straight to the chisel marks. I like that about you.”',
  ],
  // The court.
  [
    'The children from the village have a new game. They run up to the court behind the gate, stand on the great sundial at noon, and try to make their shadow point to where it ought to. Nobody has won yet.',
    '“It’s a finger’s width out,” says Linnet. She’s lying on her stomach on the warm stone, with one eye shut. “All of us are, and always to the same side. Somebody ought to look into that.”',
    '“Somebody is,” says El. Linnet looks at the wall, and then at you, and then at the wall again. “Is that lady with you?” she asks. You say that you think you’re with her.',
  ],
  // The Almanac Room.
  [
    'Every morning, before she says anything to you, El looks at the almanac for this year. She goes down the row of tiny lamps at the edge of the page, one after the other. You used to think that she was checking the date.',
    'Today she stops, goes back to the top, and counts them again. Then she does it a third time. “There’s one more than yesterday,” she says. You ask if that’s bad. “It’s never happened before,” says El.',
    'You try to think of anything that you did differently. You only got here yesterday. You found a book in a crate, went home, and couldn’t sleep. So you lit the lamp on your kitchen table.',
  ],
  // The Kitchen.
  [
    'You’ve never been up here before, but there’s smoke coming from the chimney, and there’s a cup of tea on the table with steam rising from it. Twelve other cups are hanging over the stove.',
    '“That one’s yours,” says El from her chair. “Two sugars.” You tell her that you don’t take sugar. “You will by the autumn,” she says. “I thought that we might save some time.”',
    'You drink it to be polite. It’s exactly how you like it. El doesn’t say a word, and she manages to do it very loudly.',
  ],
  // The Rain Loft.
  [
    'On the first night it rains so hard that half the roofs in the valley leak. By midnight people are coming up the hill with blankets over their heads. Nobody has told them to. They’ve seen that there’s a very big roof up here, and a light on.',
    'There are sixty of them in the loft by morning, and nine goats. They sleep between the jars of weather, all over the floor, with their boots in a row along the wall. You go round and turn down the lamps.',
    'El has stood at the great window all night. You ask her if anything has happened. “No,” she says, as though that were the best news she’d had for a long time. “They’re only asleep. I’d forgotten what it sounds like when they’re only asleep.”',
  ],
  // The Undercroft.
  [
    'You can see the Temple from two days’ walk away now. When clouds come in from the west, they have to go round it. People think that it’s always been there, and in a way they’re right.',
    'Hester sends you up with a cake for “the lady on the wall”. El looks at it for some time. “How did she know that I like ginger?” she asks. “Did you tell her?” “No,” you say. “You did, about four books ago. She remembers more than she thinks.”',
    'El has you cut two slices, and put one of them where the light falls on it. “It didn’t grow here, the first few times,” she says. “I used to look for it.” In the morning, both slices are gone, and there are crumbs on the wall.',
  ],
  // The Crossing.
  [
    'The fifth door is still open a hand’s width, just as you left it. This morning there’s a draught coming through it. It isn’t cold, as you’d expect. It’s warm, and it smells of something.',
    'You and El stand in front of it for a while. “Onions,” she says at last, in a very small voice. “Somebody’s frying onions.” You say that she’d told you that there’s nothing on the other side. “There wasn’t,” says El.',
    'She stays there all day. By the evening the draught has stopped, but you notice that she’s moved Tobit’s chair. It’s next to the door now, and it’s turned to face it.',
  ],
  // The Night Ward.
  [
    'There’s a light in the highest window of the Temple. Somebody’s sitting up there with a lamp, and when they see you coming, they move over.',
    '“You see that patch without any stars?” says El. “It’s called the Onlooker. It doesn’t mean anything by it, and it’s putting out every light there is.” You’ve known her for ten minutes. You ask if she tells that to everybody who comes in.',
    '“I used to wait until you’d asked,” says El. “I’d change the subject, and talk about the gutters. It took you years, and you always got there in the end.” She looks at you, and then out at the dark again. “We’ve got one room left. I don’t want to be clever any more. I’d like to be finished.”',
  ],
  // The Round Room, and all of it.
  [
    'The woman from the market is standing at the gate of the Temple when you get there, with a parcel under her arm. “I’ve had a new one printed,” she says. It’s an almanac. The year on the cover is one that hasn’t happened yet.',
    'You open it on the step, with El reading over your shoulder. There’s a row of tiny lamps at the edge of every page. You count them on the first page, and then you count them on the last. There are so many on the last one that the printer has run out of room, and gone on along the bottom.',
    '“Is that a misprint?” asks Mrs Merrow. El turns back to the beginning and reads it all again, slowly, with her finger under the lines. “No,” she says. “How much is it?”',
  ],
];

/** One more paragraph in the lodge, for each time that the player begins again. */
export const LODGE_MENTIONS: Mention[] = [
  {
    from: 20,
    text: 'There’s one more voice, now and then, and that one isn’t yours. It comes from the wall beside the window, wherever your lamp throws a shadow. It’s only ever said one thing: “Not the left one.” It was right.',
  },
  {
    from: 34,
    text: 'Somebody else has read that note. There’s a small mark beside it, one line standing up and one lying down. It looks like a person who’s standing in front of a lamp.',
  },
  {
    from: 46,
    text: 'El has measured the patch in the sky too. She’s been doing it for longer than you have, and she doesn’t use her hands. She looks at which way her edges bend.',
  },
  {
    from: 57,
    text: 'There’s a second shadow next to yours on the wall, in a long coat. She’s pushing too.',
  },
  {
    from: 67,
    text: 'There’s a light on the other hill as well, in the great window of the Temple. It goes out for a moment, and comes on again. She’s never been one for waving.',
  },
];
export const LODGE_AFTER_THE_END: Mention = {
  from: 100,
  text: 'On the other hill the great lamp comes on as soon as it gets dark. All of you look up from the washing-up, because that’s when the others answer. You’ve started to know some of them by the way they blink.',
};

/** What the lodge says about the Temple after so many books, or null. */
export function templeInLodge(
  booksPassed: number,
  isOver: boolean,
  finished: number,
): string | null {
  const mention = isOver
    ? LODGE_AFTER_THE_END
    : LODGE_MENTIONS[Math.min(booksPassed, LODGE_MENTIONS.length) - 1];
  return mention && finished >= mention.from ? mention.text : null;
}

/** What somebody on the quest board says about the Temple. The person is one of PEOPLE. */
export interface Rumour extends Mention {
  person: string;
}

/** The last one that fits is the one that people talk about. */
export const RUMOURS: Rumour[] = [
  {
    from: 3,
    person: 'post',
    text: 'There’s a light in the sheep stones at night. I’m not saying that it’s a ghost. I’m saying that somebody up there gets a letter now and then, and it’s gone from the step when I come back.',
  },
  {
    from: 20,
    person: 'fence',
    text: 'There’s a gate up on the hill now, and it’s taller than the church. My grandfather always said that there was a school up there. He didn’t say that it was the hill. I’ve been grazing sheep on somebody’s roof.',
  },
  {
    from: 46,
    person: 'geese',
    text: 'I went up to the Temple to borrow a cup of sugar. There was nobody in, but the sugar was on the table when I turned round. I said thank you to the coat hooks.',
  },
  {
    from: 67,
    person: 'pedlar',
    text: 'I’ve walked here from the ninth valley, and I never once looked at the map. You look up, and there’s your Temple, and you keep going until your neck hurts.',
  },
  {
    from: 100,
    person: 'clock',
    text: 'Nobody brings me a clock any more. It never gets properly dark now, so they go by the lamp on the hill. I don’t mind. My youngest says good night to it from the window, and she swears that somebody a long way off says it back.',
  },
];
export const rumourAt = (finished: number): Rumour | undefined =>
  RUMOURS.filter(({ from }) => finished >= from).at(-1);
