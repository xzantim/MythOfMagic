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
          'Day 1. Found a book in the thatch. Two good pages in it. Did the first ring on the table, as the floor in here is earth, and you could sweep that until you came out the other side.',
          'Day 2. Second ring. No sun.',
          'Day 3. Second ring. My shadow wouldn’t leave. Told it I’d got all day.',
          'Day 4. Second ring. It had also got all day.',
          'Day 9. Second ring. It’s gone and sat with the bees.',
        ],
        note: 'So you weren’t the first. You look at the burned table for a while. She’d have been about your height, going by the cupboard.',
      },
      {
        id: 'house2',
        title: 'A letter that wasn’t sent',
        lines: [
          'Dear Joss,',
          'You asked me at the gate if I was keeping well, and I said yes. What I ought to have told you is that I’ve drawn four rings now and I can warm a room by sitting in it, and the bees have stopped coming home, and I’m frightened most of the time.',
          'I expect you’d have come in if I’d said. You’d have wanted to help. I’ll tell you all about it when it’s finished.',
          'Nan Aldery',
        ],
        note: 'You find it folded in four, at the back of a shelf.',
      },
      {
        id: 'house3',
        title: 'The other side of the cupboard door',
        lines: [
          'Day 212. The sixth one says to lie down, and that I’ll be heavier when I get up. I’ve been trying to think who’d give me a hand. There isn’t anybody who knows.',
          'Doing it anyway. Bread’s in the crock.',
        ],
        note: 'Under it there’s a different hand, in pencil. “Nan’s chimney has been cold since Tuesday. I’ve knocked. I’ll sit on her step a while in case she’s only gone to the hives. The air is so heavy today. Everyone’s yawning. Joss.”',
      },
    ],
    ending: 'Nan Aldery, who kept bees. She drew five circles and didn’t tell anyone.',
  },
  {
    ruin: 'mill',
    texts: [
      {
        id: 'mill1',
        title: 'Minutes of the Mill Company, the first',
        lines: [
          'Present: all forty households.',
          'Moved by the miller, that a thing of this size oughtn’t to fall to any one person, and that the work and the credit be shared out evenly. Carried, with cheering.',
          'Moved, that the book be kept at the mill, in the dry. Carried.',
          'Moved, that somebody sweep the floor. No volunteers.',
        ],
        note: 'The wax at the bottom is stamped with an ear of wheat.',
      },
      {
        id: 'mill2',
        title: 'Minutes of the Mill Company, the thirty-first',
        lines: [
          'The first ring was drawn again, as the Fennimores had breathed in early. It closed at the ninth attempt.',
          'Two sacks a week are still going missing. The miller says it’s mice. Asked what size of mice, he said he’d rather not go into it.',
          'The river is down by another hand. A committee was formed to look at the river.',
        ],
      },
      {
        id: 'mill3',
        title: 'Minutes of the Mill Company, the last',
        lines: [
          'The fifth ring is complete, after a show of hands on what to say to the rain.',
          'Sixth ring. The book asks for one person to lie down in it. The Company has written to ask if it could be forty people, for a fortieth of the time each. The book hasn’t replied.',
          'Names were invited. There was a long silence. It was agreed to come back to it next week.',
          'Present: eleven.',
        ],
        note: 'The rest of the pages have been ruled up ready, with the dates filled in.',
      },
    ],
    ending: 'The Mill Company, all forty households. They drew five circles, by vote.',
  },
  {
    ruin: 'kilns',
    texts: [
      {
        id: 'kilns1',
        title: 'Firing log, kiln one',
        lines: [
          'Chalk rubs out. Ink runs. I’m making mine in clay. Then it’ll have been done once, and properly, and nobody will ever need to do it again.',
          'First ring. Hairline crack at the join. Broke it up.',
          'First ring. Slight wobble. Broke it up.',
          'First ring. Good. I can do better.',
        ],
      },
      {
        id: 'kilns2',
        title: 'Firing log, kiln nine',
        lines: [
          'Five rings. People stop at the fence and tell me they’re lovely. They aren’t looking properly. There’s a thumbprint on the underside of the fourth.',
          'Broke up all five and started again from the first.',
          'The baker came by to say the lamps are burning low in the village. Told her to try cleaning the glass.',
        ],
        note: 'It’s signed Corin Vell. The signature has been rubbed out and done again, a bit straighter.',
      },
      {
        id: 'kilns3',
        title: 'Firing log, kiln eleven',
        lines: [
          'Sixth ring, two hundred and eleventh firing. The cat walked across it while it was wet.',
          'It rang when I tapped it. None of the others has ever done that. The floor shook, and I felt as heavy as a hill. But there are four paw marks in the glaze, so I’ve thrown it out.',
          'Will light number eleven tonight and start afresh. I’m only going to shut my eyes while it comes up to heat.',
        ],
        note: 'You go back out to the last kiln and put your hand on the bricks. It’s still slightly warm.',
      },
    ],
    ending:
      'Corin Vell, potter. They drew five circles that they were happy with, and a sixth that they threw away.',
  },
  {
    ruin: 'milestone',
    texts: [
      {
        id: 'milestone1',
        title: 'The toll book, in spring',
        lines: [
          'Passed, going north: P. Holloway, surveyor. On foot, no geese. Paid.',
          'Passed, going south, same hour: P. Holloway, surveyor. Paid again and didn’t complain. She says she finished her seventh ring this morning, and she’s seeing how far it goes.',
        ],
      },
      {
        id: 'milestone2',
        title: 'The toll book, at harvest',
        lines: [
          'P. Holloway through all four gates before breakfast. She waved to herself.',
          'The one from the east looked well. The one from the west couldn’t think of the word for “bridge”. I asked which of them lives here, and they had to talk it over.',
        ],
        note: 'In the margin the keeper has begun a list of them, by hat.',
      },
      {
        id: 'milestone3',
        title: 'The toll book, last page',
        lines: [
          'A great many people on the road today, all with bundles, all looking for somewhere with more daylight. P. Holloway stood on the crossing and tried to give directions. I counted thirty of her, and no two pointing the same way.',
          'She still has the eighth ring to do. She told me that it needs one whole person to lie down in it, and she’s been trying since spring to get everybody home on the same night.',
          'No tolls taken. I gave the last one of her my chair.',
        ],
      },
    ],
    ending: 'Perrin Holloway, surveyor. She drew seven circles and couldn’t get back to being one.',
  },
  {
    ruin: 'hall',
    texts: [
      {
        id: 'hall1',
        title: 'An apprentice’s letter home',
        lines: [
          'Dear Mam,',
          'The hall is very grand and the food’s all right. Mistress Teasel is doing the great rings in dyed thread, so they’ll wear well. It rained on the fifth one for a month. On Tuesday she went out in it in her good boots and told it to stop, and Mam, she meant it. You never heard anyone mean a thing so much.',
          'It’s been lovely ever since.',
          'Your Wyn',
        ],
      },
      {
        id: 'hall2',
        title: 'Another letter home',
        lines: [
          'Dear Mam,',
          'Still lovely. That’s eleven weeks. The purple vat has gone down to mud. The men walk over to the cistern for our water, and it’s sixty steps down now where it used to be ten.',
          'Nobody likes to say anything to her. She goes out every morning and asks the sky, ever so nicely, and it looks the other way.',
          'Please send socks, and a bottle of rain if you’ve got one put by.',
          'Your Wyn',
        ],
      },
      {
        id: 'hall3',
        title: 'Pinned to the back of the cloth',
        lines: [
          'Dear Mam,',
          'We’ve stopped work on the rings. She wants us to put everyone’s lamps into the big cloth, each in the right window, so there’s a record. We do a row a night. There’s always less to do than there was.',
          'She says she told it when to stop and never thought to tell it when to start again. She’s fallen asleep at the loom, so I’ve put a blanket round her. I’ll finish this row and then I’ll write you a proper letter.',
        ],
        note: 'It isn’t signed. The needle is still in the cloth.',
      },
    ],
    ending: 'Orla Teasel, master weaver. She drew five circles, and the rain never forgave her.',
  },
  {
    ruin: 'cistern',
    texts: [
      {
        id: 'cistern1',
        title: 'Cut into the steps',
        lines: [
          'On the tenth: “Water to here at planting.”',
          'On the twentieth: “To here at haymaking. Nothing to worry about.”',
          'On the thirty-first: “We’re not worrying.”',
        ],
      },
      {
        id: 'cistern2',
        title: 'A wall of wishes',
        lines: ['Rain.', 'Rain.', 'Rain, please.', 'A pony.', 'Rain.', 'Rain, or else a pony.'],
        note: 'They’re scratched above the ledge where people stood to throw their coins in. The two about the pony are lower down than the others.',
      },
      {
        id: 'cistern3',
        title: 'At the foot of the stair',
        lines: [
          'We drew lots for who’d go up to the hall and tell Mistress Teasel that nobody blamed her. I lost, so I went, and I told her. She said it was kind of us, and that it wasn’t true. We sat for a bit.',
          'It’s cool down here, and everyone’s come. There’s a cupful left at the bottom. It’s been round the whole village twice, and it’s still full.',
        ],
      },
    ],
    ending: 'The village below the weavers’ hall, in the same dry year. They waited together.',
  },
  {
    ruin: 'barrow',
    texts: [
      {
        id: 'barrow1',
        title: 'Cut into the doorpost',
        lines: [
          'Seven done. The eighth wants a night of mine. I’ve told it that it’ll have to wait. Pip has the cough, and I’m sitting up.',
          'Hale Marrin',
        ],
      },
      {
        id: 'barrow2',
        title: 'Sixty-one notches',
        lines: [
          'By the fourth: “Better.”',
          'By the ninth: “Worse.”',
          'By the twentieth: “Wanted the horse story twice.”',
          'By the forty-fourth: “River’s stopped. Will see to it when he’s well.”',
          'By the sixtieth: “Wanted the horse story. Asleep before the horse.”',
        ],
      },
      {
        id: 'barrow3',
        title: 'Low down, by the smallest place in the row',
        lines: [
          'He’s asleep, and it isn’t the cough. The whole valley has fallen asleep, as gently as you like.',
          'I could draw it now. I’d have every night there is. But it asks for one of mine, and I gave them all to him, and I’d do the same again.',
          'I’ve put the horse where he can reach it.',
        ],
        note: 'You’d taken this place for a grave. You put your ear against the stones, next to the little one, and hold your breath. After a very long time, somebody on the other side lets go of theirs.',
      },
    ],
    ending: 'Hale Marrin, shepherd. He drew seven circles and never had a night to spare.',
  },
  {
    ruin: 'observatory',
    texts: [
      {
        id: 'observatory1',
        title: 'Observing log, volume 1',
        lines: [
          'Five circles completed. The sixth is plainly not to be attempted on just any night. Have begun a table of the favourable ones.',
          'Cloudy.',
        ],
        note: 'Somebody has written in the margin, in green: “Supper’s ready. I.” That must be his wife, Ilse.',
      },
      {
        id: 'observatory2',
        title: 'Observing log, volume 19',
        lines: [
          'The table is now correct to the quarter hour. The next favourable night falls in forty-one years’ time. I’ve waited for worse things.',
          'Cloudy.',
        ],
        note: 'In green: “You said that at the wedding. It’s stew tonight. I’ve brought it down to you, as you won’t come up. I.”',
      },
      {
        id: 'observatory3',
        title: 'Observing log, last volume',
        lines: [
          'Tonight. All the instruments agree. Went up to fetch Ilse, so that she could see it.',
          'She’d fallen asleep in her chair with the lamp lit, and so had the rest of the street. My old workings were on the table, under her hand. She’d found it. I dropped a nought in volume 1. It would have done on any night at all.',
          'Clear.',
        ],
        note: 'There’s nothing in green.',
      },
    ],
    ending: 'Aldous Finch, astronomer. He drew five circles and waited for the right night.',
  },
  {
    ruin: 'archive',
    texts: [
      {
        id: 'archive1',
        title: 'The librarian’s daybook',
        lines: [
          'That reader again, after dark. Very quiet, very civil, wears gloves. Puts everything back on the right shelf.',
          'The scrolls seem lighter afterwards. I must be getting stronger.',
        ],
      },
      {
        id: 'archive2',
        title: 'A notice to readers',
        lines: [
          'Readers are reminded that knives are not allowed in the reading room. This means you. You know who you are.',
          'I’ve seen you crying over the maps, and I’m sorry for your trouble. But they’re the only maps we’ve got.',
        ],
      },
      {
        id: 'archive3',
        title: 'A list in a neat hand',
        lines: [
          'The shepherd. Seven.',
          'The surveyor. Seven.',
          'The stargazer. Five.',
          'The weaver. Five.',
          'The mill. Five, by vote.',
          'The potter. Five, and one they threw out.',
          'The beekeeper. Five. She only had to knock on a door.',
        ],
        note: 'That’s seven. There was an eighth above them, but somebody has scraped at the name until the page has worn thin. You can still make out the number. It’s an eight. At the bottom there’s a line ruled for the next one.',
      },
    ],
    ending:
      'Whoever kept this list saw every one of them fail, and stayed until the last lamp went out.',
  },
  {
    ruin: 'workshop',
    texts: [
      {
        id: 'workshop1',
        title: 'Pencil marks on the door frame',
        lines: ['Got this far.', 'Got this far.', 'Got this far.'],
        note: 'There are nine marks, one above another, as if somebody had been measuring a growing child. You stand with your back to the frame, feeling silly, and put your hand flat on your head. It’s the ninth one exactly. There’s nothing written beside it.',
      },
      {
        id: 'workshop2',
        title: 'A slate by the door',
        lines: [
          'Flour',
          'Lamp oil',
          'String',
          'Something for supper',
          'Ask if anyone would mind taking over for a bit',
        ],
        note: 'The last line has been rubbed out with a sleeve and then written in again, more than once by the look of it.',
      },
      {
        id: 'workshop3',
        title: 'Under the bench',
        lines: [
          'To whoever’s next.',
          'You’ll think you have to be ready, or clever, or picked out for it. I was up early and it was dark, that’s all.',
          'It doesn’t have to be neat. Any night will do. If someone knocks, let them in, and if they call you for supper, go.',
          'I’ve left the broom where you’ll find it. If you’re reading this I expect I’ve nodded off. Don’t wake me unless it’s urgent.',
        ],
        note: 'You read it twice, sitting on the floor. Then you get up and sweep.',
      },
    ],
    ending:
      'The first maker of all. Somebody small, who was up before anyone else and finished all nine circles.',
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
    lines: ['Glow.', 'So Joss can find the gate in the dark.'],
    note: 'You were cutting an ordinary letter when the chisel turned in your hand and cut these instead. The stone is new, but the writing is worn, as if people had been touching it for a thousand years.',
  },
  {
    id: 'reap',
    title: 'Reap, in forty hands',
    goal: { total: 'carved', amount: 75 },
    lines: ['Reap.', 'Carried, thirty-nine to one.'],
    note: 'Every stroke was cut by somebody different. The last one is as deep as your finger and much too wide for any human hand. That must be the one that the miller called mice.',
  },
  {
    id: 'temper',
    title: 'Temper, in the potter’s hand',
    goal: { total: 'carved', amount: 300 },
    lines: ['Temper.', 'Temper.', 'Temper.', 'That’ll have to do.'],
    note: 'You’ve cut the word four times. Only the last one glows, and it has a chip out of it.',
  },
  {
    id: 'wright',
    title: 'Wright, in the weaver’s hand',
    goal: { total: 'carved', amount: 1_000 },
    lines: ['Wright.', 'Check everything twice. Then check what you said.'],
    note: 'There’s a groove along the top of the stone, as if rain had been falling on it for years.',
  },
  {
    id: 'ken',
    title: 'Ken, in the stargazer’s hand',
    goal: { total: 'carved', amount: 2_500 },
    lines: ['Ken.', 'Correct to the quarter hour.'],
    note: 'Beneath it, in smaller letters that a green pencil might have made: “He means it to be romantic.”',
  },
  {
    id: 'wend',
    title: 'Wend, in the surveyor’s hand',
    goal: { total: 'carved', amount: 5_000 },
    lines: ['Wend.', 'Whichever of me finds this one: home is the other way.'],
    note: 'There’s an arrow under it. However you turn the stone, the arrow points at you.',
  },
  {
    id: 'stead',
    title: 'Stead, in the shepherd’s hand',
    goal: { total: 'carved', amount: 9_000 },
    lines: [
      'Stead.',
      'It means staying where you’re needed. I looked for a longer word and there isn’t one.',
    ],
    note: 'Beside it there’s another go at the same letters, wobbly and much too big. The S is backwards.',
  },
  {
    id: 'steep',
    title: 'Steep, in a hand you nearly know',
    goal: { total: 'carved', amount: 13_000 },
    lines: [
      'Steep.',
      'Take your time, I used to tell myself. There was all the time in the world.',
    ],
    note: 'It’s the oldest of the eight. Somebody began to scrape it out, stopped halfway, and then went over the letters again to make them clear.',
  },
];

/** The rest turn up all over the game. */
export const STRAY_TEXTS: StrayText[] = [
  {
    id: 'label',
    title: 'A label under a label',
    goal: { total: 'brewed', amount: 50 },
    lines: [
      'Aldery’s No. 4, for the nerves. One spoonful at bedtime, or two if you’ve been drawing anything.',
    ],
    note: 'You’d been wondering where that box of old bottles came from. You wash this one, and put it at the front of the shelf.',
  },
  {
    id: 'drawing',
    title: 'Something your familiar found',
    goal: { total: 'trips', amount: 10 },
    lines: [
      'Our mill, by Tam Fennimore, aged 6.',
      'This is me. This is everyone holding hands. This is the mouse.',
    ],
    note: 'It’s in charcoal, on the back of a flour bag. The mouse is wearing a hat and boots, and it’s taller than the mill.',
  },
  {
    id: 'hum',
    title: 'What the wisp was humming',
    goal: { total: 'caught', amount: 15 },
    lines: ['One, two, three, four, five, six, seven, eight...'],
    note: 'You hold it up to your ear. It’s counting under its breath, in the voice of somebody who’s trying to stay awake. It gets as far as eight, and loses its place, and starts again.',
  },
  {
    id: 'candles',
    title: 'A candle-maker’s bill',
    goal: { total: 'performed', amount: 20 },
    lines: [
      'To A. Finch, at the tower: 14,965 candles, for night use, over forty-one years.',
      'Settled in full by Mrs Finch, with thanks. She asks if we could possibly run out.',
    ],
    note: 'It was wrapped round the last few candles in a very old box. They burn with a green flame.',
  },
  {
    id: 'boundary',
    title: 'Under the foundations',
    goal: { total: 'bought', amount: 500 },
    lines: ['Surveyed and found correct. P. Holloway.', 'So did I. P. Holloway.', 'Me too. P.H.'],
    note: 'It’s a boundary stone. You built over it without knowing, and your wall turns out to be exactly on the line.',
  },
];
