import { dot } from './night-scene';
import { Painting } from './painting';
import {
  Strokes,
  candle,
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
  room,
  sky,
  stars,
  table,
} from './painting-props';

/*
 * The third ending, behind the tenth circle. The First Dream is what the one who woke the world
 * dreamed on the first night, when there was nobody else.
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

/** The First Dream, once it's no taller than a knee. */
const smallDream = (): Strokes[] => [
  fill('#000', oval(0, 0, 11, 2), 0.35),
  fade('#2c3468', '#0d1024', 'M-10 0C-12-9-8-18 0-18S12-9 10 0L7-1.5 4 0 1-1.5-2 0-5-1.5-8 0z'),
  line('#7f8bd0', 0.7, 'M-9.5-4C-10-12-6-17.5 0-17.5', 0.7),
  fill('#c9d2ff', oval(-3.6, -10, 1.9, 1.5) + oval(3.6, -10, 1.9, 1.5)),
  fill('#0d1024', dot(-3.3, -10, 0.8) + dot(3.9, -10, 0.8)),
];
/** The same dream, asleep. */
const sleepingDream = (): Strokes[] => [
  fill('#000', oval(0, 0, 15, 2), 0.35),
  fade('#2c3468', '#0d1024', 'M-14 0C-15-7-8-11 0-11S15-7 14 0z'),
  line('#7f8bd0', 0.7, 'M-12-4C-10-9-5-10.5 0-10.5', 0.7),
  line('#c9d2ff', 0.9, 'M3-4q1.5 1.3 3 0M9-4q1.2 1.3 2.4 0'),
];

/** Up on the hill, where the lamps end and the patch without stars begins. */
const GATE_PAINTING: Painting = paint(
  [
    sky('#101840', '#4a4f86'),
    stars(46, 21, 70),
    // No stars on this side.
    glow('#05060f', 262, 58, 120, 1, 92),
    glow('#05060f', 286, 66, 90, 1, 80),
    hills(112, 8, 3, '#2b3a4c', '#1a2636'),
    glow('#ffcf80', 70, 104, 110, 0.5, 46),
    put(38, 108, 1.5, house('#6a5140', '#3a2b33', '#ffd98a')),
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
    put(150, 152, 1.3, maker({ arms: 'out', shine: 0.5 })),
    put(118, 154, 1.25, maker({ shine: 0.4 })),
    put(92, 151, 1.2, maker({ arms: 'out', shine: 0.4 })),
    put(166, 122, 0.9, lantern()),
    // Somebody has brought a broom.
    line('#8a6548', 1.5, 'M76 150L82 98'),
    fill('#c9a05a', 'M79 99l7 1 1-13q-5-4-8-1z'),
    grass(0, 320, 160, 9, '#0d1718', 8),
  ],
  { x: 60, y: 62, size: 16 },
  { x: 134, y: 86, size: 12 },
);

const cup = (colour: string): Strokes =>
  fade(colour, '#46536a', 'M-3-5h6c0 4-1 5-2 5h-2c-1 0-2-1-2-5z');

/** The lodge, with somebody on every chair and something small beside the stove. */
const LODGE_PAINTING: Painting = paint(
  [
    room(228, '#6a4632'),
    glow('#ffb765', 282, 118, 110, 0.6, 70),
    // The stove.
    fill('#15161c', 'M272 0h8v84h-8z'),
    fade('#3b4250', '#14161d', 'M252 84h48v46h-48z'),
    fill('#565f70', 'M249 81h54v5h-54z'),
    fill('#ff9d3f', 'M262 98h28v18h-28z'),
    fill('#ffe08a', 'M266 116c0-8 6-7 8-14 4 6 10 7 9 14z'),
    line('#14161d', 1.6, 'M269 98v18M276 98v18M283 98v18'),
    fill('#14161d', 'M255 130h5v5h-5zM292 130h5v5h-5z'),
    // The table, with all of them round it.
    [34, 64, 94, 124, 154].map((x, n) =>
      put(x, 122 - (n % 2) * 2, 1.15, maker({ arms: n % 2 ? 'out' : undefined, shine: 0.35 })),
    ),
    glow('#ffc977', 94, 92, 100, 0.5, 40),
    put(94, 144, 1.7, table(100)),
    [24, 52, 112, 142, 166].map((x, n) =>
      put(x, 100, 1.1, cup(['#7f9cd0', '#c9574a', '#8fbf6a', '#d9a04a', '#b48ad0'][n])),
    ),
    put(82, 100, 0.95, candle()),
    // On the floor beside the stove.
    glow('#ffc37a', 236, 146, 60, 0.45, 20),
    put(232, 150, 1.25, smallDream()),
    fill('#e9eef6', oval(212, 151, 7, 2)),
    fill('#fff', oval(212, 150.3, 5.5, 1.2)),
    put(196, 146, 1.15, person(OLD_ONE, { arm: 'M4-26q6 4 9 9' })),
    // The blanket.
    put(
      196,
      146,
      1.15,
      fade(
        '#b5564a',
        '#7a3440',
        'M-6-31C-11-24-13-8-12-1l6-1C-6-12-4-22 0-27 4-24 5-20 5-16l4-3C8-26 5-30 3-31z',
      ),
      line('#e8b48a', 0.8, 'M-10-16q3 1 5 0M-11.5-8q3 1 5 0'),
    ),
  ],
  { x: 82, y: 78, size: 18 },
);

/** Early in the morning, past the ninth valley. */
const VALLEY_PAINTING: Painting = paint(
  [
    sky('#1c2a63', '#f0b18a'),
    stars(120, 47, 88),
    stars(40, 5, 60),
    glow('#ffd9a0', 206, 96, 170, 0.8, 38),
    hills(92, 12, 2, '#6a6796', '#565a88'),
    mist(98, '#ffe2c4', 0.4),
    hills(104, 9, 5, '#4c6478', '#3a5268'),
    // The new valley, with a river and nobody in it.
    fade('#5f8a72', '#2f5248', 'M0 112C70 100 120 126 190 122s90-16 130-10V160H0z'),
    line('#cfe0ee', 2.6, 'M204 122c-14 7 20 10 4 18s-30 8-26 20', 0.8),
    firs(214, 318, 124, 13, '#2c4c4a', 6),
    grass(120, 320, 160, 7, '#2c4a40', 3),
    // The hill with the lodge, and the open gate.
    fade('#34503f', '#101c1b', 'M0 108C40 100 90 112 124 140l14 20H0z'),
    glow('#ffcf80', 26, 96, 50, 0.6),
    put(26, 107, 1.2, house('#7a5a44', '#43303a', '#ffd98a', true)),
    line('#2a1f1c', 2, 'M98 150v-26M70 134v-24'),
    line('#6b4e36', 1.8, 'M98 130l22 8M98 144l22 8M98 144l22-6M120 156v-22'),
    put(98, 124, 0.8, lantern()),
    put(70, 110, 0.8, lantern()),
    put(82, 151, 1.25, maker({ arms: 'out', shine: 0.7 })),
    // A basket.
    put(
      102,
      152,
      0.9,
      fade('#c49356', '#7a5230', 'M-8-7H8L6 0H-6z'),
      line('#8a5b38', 1.3, 'M-6-7q6-10 12 0'),
      line('#5a3a22', 0.6, 'M-7-4.500H7M-6.5-2H6.5'),
    ),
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

/** What the player reads, with the painting that belongs to it. */
export const LAST_ENDING: { text: string; painting: Painting }[] = [
  {
    text: 'It’s standing in the grass on the other side of the gate, and it’s shivering. “Is that all it was?” says another you, holding up a lamp. There are a good many of you out here by now. One of you has brought a broom.',
    painting: GATE_PAINTING,
  },
  {
    text: 'You crouch down to have a proper look. It’s a dream, and a very old one. The one who woke the world had it on the first night of all, when there was nobody else yet. They’d sat down for a minute, and nodded off, and dreamed that nobody ever came.',
    painting: GATE_PAINTING,
  },
  {
    text: 'They never told anyone. They shut it out, drew nine circles in front of it, and kept their back against them until you turned up. No wonder they were tired.',
    painting: GATE_PAINTING,
  },
  {
    text: 'You ask it why it kept leaning. It takes a while to answer, because it isn’t used to talking. It could hear people in here, it says. It was trying to make out what they were saying.',
    painting: GATE_PAINTING,
  },
  {
    text: 'So you open the gate. It follows you up the path and into the lodge, and stops dead on the mat. There’s somebody on every chair. All of them are you, and one has already put a saucer of milk down by the stove, in case that’s what it eats.',
    painting: LODGE_PAINTING,
  },
  {
    text: 'Then the door opens again. It’s the old one, with a blanket round their shoulders and their hair flat on one side. “I must have dropped off,” they say. “I didn’t dream a thing.” And then they see who’s sitting by the stove.',
    painting: LODGE_PAINTING,
  },
  {
    text: 'Nobody says anything for a bit. The old one gets down on the floor, which takes some time, and puts half of the blanket round it. “Look,” they tell it, and they point at each of you in turn, and then out of the window at the lamps in the valleys. “They came. It took them ages, but they came.”',
    painting: LODGE_PAINTING,
  },
  {
    text: 'In the morning the two of them are asleep on the doorstep. You step over them and go down to see to the lamps. The patch of sky has stars in it now, as many as anywhere else. Below them there’s a tenth valley, with a river in it, and nobody has ever set foot there.',
    painting: VALLEY_PAINTING,
  },
  {
    text: 'You stand at the gate for a while and look at it. There’s a good smell of thyme. You’ve got a kettle on, and a world to hold up, and somebody ought to be doing something about the hinges. But nobody has picked any of those herbs yet.',
    painting: VALLEY_PAINTING,
  },
];
