import type { WordId } from './game.data';
import {
  CROSSING_TEXTS,
  LAST_FINDS,
  LAST_PAGES,
  LAST_PLACES,
  LAST_SCENES,
  ROUND_TEXTS,
  UNDERCROFT_TEXTS,
  WARD_TEXTS,
} from './listening-last-rooms.data';
import {
  ALMANAC_TEXTS,
  COURT_TEXTS,
  KITCHEN_TEXTS,
  LANDMARKS,
  LOFT_TEXTS,
  ROOM_FINDS,
  ROOM_PAGES,
  ROOM_PLACES,
  ROOM_SCENES,
} from './listening-rooms.data';
import type { Met } from './listening.service';

/*
 * Everything that there is to read at the Listening Temple. It gives the story away, and it's big, so
 * only the screen of the Temple uses it, and that loads late. The first room is here, the next four are
 * in listening-rooms.data.ts, and the last four in listening-last-rooms.data.ts.
 */

/** What the player reads about a stage. */
export interface StageText {
  /** What El says about it while there is work to do. */
  ask: string;
  /** What has changed once it's finished. */
  done: string;
  /** What the player hears at a wall, reads on a page or sees by the light. */
  found?: string;
  /** What they hear at the wall, if there's a page to read as well. */
  heard?: string;
}

/** In the order of the stages. */
export const STAGE_TEXTS: StageText[] = [
  {
    ask: 'There was a path. Start with the nettles.',
    done: 'You can walk up to the step now without getting stung. The nettles are in a heap on the left, and El says to watch them.',
  },
  {
    ask: 'Paper doesn’t like rain. Neither do people, but they complain about it.',
    done: 'It’s only four planks and a sheet of cloth. It rains that night, and one corner of the ruin stays dry. By morning a sheep has moved in.',
  },
  {
    ask: 'Light it, and then be quiet for a bit. You’ll find the second part harder.',
    done: 'The first lamp is as big as a cart, and it’s been dark for a very long time. It lights at once, as if somebody had only just turned it down.',
    found:
      'You put your ear to the stones. You can hear the wind, a sheep and your own heartbeat. Then, for a moment, all three of them stop, as if something else were listening too.',
  },
  {
    ask: 'That stone belongs over the door. It’s been lying there long enough.',
    done: 'It takes four iron bars, two ropes and a spell that isn’t in any book. Now the stone is back over the door, and it looks as if it had never fallen.',
  },
  {
    ask: 'A temple without a door is just a draught.',
    done: 'The door is so tall that you have to hang it from a ladder. It shuts without a sound. You open it and shut it again nine times, just to be sure.',
  },
  {
    ask: 'They’re back. Pick them young, and you can make something of them.',
    done: 'You’ve picked the nettles and made tea with them. It tastes mostly of grass, but you got your own back.',
  },
  {
    ask: 'You’ve been walking mud into the greatest building in the world. I didn’t like to say.',
    done: 'There’s a boot scraper beside the step now. El asks you to go out and come in again.',
  },
  {
    ask: 'Forty hooks, please. Not thirty-nine.',
    done: 'There are forty iron hooks along the wall, and one coat. El looks at that coat for a long time.',
  },
  {
    ask: 'Everybody who came here wrote something in the visitors’ book. Most of it is about the soup.',
    done: 'You dry the last pages by the lamp, and sign your name below all the others. The ink on the line above yours is still wet.',
    found:
      'On every page, between the names, somebody has noted down the same star. Beside it they’ve usually written “open”, but on a few pages it says “closed”. You suppose it’s a mistake.',
  },
  {
    ask: 'There’s post. It’s only a few hundred years late.',
    done: 'The letter says: “Dear all, sorry I can’t come on Thursday. Please keep some soup for me.” There’s no name under it, only a line standing up and a line lying down.',
  },
  {
    ask: 'Sweep the step. Then sweep the one under it.',
    done: 'You’ve never swept so many steps. They’re all worn down in the middle by the feet of everyone who came here.',
  },
  {
    ask: 'The second one goes on the right. If you light them in the wrong order, they sulk.',
    done: '“Only one moon tonight,” says El, when the second lamp is burning. She sounds surprised. “No, of course,” she says. “One.”',
  },
  {
    ask: 'Somebody left an umbrella with a beekeeper. They were too polite to go back for it.',
    done: 'The umbrella still opens. A dead bee falls out, and a note: “We don’t knock.”',
  },
  {
    ask: 'People used to stand out here and wonder if they ought to come in. They shouldn’t have to do it in the rain.',
    done: 'The roof over the porch is as wide as a barn. A whole flock of sheep moves in on the same evening. El says it’s a start.',
  },
  {
    ask: 'The bell’s been up there all along. It just can’t ring.',
    done: 'You ring it once. It’s so deep that you feel it in your teeth. Down in the valley all the dogs sit down.',
  },
  {
    ask: 'Only scrub the inside. The moss outside was here before either of us.',
    done: 'The walls are clean on the inside and green on the outside. There are words carved over the door, but you can’t read them yet.',
  },
  {
    ask: 'There are words over the door. They’re worn, so you’ll have to go over them again.',
    done: 'In the evening the letters begin to glow. There used to be a second line under them, but somebody has scratched it out.',
    found:
      '“WHAT IS IT LOOKING FOR?” it says over the door. You ask El what “it” is. “They never agreed on that,” she says. “It took up most of their Thursdays.”',
  },
  {
    ask: 'A bench, for anybody who comes too early.',
    done: 'You sit down on it to see if it holds, and close your eyes for a minute. When you open them again, there’s a blanket round your shoulders, and there’s nobody on the wall.',
  },
  {
    ask: 'Nine pegs beside the door, for nine lanterns. One for each valley. They always came.',
    done: 'You make eight of them and count again. Then you make another one. El doesn’t say anything, but she’s stopped looking at the empty space where the ninth one should be.',
    found:
      'You listen at the wall again. This time you can hear people talking a long way down, and spoons in bowls. You can’t make out the words, but somebody laughs. You keep listening until your ear is cold.',
  },
  {
    ask: 'One more lamp, and it’ll be a room again.',
    done: 'The Threshold stands. The whole valley can see it now, and so can the next one.',
    found:
      'All three lamps are burning. The light goes up, and up, and there’s still more wall above it.',
  },
  ...COURT_TEXTS,
  ...ALMANAC_TEXTS,
  ...KITCHEN_TEXTS,
  ...LOFT_TEXTS,
  ...UNDERCROFT_TEXTS,
  ...CROSSING_TEXTS,
  ...WARD_TEXTS,
  ...ROUND_TEXTS,
];

/** A page with gaps, which the player fills with words of power: the id of a word stands in each gap. */
export type PageText = (string | { gap: WordId })[];
export const PAGE_TEXTS: Record<number, PageText> = {
  ...ROOM_PAGES,
  ...LAST_PAGES,
  8: [
    '“It will ',
    { gap: 'glow' },
    ' until midnight. Then it will ',
    { gap: 'wend' },
    ' away again, and none of us ',
    { gap: 'ken' },
    ' why.”',
  ],
  16: [
    '“',
    { gap: 'stead' },
    ' here, whoever wants to ',
    { gap: 'ken' },
    ' what it comes to ',
    { gap: 'reap' },
    ', and see that the lamps ',
    { gap: 'glow' },
    '.”',
  ],
};
/** What the letters do when the player tries a word that doesn't fit. */
export const WRONG_WORD = 'The letters flicker and go out again. It isn’t that one.';

/** What the player hears at the wall, from the right place to the furthest away from it. */
export const WALL_SOUNDS = [
  'There it is. Keep the stone still.',
  'It’s very close now.',
  'There’s something, but it’s faint.',
  'You can only hear the wind.',
];

/** The things that the player looks for in the ruins. */
export interface FindText {
  name: string;
  /** What they see after each dig that didn't bring it. */
  signs: string[];
  found: string;
}
export const FIND_TEXTS: Record<string, FindText> = {
  ...ROOM_FINDS,
  ...LAST_FINDS,
  umbrella: {
    name: 'the umbrella',
    signs: [
      'You’ve found an umbrella stand. The umbrella can’t be far away.',
      'You’ve found the handle. The rest must be here somewhere.',
    ],
    found:
      'It was up in the thatch the whole time, wrapped in a sack so that the bees couldn’t get at it.',
  },
  tongue: {
    name: 'the tongue of the bell',
    signs: [
      'There’s a long groove in the floor, where somebody dragged something heavy.',
      'You’ve found a page of accounts. “One iron weight, origin unknown,” it says. “Works well.”',
    ],
    found: 'The millers had been using it to hold a door open. It rings when you put it down.',
  },
};

/** A thing that the player chooses a place for. There's no wrong answer, and it stays for good. */
export interface PlaceText {
  question: string;
  /** What El would choose. Without it, the player has to decide. */
  els?: string;
  /** What the button says, if it isn't a place. */
  button?: string;
  options: { id: string; name: string; text: string }[];
}
export const PLACE_TEXTS: Record<string, PlaceText> = {
  ...ROOM_PLACES,
  ...LAST_PLACES,
  coat: {
    question: 'Which hook is yours?',
    els: 'last',
    options: [
      {
        id: 'first',
        name: 'The first one, by the door',
        text: '“In case you want to leave in a hurry,” says El. “Quite right.”',
      },
      {
        id: 'worn',
        name: 'The worn one in the middle',
        text: 'The hook is new, but the wall behind it is worn smooth. “That was a good one,” says El.',
      },
      {
        id: 'last',
        name: 'The last one, in the corner',
        text: '“Nobody ever takes that one,” says El. “It’s the one next to mine.”',
      },
    ],
  },
  umbrella: {
    question: 'Where should the umbrella go?',
    els: 'door',
    options: [
      {
        id: 'door',
        name: 'Beside the door, for anybody who needs it',
        text: '“Then you’ll never see it again,” says El. She sounds pleased.',
      },
      {
        id: 'open',
        name: 'Open, over the visitors’ book',
        text: 'It doesn’t rain in here any more, but El says the book deserves it.',
      },
      {
        id: 'hook',
        name: 'On the hook beside your coat',
        text: 'They look as if they came together. “Forty hooks,” says El, “and you’re using two.”',
      },
    ],
  },
};

/** What El knows about the player when she speaks to them. */
export interface Known {
  finished: number;
  choices: Record<string, string>;
}

export interface SceneText {
  id: string;
  title: string;
  /** It comes once this many stages are finished. */
  after: number;
  text: (known: Known) => string[];
  /** Whether it's something that a member of the Society wrote. */
  isPaper?: boolean;
  /** What the player makes of it. */
  note?: string;
  /** What the player taps when they've read it. */
  close: string;
}

const coatLine: Record<string, string> = {
  first: 'Your coat is on the hook by the door, and you haven’t had to leave in a hurry yet.',
  worn: 'Your coat is on the hook in the middle, where the wall is worn smooth.',
  last: 'Your coat is on the last hook, and the shadow of another one is hanging next to it.',
};

/** The scenes that everybody reads once, in this order. */
export const SCENES: SceneText[] = [
  {
    id: 'arrival',
    title: 'The wrong almanac',
    after: 0,
    text: () => [
      'You knock over the crate with the almanacs that nobody wanted, and a drop of essence falls on them from your sleeve. You reach for a cloth. Then you see writing appear between the tide tables.',
      'You’ve never looked at these properly. The nearest sea is two hundred miles away, so why would anybody here print the tides? The year on the cover isn’t one you know. You take out another one, and then all of them. There are thirty-one, and no two of them agree about how many days there are in a year.',
      'The last page of each one has the same mark on it: one line standing up, and one lying on the ground. Under it there’s a drawing of the hill behind your workshop, and the heap of stones up there where the sheep like to sit. In the drawing, it has a roof.',
      'So you go up and look. There’s a doorstep, and half an arch over it, and a lot of nettles. You try to step over the doorstep, and you can’t. It’s as high as your waist. You hold up your lamp to see if anything is written on the stones.',
      'Your shadow is on the arch, holding up its lamp. Beside it there’s another one. It’s tall, and it’s wearing a long coat. You turn round, and there’s nobody there.',
      '“You’ve got a lamp,” says a voice from the wall. “Good. That’s most of the work.”',
    ],
    close: 'Ask what the rest of it is',
  },
  {
    id: 'lamp',
    title: 'The first lamp',
    after: 3,
    text: () => [
      '“What was this place?” you ask. The shadow thinks about it. “A temple, for people who listened,” she says. “To what?” She turns her head towards the north, where the hills end. “That was the question,” she says.',
      'She tells you to call her El. That isn’t quite an answer either.',
    ],
    close: 'Say it’s nice to meet her',
  },
  {
    id: 'ring',
    title: 'The hill',
    after: 11,
    text: () => [
      'You’ve swept the step, and the one below it, and the one below that. You stop at the fortieth. Then you climb up to where the sheep sit, to look at it from above, and you see that the stones up there are in a ring.',
      '“El,” you say, “how much of this hill is the Temple?” The shadow looks along the ridge, from one end to the other. “Oh,” she says. “I thought you knew. There isn’t a hill.”',
    ],
    close: 'Sit down for a moment',
  },
  {
    id: 'threshold',
    title: 'The Threshold',
    after: 20,
    text: ({ choices }) => [
      'All three lamps are lit, each of them as big as a cart. The gate stands open, and forty people could walk through it side by side. El goes along the wall and looks at everything. She has a coat now, with buttons, and you can see she’s wearing her hair up.',
      `${coatLine[choices['coat']] ?? 'Your coat is on one of the hooks.'} The other hooks are empty.`,
      '“There used to be forty of us on a Thursday,” she says. “We’d hang up our coats, and argue about the end of the world until the soup was ready.” You say it hasn’t ended. “No,” says El. She’s looking at the forty hooks. “This one hasn’t.”',
    ],
    close: 'Ask her what’s behind the next wall',
  },
  ...ROOM_SCENES,
  ...LAST_SCENES,
];

/** What El says to somebody who has begun again since they last spoke, and what they tap then. */
export function greet({ finished, choices }: Known, before: Met, now: Met): string[] {
  const coat = coatLine[choices['coat']];
  // She isn't only a shadow any more once the great lamp is burning.
  const isWhole = finished >= 100;
  const voice = isWhole ? 'a tall woman at the gate' : 'a voice from the wall';
  if (now.books > before.books) {
    // A younger self has the book now. They have never been here, and El has known them for years.
    const [, landmark = ''] = LANDMARKS.find(([from]) => finished >= from) ?? [];
    const way =
      finished >= 20
        ? `You don’t remember the way, but your feet do. There’s a gate at the top of the hill, as high as a barn, with three lamps over it. ${landmark ? `${landmark} ` : ''}One half of the gate opens before you’ve touched it.`
        : 'You don’t remember the way, but your feet do. Somebody has been building at the top of the hill, and they’ve stopped in the middle. The hammer fits your hand.';
    const boots =
      finished >= 7
        ? 'Wipe your boots. You made the scraper yourself.'
        : 'Mind the step. You haven’t swept it yet.';
    return before.books === 0
      ? [
          way,
          `“You’re early,” says ${voice}. “Last time you’d learned to make tea by now. ${boots}”`,
          ...(coat ? [`${coat} You’ve never seen it before. It’s exactly your size.`] : []),
        ]
      : [
          way,
          `“There you are,” says ${voice}. You say you’ve never been here before. “No,” she says. “You never have. ${boots}”`,
          ...(coat
            ? [`${coat} You put your hand in the pocket, and there’s still a biscuit in it.`]
            : []),
        ];
  }
  if (before.rewritten === 0) {
    const standing =
      finished >= 5
        ? 'The lamp is burning, and the door you hung still shuts.'
        : finished >= 3
          ? 'The lamp is burning, just as you left it.'
          : 'The nettles are where you left them, and so is everything else.';
    return [
      `You climb the hill to see what’s left. ${standing} “Of course,” says El. “You went back to the first word of the story. Nobody ever wrote this temple into it.”`,
      `“So you remember me?” you ask. ${
        finished >= 7
          ? '“You still don’t wipe your boots,” says El.'
          : '“You owe me a boot scraper,” says El.'
      }`,
    ];
  }
  if (isWhole) {
    return [
      '“Again?” says El. She’s sitting on the step in front of the lamp, and her shadow is sitting behind her. “Good. I’ve kept you some soup.”',
    ];
  }
  const again = [
    '“Again?” says El. “It’s all still here. I counted the stones while you were gone. It didn’t take long. You were hardly gone at all.”',
    'You come up the hill with empty pockets. “You’ve lost everything,” says El. You tell her you’ve still got the Temple. She looks at the wall she’s on, as if that hadn’t occurred to her.',
    '“How far did you get this time?” asks El. You tell her about it. She listens right to the end, and never once says she’s heard it before.',
  ];
  return [again[now.rewritten % again.length], ...(coat ? [coat] : [])];
}
export const GREETING = { title: 'She remembers', close: 'Get back to work' };

/** How El looks. She becomes clearer as the Temple fills with light. */
export function elLooks(finished: number): string {
  if (finished >= 84) return 'El is on the wall. She has a face now, and she’s looking at you.';
  if (finished >= 67) return 'El is on the wall. You can see her face, but only from the side.';
  if (finished >= 57) return 'El is on the wall, looking at the rain.';
  if (finished >= 50) return 'El is on the wall, in her chair, with her hands round a cup.';
  if (finished >= 43) return 'El is on the wall, with her hands behind her back.';
  if (finished >= 20) return 'El is on the wall, in a coat with buttons.';
  return 'You can see the edge of a shadow on the wall, and it moves when you don’t.';
}

/** The next room belongs to a later book. Nobody in a first book knows that there are any. */
export const NEXT_BOOK =
  '“The next room isn’t in this book,” says El. You ask her which one it’s in. “Finish this one first,” she says. “I’ll be here.”';

/** Everything is ready for the last stage, but it's for those who are still asleep. */
export const BEFORE_THE_WAKING =
  '“It’s ready,” says El. “But I’d like all of them to be awake for it.” She’s looking down at the nine valleys. The last stage waits for the Waking.';

/** What the player reads when there is nothing left to do. */
export const ALL_DONE =
  'The great lamp is burning. El is standing in front of it, and her shadow is on the floor behind her. “Sit down,” she says. “There’s nothing left to do. You’ll get used to it.”';

/** The same once she has left by the fifth door, which she only does in the good ending. */
export const EL_IS_AWAY =
  'The great lamp is burning. El has gone to knock on a few doors, and she’s left the fifth one open a bit. Her cup is still on the table. She says that’s how you’ll know she’s coming back.';
