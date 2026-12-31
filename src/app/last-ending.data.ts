import type { SeatId } from './divinity.data';
import type { EndingId } from './endings.data';
import { journalSheet } from './journal-painting.data';
import type { KeepsakeLook } from './keepsake.data';
import { BURNT_STICK, greatTree, keepsake, youngTree } from './keepsake-props';
import { fence, lodge, smallDream, starless } from './hill-props';
import { templeGood, templeModerate, templeUtopian } from './listening-ending.data';
import { kitchen, lodgeRoom } from './lodge-paintings.data';
import { dot } from './night-scene';
import { Painting } from './painting';
import {
  LOOKS,
  Strokes,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  house,
  lantern,
  line,
  maker,
  mist,
  oval,
  person,
  put,
  sky,
  smallBook,
  stars,
  table,
} from './painting-props';

/*
 * The four endings behind the tenth circle. The First Dream is what the one who woke the world dreamed on
 * the first night, when there was nobody else. How the story goes on depends on how ready the player is,
 * and who is in it on how many gods there are.
 */

const paint = (things: Strokes[], ...lights: Painting['lights'] & {}): Painting => ({
  strokes: flat(things),
  lights,
});

/** The one who woke the world: small, with a blanket round their shoulders. */
const OLD_ONE = {
  coat: '#b9a48a',
  dark: '#7d6a58',
  skin: '#d8b08e',
  hair: '#f1ede6',
  style: 'short' as const,
  long: true,
};

/** The same dream, asleep. */
const sleepingDream = (): Strokes[] => [
  fill('#000', oval(0, 0, 15, 2), 0.35),
  fade('#2c3468', '#0d1024', 'M-14 0C-15-7-8-11 0-11S15-7 14 0z'),
  line('#7f8bd0', 0.7, 'M-12-4C-10-9-5-10.5 0-10.5', 0.7),
  line('#c9d2ff', 0.9, 'M3-4q1.5 1.3 3 0M9-4q1.2 1.3 2.4 0'),
];

/** Where everybody stands on the hill, from the front to the back. */
const HILL = [
  [150, 153],
  [124, 155],
  [98, 152],
  [136, 145],
  [110, 144],
  [84, 143],
  [58, 152],
  [70, 146],
  [46, 146],
];

/** Up on the hill, where the lamps end and the patch without stars begins. */
const gateScene = (people: number, look: KeepsakeLook): Painting =>
  paint(
    [
      sky('#101840', '#4a4f86'),
      stars(46, 21, 70),
      // No stars on this side.
      glow('#05060f', 262, 58, 120, 1, 92),
      glow('#05060f', 286, 66, 90, 1, 80),
      hills(112, 8, 3, '#2b3a4c', '#1a2636'),
      glow('#ffcf80', 70, 104, 110, 0.5, 46),
      put(46, 112, 0.72, lodge()),
      fade('#3d5648', '#131f20', 'M0 122C70 112 190 114 320 124V160H0z'),
      // The fence, and the gate in it.
      line('#2a1f1c', 2.4, 'M172 150V116M206 150V114M254 152V116M290 154V120M318 156V122'),
      line('#4a3728', 2, 'M254 124l66 6M254 138l66 6'),
      line('#6b4e36', 2, 'M174 122l30-1M174 134l30-1M174 146l30-1M174 146l30-24'),
      [
        [206, 113],
        [254, 115],
        [290, 119],
      ].map(([x, y]) => put(x, y, 0.95, lantern())),
      put(228, 149, 1.2, smallDream()),
      // Everybody has come out to look, the ones at the back first.
      HILL.slice(0, people)
        .map(([x, y], n) => put(x, y, 1.2, maker({ arms: n % 2 ? undefined : 'out', shine: 0.4 })))
        .reverse(),
      // The player has the keepsake with them.
      put(171, 151, 1, keepsake(look, 58, { lean: 4 })),
      // Somebody has brought a broom.
      line('#8a6548', 1.5, 'M76 150L82 98'),
      fill('#c9a05a', 'M79 99l7 1 1-13q-5-4-8-1z'),
      grass(0, 320, 160, 9, '#0d1718', 8),
    ],
    { x: 60, y: 62, size: 16 },
    { x: 134, y: 86, size: 12 },
  );

/** The middle of the gateway at night. The player holds the keepsake there until it stands up by itself. */
const planting = (look: KeepsakeLook): Painting =>
  paint(
    [
      sky('#0e1540', '#54508e'),
      stars(60, 33, 84),
      glow('#05060f', 286, 50, 110, 1, 84),
      hills(108, 9, 4, '#2b3458', '#1e2a42'),
      mist(112, '#b9a8e0', 0.25),
      glow('#ffcf80', 62, 92, 90, 0.5, 40),
      put(50, 108, 0.95, lodge()),
      fade('#3d5648', '#101b1c', 'M0 116C80 108 200 112 320 126V160H0z'),
      fence(0, 124, 138, 5, 3),
      fence(236, 320, 140, 2, 4),
      // The gate is open, and everything in it is lit up.
      glow('#ffe6b0', 180, 110, 120, 0.75, 74),
      fade('#7a5a42', '#2a1c17', 'M126 152v-62h8v62zM226 152v-62h8v62z'),
      fill('#fff', 'M132.4 91h1.6v61h-1.6zM226 91h1.6v61H226z', 0.3),
      fade('#8a6548', '#4a3224', 'M126 94l-34 12v44l34-6z'),
      line('#2a1a16', 1.4, 'M126 108l-34 11M126 126l-34 10M126 94l-34 12v44l34-6'),
      put(130, 90, 1.1, lantern()),
      put(230, 90, 1.1, lantern()),
      line('#ffe9b8', 1, oval(180, 148, 34, 6), 0.6),
      line('#ffe9b8', 0.7, oval(180, 148, 50, 9), 0.35),
      put(180, 149, 1, keepsake(look, 104, { shine: 1 })),
      fade('#5a4436', '#2a1e1a', 'M168 151q4-7 12-6t12 6q-12 4-24 0z'),
      put(153, 152, 1.5, maker({ arms: 'out', shine: 0.5 })),
      put(262, 153, 1.1, smallDream()),
      grass(0, 320, 160, 9, '#0b1518', 8),
    ],
    { x: 206, y: 62, size: 13 },
    { x: 164, y: 40, size: 9 },
  );

/**
 * Early in the morning, past the ninth valley. Later that morning the player sits in the grass without
 * boots, and Linnet has the book.
 */
const morning = (look: KeepsakeLook, isBest: boolean, isLater = false): Painting =>
  paint(
    [
      // The best morning goes on until the sun is up. The other one is still before that.
      isBest
        ? [
            sky('#4f86c8', '#ffd9a0'),
            glow('#fff3c8', 214, 84, 150, 1, 80),
            fill('#fffbe6', dot(214, 82, 12)),
          ]
        : [
            sky('#1c2a63', '#f0b18a'),
            stars(120, 47, 88),
            stars(40, 5, 60),
            glow('#ffd9a0', 206, 96, 170, 0.8, 38),
          ],
      hills(92, 12, 2, '#6a6796', '#565a88'),
      mist(98, '#ffe2c4', 0.4),
      hills(104, 9, 5, '#4c6478', '#3a5268'),
      fade('#5f8a72', '#2f5248', 'M0 112C70 100 120 126 190 122s90-16 130-10V160H0z'),
      // The tenth valley, with a river, and smoke from every chimney.
      isBest
        ? [
            line('#cfe0ee', 2.6, 'M204 122c-14 7 20 10 4 18s-30 8-26 20', 0.8),
            [
              [232, 128, 0.42],
              [252, 125, 0.36],
              [272, 131, 0.46],
              [296, 127, 0.4],
              [180, 128, 0.36],
            ].map(([x, y, size]) => [
              put(x, y, size, house('#f0dcb4', '#b5654c')),
              line('#fff', 1.4, `M${x + 4} ${y - 20}q-4-5 0-9t-1-8`, 0.45),
            ]),
          ]
        : [],
      isBest ? [] : firs(214, 318, 124, 13, '#2c4c4a', 6),
      grass(120, 320, 160, 7, '#2c4a40', 3),
      // The hill with the lodge, and the open gate.
      fade('#34503f', '#101c1b', 'M0 108C40 100 90 112 124 140l14 20H0z'),
      glow('#ffcf80', 26, 96, 50, 0.6),
      put(40, 108, 0.62, lodge()),
      line('#2a1f1c', 2, 'M98 150v-26M70 134v-24'),
      line('#6b4e36', 1.8, 'M98 130l22 8M98 144l22 8M98 144l22-6M120 156v-22'),
      put(98, 124, 0.8, lantern()),
      put(70, 110, 0.8, lantern()),
      // What the player planted between the two posts of the gate.
      isBest ? put(112, 152, 1.32, greatTree(look)) : put(110, 152, 1.6, youngTree(look)),
      isLater
        ? [
            // The keepsake is as good as new.
            put(118, 153, 1, keepsake(look, 40, { lean: -10 })),
            put(60, 153, 1.25, maker({ pose: 'sit', shine: 0.7 })),
            // Two boots, side by side.
            [84, 92].map((x) =>
              put(
                x,
                155,
                1,
                fill('#000', oval(1, 0, 5, 1), 0.35),
                fade('#7a5238', '#3a241a', 'M-3-9h4.500v5q4 .5 4 4H-3z'),
              ),
            ),
            put(152, 156, 1.25, person(LOOKS.child, { arm: 'M-3-26q-5 3-9 1' })),
            put(136, 121, 1.1, smallBook()),
          ]
        : put(82, 151, 1.25, maker({ arms: 'out', shine: 0.7 })),
      // They are both on the doorstep, asleep in the first of the sun.
      put(
        40,
        113,
        0.8,
        person({ ...OLD_ONE, coat: '#b5564a', dark: '#7a3440' }, { sit: true }),
        line('#e8b48a', 0.8, 'M-7-8q7 2 15 0M-6-13q6 2 12 0'),
      ),
      put(55, 114, 0.7, sleepingDream()),
    ],
    { x: 150, y: 112, size: 12 },
    { x: 236, y: 100, size: 9 },
  );

/** On the floor beside the stove, with a saucer of milk. */
const BY_THE_STOVE: Strokes[] = [
  glow('#ffc37a', 226, 146, 60, 0.45, 20),
  put(222, 153, 1.15, smallDream()),
  fill('#e9eef6', oval(204, 154, 7, 2)),
  fill('#fff', oval(204, 153.3, 5.5, 1.2)),
];
/** The old maker has come in, and sits down beside it with the blanket. */
const OLD_MAKER: Strokes[] = [
  put(247, 153, 1.1, person(OLD_ONE, { sit: true, arm: 'M-4-20q-6 3-9 6' })),
  put(
    247,
    153,
    1.1,
    fade(
      '#b5564a',
      '#7a3440',
      'M-6-20C-11-14-13-8-12-1l6-1C-6-8-4-13 0-16 4-13 5-10 5-8l4-3C8-16 5-19 3-20z',
    ),
    line('#e8b48a', 0.8, 'M-10-9q3 1 5 0M-11.500-4q3 1 5 0'),
  ),
];
/** Hester, Linnet, Arden and Nell. */
const FRIENDS = [LOOKS.oldWoman, LOOKS.child, LOOKS.firstMaker, LOOKS.sister];
/** These stand where the dream and the old maker sit. */
const IN_THE_WAY: SeatId[] = ['weather', 'shadow'];

/** The player's turn to sit up with the dream. */
const watching = (look: KeepsakeLook): Strokes => [
  put(178, 155, 1.35, maker({ pose: 'sit', shine: 0.5 })),
  put(152, 148, 1, keepsake(look, 58, { lean: 82, shine: 0.7 })),
];

const hall = (
  { people, gods }: LastNight,
  front: Strokes[],
  look: KeepsakeLook,
  list: 'old' | 'covered' = 'old',
  /** Whether the player sits beside the dream, with the keepsake across their knees. */
  isWatching = false,
): Painting => {
  const seats = gods.filter((seat) => !IN_THE_WAY.includes(seat));
  const chairs = CHAIRS - people;
  return lodgeRoom(isWatching ? people - 1 : people, seats, {
    // Nobody is on a chair while somebody else has to stand, unless there are chairs for all four.
    sitting: FRIENDS.slice(0, chairs),
    behind: FRIENDS.slice(chairs),
    front: isWatching ? [...front, watching(look)] : front,
    list,
    look,
    isInUse: isWatching,
  });
};

/** The circle breaks beside the gate, and the dark comes in. */
const broken = (look: KeepsakeLook): Painting =>
  paint(
    [
      sky('#060818', '#23254a'),
      stars(16, 21, 40),
      starless(210, 60, 130),
      fade('#0a0d22', '#04050d', 'M84 126C80 40 130 4 214 2s106 60 106 124z', 0.95),
      line('#6470b8', 1.4, 'M85 122C84 42 132 5 214 3s104 56 106 100', 0.7),
      glow('#aab6ff', 204, 54, 90, 0.35, 46),
      fill('#c9d2ff', oval(178, 54, 11, 8) + oval(230, 53, 11, 8)),
      fill('#0a0d22', oval(174, 57, 4.6, 4.6) + oval(226, 56, 4.6, 4.6)),
      hills(118, 7, 9, '#171c3a', '#20264a'),
      put(44, 114, 0.8, lodge(0)),
      fade('#22332f', '#080f10', 'M0 116C70 108 200 110 320 118V160H0z'),
      // What is left of the circle.
      line('#ffd98a', 1.6, 'M20 152C40 136 90 128 150 127', 0.8),
      line('#ffd98a', 1.2, 'M252 131C290 136 312 144 316 152', 0.4),
      line('#ffe9b8', 1, 'M160 126l6-5M170 130l9 2M244 128l-6-5M236 132l-8 3', 0.7),
      fence(112, 300, 142, 9, 1),
      put(74, 152, 1.3, maker({ back: true, arms: 'both', shine: 0.3 })),
      // It has split from the burnt end to the top.
      put(93, 141, 1, keepsake(look, 78, { lean: 9, shine: 0.8, crack: 'open' })),
      grass(0, 320, 160, 9, '#060b0c', 8),
    ],
    { x: 112, y: 116, size: 10 },
  );

/** Earth runs down from the hills, over the houses. */
const BURIED_PAINTING: Painting = paint(
  [
    sky('#0b0d20', '#3a3450'),
    stars(20, 8, 40),
    hills(70, 20, 3, '#2a2638', '#3a3444'),
    [
      [40, 118, 1],
      [92, 124, 0.9],
      [150, 120, 1.05],
      [214, 126, 0.95],
      [276, 119, 1],
    ].map(([x, y, size]) => put(x, y, size, house('#6a6470', '#4a3f4c'))),
    fade('#5a4a42', '#2a2220', 'M0 92C30 84 60 116 100 112S160 98 190 110 250 122 320 92V160H0z'),
    line('#8a7464', 0.8, 'M8 96q30 4 60 20M300 98q-30 8-60 18M150 106q-20 6-40 9', 0.5),
    mist(108, '#b9a894', 0.25),
    // One light is left.
    glow('#ffd98a', 160, 128, 70, 0.7),
    put(160, 152, 1.35, maker({ arms: 'both', shine: 0.7 })),
    // Hester has the kettle in her hand, and Linnet the book. Nell is beside Arden.
    put(96, 154, 1.1, person(LOOKS.oldWoman, { sit: true, asleep: true })),
    put(
      82,
      155,
      0.9,
      fade('#d99a5a', '#7a4a2c', 'M-6 0C-8-8-4-10 0-10S8-8 6 0zM-5-5l-6-4-1 1 6 6z'),
      line('#3a241c', 1.1, 'M-4-9q4-7 8 0'),
    ),
    put(124, 154, 1.1, person(LOOKS.child, { sit: true, asleep: true })),
    put(124, 151, 1, smallBook()),
    put(196, 154, 1.1, person(LOOKS.firstMaker, { sit: true, asleep: true })),
    put(215, 155, 1.1, person(LOOKS.sister, { sit: true, asleep: true })),
  ],
  { x: 160, y: 100, size: 10 },
);

/** Tables all the way down the hill, and people from every world there has ever been. */
const feast = (look: KeepsakeLook): Painting =>
  paint(
    [
      sky('#2a3478', '#f2a884'),
      stars(60, 47, 60),
      glow('#ffd9a0', 250, 96, 170, 0.8, 38),
      hills(92, 12, 2, '#5f5f92', '#6a6496'),
      mist(98, '#ffe2c4', 0.35),
      put(56, 100, 0.95, lodge()),
      put(116, 116, 1.05, greatTree(look)),
      fade('#4f7a5a', '#1c3430', 'M0 100C60 92 160 108 320 122V160H0z'),
      // The table in the back, and the one in the front.
      [LOOKS.farmer, LOOKS.weaver, LOOKS.smith, LOOKS.boy].map((look, n) =>
        put(140 + n * 34, 122 + n * 2, 0.8, person(look)),
      ),
      put(190, 134, 1.2, table(120)),
      [156, 184, 214, 232].map((x) => glow('#ffd98a', x, 108, 16, 0.7)),
      [LOOKS.oldWoman, null, LOOKS.child, null, LOOKS.sister, null, LOOKS.firstMaker, null].map(
        (look, n) =>
          put(36 + n * 33, 142, 1.05, look ? person(look) : maker({ arms: 'out', shine: 0.35 })),
      ),
      put(150, 160, 1.6, table(168)),
      [50, 104, 150, 200, 252].map((x) => put(x, 122, 0.8, lantern())),
      put(292, 156, 1.05, person({ ...OLD_ONE, coat: '#b5564a', dark: '#7a3440' }, { sit: true })),
      put(310, 156, 0.8, smallDream()),
      grass(0, 320, 160, 7, '#142420', 5),
    ],
    { x: 50, y: 114, size: 12 },
    { x: 150, y: 114, size: 12 },
    { x: 252, y: 114, size: 12 },
  );

/** Who is there on the last night. */
export interface LastNight {
  /** How many gods there are, and the player with them. */
  people: number;
  gods: SeatId[];
  /** One of the gods who has a name, if there is one. */
  name: string;
  /** Whether the whole Listening Temple is standing. No ending needs it, but it adds to three of them. */
  isTempleWhole?: boolean;
  /** Whether the research journal is finished. The best ending asks for it, and has a scene with it. */
  isJournalWhole?: boolean;
}

const CHAIRS = 9;
const NUMBERS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** Who sits at the table. With fewer than nine gods, there are chairs for the others. */
function atTheTable(people: number): string {
  const push =
    'They were pushing with you tonight, with both hands, although none of them is a god.';
  const free = CHAIRS - people;
  if (free <= 0) {
    return `There’s a god on every one of the nine chairs. Hester, Linnet, Arden and Nell are standing behind you, because they refused to stay at home. ${push}`;
  }
  const seats =
    free >= 4
      ? 'There’s a chair for each of them.'
      : free === 1
        ? 'They take turns with the last chair.'
        : `They take turns with the last ${NUMBERS[free]} chairs.`;
  return `There are nine chairs, and only ${NUMBERS[people]} of you. So Hester, Linnet, Arden and Nell have come up the hill as well. ${push} ${seats}`;
}

export interface EndingPart {
  text: string;
  painting: Painting;
}

/** What happens when the circle breaks. Nothing of it lasts. */
const disaster = (_: LastNight, look = BURNT_STICK): EndingPart[] => {
  const brokenCircle = broken(look);
  const eveningBefore = kitchen(true, look);
  return [
    {
      text: 'You can’t hold it. You feel that as soon as the circle closes. For a moment there’s a line of light all the way round the hill, and then it breaks, right beside the gate. {Keepsake} splits in your hands, from the burnt end to the top.',
      painting: brokenCircle,
    },
    {
      text: 'The First Dream comes in through the gap. It doesn’t attack anybody. It’s just very big and very cold, and people fall asleep wherever it goes. The lamps on the fence go out one after another.',
      painting: brokenCircle,
    },
    {
      text: 'Down in the valleys it gets quiet. Hester has fallen asleep with the kettle in her hand. Linnet is asleep over your book. Nell is asleep again, and this time Arden is sleeping beside her.',
      painting: BURIED_PAINTING,
    },
    {
      text: 'Then earth starts to run down from the hills, as softly as flour. You know what comes next, because you’ve dug up the valleys it happened to. One day there’ll be grass on top of all this, and nobody will know there was ever anyone here.',
      painting: BURIED_PAINTING,
    },
    {
      text: 'You’re the last one awake, and you’re very tired. You hold up what’s left of the world all by yourself, just as the old maker did. You manage it for one night. The patch without stars comes right down over the hill, for the last lamp. You shout at it, and you might as well be shouting at the winter. It isn’t angry with you. That’s the worst thing about it. It doesn’t care if you’re there or not, and it’s so heavy.',
      painting: BURIED_PAINTING,
    },
    {
      text: 'Some time before morning the other gods find each other in the dark, and they do the only thing they can think of. They take hold of the evening, all of them together, and pull it back.',
      painting: BURIED_PAINTING,
    },
    {
      text: 'You’re sitting at home with your head on the kitchen table. It’s the evening before. The lamp is burning and there’s a light in the lodge. {Keepsake} is leaning against the end of the table. It’s whole again, but there’s a thin gold line where the crack was.',
      painting: eveningBefore,
    },
    {
      text: 'In the margin of your book there’s a new note, in your own handwriting. “Not yet,” it says. “And not without us.”',
      painting: eveningBefore,
    },
  ];
};

/** What the First Dream is, and how it comes in. The three endings after the gate share this. */
const openGate = (night: LastNight, look: KeepsakeLook): EndingPart[] => {
  const { people, name } = night;
  const hill = gateScene(people, look);
  const alone = hall(night, BY_THE_STOVE, look);
  const together = hall(night, [...BY_THE_STOVE, ...OLD_MAKER], look);
  return [
    {
      text: `The First Dream is standing in the grass outside the gate, and it’s shivering. It’s quite small now. “Is that all it was?” asks ${name || 'another you'}, holding up a lamp. The whole pantheon has come out of the lodge to look at it.`,
      painting: hill,
    },
    {
      text: 'You crouch down in front of it. It’s the oldest dream there is. The maker who first woke the world had it on their very first night, before there were any other people. They fell asleep for a minute, and dreamed they would always be alone, and that nobody would ever come.',
      painting: hill,
    },
    {
      text: 'They were ashamed of it and never told anyone. They drew nine circles to shut it out, and that was what woke the world. But you’ve read the list in the lodge, and it was the same in every world on it. Each of them began with one maker alone in the dark, and each of those makers had this dream on the first night. Whenever a god grew tired, it pushed a little harder, and in the end it always got in.',
      painting: hill,
    },
    {
      text: 'You ask the dream why it did that. It hasn’t talked to anybody for a very long time, and it takes a while to find the words. It could hear voices in here, it says. It didn’t want to break anything. It was lonely, and it wanted to know who was inside.',
      painting: hill,
    },
    {
      text: 'There’s one thing you still don’t understand. If the dream only wanted company, then what put out the stars, and covered up eight valleys? The dream presses itself against your legs and looks up, at the patch of sky without any stars. “Not me,” it says. “That. I’ve been out here with it the whole time.” Nobody moves. It’s so large that you can’t see where it ends.',
      painting: hill,
    },
    {
      text: 'So that’s what has been there at the end of every world. You ask the dream what it wants. “The light,” says the dream. “It takes all of it, and then it goes on to the next one. I don’t know what it’s for. I called out to it once. Perhaps it heard me. It didn’t make any difference.” You think of the earth in the trench, as fine as flour, and of all those straight beds. Nobody ever tucked them in. That was only what was left over.',
      painting: hill,
    },
    {
      text: 'You can’t hurt something like that, and you can’t ask it to stop. But you can stop being the last light. When the dark comes down over the fence, all of you hold on to your lamps. If one goes out, whoever is standing next to it lights it again. It pulls, and you hold on until your arms shake. Then it lifts off the hill and goes back up, without a single one of them. It doesn’t seem to care. You do.',
      painting: hill,
    },
    {
      text: 'So you open the gate, and hold out your hand to the First Dream. It follows you up the path to the lodge and stops on the doormat, because the room is full of people, and all of them are looking at it. One of you gets up, puts down a saucer of milk beside the stove, and pats the floor.',
      painting: alone,
    },
    { text: atTheTable(people), painting: alone },
    {
      text: 'Then the door opens again. It’s the old maker, with your blanket still round their shoulders. They’ve been asleep since the Waking. “I must have dropped off,” they say. Then they see who is beside the stove, and for a while nobody speaks.',
      painting: together,
    },
    {
      text: 'The old maker sits down on the floor next to the dream, which takes them some time, and puts half of the blanket round it. “Look,” they say. They point at everybody in the room, one after another, and then through the window at the lamps in the valleys. “You were wrong. They came. It took a long time, but they came.”',
      painting: together,
    },
  ];
};

const moderate = (night: LastNight, look = BURNT_STICK): EndingPart[] => {
  const room = hall(night, [...BY_THE_STOVE, ...OLD_MAKER], look);
  const later = hall(night, [...BY_THE_STOVE, ...OLD_MAKER], look, 'covered');
  const watch = hall(night, [...BY_THE_STOVE, ...OLD_MAKER], look, 'covered', true);
  return [
    ...openGate(night, look),
    {
      text: 'The two pages in the middle of your book are blank now, because nobody will need the ritual again. The world won’t end. But it isn’t healed yet either. The dream still wakes up at night and forgets where it is. When that happens the lamps in all the valleys go dim, and the dark patch in the northern sky is as black as it ever was. Whatever is up there will come down again tomorrow, and somebody will have to hold it off.',
      painting: room,
    },
    {
      text: 'So you write a list and pin it to the wall, over the old one. Every night another one of you will sit up with the dream, and keep the lamps lit. It’ll be a long watch, and there may never be a last night. But nobody will have to do it alone, and whoever’s turn it is will hold {keepsake}. The dream likes the light of it.',
      painting: later,
    },
    ...(night.isTempleWhole ? [templeModerate(look)] : []),
    {
      text: 'The first turn is yours. You put the kettle on, sit down beside the stove with {keepsake} across your knees, and tell the dream a story, about a maker who drew a circle on the floor with a burnt stick. “And what happened then?” it asks. “Then somebody came,” you say.',
      painting: watch,
    },
  ];
};

/** The keepsake takes the place of the gods in the two best endings, which share this and the morning after. */
const letGo = (look: KeepsakeLook, painting: Painting): EndingPart[] => [
  {
    text: 'Late in the evening you take {keepsake} down to the gate. The dream needs to come and go, so the gate has to stay open. But then something else has to hold up the world. You think of the first lines of the Myth: what the maker made stayed made. You’ve worked on this one thing in every book, and there’s something of all of you in it.',
    painting: planting(look),
  },
  {
    text: 'You push the burnt end into the ground, right in the middle of the gateway, and hold it until it stands up by itself. Then you go back in, because somebody has cut the bread.',
    painting: planting(look),
  },
  {
    text: 'In the morning the two of them are asleep side by side on the doorstep. The empty patch of sky outside the gate is full of stars, and they’re only just fading. What was in front of them has gone back to where it came from. It did come down again in the night, while you were asleep at the table. But there’s still a lamp in every window in the nine valleys, and a good many people down there haven’t been to bed. Outside the fence the grass is grey and flat, right up to the gate, and there it stops, in a straight line. It’ll try again. It won’t care who’s here. But it didn’t get in, and nobody got heavy.',
    painting,
  },
  {
    text: 'It takes you a while to notice what’s different. Your shoulders don’t hurt. None of you gods had slept since your eighth circles. Last night all of you did, and you let go of the world, every one of you. It has stayed exactly where it was.',
    painting,
  },
  {
    text: 'You go down to the gate to see why. {Keepsake} has taken root. There are green leaves on it, and when you put your hand on the wood you can feel how far down it goes, below all nine valleys and the first workshop. It’s holding up everything. It won’t get tired as a god does, however hard anything pulls at it. As long as there are people here who’ll light a lamp, this world never has to fall asleep. The cycle is over.',
    painting,
  },
];

const good = (night: LastNight, look = BURNT_STICK): EndingPart[] => {
  const painting = morning(look, false);
  return [
    ...openGate(night, look),
    ...letGo(look, painting),
    ...(night.isTempleWhole ? templeGood() : []),
    {
      text: 'The two pages in the middle of your book are blank. Nobody will have to find it at the bottom of a crate again, and nobody will have to be the next god. There’s a new list on the wall of the lodge, for who keeps the lamps at night. It’s a long one, because the whole valley wanted to be on it. People can get on with their own lives now, and so can you.',
      painting,
    },
    {
      text: 'You sit down on the grass and take your boots off. There’s a whole day ahead of you, and it isn’t your turn with the lamps until Thursday. Linnet picks up the book, turns it over and looks at the back. “If nobody needs this,” she says, “can I have it?”',
      painting: morning(look, false, true),
    },
  ];
};

/**
 * Everybody who ever met the dark adds what they saw of it. It's still only a small piece, and nobody
 * finds out what the light is for.
 */
const wholeSheet = (): EndingPart[] => {
  const painting = journalSheet(true);
  return [
    {
      text: 'Your research journal is lying on the last table, with the big sheet of paper folded up inside it. A man from the second world opens it out to see what it is, and he goes very quiet. Then he asks if you’ve got a pencil. “We had a lighthouse,” he says. “On the last night, the light still reached the third step.” He looks for the right place, and puts in one dot. When he turns round, there’s a queue.',
      painting,
    },
    {
      text: 'It takes all evening. There’s somebody here from every world that went dark, and each of them saw one small piece of it. When you get the sheet back, the edge on it is as long as your hand. It bends, and then it bends the other way. “It’s a wing,” says somebody. “It’s a hem,” says somebody else. The old maker holds it up to the lamp. “I had my back to it the whole time,” they say. “I’m glad that one of us looked.”',
      painting,
    },
    {
      text: 'It isn’t a picture of anything yet. You’d need a great many more worlds to finish it, and you hope that nobody ever has them. Not one person at these tables can tell you what it wanted the light for, or if it knew that they were there. But all of them are sitting in the light now, and passing the bread. One of the legs of the last table is too short. You fold up the sheet, and put it under there.',
      painting,
    },
  ];
};

const utopian = (night: LastNight, look = BURNT_STICK): EndingPart[] => {
  const painting = morning(look, true);
  const tables = feast(look);
  return [
    ...openGate(night, look),
    ...letGo(look, morning(look, false)),
    {
      text: 'It doesn’t stop growing, either. By the time the sun is up, its leaves have turned violet. It’s a mythwood tree, and the greatest one there has ever been. The lodge would fit under its lowest branch. Mythwood grows when people tell the Myth, and they’ve told it in every world there was. All of that is in this tree now, and it’s giving it back to the valleys.',
      painting,
    },
    {
      text: 'You look out from under the branches, and there’s a tenth valley that wasn’t there yesterday. It has a river running through it. There are houses along the river, hundreds of them, in every style you’ve ever dug up, and smoke is rising from all the chimneys.',
      painting,
    },
    {
      text: 'You take the old list down from the wall of the lodge, the one with the gods of all the worlds before this one. When you come out with it, people are walking up the path from the tenth valley. They look as if they’ve had a very long sleep. The first of them stops in front of you and tells you their name. It’s the name at the top of the list.',
      painting,
    },
    {
      text: 'Everybody is there, from every world that ever fell asleep. They’ve lost everything, they think, and then you start to bring out the boxes. You’ve looked after it all for them: their pots and their combs, their stories, their recipes and their seeds. You’ve even kept the notes they left for each other. Somebody plants the first of the seeds under the great tree, and it comes up while you’re watching.',
      painting: tables,
    },
    {
      text: 'By the evening there are tables all the way down the hill. There still aren’t enough chairs, so people sit on the grass. The First Dream goes from one table to the next, and at every one of them somebody moves up a little to make room.',
      painting: tables,
    },
    {
      text: 'Hester has carried one lamp out past the last table, to the north side of the hill, where nobody is sitting. She lays a place beside it. “That’s for whoever’s turn it is,” she says. “It’ll be back, and it won’t care that we’re having our supper. So somebody ought to sit here who does.” Then she sits down there herself, with a bowl of soup. The flame leans over to the north. She moves the lamp a little closer, and it stands up straight again.',
      painting: tables,
    },
    ...(night.isJournalWhole ? wholeSheet() : []),
    ...(night.isTempleWhole ? templeUtopian(look) : []),
    {
      text: 'One twig on the tree has a knot in it that you know very well. You break it off and burn the end of it on the stove. The lodge can send things back to an earlier day, as it does with your book. So you send the stick back as far as you can, to a dark room before the first morning, where somebody is all alone and has nothing to draw with.',
      painting: tables,
    },
    {
      text: 'When you sit down again, the old maker is looking at your hands, which are black with soot. “There was a stick on the floor,” they say slowly. “When I woke up from that dream. I drew the first circle with it, and I never knew where it had come from.” They start to laugh. “So it was you. I thought that nobody would ever come, and somebody had already been.” They tell you they left it on the floor when they’d finished, in case anybody else needed it. That’s the stick that was buried under your trench. But the one you drew your own first circle with came out of your firewood basket. So you go down to the tree again, and break off one more twig.',
      painting: tables,
    },
    {
      text: '“Who’s in charge here?” asks a woman from the oldest world of all. You look at the other gods, and they look at you. “Nobody,” says Nell with her mouth full. “Have some bread. It’s risen.” Beside her, Linnet has found your book. The pages in the middle are blank, and she’s asking everybody for a pencil.',
      painting: tables,
    },
  ];
};

/** What the player reads, one part at a time, with the painting that belongs to it. */
export const LAST_ENDINGS: Record<
  EndingId,
  (night: LastNight, look?: KeepsakeLook) => EndingPart[]
> = {
  disaster,
  moderate,
  good,
  utopian,
};
/** What the last button says. */
export const LAST_WORDS: Record<EndingId, string> = {
  disaster: 'Try again another day',
  moderate: 'Stay up with it',
  good: 'Give her the book',
  utopian: 'Find her a pencil',
};
