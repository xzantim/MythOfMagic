import { smallDream } from './hill-props';
import type { KeepsakeLook } from './keepsake.data';
import { greatTree, keepsake } from './keepsake-props';
import { el, temple } from './listening-props';
import { dot } from './night-scene';
import { Light, Painting } from './painting';
import {
  LOOKS,
  Look,
  Strokes,
  fade,
  fill,
  flat,
  glow,
  grass,
  hills,
  lantern,
  line,
  maker,
  mist,
  oval,
  person,
  put,
  room,
  round,
  sky,
  stars,
  table,
  tilt,
} from './painting-props';

/*
 * What the endings add once the whole Listening Temple is standing. Without it, every ending is just as
 * it was. The parts have the same shape as those in last-ending.data.ts, which puts them in their place.
 */

interface TemplePart {
  text: string;
  painting: Painting;
}

/** Where the other worlds are in the sky, each a lamp that somebody has lit. */
const WORLDS = Array.from({ length: 90 }, (_, n) => {
  // These steps never fall into rows, and no two worlds end up in the same place.
  const across = (n * 0.6180339887) % 1;
  const up = (n * 0.7548776662) % 1;
  return [round(5 + across * 310), round(4 + up * up * 86)];
}).filter(([x, y]) => x < 184 || (x > 268 && y < 60) || y < 9);

interface NightOptions {
  /** How many other worlds have a light on. */
  worlds?: number;
  /** The two very large stars that are looking down. */
  eyes?: 'open' | 'closing';
  front: Strokes[];
}

/** The evening under the great tree, with the lamp of the Temple over everything. */
const lampNight = (look: KeepsakeLook, { worlds = 0, eyes, front }: NightOptions): Painting => {
  const lit = WORLDS.slice(0, worlds);
  const blinking: Light[] = lit
    .filter((_, n) => n % 7 === 0)
    .map(([x, y]) => ({ x, y, size: 11, isFixed: true }));
  return {
    strokes: flat([
      sky('#0b1238', '#6a5a92'),
      stars(26, 33, 84),
      lit.flatMap(([x, y], n) => [
        glow('#ffd98a', x, y, 9, 0.5),
        fill('#fff3cf', dot(x, y, n % 5 ? 0.9 : 1.4)),
      ]),
      eyes === 'open'
        ? [104, 138].flatMap((x) => [
            glow('#c9d8ff', x, 30, 46, 0.7),
            fill('#fff', `M${x - 9} 30q9-1.500 9-9 0 7.500 9 9-9 1.500-9 9 0-7.500-9-9z`),
            fill('#fff', dot(x, 30, 3)),
          ])
        : [],
      eyes === 'closing'
        ? [104, 138].flatMap((x) => [
            glow('#c9d8ff', x, 30, 40, 0.45),
            line('#fff', 1.6, `M${x - 7} 29q7 5 14 0`),
          ])
        : [],
      hills(100, 12, 2, '#343a68', '#2c3158'),
      mist(106, '#ffd9b0', 0.25),
      fade('#33435c', '#1c2740', 'M130 128Q190 106 232 108t88 14v38H130z'),
      put(232, 112, 0.82, temple()),
      put(44, 122, 0.86, greatTree(look)),
      fade('#3d5f58', '#132825', 'M0 122Q90 112 170 124t150 4v32H0z'),
      front,
      grass(0, 320, 161, 7, '#0e1b1c', 5),
    ]),
    lights: [{ x: 232, y: 24, size: 44, isFixed: true }, ...blinking],
  };
};

/** Some of the people at the long table. */
const supper = (): Strokes[] => [
  [LOOKS.oldWoman, LOOKS.farmer, LOOKS.child, LOOKS.sister, LOOKS.firstMaker, LOOKS.smith].map(
    (each, n) => put(52 + n * 30, 146, 1, person(each)),
  ),
  put(126, 161, 1.4, table(150)),
  [66, 112, 158, 196].map((x) => put(x, 128, 0.7, lantern())),
];

/** The dream has climbed onto a bench, so that it can see. */
const onABench = (): Strokes[] => [
  fade('#8a5b38', '#4a2f20', 'M226 143h50v4h-50zM231 147h4v10h-4zM267 147h4v10h-4z'),
  put(251, 143, 1.15, smallDream()),
  put(296, 157, 1.2, maker({ arms: 'out', shine: 0.5 })),
];

/** The friends whom El left in the room downstairs, in the long coats of another world. */
const COATS = ['#7a4a4a', '#4a6a5c', '#6a5a8a', '#8a6a42', '#3f6478', '#75506a'];
const HAIRS = ['#e9e4dc', '#3a241c', '#8f3f2a', '#c98a3c', '#1d1516', '#9a948e'];
const SKINS = ['#e0b08c', '#a8714e', '#d9a886', '#7a4d36', '#e2b893', '#c98f68'];
const friend = (n: number): Look => ({
  coat: COATS[n % COATS.length],
  dark: '#2a2a3c',
  skin: SKINS[(n * 5) % SKINS.length],
  hair: HAIRS[(n * 7) % HAIRS.length],
  style: (['short', 'bun', 'long', 'cap'] as const)[n % 4],
  isInCoat: true,
  long: true,
});
/** All thirty-nine, coming up the path from the back to the front. */
const FRIENDS = Array.from({ length: 39 }, (_, n) => {
  const row = Math.floor(n / 13);
  const size = 0.62 + row * 0.16;
  return put(
    round(14 + (n % 13) * (12 + row * 1.6) + (row % 2) * 6),
    round(135 + row * 10),
    size,
    person(friend(n)),
  );
});

/** She's standing with her back to them, and doesn't dare to turn round. */
const arrival = (look: KeepsakeLook): Painting =>
  lampNight(look, {
    worlds: 70,
    front: [
      FRIENDS,
      glow('#ffd98a', 262, 140, 70, 0.4),
      put(258, 158, 1.45, el()),
      put(296, 159, 1.3, maker({ arms: 'out', shine: 0.5 })),
    ],
  });

/** The wall inside the gate, with a coat on every hook. There is one hook more than there used to be. */
const hooks = (): Painting => {
  const coat = (n: number): Strokes => {
    const row = Math.floor(n / 14);
    const [x, y] = [18 + (n % 14) * 21.8, 34 + row * 42];
    const hook = line('#2a2430', 1.4, 'M0-7v4q0 3 3 2');
    // The last one is still free, and a little crooked.
    if (n === 40) return put(round(x), y, 1.5, tilt(16, hook));
    const colour = n === 39 ? '#4a5c7c' : COATS[(n * 5) % COATS.length];
    return put(
      round(x),
      y,
      1,
      hook,
      fade(colour, '#1f2030', 'M-3-4Q0-6 3-4L7 0 6 9 5 7 6.500 26q-6.500 2-13 0L-5 7-6 9-7 0z'),
      line('#fff', 0.5, 'M-3-4L-7 0-6 9', 0.35),
      line('#000', 0.5, 'M0-4v30', 0.35),
    );
  };
  return {
    strokes: flat([
      fade('#7b7690', '#433f58', 'M0 0H320V160H0z'),
      line(
        '#2c2840',
        0.7,
        'M0 24h320M0 66h320M0 108h320M40 0v24M120 0v24M200 0v24M280 0v24M80 24v42M160 24v42M240 24v42M40 66v42M120 66v42M200 66v42M280 66v42',
        0.35,
      ),
      [27, 69, 111].map((y) => fade('#6b4a36', '#3a271f', `M6 ${y}h308v4H6z`)),
      Array.from({ length: 41 }, (_, n) => coat(n)),
      glow('#ffcf80', 296, 92, 190, 0.5),
      put(299, 108, 1.1, lantern()),
      fade('#5a4a44', '#2a2228', 'M0 148H320V160H0z'),
    ]),
    lights: [{ x: 299, y: 103, size: 50, isFixed: true }],
  };
};

/**
 * The best ending, after the tables on the hill. Nothing here is needed for it: it's what becomes of the
 * one outside, of the other worlds, and of El.
 */
export const templeUtopian = (look: KeepsakeLook): TemplePart[] => {
  const night = lampNight(look, {
    front: [supper(), put(292, 157, 1.15, maker({ arms: 'out', shine: 0.4 }))],
  });
  const answers = lampNight(look, {
    worlds: 70,
    front: [
      supper(),
      glow('#ffd98a', 268, 138, 60, 0.35),
      put(262, 157, 1.3, el()),
      put(294, 158, 1.2, maker({ arms: 'out', shine: 0.5 })),
    ],
  });
  const friends = arrival(look);
  return [
    {
      text: 'It’s nearly dark when a bell rings on the other hill, and everybody looks up. The Listening Temple stands over the valleys with a light in every one of its windows, and now the great lamp at the top comes on. People who have slept for a thousand years put down their spoons. In all the worlds that they come from, nobody ever built anything like it.',
      painting: night,
    },
    {
      text: '“It wants to know if it’s allowed to look,” says the First Dream. It has climbed onto a bench so that it can see over the hedge. “The one outside. It’s a friend of mine. I think I’m a bit of it. It’s been standing by your big window all this time, and it didn’t like to ask.” You say that of course it is, and what would it like to look at? The dream listens for a moment. “This,” it says.',
      painting: lampNight(look, { eyes: 'open', front: [onABench(), supper()] }),
    },
    {
      text: 'So nobody stands up straight or makes a speech. People pass the butter. A woman called Una puts down a bowl of broth in front of a shepherd and his boy, and this time she sits down with them. High up in the dark, two very large stars close slowly, both at once, and open again. Nobody falls asleep, apart from Wilf, who does it on purpose.',
      painting: lampNight(look, { eyes: 'closing', front: [supper(), onABench()] }),
    },
    {
      text: 'Then the others come on. There’s one light beyond the tenth valley, and then twenty, and then more than you can count. “I’ve never seen so many,” says El. She’s standing at the edge of the lamplight in her long coat. “They were all going out. They can feel it too. It’s stopped leaning.” One after another they blink at the Temple, and the Temple blinks back. It takes half the night, because nobody wants to leave anybody out.',
      painting: answers,
    },
    {
      text: 'You ask her which of them is hers. “It isn’t up there,” she says. “It went out a long time ago.” Behind her, people are still coming up the path from the tenth valley. There are thirty-nine of them in this group, all in long coats, and they’ve stopped to stare at the Temple. “She’s put the window in,” says one of them. “I told her that it needed a window.”',
      painting: friends,
    },
    {
      text: 'El doesn’t turn round. You don’t think that she dares to. “Elspeth,” says an old man, and you see the rest of her name arrive in her face. “We’ve been asleep. Did anybody come?” She looks at you, and at the tables, and at all the lights in the sky. “Yes,” she says. “Everybody did.”',
      painting: friends,
    },
    {
      text: 'Later that night you walk past the gate of the Temple. There are forty hooks inside it, and for the first time there’s a coat on every one. Somebody has put up one more beside them, a little crooked, so that there’s still a place for yours.',
      painting: hooks(),
    },
  ];
};

/** Above the clouds, early in the morning, with the great lamp still on. */
const aboveTheClouds = (isLeaving: boolean): Painting => ({
  strokes: flat([
    sky('#22346e', '#f2b48e'),
    stars(70, 47, 70),
    [
      [40, 22],
      [84, 44],
      [262, 18],
      [292, 50],
      [228, 40],
    ].map(([x, y]) => [glow('#ffd98a', x, y, 12, 0.7), fill('#fff3cf', dot(x, y, 1.5))]),
    glow('#ffd9a0', 60, 112, 190, 0.6, 40),
    hills(118, 9, 6, '#7a7aa6', '#8f88ac'),
    put(166, 132, 0.98, temple()),
    [
      [30, 128, 60],
      [96, 134, 54],
      [240, 134, 64],
      [300, 127, 52],
    ].map(([x, y, w]) => fade('#fff1e0', '#c9b4c4', oval(x, y, w, 9), 0.85)),
    fade('#5a7a6a', '#1f3630', 'M0 142q90-10 170-4t150-2v24H0z'),
    isLeaving
      ? [
          // A bag, a lamp, and the way down.
          put(236, 156, 1.35, el({ arm: 'M4-26q7 3 10 7' })),
          put(256, 133, 0.7, lantern()),
          put(
            221,
            157,
            1,
            fade('#8a5b38', '#4a2f20', 'M-7-9h14l1.500 9h-17z'),
            line('#4a2f20', 1.2, 'M-4-9q4-7 8 0'),
          ),
          put(90, 156, 1.3, maker({ arms: 'up', shine: 0.6 })),
        ]
      : [put(92, 156, 1.3, maker({ arms: 'up', shine: 0.6 })), put(124, 156, 1.3, el())],
    grass(0, 320, 161, 7, '#16282a', 6),
  ]),
  lights: [
    { x: 166, y: 27, size: 40, isFixed: true },
    { x: 84, y: 44, size: 12, isFixed: true },
  ],
});

/** The good ending, on the morning after. Her people don't come back here, so she goes to look for them. */
export const templeGood = (): TemplePart[] => [
  {
    text: 'The great lamp has been on all night, above the clouds, at the top of the Temple. The new stars are fading. “A few of those are lamps,” says El, who has come down to look at the tree. “They’ve seen that somebody’s still up.” You wave. It’s a silly thing to do. One of them goes out, and comes on again.',
    painting: aboveTheClouds(false),
  },
  {
    text: 'You ask her if one of them is hers. She shakes her head. “But somebody might know the way,” she says. She’s packed a bag, and she’s taken a reading lamp from the Almanac Room. She’s going to leave by the fifth door, and look in at every light there is. This time, she says, she’s going to knock.',
    painting: aboveTheClouds(true),
  },
];

/** The one with the long watch. */
export const templeModerate = (look: KeepsakeLook): TemplePart => ({
  text: 'On bad nights, El sits up with the dream as well. She brings a lamp, puts it in the window, and tells the dark outside what’s going on in here. That doesn’t cure anything. But it leans a little less when somebody talks to it, and on some nights another world answers.',
  painting: {
    strokes: flat([
      room(236, '#574058'),
      put(236, 82, 0.9, lantern()),
      glow('#ffd98a', 236, 80, 120, 0.6),
      fill('#000', oval(120, 152, 60, 5), 0.25),
      put(110, 151, 1.35, smallDream()),
      put(176, 153, 1.5, el({ sit: true, arm: 'M4-14q7-1 10-6' })),
      put(66, 152, 1, keepsake(look, 70, { lean: -8, shine: 0.6 })),
    ]),
    lights: [{ x: 236, y: 78, size: 50, isFixed: true }],
  },
});
