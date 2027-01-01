import { lodge } from './hill-props';
import type { Painting } from './painting';
import {
  dabs,
  fade,
  fill,
  firs,
  flat,
  glow,
  grass,
  hills,
  house,
  line,
  mist,
  moon,
  put,
  sky,
  stars,
} from './painting-props';

/**
 * What each book opens with, in the order of OPENING_NAMES. The first one says who the player is, and
 * what is wrong in the valley. It ends where the page about the crate begins.
 *
 * In the later ones the player is their own younger self, who has never seen any of it. But whoever
 * passed a book on sits in the lodge on the hill now, so there's one light more up there each time.
 * Each ends where the page with the same number in lodge-texts.data.ts begins.
 */
export const OPENINGS: string[][] = [
  [
    'The nights in your valley have been getting darker for years. Nobody made a fuss about it. People bought more lamp oil, and went to bed a little earlier.',
    'Then, this spring, some of them didn’t get up again. They aren’t ill. They’re warm, they breathe, and now and then one of them smiles. Their neighbours have tried shouting, and bells, and once a goose. They just go on sleeping.',
    'You’re no healer, and you’ve never done any magic. But you don’t like the dark as much as you used to, so you sit up late in your workshop on the hill. Most nights now, yours is the last lit window in the valley.',
    'And then there was market day, and a crate of old almanacs that nobody ever buys. You’d already walked past it when you stopped. Somebody seemed to have left a light on at the bottom.',
  ],
  [
    'The nights have been getting darker for years, and this spring some of your neighbours didn’t get up again. You sit up late in your workshop on the hill. Yours is the last lit window in the valley.',
    'At least, it was until tonight. There’s a light at the very top of the hill, where nobody lives. Somebody up there seems to be sitting up as well. You find that you don’t mind the dark so much.',
    'On market day you walk past a crate of old almanacs, and stop. There’s a light on at the bottom. You’ve never seen it before in your life, and you’d know it anywhere.',
  ],
  [
    'There are two lights at the top of the hill this year. Nobody in the village can tell you who lives up there, but everybody is sure that somebody must.',
    'It’s a bad spring. People go to bed and don’t get up again, and you’ve started to leave a lamp in your window all night. Once you hold your hand in front of it, just to see what happens. Up on the hill both of the lights go out, and come on again.',
    'On market day you mean to buy onions. You’re halfway to a crate of old almanacs before you notice where you’re going.',
  ],
  [
    'On market day you wake up with your boots on. You don’t remember doing that. It ought to be light by now, and it isn’t.',
    'You walk down past the houses where people have been asleep since the spring. Somebody has been round before you. There’s a lamp beside every bed, and a note that says “Back soon”. It looks very much like your handwriting.',
    'At the market you put your hand into a crate of almanacs without looking. There’s a book at the bottom, and it’s warm, as if somebody had only just let go of it.',
  ],
  [
    'You live alone, but in the evenings you keep putting out too many cups. Each time you stand there and try to work out who you were expecting.',
    'The dark comes early this year, and some of your neighbours have gone to sleep in it. It doesn’t come as close to your workshop as it used to. It stops at the gate. You tell yourself that it’s the lamp.',
    'On market day it rains, and everything on the stalls is wet except for one crate of almanacs. Somebody has put an umbrella over it. It’s the one you lost last winter.',
  ],
  [
    'You know how this one begins, although you couldn’t say why. The nights get darker. In the spring some people don’t get up. There’s one window in the valley with a light in it, and it’s yours.',
    'But there are so many lights at the top of the hill now that you can see your way down to the market without a lamp. You aren’t afraid. You’re only a little early.',
    'You take the almanacs out of the crate one by one and put them down neatly. There’s a light on at the bottom. “There you are,” you say.',
  ],
];
/** What a new player reads before anything else. */
export const INTRODUCTION = OPENINGS[0];

/** A house where everybody is asleep. Its window is as dark as its walls. */
const darkHouse = () => [
  house('#39436b', '#222a4c', '#1a2140'),
  fill('#0d1328', 'M-8-11h6v6h-6z', 0.92),
  fill('#8fa4d8', 'M-8-11h2v2.500z', 0.25),
];

/** How many windows of the lodge have a light in each opening. At the first there's no lodge yet. */
const LODGE_LIGHTS = [0, 1, 2, 3, 4, 9];

/**
 * The valley at night, with one window that still has a light in it, and the lodge at the top of the
 * hill in later books. Without `isLit` nobody has lit a lamp yet.
 */
export const openingPainting = (opening = 0, isLit = true): Painting => ({
  strokes: flat([
    sky('#060a1e', '#33457c'),
    stars(60, 17, 74),
    moon(54, 30, 9),
    hills(84, 15, 5, '#2a3560', '#3c4a78'),
    mist(98, '#a9bce8', 0.22),
    hills(102, 9, 9, '#1c2649', '#2a3660'),
    opening > 0
      ? [
          fade('#43538c', '#1c2649', 'M52 114C96 108 112 76 146 73S206 92 246 114z'),
          line('#a9bce8', 0.8, 'M52 114C96 108 112 76 146 73S206 92 246 114', 0.35),
          put(146, 76, 0.5, lodge(isLit ? LODGE_LIGHTS[opening] : 0)),
        ]
      : [],
    firs(0, 70, 112, 15, '#131b38', 4),
    firs(196, 320, 112, 13, '#131b38', 8),
    // The river, which has nearly stopped.
    fade(
      '#8ea6dc',
      '#2b3a68',
      'M150 110C120 118 168 124 128 134S60 148 30 160H76C100 148 158 142 160 130S144 118 158 110z',
      0.5,
    ),
    dabs('#dfe8ff', 0.25, 16, 6, (a, b) => [70 + a * 76, 122 + b * 24, 9, 0.5, -8]),
    // The village, where nobody is up.
    put(28, 126, 0.72, darkHouse()),
    put(62, 121, 0.58, darkHouse()),
    put(96, 128, 0.82, darkHouse()),
    put(14, 146, 1, darkHouse()),
    put(176, 120, -0.55, darkHouse()),
    mist(126, '#a9bce8', 0.16),
    // The hill with the workshop, and the path that goes up to it.
    fade('#26325a', '#0a0f22', 'M116 160C160 150 184 122 224 114S290 112 320 122V160z'),
    fade(
      '#b79a78',
      '#3a3550',
      'M252 117C244 126 214 130 206 140S176 154 164 160H184C196 152 222 146 226 138S256 126 259 117z',
      0.55,
    ),
    isLit ? glow('#ffbf6a', 236, 96, 74, 0.5, 46) : [],
    put(
      246,
      117,
      1.9,
      house('#7a5542', '#43303c', isLit ? '#ffc868' : '#1a2140'),
      isLit ? [] : fill('#0d1328', 'M-8-11h6v6h-6z', 0.92),
    ),
    // Its light lies on the grass, and goes a long way down.
    isLit ? [glow('#ffc868', 232, 122, 46, 0.55, 9), glow('#ffc868', 204, 134, 50, 0.22, 10)] : [],
    put(292, 124, 1, line('#0a0f20', 2, 'M-12 0v-11M0 0v-11M12 0v-11M24 0v-11M-14-8h42M-14-4h42')),
    grass(128, 320, 159, 10, '#080d1e', 7),
    grass(0, 120, 160, 7, '#080d1e', 3),
  ]),
  lights: isLit ? [{ x: 236.5, y: 101, size: 46, colour: '#ffc868', isFixed: true }] : [],
});
