import type { RuinId } from './archaeology.data';
import type { LostText, LostTitle } from './lore.data';

/**
 * What the lost texts say. It's a lot of words, and a new player doesn't need them, so only parts of
 * the page that load later may import this file. The titles are in lore.data.ts and makers.data.ts.
 */
const WORDS: Record<string, Omit<LostText, keyof LostTitle>> = {
  house1: {
    lines: [
      'Day 1. Found an old book hidden in the thatch. All the pages are blank, apart from two. Drew the first circle on the kitchen table, because the floor in here is only earth and I can’t sweep it clean.',
      'Day 2. Tried the second circle. It has to be done at noon, in the sun, and it was cloudy.',
      'Day 3. Second circle again. I have to wait until my shadow leaves, and it wouldn’t go.',
      'Day 4. Second circle. I waited until evening. So did my shadow.',
      'Day 9. Second circle. It has worked! My shadow got up and walked off to look at the bees.',
    ],
    note: 'So you weren’t the first to try. You look at the burned table again. She sat here with the same book, and she drew the same circles as you.',
  },
  house2: {
    lines: [
      'Dear Joss,',
      'You asked me at the gate if I was well, and I said yes. That wasn’t true. I’ve found a book with a ritual in it, and I’ve drawn four of the circles. I can warm a whole room by sitting in it now. The bees won’t come near me any more. I’m frightened most of the time.',
      'I know that you’d have come in and helped me if I’d told you. I’ll explain everything when it’s finished.',
      'Nan Aldery',
    ],
    note: 'You find it at the back of a shelf, folded in four. She never gave it to him.',
  },
  house3: {
    lines: [
      'Day 212. For the sixth circle I have to lie down in the middle, and when I get up I’ll be as heavy as a stone. Somebody ought to be here to help me. But nobody knows about it, and it’s too late to explain now.',
      'I’m going to do it tonight.',
    ],
    note: 'Underneath, somebody else has written in pencil: “There’s been no smoke from Nan’s chimney since Tuesday. I’ve knocked, and she doesn’t answer. I’ll sit on her step and wait, in case she’s only out with the bees. Everyone in the village is so tired today. I can hardly keep my own eyes open. Joss.”',
  },
  mill1: {
    lines: [
      'Present: all forty households.',
      'The miller has found a book with a great ritual in it. It was moved that this is too much work for one person, and that all forty households should share it equally. Carried, with cheering.',
      'Moved, that the book be kept at the mill, where it’s dry. Carried.',
      'Moved, that somebody sweep the floor for the first circle. There were no volunteers.',
    ],
    note: 'There’s a wax seal at the bottom, stamped with an ear of wheat.',
  },
  mill2: {
    lines: [
      'The first circle was drawn again, because the Fennimores had breathed in too early. All forty households managed to breathe out together at the ninth attempt.',
      'Two sacks of grain a week are still going missing. The miller says that it’s mice. He was asked how big these mice were, and he didn’t want to say.',
      'The river has dropped by another four inches. A committee was formed to look into it.',
    ],
  },
  mill3: {
    lines: [
      'The fifth circle is finished. The meeting voted on what to say to the rain, and it stopped.',
      'For the sixth circle, one person has to lie down in the middle and take the weight of the whole hill. The meeting asked if forty people could do it for a short time each. It was tried, and it doesn’t work.',
      'It was noted that the weathercock has pointed north since Easter, whatever the wind does. No action was taken.',
      'The chairman asked who would be willing to do it. Nobody spoke for a long time. It was agreed to discuss it again next week.',
      'Present: eleven.',
    ],
    note: 'The next pages have been ruled, and the dates of the next meetings are filled in. There’s nothing else on them.',
  },
  kilns1: {
    lines: [
      'Chalk rubs out and ink runs, so I’m making the circles out of fired clay. I’ll do each of them once, and I’ll do it perfectly, and then nobody will ever need to do it again.',
      'First circle. There’s a hairline crack at the join. Smashed it.',
      'First circle. It’s slightly uneven. Smashed it.',
      'First circle. It works. But I can do better than that, so I smashed it.',
    ],
  },
  kilns2: {
    lines: [
      'I’ve finished five circles, and all of them work. People stop at the fence to tell me how beautiful they are. They haven’t looked closely enough. There’s a thumbprint on the underside of the fourth.',
      'Smashed all five, and started again with the first.',
      'The baker came by. She says that the lamps in the village are burning low and that people are frightened. I told her to clean the glass.',
    ],
    note: 'It’s signed by Corin Vell. They weren’t happy with the signature, and have written it again more neatly.',
  },
  kilns3: {
    lines: [
      'Sixth circle, attempt two hundred and eleven. The cat walked across it while it was wet.',
      'When I took it out of the kiln, it rang like a bell. The floor shook, and for a moment I felt as heavy as a hill. No other attempt has ever done that. But there are four paw prints in the glaze, so I’ve thrown it away.',
      'I’ll light the kiln again tonight and make a better one. I’m very tired. I’ll just close my eyes while it’s heating up.',
    ],
    note: 'You go back to the last kiln and put your hand on the bricks. After four hundred years, they’re still slightly warm.',
  },
  milestone1: {
    lines: [
      'Passed the gate, going north: P. Holloway, surveyor. On foot. Paid.',
      'Passed the gate at the same hour, going south: P. Holloway, surveyor. Paid again and didn’t complain. She says that she finished her seventh circle this morning, and she can be in more than one place now. She’s trying to find out how many.',
    ],
  },
  milestone2: {
    lines: [
      'P. Holloway came through all four gates before breakfast. When two of her met on the crossing, they waved to each other.',
      'One of her asked me for the road to Moonwell Pass. I said that there isn’t one. She said that she’d measured it twice.',
      'The one from the east looked well. The one from the west couldn’t remember the word “bridge”. I asked which of them was the real one, and they weren’t sure.',
    ],
    note: 'The keeper has started a list in the margin, to tell them apart by their hats.',
  },
  milestone3: {
    lines: [
      'A great many people on the road today with all their belongings. They say it’s getting dark where they live, and they’re looking for somewhere with more light. P. Holloway was on the crossing, trying to give them directions. I counted thirty of her, and they all pointed in different directions. Not one of them pointed north.',
      'She still has to draw the eighth circle. She told me that it needs one whole person, and she’s been trying since spring to get herself back together.',
      'I haven’t taken any tolls today. The last one of her was so tired that I gave her my chair.',
    ],
  },
  hall1: {
    lines: [
      'Dear Mam,',
      'The hall is very grand and the food is good. Mistress Teasel has found a great ritual in a book, and she’s making the circles out of dyed thread. She worked on the fifth one for a month, and it rained on it every day. On Tuesday she lost her temper. She went out into the yard and told the rain to stop, and Mam, it did.',
      'It hasn’t rained since. We’re having lovely weather.',
      'Your Wyn',
    ],
  },
  hall2: {
    lines: [
      'Dear Mam,',
      'We still haven’t had any rain. That’s seven months now. There’s nothing left in the purple vat but mud. The men have to fetch our water from the cistern, and it used to be ten steps down to the water, and now it’s sixty.',
      'Nobody dares to say it to Mistress Teasel, but she knows. She goes out every morning and asks the sky very politely for rain, and nothing happens.',
      'Please send me some socks, and a bottle of rain if you have any.',
      'Your Wyn',
    ],
  },
  hall3: {
    lines: [
      'Dear Mam,',
      'We’ve stopped working on the circles. The lights in the valley are going out, and Mistress Teasel wants us to weave all of them into the big cloth, each lamp in the right window, so that they won’t be forgotten. We do one row every night. There are fewer lamps each time. There’s one corner of the sky where she won’t let us put any stars, because she says that there weren’t any.',
      'She says that it’s her fault. She told the rain to stop, and it never listened to her again. She’s fallen asleep at the loom now, and I can’t wake her, so I’ve put a blanket round her. I’ll finish this row, and then I’ll write you a proper letter.',
    ],
    note: 'It isn’t signed. The needle is still in the cloth.',
  },
  cistern1: {
    lines: [
      'On the tenth step: “The water was up to here at planting time.”',
      'On the twentieth: “Up to here at haymaking. There’s still plenty.”',
      'On the thirty-first: “Harvest. We’re only using it for drinking now.”',
    ],
  },
  cistern2: {
    lines: ['Rain.', 'Rain.', 'Rain, please.', 'A pony.', 'Rain.', 'Rain, or else a pony.'],
    note: 'They’re scratched into the wall above the place where people threw in their coins and made a wish. The two about the pony are lower down than the others, at the height of a child.',
  },
  cistern3: {
    lines: [
      'We drew lots for who should go up to the hall and tell Mistress Teasel that nobody blames her for the drought. It was me. She thanked me, and said that it was kind but it wasn’t true. We sat together for a while.',
      'Everyone has come down here now, because it’s cool. There’s one cup of water left. We’ve passed it round the whole village twice, and it’s still full, because nobody will take the last of it from the others.',
    ],
  },
  barrow1: {
    lines: [
      'I’ve drawn seven circles. For the eighth I have to give up a night of sleep, and I’ll never get it back. It will have to wait. My son Pip has a bad cough, and I’m sitting up with him every night.',
      'Hale Marrin',
    ],
  },
  barrow2: {
    lines: [
      'Beside the fourth notch: “Better.”',
      'Beside the ninth: “Worse.”',
      'Beside the twentieth: “He wanted the story about the horse twice.”',
      'Beside the forty-fourth: “The river has stopped. I’ll see to it when he’s well.”',
      'Beside the fifty-second: “He asked me who was looking in. I’ve hung a blanket over the door.”',
      'Beside the sixtieth: “He was asleep before I got to the horse.”',
    ],
  },
  barrow3: {
    lines: [
      'Pip has fallen asleep, and I can’t wake him. It isn’t the cough. Everyone in the valley is asleep.',
      'I could draw the eighth circle now. But it asks for a night of mine, and I’ve given all of mine to him. I’d do the same again.',
      'I’ve put his horse where he can reach it, and I’m going to lie down next to him.',
    ],
    note: 'You’d taken this place for a grave. You put your ear against the stones and hold your breath. After a very long time, you hear somebody breathing on the other side. They’re all still alive in there, and asleep.',
  },
  observatory1: {
    lines: [
      'I have completed five circles. The sixth is dangerous, and must not be attempted on just any night. I have begun a table of the favourable ones.',
      'Cloudy.',
    ],
    note: 'Somebody has written in the margin, in green: “Supper’s ready. I.” The “I” must stand for Ilse, his wife.',
  },
  observatory2: {
    lines: [
      'The table is now correct to a quarter of an hour. The next favourable night will be in forty-one years. I can wait.',
      'Three stars are missing in the north. I have cleaned the lens.',
      'Cloudy.',
    ],
    note: 'In green: “You said that at our wedding too. It’s stew tonight. You didn’t come up, so I’ve brought it down to you. I.”',
  },
  observatory3: {
    lines: [
      'Tonight is the night. All the instruments agree. I went up to fetch Ilse, because I wanted her to see it.',
      'She was asleep in her chair, and so was everyone else in the street, and I couldn’t wake any of them. My first calculations were on the table under her hand. She had found the mistake. I forgot a nought in volume 1. Any night would have been good enough. I could have done it forty-one years ago.',
      'Clear.',
    ],
    note: 'There’s nothing in green on this page.',
  },
  archive1: {
    lines: [
      'That reader was here again after dark. Very quiet and very polite, and wears gloves. Always puts everything back on the right shelf.',
      'The scrolls that they’ve borrowed feel lighter afterwards. I must look into it.',
    ],
  },
  archive2: {
    lines: [
      'Knives are not allowed in the reading room. This notice is meant for one reader in particular, and that reader knows who they are.',
      'I’ve seen you crying over the old maps, and I’m sorry for whatever has happened to you. But please stop cutting the words out of my books. We have no other copies.',
    ],
  },
  archive3: {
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
  workshop1: {
    lines: ['I got this far.', 'I got this far.', 'I got this far.'],
    note: 'There are nine marks, one above another, like the ones that parents make to measure a growing child. You stand with your back against the door frame. The ninth mark is exactly as tall as you are, and nobody has written anything beside it yet.',
  },
  workshop2: {
    lines: [
      'Flour',
      'Lamp oil',
      'String',
      'Something for supper',
      'Ask if somebody could help for a while',
    ],
    note: 'It’s a list of things to do. The last line has been rubbed out and written again several times. Whoever woke the world was tired, and didn’t like to ask for help.',
  },
  workshop3: {
    lines: [
      'To whoever’s next.',
      'You probably think that you have to be clever, or brave, or chosen for this. I wasn’t. I was up early, it was dark, and somebody had to do something about it.',
      'Your circles don’t have to be perfect, and any night will do. If somebody knocks on your door, let them in. If they call you for supper, go. You can’t do this all by yourself.',
      'Put a lamp in the north window. There’s something out there, and I never dared to look at it properly. I think that was a mistake.',
      'I’ve left you the broom. If you’re reading this, I’ve probably fallen asleep. Please come and wake me.',
    ],
    note: 'You read it twice, sitting on the floor. Every one of the eight makers needed this letter, and it was here all the time. Then you get up, take the broom and sweep.',
  },
  glow: {
    lines: ['Glow.', 'So that Joss can find the gate in the dark.'],
    note: 'You were carving an ordinary rune when the chisel moved by itself and carved these words instead. They look worn, as if they were hundreds of years old. You know the handwriting. It’s the beekeeper’s.',
  },
  reap: {
    lines: ['Reap.', 'Carried, thirty-nine to one.'],
    note: 'Each stroke of the word was carved by a different person. The last one is as deep as your finger, and much too wide for any human hand. That must have been the giant.',
  },
  temper: {
    lines: ['Temper.', 'Temper.', 'Temper.', 'That will have to do.'],
    note: 'You’ve carved the word four times without wanting to. Only the last one glows, and it has a small chip in it.',
  },
  wright: {
    lines: ['Wright.', 'Check everything twice. Then check what you said.'],
    note: 'There’s a groove along the top of the stone, as if rain had been running over it for years.',
  },
  ken: {
    lines: ['Ken.', 'Correct to the quarter hour.'],
    note: 'Somebody has added in much smaller letters: “He was the same about the washing-up.” That can only be his wife.',
  },
  wend: {
    lines: ['Wend.', 'To whichever of me finds this: home is in the other direction.'],
    note: 'There’s an arrow under it. However you turn the stone, the arrow points towards you.',
  },
  stead: {
    lines: [
      'Stead.',
      'It means staying where you’re needed. I looked for a better word, and there isn’t one.',
    ],
    note: 'Beside it, a child has tried to copy the letters. They’re wobbly and much too big, and the S is backwards.',
  },
  steep: {
    lines: [
      'Steep.',
      'I used to tell myself that I could take my time. I thought that there was plenty of it.',
    ],
    note: 'It’s the oldest of the eight words. Somebody began to scrape it out, stopped halfway, and then carved the letters again to make them clear. You know that handwriting too, but you can’t think where you’ve seen it.',
  },
  hook: {
    lines: ['One at a time. I mean it this time.'],
    note: 'It’s scratched into the metal, on the side that faces the wall. You bought that hook at the market, in a box of nine, and all nine of them are worn.',
  },
  cooper: {
    lines: [
      'Monday, two mallets going. Forty barrels.',
      'Tuesday, three mallets. Sixty barrels.',
      'Wednesday, four. I sat down for a minute.',
      'Friday, I think. Who has been feeding the cat?',
    ],
    note: 'The barrels are very good. You go and check that everybody in your own house has had their supper.',
  },
  chisel: {
    lines: [
      'They never get tired. I asked myself for a long time how that could be. Then I asked myself who does.',
    ],
    note: 'You read it twice. Then you put the kettle on, and let one of the tools rest until it has boiled.',
  },
  label: {
    lines: [
      'Aldery’s No. 4, for the nerves. One spoonful at bedtime. Take two if you’ve been drawing circles.',
    ],
    note: 'You bought a box of old bottles at the market, and this one must have come from the turf house. You wash it and put it at the front of the shelf.',
  },
  drawing: {
    lines: [
      'Our mill, by Tam Fennimore, aged 6.',
      'This is me. This is all of us holding hands. This is the mouse.',
    ],
    note: 'It’s a child’s drawing in charcoal, on the back of a flour bag. The mouse is wearing a hat and boots, and it’s taller than the mill.',
  },
  hum: {
    lines: ['One, two, three, four, five, six, seven, eight…'],
    note: 'You hold it up to your ear. It’s counting under its breath, the way people do when they’re trying to stay awake. It gets to eight, loses its place and starts again.',
  },
  candles: {
    lines: [
      'To A. Finch, at the observatory: 14,965 candles, for use at night, over forty-one years.',
      'Paid in full by Mrs Finch, with thanks. She asks if you could please run out of candles for a while, so that he’ll come up and go to bed.',
    ],
    note: 'It was wrapped round the last few candles in a very old box.',
  },
  boundary: {
    lines: ['Surveyed and found correct. P. Holloway.', 'So did I. P. Holloway.', 'Me too. P.H.'],
    note: 'It’s a boundary stone that was set by the surveyor, or by three of her. You put up your wall without knowing that it was there, and the wall is exactly on the line.',
  },
  beekeeperPage: {
    lines: [
      'Day 213. Joss knocked while I was on the kitchen floor with chalk on my face. This time I told him to come in. He asked what I was doing, and I told him everything from the beginning. It took until dark.',
      'Then Joss held the lamp, and I drew the sixth circle. While we were busy with it, the bees came home.',
    ],
  },
  millPage: {
    lines: [
      'Present: all forty households, and the giant from under the wheel, who has been given a vote.',
      'Moved by the youngest Fennimore, that she will lie down in the sixth circle, and that the other thirty-nine will sit round the edge and stay with her until it’s done. Carried.',
      'Moved, that somebody sweep the floor. The giant had already done it.',
    ],
  },
  potterPage: {
    lines: [
      'Sixth circle. The cat walked across it again while it was wet.',
      'It rang like a bell, just as it did the last time. There are four paw prints in the glaze. I’ve looked at it all morning, and I don’t want to change anything.',
      'I’m keeping it.',
    ],
  },
  surveyorPage: {
    lines: [
      'P. Holloway came to the crossing at dusk, all thirty of her. I’d made soup. I told her to come in and sit down, as there was plenty for everyone.',
      'When I came back with the spoons, there was only one of her at the table. She looked up at me and said “bridge”. She’d remembered it. Then she ate nine bowls.',
    ],
  },
  weaverPage: {
    lines: [
      'Dear Mam,',
      'This morning Mistress Teasel went out into the yard as usual, but she didn’t ask for anything. She told the sky that she was sorry for how she’d spoken to it, and that it could do whatever it liked. Nothing happened, so we had breakfast.',
      'It started to rain at ten. We’ve put every pot in the hall under the leaks, and Mistress Teasel is dancing in the yard. The ink is running, so I’ll finish this tomorrow.',
      'Your Wyn',
    ],
  },
  shepherdPage: {
    lines: [
      '“The cough has gone. We both slept until noon.”',
      'And further down: “He asked me what the circle was for. I said that it wanted a night of mine, and I didn’t have any left. He said that I’d given him sixty-one, and he could give me one back.”',
      '“So we drew the eighth one together.”',
    ],
  },
  astronomerPage: {
    lines: [
      'Went up for supper when Ilse called me. It was rabbit.',
      'Showed her the table of favourable nights. She looked at it while she was buttering her bread, and told me that I’d forgotten a nought. She’s right. Tonight is as good as any other.',
      'We drew the sixth circle on the kitchen floor when we’d washed up. The sky was cloudy, and it made no difference.',
    ],
    note: 'In green: “I could have told him that years ago, if he’d asked. I.”',
  },
  eighthPage: {
    lines: [
      'There’s a name again at the top of the list, where the hole was. Somebody has mended the paper and written it in, in pencil, so that its owner can change it.',
      'Then they put the list back on the shelf where it belongs.',
    ],
    note: 'The handwriting is your own.',
  },
};

/** Who left the texts in each ruin, and how far they got. The player learns that from the last one. */
export const ENDINGS: Record<RuinId, string> = {
  house: 'Nan Aldery, a beekeeper. She drew five circles and didn’t tell anybody.',
  mill: 'The Mill Company, forty households who did everything together. They drew five circles.',
  kilns:
    'Corin Vell, a potter. They drew five circles that worked and a sixth that they threw away.',
  milestone:
    'Perrin Holloway, a surveyor. She drew seven circles, and she couldn’t become one person again.',
  hall: 'Orla Teasel, a master weaver. She drew five circles, and it never rained again.',
  cistern: 'The people of the village below the weavers’ hall. They stayed together until the end.',
  barrow: 'Hale Marrin, a shepherd. He drew seven circles, and then he looked after his son.',
  observatory:
    'Aldous Finch, an astronomer. He drew five circles, and waited forty-one years for the right night.',
  archive: 'Whoever wrote this list knew all of the makers, and watched every one of them fail.',
  workshop: 'The first maker, who woke the world. They finished all nine circles.',
};

/** A lost text with its words. */
export const withWords = ({ id, title }: LostTitle): LostText => ({ id, title, ...WORDS[id] });
