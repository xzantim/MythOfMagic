import type { Met } from './listening.service';

/*
 * Everything that there is to read at the Listening House. It gives the story away, and it's big, so
 * only the screen of the House uses it, and that loads late.
 */

/** What the player reads about a stage. */
export interface StageText {
  /** What El says about it while there is work to do. */
  ask: string;
  /** What has changed once it's finished. */
  done: string;
  /** What the player hears at a wall, reads on a page or sees by the light. */
  found?: string;
}

/** In the order of the stages. Only rooms that the player can build are here. */
export const STAGE_TEXTS: StageText[] = [
  {
    ask: 'There was a path. Start with the nettles.',
    done: 'You can walk up to the step now without holding your arms in the air. The nettles have moved over to the left, where they’re watching you.',
  },
  {
    ask: 'Paper doesn’t like rain. Neither do people, but they complain about it.',
    done: 'It’s only four planks and a piece of cloth. When it rains that night, one corner of the ruin stays dry. The next morning there’s a sheep in it.',
  },
  {
    ask: 'Light it, and then be quiet for a bit. You’ll find the second part harder.',
    done: 'The first lamp is as big as a cart, and it’s been dark for a very long time. It burns as if somebody had only just turned it down.',
    found:
      'You lay your ear against the stones. There’s wind, and a sheep, and your own heart. Then all three of them stop for a moment, as if something else were listening too.',
  },
  {
    ask: 'That stone belongs over the door. It’s been lying down for long enough.',
    done: 'It takes four iron bars, two ropes and a word that isn’t in any book of magic. The stone is back over the door, and it looks as if it had never been anywhere else.',
  },
  {
    ask: 'A house without a door is only a draught.',
    done: 'The door is so tall that you have to hang it from a ladder. It shuts without a sound. You open it and shut it again nine times, just to be sure.',
  },
  {
    ask: 'They’re back. Pick them young, and they’re good for something.',
    done: 'You’ve turned the enemy into tea. It tastes of grass and victory.',
  },
  {
    ask: 'You’ve been walking mud into the greatest building in the world. I didn’t like to say.',
    done: 'There’s a boot scraper beside the step now. El asks you to go out and come in again.',
  },
  {
    ask: 'Forty hooks, please. Not thirty-nine.',
    done: 'There are forty iron hooks along the wall, and one coat. El looks at that for longer than anybody needs to look at a coat.',
  },
  {
    ask: 'Everybody who came here wrote something in the visitors’ book. Most of it is about the soup.',
    done: 'You dry the last pages by the lamp, and sign your name below all the others. The ink on the line above yours is still wet.',
    found:
      'On every page, between the names, somebody has noted down the same star. “Open,” it says beside most of them. Beside a few of them it says “closed”. You suppose that it’s a misprint, although nobody has printed it.',
  },
  {
    ask: 'There’s post. It’s only a few hundred years late.',
    done: 'The letter says: “Dear all, sorry I can’t come on Thursday. Please keep some soup for me.” There’s no name under it, only a line standing up and a line lying down.',
  },
  {
    ask: 'Sweep the step. Then sweep the one under it.',
    done: 'You’ve never swept so many steps. They’re all worn down in the middle, by a great many feet.',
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
    done: 'The roof over the porch is as wide as a barn. Eleven sheep move in on the same evening. El says that it’s a start.',
  },
  {
    ask: 'The bell’s been up there all along. It’s just had nothing to say.',
    done: 'You ring it once. It’s so deep that you feel it in your teeth. Down in the valley all the dogs sit down.',
  },
  {
    ask: 'Leave the moss that’s outside. It was here before either of us.',
    done: 'The walls are clean on the inside and green on the outside. There are words carved over the door, but you can’t read them yet.',
  },
  {
    ask: 'There are words over the door. They’re worn, so you’ll have to go over them again.',
    done: 'In the evening the letters begin to glow. Underneath there was once a second line, but somebody has scratched it out.',
    found:
      '“WHAT IS IT LOOKING FOR?” it says over the door. You ask El what “it” is. “They never agreed on that,” she says. “It took up most of their Thursdays.”',
  },
  {
    ask: 'A bench, for whoever comes too early.',
    done: 'You sit down on it to see if it holds. When you wake up, there’s a blanket over you, and there’s nobody on the wall.',
  },
  {
    ask: 'Nine pegs beside the door, for nine lanterns. One for each valley. They always came.',
    done: 'You make eight of them and count again. Then you make another one. El doesn’t say anything, but she has stopped looking at the wall where the ninth one was missing.',
    found:
      'You listen at the wall again. This time you can hear people talking, a long way down, and spoons in bowls. You can’t make out the words. Somebody laughs. You keep your ear there until it’s cold.',
  },
  {
    ask: 'One more lamp. Then it’s a room, and not a ruin with ideas.',
    done: 'The Threshold stands. The whole valley can see it now, and so can the next one.',
    found:
      'All three lamps are burning. The light goes up, and up, and there’s still more wall above it.',
  },
];

/** A thing that the player chooses a place for. There's no wrong answer, and it stays for good. */
export interface PlaceText {
  question: string;
  options: { id: string; name: string; text: string }[];
}
export const PLACE_TEXTS: Record<string, PlaceText> = {
  coat: {
    question: 'Which hook is yours?',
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
        text: '“Nobody ever takes that one,” says El. “It’s next to mine.”',
      },
    ],
  },
  umbrella: {
    question: 'Where should the umbrella go?',
    options: [
      {
        id: 'door',
        name: 'Beside the door, for anybody who needs it',
        text: '“Then you’ll never see it again,” says El. She sounds pleased.',
      },
      {
        id: 'open',
        name: 'Open, over the visitors’ book',
        text: 'It isn’t raining in here any more. It just looks as if the book deserved it.',
      },
      {
        id: 'hook',
        name: 'On the hook beside your coat',
        text: 'They look as if they’d come together. “Forty hooks,” says El, “and you’re using two.”',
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
  /** What the player taps when they've read it. */
  close: string;
}

const coatLine: Record<string, string> = {
  first: 'Your coat is on the hook by the door, and it hasn’t left in a hurry yet.',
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
      'You knock over the crate with the almanacs that nobody wanted, and a drop of essence falls on them from your sleeve. You reach for a cloth. Then you see that there’s writing coming up between the tide tables.',
      'You’ve never looked at these properly. There’s no sea anywhere near the valley, so why would anybody print the tides? The year on the cover isn’t one that you know. You take out another one, and then all of them. There are thirty-one, and no two of them agree about how many days there are in a year.',
      'The same mark is on the last page of each: one line standing up, and one lying on the ground. Under it there’s a drawing of the hill behind your workshop, and the heap of stones up there where the sheep like to sit. In the drawing, it has a roof.',
      'So you go up and look. There’s a doorstep, and half an arch over it, and a great many nettles. You try to step over the doorstep, and you can’t. It’s as high as your waist. You hold up your lamp to see if anything is written on the stones.',
      'Your shadow is on the arch, holding up its lamp. Beside it there’s another one. It’s tall, and it’s wearing a long coat. You turn round, and there’s nobody there.',
      '“You’ve got a lamp,” says the wall. “Good. That’s most of the work.”',
    ],
    close: 'Ask what the rest of it is',
  },
  {
    id: 'lamp',
    title: 'The first lamp',
    after: 3,
    text: () => [
      '“What was this place?” you ask. The shadow thinks about it. “A house where people listened,” she says. “To what?” She turns her head towards the north, where the hills end. “That was the question,” she says.',
      'She tells you that you can call her El. It isn’t quite an answer either.',
    ],
    close: 'Say that it’s nice to meet her',
  },
  {
    id: 'ring',
    title: 'The hill',
    after: 11,
    text: () => [
      'You’ve swept the step, and the one below it, and the one below that. You stop at the fortieth. Then you climb up to where the sheep sit, to look at it from above, and you see that the stones up there are in a ring.',
      '“El,” you say, “how much of this hill is the House?” The shadow looks along the ridge, from one end to the other. “Oh,” she says. “I thought you knew. There isn’t a hill.”',
    ],
    close: 'Sit down for a moment',
  },
  {
    id: 'threshold',
    title: 'The Threshold',
    after: 20,
    text: ({ choices }) => [
      'All three lamps are lit, each of them as big as a cart. The gate stands open, and forty people could walk through it side by side. El goes along the wall and looks at everything. She has a coat now, with buttons, and you can see that she’s wearing her hair up.',
      `${coatLine[choices['coat']] ?? 'Your coat is on one of the hooks.'} The other hooks are empty.`,
      '“There used to be forty of us on a Thursday,” she says. “We’d hang up our coats, and argue about the end of the world until the soup was ready.” You say that it hasn’t ended. “No,” says El. She’s looking at the forty hooks. “This one hasn’t.”',
    ],
    close: 'Ask her what’s behind the next wall',
  },
];

/** What El says to somebody who has begun again since they last spoke, and what they tap then. */
export function greet({ finished, choices }: Known, before: Met, now: Met): string[] {
  const coat = coatLine[choices['coat']];
  if (now.books > before.books) {
    // A younger self has the book now. They have never been here, and El has known them for years.
    const way =
      finished >= 20
        ? 'You don’t remember the way, but your feet do. There’s a gate at the top of the hill, as high as a church, with three lamps over it. One half of it opens before you’ve touched it.'
        : 'You don’t remember the way, but your feet do. Somebody has been building at the top of the hill, and they’ve stopped in the middle. The hammer fits your hand.';
    const boots =
      finished >= 7
        ? 'Wipe your boots. You made the scraper yourself.'
        : 'Mind the step. You haven’t swept it yet.';
    return before.books === 0
      ? [
          way,
          `“You’re early,” says a voice from the wall. “Last time you’d learned to make tea by now. ${boots}”`,
          ...(coat ? [`${coat} You’ve never seen it before. It’s exactly your size.`] : []),
        ]
      : [
          way,
          `“There you are,” says a voice from the wall. You tell it that you’ve never been here before. “No,” it says. “You never have. ${boots}”`,
          ...(coat
            ? [`${coat} You put your hand in the pocket, and there’s still a biscuit in it.`]
            : []),
        ];
  }
  if (before.rewritten === 0) {
    const standing =
      finished >= 5
        ? 'The lamp is burning, and the door that you hung still shuts.'
        : finished >= 3
          ? 'The lamp is burning, just as you left it.'
          : 'The nettles are where you left them, and so is everything else.';
    return [
      `You climb the hill to see what’s left. ${standing} “Of course it is,” says El. “You went back to the first word of the story. Nobody ever wrote this house into it.”`,
      `“So you remember me?” you ask. ${
        finished >= 7
          ? '“You still don’t wipe your boots,” says El.'
          : '“You owe me a boot scraper,” says El.'
      }`,
    ];
  }
  const again = [
    '“Again?” says El. “It’s all still here. I counted the stones while you were gone. It didn’t take long. There was hardly any time.”',
    'You come up the hill with empty pockets. “You’ve lost everything,” says El. You tell her that you’ve still got the House. She looks at the wall she’s on, as if that hadn’t occurred to her.',
    '“How far did you get this time?” asks El. You tell her about it. She listens to all of it, right to the end, and she doesn’t once say that she’s heard it before.',
  ];
  return [again[now.rewritten % again.length], ...(coat ? [coat] : [])];
}
export const GREETING = { title: 'She remembers', close: 'Get back to work' };

/** How El looks. She becomes clearer as the House fills with light. */
export const elLooks = (finished: number): string =>
  finished >= 20
    ? 'El is on the wall, in a coat with buttons.'
    : 'There’s an edge on the wall that moves when you don’t.';

export const ROOM_WAITS =
  'El is still looking for the way into the next room. The stones there have waited for a long time, and they’re in no hurry.';
