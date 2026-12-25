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
      'The first primroses are out, so nobody in the nine valleys is getting any work done. There’s a kite in every tree, and the children roll painted eggs down the hill until somebody finds one in a boot.',
    quests: [
      {
        who: 'Sorrel Vance, a weaver',
        picture: 'cloth2',
        ask: 'Everybody wants a green ribbon this week, and green takes more plants than you’d think. Could you go out picking for a while, before the rain washes the colour out of them?',
        thanks:
          'Eleven different greens! I’ll never match any of them again. I’ve tied one to your gate so people know who to blame.',
      },
      {
        who: 'Mrs Ketteridge, who keeps geese',
        picture: 'plant1',
        ask: 'They came home on Tuesday and they’ve found my beds already. Do some foraging along the bank, would you, so they think it’s taken? And catch a couple of wisps, because I’m not going out there at dusk without a light.',
        thanks:
          'They’ve moved to the neighbour’s side. I’ve sent her a cake, and I haven’t said why.',
      },
      {
        who: 'Jory Penhallow, a roofer',
        picture: 'tools1',
        ask: 'It’s good luck to improve something in the first week of spring. I’ve been up a ladder since dawn. Buy a few upgrades or buildings, whichever you like, so I’m not the only one hammering.',
        thanks:
          'I could hear you from two valleys off. That’s how it should be. Mind the third step, it’s new and it doesn’t know its place yet.',
      },
    ],
  },
  midsummer: {
    about:
      'It hardly gets dark at all. The long table stands in the middle of the road from the bridge to the inn, there’s a raft race that nobody has ever finished dry, and on the last evening they light the fire on the hill.',
    quests: [
      {
        who: 'Hob Tarrant, a potter',
        picture: 'bar1',
        ask: 'I’m in charge of the bonfire, on account of having the biggest kiln. The wood’s wet through. If you could make some mana and let a bit of it drift up the hill, I think it’d catch.',
        thanks:
          'It caught. You could see it from the coast, they tell me. I’ll need a hand with my eyebrows, but not today.',
      },
      {
        who: 'The pedlar, who never stays long',
        picture: 'oil2',
        ask: 'I sell lamps, and this is the one week when nobody wants a lamp. Catch me a few wisps. I’ll put them in jars and call them something else.',
        thanks:
          '“Bottled evening.” I sold out by lunch. They all let them go at midnight, which is what you’re supposed to do, so I’ll be back next year.',
      },
      {
        who: 'Old Mr Pask, who collects pots',
        picture: 'plank1',
        ask: 'We’re two hundred at the long table and I’ve got ninety plates. Finish a couple of digs for me, and find everything in one of them. People don’t mind eating off something old if you don’t tell them how old.',
        thanks:
          'The doctor had her soup out of a king’s shaving bowl. She said it was the best of the lot.',
      },
    ],
  },
  harvest: {
    about:
      'Every cart in the nine valleys is on the road, and all of them are behind the same slow one. When the last field is done there’s a supper in the biggest barn, with prizes for vegetables and an argument about the prizes.',
    quests: [
      {
        who: 'Tam Orrin, at the hill farm',
        picture: 'log1',
        ask: 'It’s going to rain on Thursday and I’ve two fields standing. I don’t need you in mine, you’d only fold the corn. But if you pick everything along the lanes, my own lot can stay with me.',
        thanks:
          'The last cart came in and the first drop fell on my nose. I’ve told everyone I planned it.',
      },
      {
        who: 'The new miller, who hadn’t been told',
        picture: 'log2',
        ask: 'Nobody said it would all come at once! The wheel needs a push that the river hasn’t got. Could you make some mana for it? And buy a few upgrades or buildings while you’re at it. If your place runs better, you can lend me the hours.',
        thanks:
          'I’ve slept in the flour for three nights and I’ve never been so happy. There’s a loaf for you. It’s the one that isn’t on the floor.',
      },
      {
        who: 'The village of Lower Senn, all of them',
        picture: 'plant2',
        ask: 'We’re doing the supper this year, and we’ve all promised to bring the salad. Do some foraging and tell us what else grows round here. We’d like there to be a second thing on the table.',
        thanks:
          'There were nine salads and your basket. Your basket went first. We’ve decided to be proud of it.',
      },
    ],
  },
  lanterns: {
    about:
      'For ten nights people put a light outside for whoever used to live there. They say the makers of the old houses walk round to see who has kept the place up. You’ve swept the step, just in case.',
    quests: [
      {
        who: 'Bettany Croft, the lamplighter',
        picture: 'oil1',
        ask: 'It’s my big week. Everyone hangs a lantern and nobody remembers to fill it. If you make enough mana, I can go round with a jug and do the whole street in one evening.',
        thanks:
          'A hundred and four, and not one went out. The hundred and fourth is outside your door. I thought somebody should do yours.',
      },
      {
        who: 'Nessa Thorne, who brings the post',
        picture: 'leads',
        ask: 'People write to their dead this week, and somebody has to deliver it. I just leave the letters by the stones. Could you catch a few wisps to light the path? I don’t mind the dark. I mind the roots.',
        thanks:
          'I went back in the morning to tidy up, and the letters had been opened. I’m not going to think about that. Thank you for the light.',
      },
      {
        who: 'Brother Corwin, who looks after the library',
        picture: 'plantRune1',
        ask: 'We read out the names of everyone who ever lived in the old houses, and each year we find that we’ve missed some. Would you finish a few digs and look out for names? On a cup, on a wall, anywhere.',
        thanks:
          'Four new ones. We read them last, so that they’d have the longest quiet afterwards. One of them was on the bottom of a jelly mould.',
      },
    ],
  },
  midwinter: {
    about:
      'It’s dark by four, so the nine valleys have agreed to stay up late. There’s a candle in every window, the inn has run out of chairs, and somebody has put a scarf on the scarecrow.',
    quests: [
      {
        who: 'Bettany Croft, the lamplighter',
        picture: 'oil1',
        ask: 'There should be a light in every window tonight, and I’ve only one pair of legs. Make me some mana for the lamps. And if you can catch a couple of wisps, I’ve two windows that nobody can reach.',
        thanks:
          'Every window, and the henhouse. You can stand on the bridge and see all of it twice, once in the water.',
      },
      {
        who: 'Widow Garrick, at the inn',
        picture: 'berry1',
        ask: 'I’ve a full house, and it looks like the inside of a bucket. Go out picking for a while, would you? Anything with leaves on it. I’ll tell them it’s traditional.',
        thanks:
          'Two of them got engaged under a bundle of nettles. I’ve told them that’s traditional as well.',
      },
      {
        who: 'Edda Quill, who is nine',
        picture: 'metalRune1',
        ask: 'I need a present for my grandad. He likes old things because he is one. If you finish two digs I bet there’s something he hasn’t got. I have four buttons and I can owe you.',
        thanks:
          'He cried, but the good kind. He’s put it on the shelf in front of the clock so now we don’t know what time it is. Here are the buttons.',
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
    'It’s blown, and painted with a very small map of the lane. Your house is on it, with smoke.',
    ['dark', 'M24 5c9 0 15 13 15 22a15 15 0 0 1-30 0C9 18 15 5 24 5z'],
    ['tint', 'M23 6c8 0 13 12 13 20a13 13 0 0 1-26 0C10 18 15 6 23 6z'],
    ['light line', 'M11 22l5-4 5 4 5-4 5 4 4-3M12 31l5-4 5 4 5-4 5 4 3-2'],
    ['gold', `${dot(17, 13, 1.5)}${dot(24, 11, 1.5)}${dot(30, 14, 1.5)}`],
  ),
  crown: text(
    '#f3e07a',
    'You were supposed to throw it in the river. It fitted, so you wore it home, and you’ve had two compliments from geese.',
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
    'It came down in the yard with nobody on the other end. You’ve hung it up by the door in case they come looking.',
    ['dark', 'M30 3l13 17-19 15L15 14z'],
    ['tint', 'M30 3l-6 32-9-21z'],
    ['light', 'M30 3l-3 14-12-3z'],
    ['bark line', 'M30 3l-6 32M15 14l28 6'],
    ['light line', 'M24 35c-7 1-3 6-9 6s-4 4-8 4'],
  ),
  seeds: text(
    '#c9b48a',
    'The packet says “surprise” in pencil. You’ve planted one, and so far that’s accurate.',
    ['dark', 'M10 6h28v38H10z'],
    ['tint', 'M12 12h24v30H12z'],
    ['paper', 'M10 6h28v7H10z'],
    ['leaf', 'M24 34c-7 0-9-5-9-9 6 0 9 3 9 9zM24 34c0-7 4-11 10-11 0 7-4 11-10 11z'],
    ['ink line', 'M17 38h14'],
  ),
  sun: text(
    '#e8c25a',
    'It’s woven out of last year’s straw, and it goes over the door. The harder you look at it, the later it seems to get dark.',
    ['bark line', 'M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M15 33l-6 6'],
    ['dark', dot(24, 24, 13)],
    ['tint', dot(24, 24, 11)],
    ['bark line', 'M15 19l14 14M19 15l14 14M29 15L15 29M33 19L19 33'],
    ['gold', dot(24, 24, 3)],
  ),
  fireflies: text(
    '#9bd06a',
    'There’s a hole in the lid, and they’re all home by breakfast. You read by them until the first one yawns.',
    ['steel', 'M15 8h18v5H15z'],
    ['dark', 'M13 13h22c4 3 5 7 5 12v13a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V25c0-5 1-9 5-12z'],
    ['night', 'M15 16h18c3 3 4 6 4 10v11a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V26c0-4 1-7 4-10z'],
    ['tint', `${dot(18, 26, 3)}${dot(29, 22, 2.5)}${dot(25, 34, 3.5)}`],
    ['light', `${dot(18, 26, 1.3)}${dot(29, 22, 1)}${dot(25, 34, 1.6)}`],
    ['shine', 'M14 23c-1 5-1 9 0 13 1-4 1-8 0-13z'],
  ),
  ticket: text(
    '#e79a4b',
    'Number 9, and still damp. Your raft came fourth of three, because somebody’s door overtook you.',
    ['dark', 'M4 14h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8z'],
    ['paper', 'M6 16h36v4a6 6 0 0 0 0 10v4H6v-4a6 6 0 0 0 0-10z'],
    ['tint', 'M12 27l3-6h9l3 6zM10 29h20v2H10z'],
    ['ink line', 'M34 20v2M34 24v2M34 28v2'],
  ),
  strawberry: text(
    '#d8434e',
    'It won, so you weren’t allowed to eat it. It’s been varnished, which the ants found out before you did.',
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
    'She’s made from the last stalks of the last field. She lives on the mantelpiece until spring, and you’ve been told not to move her chair.',
    ['bark line', 'M24 8V2M20 9l-3-6M28 9l3-6'],
    ['dark', 'M24 20l14 24H10z'],
    ['tint', dot(24, 14, 7)],
    ['tint', 'M24 20l10 24H14zM22 22L8 30l2 3 14-7zM26 22l14 8-2 3-14-7z'],
    ['iron line', 'M18 21h12M16 35h16'],
    ['light line', 'M24 26v15M20 30l-2 11M28 30l2 11'],
  ),
  rosette: text(
    '#5b8fd6',
    'For your marrow. The first prize went to Tam Orrin’s, which was carried in by four people and asked to say a few words.',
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
    'Everyone brings their own cup to the barn and goes home with somebody else’s. This one has a dent the shape of a tooth.',
    ['dark', 'M34 17c10-2 11 15 0 16v-4c5-1 5-9 0-8z'],
    ['dark', 'M9 11h27l-3 32H12z'],
    ['tint', 'M12 14h21l-2 27H14z'],
    ['bark line', 'M19 14l1 27M26 14l-1 27'],
    ['steel', 'M10 19h25v3H10zM11 34h23v3H11z'],
    ['paper', `${dot(14, 10, 4)}${dot(21, 8, 5)}${dot(29, 10, 5)}`],
  ),
  loaf: text(
    '#d6a05c',
    'Baked by the new miller, and it’s mostly crust. You’ve given it a name, so now nobody will cut it.',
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
    'It’s made from an old letter. When it’s lit you can read some of it, and it sounds as if they made up in the end.',
    ['bark line', 'M24 2v6M24 39v6'],
    ['dark', 'M16 7h16v4H16zM16 36h16v4H16z'],
    ['tint', 'M16 11h16c7 6 7 19 0 25H16c-7-6-7-19 0-25z'],
    ['light', 'M21 11h6c3 6 3 19 0 25h-6c-3-6-3-19 0-25z'],
    ['dark line', 'M12 19h24M12 28h24'],
  ),
  turnip: text(
    '#b78ac9',
    'You tried to give it a frightening face. It came out worried, and people keep patting it.',
    ['leaf', 'M23 12C15 11 13 6 14 2c6 1 9 4 9 10zM25 12c0-7 4-10 10-10 0 6-4 10-10 10z'],
    ['dark', 'M24 11c12 0 18 6 18 14S34 41 24 46C14 41 6 33 6 25s6-14 18-14z'],
    ['tint', 'M24 13c9 0 15 5 15 11s-7 13-15 17C16 37 9 30 9 24s6-11 15-11z'],
    ['gold', 'M14 22l7 3-5 4zM34 22l-7 3 5 4zM18 35c3-3 9-3 12 0-4 1-8 1-12 0z'],
  ),
  mask: text(
    '#9c8fd0',
    'You wore it to the lantern walk and nobody knew who you were. Six moths followed you home and were quite put out.',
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
    'You’re meant to let it float away. It went round the bend, thought about it, and was back on your side by morning.',
    ['gold', 'M24 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'],
    ['shine', 'M24 10c2 2 2 3 2 5a2 2 0 0 1-4 0c0-2 0-3 2-5z'],
    ['paper', 'M20 19h8v13h-8z'],
    ['dark', 'M4 30h40l-8 11H12z'],
    ['tint', 'M4 30h40l-3 4H7z'],
    ['light line', 'M3 45h12M20 45h20'],
  ),
  star: text(
    '#f2d27a',
    'Folded from a page of your own notes. You can still make out half a formula on one of the points.',
    ['dark', 'M24 2l6 15 16 1-12 10 4 16-14-9-14 9 4-16L2 18l16-1z'],
    ['tint', 'M24 6l4 13 14 1-11 8z'],
    ['light', 'M24 6v18l-6-5z'],
    ['paper', 'M6 20l12-1 6 5-10 4z'],
    ['tint', 'M24 24l-10 4-3 13 13-9z'],
    ['light', 'M24 24v8l12 9-5-13z'],
  ),
  mitten: text(
    '#cf4f58',
    'It’s a left one. There’s a right one on the scarecrow, in blue, and neither of them will talk about it.',
    ['dark', 'M13 34V17C13 6 32 6 32 17v5c3-5 10-3 9 2-1 5-4 7-7 10z'],
    ['tint', 'M15 33V18c0-9 14-9 14 0v10c4 0 5-6 9-5 1 4-3 6-6 10z'],
    ['paper', 'M11 33h25v9H11z'],
    ['light line', 'M16 34v7M21 34v7M26 34v7M31 34v7'],
    ['light line', 'M16 22l3-3 3 3 3-3 3 3'],
  ),
  gingerbread: text(
    '#b9753f',
    'It smells of cloves. It’s meant to be an owl, and your owl has turned its perch round so as not to see it.',
    ['dark', 'M10 6l7 4h14l7-4v24c0 9-6 15-14 15s-14-6-14-15z'],
    ['tint', 'M13 11l5 2h12l5-2v19c0 7-5 12-11 12s-11-5-11-12z'],
    ['light line', 'M13 28c3 3 5 3 7 0 3 3 5 3 8 0 2 3 4 3 7 0M17 35c2 2 4 2 7 0 3 2 5 2 7 0'],
    ['paper', `${dot(18, 20, 4.5)}${dot(30, 20, 4.5)}`],
    ['night', `${dot(18, 20, 2)}${dot(30, 20, 2)}`],
    ['gold', 'M22 23h4l-2 4z'],
  ),
  holly: text(
    '#c8323c',
    'Taken from over the inn’s door, with permission. It has pricked you, the cat and the postman, in that order.',
    [
      'leaf',
      'M23 25C19 24 17 28 12 26c0-3-4-3-7-6 3-1 3-5 5-8 3 2 6 0 9 1 0 4 5 6 4 12zM25 25c4-1 6 3 11 1 0-3 4-3 7-6-3-1-3-5-5-8-3 2-6 0-9 1 0 4-5 6-4 12z',
    ],
    ['leaf line', 'M24 27c-8-5-12-8-17-8M24 27c8-5 12-8 17-8'],
    ['dark', `${dot(20, 31, 5.5)}${dot(29, 31, 5.5)}${dot(24, 38, 5.5)}`],
    ['tint', `${dot(20, 30, 4.5)}${dot(29, 30, 4.5)}${dot(24, 37, 4.5)}`],
    ['shine', `${dot(18.5, 28.5, 1.3)}${dot(27.5, 28.5, 1.3)}${dot(22.5, 35.5, 1.3)}`],
  ),
};

export const findDrawing = (id: string): Drawing => FIND_TEXTS[id];
