import type { RuinId } from './archaeology.data';
import type { TotalId } from './totals.service';

/** Something that one of the earlier makers left behind for whoever could read it. */
export interface LostText {
  id: string;
  title: string;
  /** What it says, one paragraph at a time. */
  lines: string[];
  /** What the player makes of it. */
  note?: string;
}

/** The texts from one ruin, in the order that the player finds them. Together they tell one story. */
export interface RuinTexts {
  ruin: RuinId;
  texts: LostText[];
  /** Who it was and how far they got. The player only learns that from the last text. */
  ending: string;
}

/** A text that turns up while the player is doing something else. */
export interface StrayText extends LostText {
  /** It turns up once the player has made or done this many, counted over their whole life. */
  goal: { total: TotalId; amount: number };
}

/** The first dig in a ruin always finds a text. After that, one dig in this many does. */
export const DIGS_PER_TEXT = 4;

/**
 * Those who tried the Waking before the player. The story says that there were eight of them: five
 * got to the fifth circle, two to the seventh and one to the eighth. The Unwriter's own part comes
 * out in the chapters, so nothing here may name them.
 */
export const RUIN_TEXTS: RuinTexts[] = [
  {
    ruin: 'house',
    texts: [
      {
        id: 'house1',
        title: 'Inside a cupboard door',
        lines: [
          'Day 1. Found an old book hidden in the thatch. All the pages are blank, apart from two. Drew the first circle on the kitchen table, because the floor in here is only earth and I can’t sweep it clean.',
          'Day 2. Tried the second circle. It has to be done at noon, in the sun, and it was cloudy.',
          'Day 3. Second circle again. I have to wait until my shadow leaves, and it wouldn’t go.',
          'Day 4. Second circle. I waited until evening. So did my shadow.',
          'Day 9. Second circle. It has worked! My shadow got up and walked off to look at the bees.',
        ],
        note: 'So you weren’t the first to try. You look at the burned table again. She sat here with the same book, and she drew the same circles as you.',
      },
      {
        id: 'house2',
        title: 'A letter that wasn’t sent',
        lines: [
          'Dear Joss,',
          'You asked me at the gate if I was well, and I said yes. That wasn’t true. I’ve found a book with a ritual in it, and I’ve drawn four of the circles. I can warm a whole room by sitting in it now. The bees won’t come near me any more. I’m frightened most of the time.',
          'I know that you’d have come in and helped me if I’d told you. I’ll explain everything when it’s finished.',
          'Nan Aldery',
        ],
        note: 'You find it at the back of a shelf, folded in four. She never gave it to him.',
      },
      {
        id: 'house3',
        title: 'The other side of the cupboard door',
        lines: [
          'Day 212. For the sixth circle I have to lie down in the middle, and when I get up I’ll be as heavy as a stone. Somebody ought to be here to help me. But nobody knows about it, and it’s too late to explain now.',
          'I’m going to do it tonight.',
        ],
        note: 'Underneath, somebody else has written in pencil: “There’s been no smoke from Nan’s chimney since Tuesday. I’ve knocked, and she doesn’t answer. I’ll sit on her step and wait, in case she’s only out with the bees. Everyone in the village is so tired today. I can hardly keep my own eyes open. Joss.”',
      },
    ],
    ending: 'Nan Aldery, a beekeeper. She drew five circles and didn’t tell anybody.',
  },
  {
    ruin: 'mill',
    texts: [
      {
        id: 'mill1',
        title: 'Minutes of the Mill Company, the first',
        lines: [
          'Present: all forty households.',
          'The miller has found a book with a great ritual in it. It was moved that this is too much work for one person, and that all forty households should share it equally. Carried, with cheering.',
          'Moved, that the book be kept at the mill, where it’s dry. Carried.',
          'Moved, that somebody sweep the floor for the first circle. There were no volunteers.',
        ],
        note: 'There’s a wax seal at the bottom, stamped with an ear of wheat.',
      },
      {
        id: 'mill2',
        title: 'Minutes of the Mill Company, the thirty-first',
        lines: [
          'The first circle was drawn again, because the Fennimores had breathed in too early. All forty households managed to breathe out together at the ninth attempt.',
          'Two sacks of grain a week are still going missing. The miller says that it’s mice. He was asked how big these mice were, and he didn’t want to say.',
          'The river has dropped by another four inches. A committee was formed to look into it.',
        ],
      },
      {
        id: 'mill3',
        title: 'Minutes of the Mill Company, the last',
        lines: [
          'The fifth circle is finished. The meeting voted on what to say to the rain, and it stopped.',
          'For the sixth circle, one person has to lie down in the middle and take the weight of the whole hill. The meeting asked if forty people could do it for a short time each. It was tried, and it doesn’t work.',
          'It was noted that the weathercock has pointed north since Easter, whatever the wind does. No action was taken.',
          'The chairman asked who would be willing to do it. Nobody spoke for a long time. It was agreed to discuss it again next week.',
          'Present: eleven.',
        ],
        note: 'The next pages have been ruled, and the dates of the next meetings are filled in. There’s nothing else on them.',
      },
    ],
    ending:
      'The Mill Company, forty households who did everything together. They drew five circles.',
  },
  {
    ruin: 'kilns',
    texts: [
      {
        id: 'kilns1',
        title: 'Firing log, kiln one',
        lines: [
          'Chalk rubs out and ink runs, so I’m making the circles out of fired clay. I’ll do each of them once, and I’ll do it perfectly, and then nobody will ever need to do it again.',
          'First circle. There’s a hairline crack at the join. Smashed it.',
          'First circle. It’s slightly uneven. Smashed it.',
          'First circle. It works. But I can do better than that, so I smashed it.',
        ],
      },
      {
        id: 'kilns2',
        title: 'Firing log, kiln nine',
        lines: [
          'I’ve finished five circles, and all of them work. People stop at the fence to tell me how beautiful they are. They haven’t looked closely enough. There’s a thumbprint on the underside of the fourth.',
          'Smashed all five, and started again with the first.',
          'The baker came by. She says that the lamps in the village are burning low and that people are frightened. I told her to clean the glass.',
        ],
        note: 'It’s signed by Corin Vell. They weren’t happy with the signature, and have written it again more neatly.',
      },
      {
        id: 'kilns3',
        title: 'Firing log, kiln eleven',
        lines: [
          'Sixth circle, attempt two hundred and eleven. The cat walked across it while it was wet.',
          'When I took it out of the kiln, it rang like a bell. The floor shook, and for a moment I felt as heavy as a hill. No other attempt has ever done that. But there are four paw prints in the glaze, so I’ve thrown it away.',
          'I’ll light the kiln again tonight and make a better one. I’m very tired. I’ll just close my eyes while it’s heating up.',
        ],
        note: 'You go back to the last kiln and put your hand on the bricks. After four hundred years, they’re still slightly warm.',
      },
    ],
    ending:
      'Corin Vell, a potter. They drew five circles that worked and a sixth that they threw away.',
  },
  {
    ruin: 'milestone',
    texts: [
      {
        id: 'milestone1',
        title: 'The toll book, in spring',
        lines: [
          'Passed the gate, going north: P. Holloway, surveyor. On foot. Paid.',
          'Passed the gate at the same hour, going south: P. Holloway, surveyor. Paid again and didn’t complain. She says that she finished her seventh circle this morning, and she can be in more than one place now. She’s trying to find out how many.',
        ],
      },
      {
        id: 'milestone2',
        title: 'The toll book, at harvest',
        lines: [
          'P. Holloway came through all four gates before breakfast. When two of her met on the crossing, they waved to each other.',
          'One of her asked me for the road to Moonwell Pass. I said that there isn’t one. She said that she’d measured it twice.',
          'The one from the east looked well. The one from the west couldn’t remember the word “bridge”. I asked which of them was the real one, and they weren’t sure.',
        ],
        note: 'The keeper has started a list in the margin, to tell them apart by their hats.',
      },
      {
        id: 'milestone3',
        title: 'The toll book, last page',
        lines: [
          'A great many people on the road today with all their belongings. They say it’s getting dark where they live, and they’re looking for somewhere with more light. P. Holloway was on the crossing, trying to give them directions. I counted thirty of her, and they all pointed in different directions. Not one of them pointed north.',
          'She still has to draw the eighth circle. She told me that it needs one whole person, and she’s been trying since spring to get herself back together.',
          'I haven’t taken any tolls today. The last one of her was so tired that I gave her my chair.',
        ],
      },
    ],
    ending:
      'Perrin Holloway, a surveyor. She drew seven circles, and she couldn’t become one person again.',
  },
  {
    ruin: 'hall',
    texts: [
      {
        id: 'hall1',
        title: 'An apprentice’s letter home',
        lines: [
          'Dear Mam,',
          'The hall is very grand and the food is good. Mistress Teasel has found a great ritual in a book, and she’s making the circles out of dyed thread. She worked on the fifth one for a month, and it rained on it every day. On Tuesday she lost her temper. She went out into the yard and told the rain to stop, and Mam, it did.',
          'It hasn’t rained since. We’re having lovely weather.',
          'Your Wyn',
        ],
      },
      {
        id: 'hall2',
        title: 'Another letter home',
        lines: [
          'Dear Mam,',
          'We still haven’t had any rain. That’s seven months now. There’s nothing left in the purple vat but mud. The men have to fetch our water from the cistern, and it used to be ten steps down to the water, and now it’s sixty.',
          'Nobody dares to say it to Mistress Teasel, but she knows. She goes out every morning and asks the sky very politely for rain, and nothing happens.',
          'Please send me some socks, and a bottle of rain if you have any.',
          'Your Wyn',
        ],
      },
      {
        id: 'hall3',
        title: 'Pinned to the back of the cloth',
        lines: [
          'Dear Mam,',
          'We’ve stopped working on the circles. The lights in the valley are going out, and Mistress Teasel wants us to weave all of them into the big cloth, each lamp in the right window, so that they won’t be forgotten. We do one row every night. There are fewer lamps each time. There’s one corner of the sky where she won’t let us put any stars, because she says that there weren’t any.',
          'She says that it’s her fault. She told the rain to stop, and it never listened to her again. She’s fallen asleep at the loom now, and I can’t wake her, so I’ve put a blanket round her. I’ll finish this row, and then I’ll write you a proper letter.',
        ],
        note: 'It isn’t signed. The needle is still in the cloth.',
      },
    ],
    ending: 'Orla Teasel, a master weaver. She drew five circles, and it never rained again.',
  },
  {
    ruin: 'cistern',
    texts: [
      {
        id: 'cistern1',
        title: 'Cut into the steps',
        lines: [
          'On the tenth step: “The water was up to here at planting time.”',
          'On the twentieth: “Up to here at haymaking. There’s still plenty.”',
          'On the thirty-first: “Harvest. We’re only using it for drinking now.”',
        ],
      },
      {
        id: 'cistern2',
        title: 'A wall of wishes',
        lines: ['Rain.', 'Rain.', 'Rain, please.', 'A pony.', 'Rain.', 'Rain, or else a pony.'],
        note: 'They’re scratched into the wall above the place where people threw in their coins and made a wish. The two about the pony are lower down than the others, at the height of a child.',
      },
      {
        id: 'cistern3',
        title: 'At the foot of the stair',
        lines: [
          'We drew lots for who should go up to the hall and tell Mistress Teasel that nobody blames her for the drought. It was me. She thanked me, and said that it was kind but it wasn’t true. We sat together for a while.',
          'Everyone has come down here now, because it’s cool. There’s one cup of water left. We’ve passed it round the whole village twice, and it’s still full, because nobody will take the last of it from the others.',
        ],
      },
    ],
    ending:
      'The people of the village below the weavers’ hall. They stayed together until the end.',
  },
  {
    ruin: 'barrow',
    texts: [
      {
        id: 'barrow1',
        title: 'Cut into the doorpost',
        lines: [
          'I’ve drawn seven circles. For the eighth I have to give up a night of sleep, and I’ll never get it back. It will have to wait. My son Pip has a bad cough, and I’m sitting up with him every night.',
          'Hale Marrin',
        ],
      },
      {
        id: 'barrow2',
        title: 'Sixty-one notches',
        lines: [
          'Beside the fourth notch: “Better.”',
          'Beside the ninth: “Worse.”',
          'Beside the twentieth: “He wanted the story about the horse twice.”',
          'Beside the forty-fourth: “The river has stopped. I’ll see to it when he’s well.”',
          'Beside the fifty-second: “He asked me who was looking in. I’ve hung a blanket over the door.”',
          'Beside the sixtieth: “He was asleep before I got to the horse.”',
        ],
      },
      {
        id: 'barrow3',
        title: 'Low down, by the smallest place in the row',
        lines: [
          'Pip has fallen asleep, and I can’t wake him. It isn’t the cough. Everyone in the valley is asleep.',
          'I could draw the eighth circle now. But it asks for a night of mine, and I’ve given all of mine to him. I’d do the same again.',
          'I’ve put his horse where he can reach it, and I’m going to lie down next to him.',
        ],
        note: 'You’d taken this place for a grave. You put your ear against the stones and hold your breath. After a very long time, you hear somebody breathing on the other side. They’re all still alive in there, and asleep.',
      },
    ],
    ending: 'Hale Marrin, a shepherd. He drew seven circles, and then he looked after his son.',
  },
  {
    ruin: 'observatory',
    texts: [
      {
        id: 'observatory1',
        title: 'Observing log, volume 1',
        lines: [
          'I have completed five circles. The sixth is dangerous, and must not be attempted on just any night. I have begun a table of the favourable ones.',
          'Cloudy.',
        ],
        note: 'Somebody has written in the margin, in green: “Supper’s ready. I.” The “I” must stand for Ilse, his wife.',
      },
      {
        id: 'observatory2',
        title: 'Observing log, volume 19',
        lines: [
          'The table is now correct to a quarter of an hour. The next favourable night will be in forty-one years. I can wait.',
          'Three stars are missing in the north. I have cleaned the lens.',
          'Cloudy.',
        ],
        note: 'In green: “You said that at our wedding too. It’s stew tonight. You didn’t come up, so I’ve brought it down to you. I.”',
      },
      {
        id: 'observatory3',
        title: 'Observing log, last volume',
        lines: [
          'Tonight is the night. All the instruments agree. I went up to fetch Ilse, because I wanted her to see it.',
          'She was asleep in her chair, and so was everyone else in the street, and I couldn’t wake any of them. My first calculations were on the table under her hand. She had found the mistake. I forgot a nought in volume 1. Any night would have been good enough. I could have done it forty-one years ago.',
          'Clear.',
        ],
        note: 'There’s nothing in green on this page.',
      },
    ],
    ending:
      'Aldous Finch, an astronomer. He drew five circles, and waited forty-one years for the right night.',
  },
  {
    ruin: 'archive',
    texts: [
      {
        id: 'archive1',
        title: 'The librarian’s daybook',
        lines: [
          'That reader was here again after dark. Very quiet and very polite, and wears gloves. Always puts everything back on the right shelf.',
          'The scrolls that they’ve borrowed feel lighter afterwards. I must look into it.',
        ],
      },
      {
        id: 'archive2',
        title: 'A notice to readers',
        lines: [
          'Knives are not allowed in the reading room. This notice is meant for one reader in particular, and that reader knows who they are.',
          'I’ve seen you crying over the old maps, and I’m sorry for whatever has happened to you. But please stop cutting the words out of my books. We have no other copies.',
        ],
      },
      {
        id: 'archive3',
        title: 'A list in a neat hand',
        lines: [
          'The shepherd. Seven circles.',
          'The surveyor. Seven.',
          'The astronomer. Five.',
          'The weaver. Five.',
          'The mill. Five, by vote.',
          'The potter. Five, and one that they threw away.',
          'The beekeeper. Five. She only had to ask her neighbour for help.',
        ],
        note: 'That makes seven. There was an eighth name above them, but somebody has scraped at it until there’s a hole in the paper. You can still read the number beside it, which is an eight. At the bottom there’s an empty line, ready for the next name.',
      },
    ],
    ending: 'Whoever wrote this list knew all of the makers, and watched every one of them fail.',
  },
  {
    ruin: 'workshop',
    texts: [
      {
        id: 'workshop1',
        title: 'Pencil marks on the door frame',
        lines: ['I got this far.', 'I got this far.', 'I got this far.'],
        note: 'There are nine marks, one above another, like the ones that parents make to measure a growing child. You stand with your back against the door frame. The ninth mark is exactly as tall as you are, and nobody has written anything beside it yet.',
      },
      {
        id: 'workshop2',
        title: 'A slate by the door',
        lines: [
          'Flour',
          'Lamp oil',
          'String',
          'Something for supper',
          'Ask if somebody could help for a while',
        ],
        note: 'It’s a list of things to do. The last line has been rubbed out and written again several times. Whoever woke the world was tired, and didn’t like to ask for help.',
      },
      {
        id: 'workshop3',
        title: 'Under the bench',
        lines: [
          'To whoever’s next.',
          'You probably think that you have to be clever, or brave, or chosen for this. I wasn’t. I was up early, it was dark, and somebody had to do something about it.',
          'Your circles don’t have to be perfect, and any night will do. If somebody knocks on your door, let them in. If they call you for supper, go. You can’t do this all by yourself.',
          'Put a lamp in the north window. There’s something out there, and I never dared to look at it properly. I think that was a mistake.',
          'I’ve left you the broom. If you’re reading this, I’ve probably fallen asleep. Please come and wake me.',
        ],
        note: 'You read it twice, sitting on the floor. Every one of the eight makers needed this letter, and it was here all the time. Then you get up, take the broom and sweep.',
      },
    ],
    ending: 'The first maker, who woke the world. They finished all nine circles.',
  },
];

/**
 * Each of the eight left a word. They come out from under the player's own chisel as the runes add
 * up. The numbers are lower than what the Waking asks for, so everyone finds them all.
 */
export const RUNE_TEXTS: StrayText[] = [
  {
    id: 'glow',
    title: 'Glow, in the beekeeper’s hand',
    goal: { total: 'carved', amount: 10 },
    lines: ['Glow.', 'So that Joss can find the gate in the dark.'],
    note: 'You were carving an ordinary rune when the chisel moved by itself and carved these words instead. They look worn, as if they were hundreds of years old. You know the handwriting. It’s the beekeeper’s.',
  },
  {
    id: 'reap',
    title: 'Reap, in forty hands',
    goal: { total: 'carved', amount: 75 },
    lines: ['Reap.', 'Carried, thirty-nine to one.'],
    note: 'Each stroke of the word was carved by a different person. The last one is as deep as your finger, and much too wide for any human hand. That must have been the giant.',
  },
  {
    id: 'temper',
    title: 'Temper, in the potter’s hand',
    goal: { total: 'carved', amount: 300 },
    lines: ['Temper.', 'Temper.', 'Temper.', 'That will have to do.'],
    note: 'You’ve carved the word four times without wanting to. Only the last one glows, and it has a small chip in it.',
  },
  {
    id: 'wright',
    title: 'Wright, in the weaver’s hand',
    goal: { total: 'carved', amount: 1_000 },
    lines: ['Wright.', 'Check everything twice. Then check what you said.'],
    note: 'There’s a groove along the top of the stone, as if rain had been running over it for years.',
  },
  {
    id: 'ken',
    title: 'Ken, in the stargazer’s hand',
    goal: { total: 'carved', amount: 2_500 },
    lines: ['Ken.', 'Correct to the quarter hour.'],
    note: 'Somebody has added in much smaller letters: “He was the same about the washing-up.” That can only be his wife.',
  },
  {
    id: 'wend',
    title: 'Wend, in the surveyor’s hand',
    goal: { total: 'carved', amount: 5_000 },
    lines: ['Wend.', 'To whichever of me finds this: home is in the other direction.'],
    note: 'There’s an arrow under it. However you turn the stone, the arrow points towards you.',
  },
  {
    id: 'stead',
    title: 'Stead, in the shepherd’s hand',
    goal: { total: 'carved', amount: 9_000 },
    lines: [
      'Stead.',
      'It means staying where you’re needed. I looked for a better word, and there isn’t one.',
    ],
    note: 'Beside it, a child has tried to copy the letters. They’re wobbly and much too big, and the S is backwards.',
  },
  {
    id: 'steep',
    title: 'Steep, in a hand you nearly know',
    goal: { total: 'carved', amount: 13_000 },
    lines: [
      'Steep.',
      'I used to tell myself that I could take my time. I thought that there was plenty of it.',
    ],
    note: 'It’s the oldest of the eight words. Somebody began to scrape it out, stopped halfway, and then carved the letters again to make them clear. You know that handwriting too, but you can’t think where you’ve seen it.',
  },
];

/** The rest turn up all over the game. */
export const STRAY_TEXTS: StrayText[] = [
  {
    id: 'label',
    title: 'A label under a label',
    goal: { total: 'brewed', amount: 50 },
    lines: [
      'Aldery’s No. 4, for the nerves. One spoonful at bedtime. Take two if you’ve been drawing circles.',
    ],
    note: 'You bought a box of old bottles at the market, and this one must have come from the turf house. You wash it and put it at the front of the shelf.',
  },
  {
    id: 'drawing',
    title: 'Something your familiar found',
    goal: { total: 'trips', amount: 10 },
    lines: [
      'Our mill, by Tam Fennimore, aged 6.',
      'This is me. This is all of us holding hands. This is the mouse.',
    ],
    note: 'It’s a child’s drawing in charcoal, on the back of a flour bag. The mouse is wearing a hat and boots, and it’s taller than the mill.',
  },
  {
    id: 'hum',
    title: 'What the wisp was humming',
    goal: { total: 'caught', amount: 15 },
    lines: ['One, two, three, four, five, six, seven, eight…'],
    note: 'You hold it up to your ear. It’s counting under its breath, the way people do when they’re trying to stay awake. It gets to eight, loses its place and starts again.',
  },
  {
    id: 'candles',
    title: 'A candlemaker’s bill',
    goal: { total: 'performed', amount: 20 },
    lines: [
      'To A. Finch, at the observatory: 14,965 candles, for use at night, over forty-one years.',
      'Paid in full by Mrs Finch, with thanks. She asks if you could please run out of candles for a while, so that he’ll come up and go to bed.',
    ],
    note: 'It was wrapped round the last few candles in a very old box.',
  },
  {
    id: 'boundary',
    title: 'Under the foundations',
    goal: { total: 'bought', amount: 500 },
    lines: ['Surveyed and found correct. P. Holloway.', 'So did I. P. Holloway.', 'Me too. P.H.'],
    note: 'It’s a boundary stone that was set by the surveyor, or by three of her. You put up your wall without knowing that it was there, and the wall is exactly on the line.',
  },
];
