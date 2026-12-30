import type { FestivalId } from './festivals.data';
import type { Drawing } from './picture';
import type { Part, PictureId } from './pictures.data';

/** Someone who asks for help at a festival. The things to do are in festivals.data.ts. */
interface FestivalQuestText {
  who: string;
  picture: PictureId;
  ask: string;
  thanks: string;
}

interface FestivalText {
  about: string;
  /** In the order of the festival's quests. */
  quests: FestivalQuestText[];
}

/** A circle as a path, because every part of a drawing is one. */
const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0 ${r} ${r} 0 1 0-${2 * r} 0z`;

export const FESTIVAL_TEXTS: Record<FestivalId, FestivalText> = {
  flowers: {
    about:
      'The first primroses are out, and the whole valley is taking the week off. Everybody flies kites, and the children paint flat stones and skim them across the river. The one that gets furthest wins.',
    quests: [
      {
        who: 'Sorrel Vance, a weaver',
        picture: 'cloth2',
        ask: 'Everybody wants a green ribbon for the festival, and I make the dye out of leaves. I’ve run out. Could you go out picking plants for a while, before the rain comes?',
        thanks:
          'You’ve brought so many different greens, and I’ve used them all. I’ve tied one of the ribbons to your gate, to say thank you.',
      },
      {
        who: 'Mrs Ketteridge, who keeps geese',
        picture: 'goose',
        ask: 'My geese came home on Tuesday, and now they’re eating my vegetables. Do some foraging along the bank, would you? They don’t like people, so they’ll stay away from it. And catch a couple of wisps for my lantern, because I have to bring them in after dark.',
        thanks:
          'They’ve moved to my neighbour’s side of the stream. I’ve sent her a cake to say sorry.',
      },
      {
        who: 'Jory Penhallow, a roofer',
        picture: 'tower1',
        ask: 'It’s good luck to improve something in the first week of spring, so I’ve been mending roofs since dawn. Buy a few upgrades or buildings, whichever you like, and you’ll have some of the luck too.',
        thanks:
          'That’s the way to start a year! I’ve mended your front steps while I was here. Mind the third step. The glue is still wet.',
      },
    ],
  },
  midsummer: {
    about:
      'It’s the longest day of the year, and it hardly gets dark at all. A long table stands in the road from the bridge to the inn, there’s a raft race on the river, and on the last evening a big fire is lit on the hill.',
    quests: [
      {
        who: 'Hob Tarrant, a potter',
        picture: 'shards',
        ask: 'I’m in charge of the big bonfire this year, and the wood is wet through. Could you make some mana for me? If I pour it over the logs, they should burn whether they’re wet or not.',
        thanks:
          'It lit straight away, and people could see it three valleys away. I stood a bit too close and burnt my eyebrows, but they’ll grow back.',
      },
      {
        who: 'The pedlar, who never stays long',
        picture: 'oil2',
        ask: 'I sell lamps, and nobody needs one in the week when it doesn’t get dark. Could you catch me a few wisps? I’ll sell them in jars, for people to let go at midnight. That’s the custom here.',
        thanks:
          'I sold every jar by lunchtime. At midnight they all opened them together, and the wisps flew up over the river. I’ll be back next year.',
      },
      {
        who: 'Old Mr Pask, who collects pots',
        picture: 'pot',
        ask: 'There are two hundred of us at the long table, and I’ve only got ninety plates. Finish a couple of digs for me, and find everything in one of them. Old plates are as good as new ones, once they’ve been washed.',
        thanks:
          'We had enough for everybody. The doctor ate her soup out of a king’s shaving bowl, and I didn’t tell her until afterwards.',
      },
    ],
  },
  harvest: {
    about:
      'It’s harvest time, and every cart in the valley is on the road. When the last field is done there’s a supper in the biggest barn, with prizes for the best vegetables.',
    quests: [
      {
        who: 'Tam Orrin, at the hill farm',
        picture: 'gathering',
        ask: 'It’s going to rain on Thursday, and I’ve still got two fields of corn to bring in. My family should be out picking plants for our winter stores, but I need them here. Could you gather some plants for us?',
        thanks:
          'The last cart came in just as the first drops fell. We’ve got all our corn and a full larder as well. Thank you.',
      },
      {
        who: 'The new miller, who hadn’t been told',
        picture: 'wheel',
        ask: 'Nobody told me that all the corn arrives in the same week! The river’s too low to turn the wheel fast enough. Could you make some mana for it? And buy a few upgrades or buildings, so you’ve got time to spare and can come and help me.',
        thanks:
          'It’s all ground. I’ve slept in the mill for three nights, and I’ve never been so happy. Here’s a loaf from the first sack.',
      },
      {
        who: 'The village of Lower Senn, all of them',
        picture: 'plant2',
        ask: 'It’s our turn to give the harvest supper, and it turns out that everybody is bringing the same salad. Could you do some foraging, and find out what else grows round here? We’d like to have a second dish on the table.',
        thanks: 'There were nine salads and your basket on the table. Your basket was empty first.',
      },
    ],
  },
  lanterns: {
    about:
      'For ten nights, people put a light outside the door to remember the dead. The oldest story says that the makers who built these houses walk past, to see who’s looking after them now. You’ve swept your step for them.',
    quests: [
      {
        who: 'Bettany Croft, the lamplighter',
        picture: 'lantern',
        ask: 'This is my busiest week. Everybody hangs out a lantern, and they all need filling. If you make enough mana, I can go round with a jug and do the whole street in one evening.',
        thanks:
          'I lit a hundred and four lanterns, and not one of them went out. The last one is outside your door. You were busy with everybody else’s, so I did yours.',
      },
      {
        who: 'Nessa Thorne, who brings the post',
        picture: 'leads',
        ask: 'People write letters to their dead this week, and I put them by the gravestones. It’s a dark path with a lot of roots in it. Could you catch a few wisps to light it for me?',
        thanks:
          'I delivered every letter, and I didn’t trip once. A lot of people stopped to look at the wisps. I think we should do it like that every year.',
      },
      {
        who: 'Brother Corwin, who looks after the library',
        picture: 'plantRune1',
        ask: 'Every year at the lantern walk, we read out the names of all the people who lived in the old houses. We’re still missing a lot of them. Would you finish a few digs, and look for names? People used to write them on cups and walls.',
        thanks:
          'You found four new names, and we read them out last night. It’s the first time in hundreds of years that anybody has said them aloud.',
      },
    ],
  },
  midwinter: {
    about:
      'These are the longest nights of the year, so the whole valley stays up late together. There’s a candle in every window, the inn is full, and somebody has given the scarecrow a scarf.',
    quests: [
      {
        who: 'Bettany Croft, the lamplighter',
        picture: 'lantern',
        ask: 'There should be a light in every window tonight, and I’m the only lamplighter. Make me some mana for the lamps, please. And could you catch a couple of wisps? There are two windows so high up that my ladder doesn’t reach them.',
        thanks:
          'Every single window is lit, and the henhouse too. Go and stand on the bridge. You can see all the lights again in the water.',
      },
      {
        who: 'Widow Garrick, at the inn',
        picture: 'berry1',
        ask: 'The inn is full tonight, and I haven’t had time to decorate it. Go out picking for a while, would you? I’d like anything with leaves on it, to hang over the doors.',
        thanks:
          'It looks lovely, and the whole inn smells of the woods. I’m going to leave it all up until spring.',
      },
      {
        who: 'Edda Quill, who is nine',
        picture: 'metalRune1',
        ask: 'I need a present for my grandad. He likes really old things. If you finish two digs, I bet there’s something he hasn’t got. I have four buttons, and I can pay you the rest later.',
        thanks:
          'He cried, but he said it was because he was happy. He’s put it on the shelf where everybody can see it. Here are the buttons.',
      },
    ],
  },
};

interface FindText extends Drawing {
  note: string;
}

const text = (tint: string, note: string, ...parts: Part[]): FindText => ({ tint, note, parts });

/** What the player collects, by its id. */
export const FIND_TEXTS: Record<string, FindText> = {
  egg: text(
    '#6fb7c9',
    'A flat stone from the river, painted with a very small map of the lane. Your house is on it, with smoke coming out of the chimney.',
    ['dark', 'M5 27c0-10 9-17 21-16 11 0 18 7 17 16-1 8-10 12-20 12S5 35 5 27z'],
    ['tint', 'M7 26c0-8 8-14 19-13 9 0 15 6 14 13-1 7-9 10-17 10S7 33 7 26z'],
    ['light line', 'M10 30c6-5 10 2 16-2s6-6 12-5'],
    ['paper', 'M17 19h9v6h-9z'],
    ['bark', 'M15 20l6.5-5 6.5 5z'],
    ['light line', 'M27 15c1-1 0-2 2-2'],
  ),
  crown: text(
    '#f3e07a',
    'A crown of fresh leaves and primroses. You’re meant to throw it in the river for luck, but it fitted so well that you wore it home.',
    ['leaf line', 'M8 28a16 9 0 1 0 32 0 16 9 0 1 0-32 0z'],
    [
      'tint',
      `${dot(9, 27, 5)}${dot(17, 35, 5)}${dot(29, 36, 5)}${dot(39, 28, 5)}${dot(31, 20, 4)}${dot(18, 20, 4)}`,
    ],
    [
      'gold',
      `${dot(9, 27, 1.8)}${dot(17, 35, 1.8)}${dot(29, 36, 1.8)}${dot(39, 28, 1.8)}${dot(31, 20, 1.5)}${dot(18, 20, 1.5)}`,
    ],
  ),
  kite: text(
    '#e0705f',
    'It came down in your yard with a broken string. You’ve hung it up by the door, in case somebody comes looking for it.',
    ['dark', 'M30 3l13 17-19 15L15 14z'],
    ['tint', 'M30 3l-6 32-9-21z'],
    ['light', 'M30 3l-3 14-12-3z'],
    ['bark line', 'M30 3l-6 32M15 14l28 6'],
    ['light line', 'M24 35c-7 1-3 6-9 6s-4 4-8 4'],
  ),
  seeds: text(
    '#c9b48a',
    'The packet has “surprise” written on it in pencil. You’ve planted one of the seeds, and you still don’t know what it’s going to be.',
    ['dark', 'M10 6h28v38H10z'],
    ['tint', 'M12 12h24v30H12z'],
    ['paper', 'M10 6h28v7H10z'],
    ['leaf', 'M24 34c-7 0-9-5-9-9 6 0 9 3 9 9zM24 34c0-7 4-11 10-11 0 7-4 11-10 11z'],
    ['ink line', 'M17 38h14'],
  ),
  sun: text(
    '#e8c25a',
    'Woven from last year’s straw, to hang over the door in midsummer. It’s meant to keep the sun in the sky for as long as possible.',
    ['bark line', 'M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M15 33l-6 6'],
    ['dark', dot(24, 24, 13)],
    ['tint', dot(24, 24, 11)],
    ['bark line', 'M15 19l14 14M19 15l14 14M29 15L15 29M33 19L19 33'],
    ['gold', dot(24, 24, 3)],
  ),
  fireflies: text(
    '#9bd06a',
    'A jar for wisps, with holes in the lid. You let them out at midnight, as everybody does, and three of them came back to it.',
    ['steel', 'M15 8h18v5H15z'],
    ['dark', 'M13 13h22c4 3 5 7 5 12v13a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V25c0-5 1-9 5-12z'],
    ['night', 'M15 16h18c3 3 4 6 4 10v11a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V26c0-4 1-7 4-10z'],
    ['tint', `${dot(18, 26, 3)}${dot(29, 22, 2.5)}${dot(25, 34, 3.5)}`],
    ['light', `${dot(18, 26, 1.3)}${dot(29, 22, 1)}${dot(25, 34, 1.6)}`],
    ['shine', 'M14 23c-1 5-1 9 0 13 1-4 1-8 0-13z'],
  ),
  ticket: text(
    '#e79a4b',
    'The number from your raft, which was number nine. You came last, because one of the other rafts got stuck on yours.',
    ['dark', 'M4 14h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8z'],
    ['paper', 'M6 16h36v4a6 6 0 0 0 0 10v4H6v-4a6 6 0 0 0 0-10z'],
    ['tint', 'M12 27l3-6h9l3 6zM10 29h20v2H10z'],
    ['ink line', 'M36.4 21.8a2.5 2.5 0 1 0-.2 1.9M36.5 21.5c.4 4-.9 6.8-3.6 8.2'],
  ),
  strawberry: text(
    '#d8434e',
    'The strawberry that won first prize at the fair. It’s as big as your fist, and it’s been varnished, so it will last for years.',
    ['dark', 'M24 45C12 40 5 28 8 18c4-6 11-6 16-3 5-3 12-3 16 3 3 10-4 22-16 27z'],
    ['tint', 'M23 42C13 37 8 27 10 19c4-5 9-4 14-1 4-3 8-3 11 0 1 9-3 19-12 24z'],
    [
      'leaf',
      'M24 17c-5 3-9 2-12-2 4-1 7-1 9 0-2-3-2-6-1-9 3 1 4 4 4 7 1-3 3-5 6-6 1 4 0 6-2 8 3-1 6 0 8 2-4 3-8 3-12 0z',
    ],
    [
      'gold',
      `${dot(16, 25, 1)}${dot(23, 24, 1)}${dot(30, 25, 1)}${dot(19, 31, 1)}${dot(27, 31, 1)}${dot(23, 37, 1)}`,
    ],
  ),
  doll: text(
    '#d9b356',
    'A doll made from the last stalks of the last field. She stays on the mantelpiece until spring, and then you plough her in for a good harvest.',
    ['bark line', 'M24 8V2M20 9l-3-6M28 9l3-6'],
    ['dark', 'M24 20l14 24H10z'],
    ['tint', dot(24, 14, 7)],
    ['tint', 'M24 20l10 24H14zM22 22L8 30l2 3 14-7zM26 22l14 8-2 3-14-7z'],
    ['iron line', 'M18 21h12M16 35h16'],
    ['light line', 'M24 26v15M20 30l-2 11M28 30l2 11'],
  ),
  rosette: text(
    '#5b8fd6',
    'The second prize, for your marrow. The first prize went to Tam Orrin, whose marrow had to be carried in by four people.',
    ['dark', 'M17 26l-6 19 7-3 4 5 4-18zM31 26l6 19-7-3-4 5-4-18z'],
    [
      'dark',
      `${dot(24, 9, 5)}${dot(33, 13, 5)}${dot(36, 21, 5)}${dot(31, 29, 5)}${dot(24, 31, 5)}${dot(16, 29, 5)}${dot(12, 21, 5)}${dot(15, 13, 5)}`,
    ],
    ['tint', dot(24, 20, 12)],
    ['paper', dot(24, 20, 8)],
    ['ink line', 'M21 17c0-4 6-4 6 0 0 3-6 4-6 8h6'],
  ),
  cider: text(
    '#c98a4b',
    'Everybody brings a cup to the harvest supper and goes home with somebody else’s. You’ve got a good one, with only one small chip.',
    ['dark', 'M34 17c10-2 11 15 0 16v-4c5-1 5-9 0-8z'],
    ['dark', 'M9 11h27l-3 32H12z'],
    ['tint', 'M12 14h21l-2 27H14z'],
    ['bark line', 'M19 14l1 27M26 14l-1 27'],
    ['steel', 'M10 19h25v3H10zM11 34h23v3H11z'],
    ['paper', `${dot(14, 10, 4)}${dot(21, 8, 5)}${dot(29, 10, 5)}`],
  ),
  loaf: text(
    '#d6a05c',
    'Baked by the new miller from the first flour of the year, in the shape of a sheep. It’s much too pretty to cut.',
    ['bark', 'M15 33h4v11h-4zM30 33h4v11h-4z'],
    ['dark', 'M8 25c0-9 8-13 17-13s17 4 17 13-8 12-17 12S8 34 8 25z'],
    [
      'tint',
      `${dot(17, 21, 5)}${dot(25, 18, 5)}${dot(33, 21, 5)}${dot(20, 29, 5)}${dot(29, 29, 5)}${dot(36, 28, 4)}`,
    ],
    ['light', `${dot(16, 20, 2)}${dot(24, 17, 2)}${dot(32, 20, 2)}${dot(20, 28, 2)}`],
    ['bark', 'M3 21c0-4 3-7 7-7s6 3 6 7-2 8-6 8-7-4-7-8z'],
    ['night', `${dot(7, 20, 1.2)}${dot(11, 20, 1.2)}`],
  ),
  lantern: text(
    '#f08a4b',
    'A lantern made from an old letter. When it’s lit, you can read a few lines of it. Two sisters are making up after a quarrel.',
    ['bark line', 'M24 2v6M24 39v6'],
    ['dark', 'M16 7h16v4H16zM16 36h16v4H16z'],
    ['tint', 'M16 11h16c7 6 7 19 0 25H16c-7-6-7-19 0-25z'],
    ['light', 'M21 11h6c3 6 3 19 0 25h-6c-3-6-3-19 0-25z'],
    ['dark line', 'M12 19h24M12 28h24'],
  ),
  turnip: text(
    '#9db365',
    'A dried gourd with stars cut into its side. When there’s a candle inside, the stars shine on the wall behind it.',
    ['bark', 'M21 13c0-5-2-7-5-9l3-2c5 2 7 6 7 11z'],
    ['dark', 'M24 10c6 0 8 4 9 8 6 3 9 8 9 13 0 9-8 14-18 14S6 40 6 31c0-5 3-10 9-13 1-4 3-8 9-8z'],
    ['tint', 'M23 12c5 0 7 3 8 8 5 2 8 6 8 11 0 7-7 12-16 12S9 38 9 31c0-5 3-9 7-11 1-5 3-8 7-8z'],
    ['gold', 'M24 21l2 5.2 5.5.3-4.3 3.5 1.5 5.4L24 32.4l-4.7 3 1.5-5.4-4.3-3.5 5.5-.3z'],
    ['gold', `${dot(13, 30, 1.6)}${dot(35, 30, 1.6)}${dot(16, 38, 1.4)}${dot(32, 38, 1.4)}`],
  ),
  mask: text(
    '#9c8fd0',
    'A mask with moth’s wings, for the lantern walk. Six real moths followed you home.',
    [
      'dark',
      'M24 17C16 6 5 6 2 11c0 10 3 17 9 20 5 2 10 0 13-6 3 6 8 8 13 6 6-3 9-10 9-20-3-5-14-5-22 6z',
    ],
    [
      'tint',
      'M23 19C16 10 8 9 5 12c0 8 3 14 7 16 5 1 8-2 11-9zM25 19c7-9 15-10 18-7 0 8-3 14-7 16-5 1-8-2-11-9z',
    ],
    ['night', `${dot(14, 19, 4)}${dot(34, 19, 4)}`],
    ['gold line', 'M22 14C21 8 18 5 15 4M26 14c1-6 4-9 7-10'],
    ['light line', 'M4 29c-2 5-1 9 1 13M44 29c2 5 1 9-1 13'],
  ),
  boat: text(
    '#e9d9b0',
    'A little boat for a candle, made to float down the river. Yours got caught in the reeds, and you fetched it out again in the morning.',
    ['gold', 'M24 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'],
    ['shine', 'M24 10c2 2 2 3 2 5a2 2 0 0 1-4 0c0-2 0-3 2-5z'],
    ['paper', 'M20 19h8v13h-8z'],
    ['dark', 'M4 30h40l-8 11H12z'],
    ['tint', 'M4 30h40l-3 4H7z'],
    ['light line', 'M3 45h12M20 45h20'],
  ),
  star: text(
    '#f2d27a',
    'Folded from a page of your own notes. You can still read half a formula on one of the points.',
    ['dark', 'M24 2l6 15 16 1-12 10 4 16-14-9-14 9 4-16L2 18l16-1z'],
    ['tint', 'M24 6l4 13 14 1-11 8z'],
    ['light', 'M24 6v18l-6-5z'],
    ['paper', 'M6 20l12-1 6 5-10 4z'],
    ['tint', 'M24 24l-10 4-3 13 13-9z'],
    ['light', 'M24 24v8l12 9-5-13z'],
  ),
  mitten: text(
    '#cf4f58',
    'A left mitten, found on the road. You’ve put it on the fence, but nobody has come to fetch it yet.',
    ['dark', 'M13 34V17C13 6 32 6 32 17v5c3-5 10-3 9 2-1 5-4 7-7 10z'],
    ['tint', 'M15 33V18c0-9 14-9 14 0v10c4 0 5-6 9-5 1 4-3 6-6 10z'],
    ['paper', 'M11 33h25v9H11z'],
    ['light line', 'M16 34v7M21 34v7M26 34v7M31 34v7'],
    ['light line', 'M16 22l3-3 3 3 3-3 3 3'],
  ),
  gingerbread: text(
    '#b9753f',
    'A honey cake in the shape of an owl, with white icing for its eyes. The inn bakes one for everybody who helps with the candles.',
    ['dark', 'M10 6l7 4h14l7-4v24c0 9-6 15-14 15s-14-6-14-15z'],
    ['tint', 'M13 11l5 2h12l5-2v19c0 7-5 12-11 12s-11-5-11-12z'],
    ['light line', 'M13 28c3 3 5 3 7 0 3 3 5 3 8 0 2 3 4 3 7 0M17 35c2 2 4 2 7 0 3 2 5 2 7 0'],
    ['paper', `${dot(18, 20, 4.5)}${dot(30, 20, 4.5)}`],
    ['night', `${dot(18, 20, 2)}${dot(30, 20, 2)}`],
    ['gold', 'M22 23h4l-2 4z'],
  ),
  holly: text(
    '#6f8fe0',
    'A sprig of frostberries from over the door of the inn. They only ripen in the snow. Widow Garrick gave it to you when everybody had gone home.',
    ['leaf', 'M23 26C14 27 7 22 5 11c10 0 17 5 18 15zM25 26c9 1 16-4 18-15-10 0-17 5-18 15z'],
    ['leaf line', 'M24 27C18 24 13 19 9 14M24 27c6-3 11-8 15-13'],
    ['bark line', 'M24 27V13'],
    [
      'dark',
      `${dot(17, 31, 5)}${dot(31, 31, 5)}${dot(24, 28, 5)}${dot(20, 38, 5)}${dot(28, 38, 5)}`,
    ],
    [
      'tint',
      `${dot(17, 30, 4)}${dot(31, 30, 4)}${dot(24, 27, 4)}${dot(20, 37, 4)}${dot(28, 37, 4)}`,
    ],
    ['shine', `${dot(15.5, 28.5, 1.2)}${dot(29.5, 28.5, 1.2)}${dot(22.5, 25.5, 1.2)}`],
  ),
};

export const findDrawing = (id: string): Drawing => FIND_TEXTS[id];
