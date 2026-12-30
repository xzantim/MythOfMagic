import type { FindText, PageText, PlaceText, SceneText, StageText } from './listening-texts.data';

/*
 * What there is to read in the second to the fifth room of the Listening Temple. It belongs to
 * listening-texts.data.ts, which has the first room and puts everything together.
 *
 * What nobody may say yet: the name of what is outside, El's whole name, and where she comes from.
 */

export const COURT_TEXTS: StageText[] = [
  {
    ask: 'This was a court. The floor’s still here. It’s just upside down and in the wrong order.',
    done: 'You turn the stones over, one by one. Each of them has a number on its underside. You only notice that when you get to the ninety-first.',
  },
  {
    ask: 'The dial never had any numbers. People argued about them, so we left them out.',
    done: 'The dial is as wide as a threshing floor, and its hand is as tall as a mast. “The last sundial I had went the other way round,” says El. You laugh. She waits politely until you’ve finished.',
  },
  {
    ask: 'There are two of us here, and three shadows on the wall. Listen for a moment before you say anything.',
    done: '“That was Hob Tansley,” says El. “He thatched roofs, and he wrote things down for us. He isn’t here. But the wall got used to him.”',
    found:
      'You hear somebody cutting straw, and whistling the same four notes. When you look up, the third shadow has a ladder on its shoulder. It touches its hat and walks round the corner.',
  },
  {
    ask: 'Hob had a ladder, and a hook to hang it on. All I’ve got left is the hole where the hook was.',
    done: 'The hook is back in its place, and the ladder is hanging on it.',
  },
  {
    ask: 'The north side gets the worst of the weather. Hob always did it twice.',
    done: 'The north wall has a roof of straw now, as thick as your arm is long. Down in the valley, somebody asks who your thatcher is.',
  },
  {
    ask: 'Hob measured noon here every day for eleven years. He thought he was bad at it.',
    done: 'You try it yourself, and you’re a finger’s width out. “The dial must be crooked,” you say. “That’s what he said,” says El.',
    found:
      'There are four thousand notes like this one, one for each noon. The shadow is a finger’s width out in all of them. He’s apologised for it every time.',
  },
  {
    ask: 'Cover the well, please. It’s deep, and sheep are curious.',
    done: 'You drop a pebble in before you put the cover on. You’ve finished your tea by the time you hear it land.',
  },
  {
    ask: 'There are bees in the south wall. Be nice to them. They’re an old family.',
    done: 'The bees move into their new hives, and leave you a piece of honeycomb on the step. “They were Nan Aldery’s,” says El. “They’ve never stung anybody who said good morning.”',
  },
  {
    ask: 'Now the other half of the court. You didn’t think that was all of it, did you?',
    done: 'You’ve paved more ground than your whole village stands on. The children come up to play on it, and nobody tells them to go home.',
  },
  {
    ask: 'Hob was sent a book once, and he was supposed to pass it on. See if he wrote down how that went.',
    done: '“He put it in the thatch over her bed,” says El. “Then he spent the rest of his life hoping it wouldn’t fall out.”',
    found:
      'The rest of the note is about honey. She seems to have offered him some every time he came. He always said no, and he was always sorry afterwards.',
  },
  {
    ask: 'Four corners, four lamps. The wisps will want to help. Let them think they are.',
    done: 'With all four lamps lit, the dial has four shadows at night, and each one tells a different time.',
  },
  {
    ask: 'Somewhere to sit, please. Hob ate his lunch standing up for eleven years. It bothered me.',
    done: 'You eat your lunch there. It’s the first thing in the whole Temple that’s only there to be comfortable.',
  },
  {
    ask: 'Put your ear to the hand of the dial. Then go and dig for a bit. I need to think.',
    done: 'You hold a string along the hand to see where it points. It points over the wall and over the hills to the north, at a place where there aren’t any stars.',
    found:
      'The hand is humming, very low, like a rope with something heavy on the end. You look up to see what could be pulling at it. There’s only sky.',
  },
  {
    ask: 'One more layer of everything. Then we’ll see what time it is.',
    done: 'The Court stands. A whole market would fit into it, and next week one does.',
  },
];

export const ALMANAC_TEXTS: StageText[] = [
  {
    ask: 'We used to have four hundred almanacs. You’ve got thirty-one. Build for four hundred.',
    done: 'The shelves go up so far that you can’t see the top. You put your thirty-one almanacs on the lowest one. They look like the first guests to arrive at a party.',
  },
  {
    ask: 'There’s a chest of loose pages under the floor. It’s been damp down there since before your village had a name.',
    done: 'You hang the pages on lines, right across the room. For three days you have to walk about bent over, while El goes along the wall and reads them all upside down.',
  },
  {
    ask: 'Read me one of the tide tables. Any of them. No, not that one.',
    done: 'You try to put the almanacs in order, from the oldest to the newest. You can’t. Every one of them starts counting from something you’ve never heard of.',
    found:
      'This one has two moons. The next one has no moon at all, and a column for wolves. “People make mistakes when they’re printing,” says El. You look for the printer’s name. There isn’t one in any of them.',
  },
  {
    ask: 'Ada made her own ink. It comes when it’s called, and it leaves when the wrong person walks in.',
    done: 'You write down your name, and it fades. You say it out loud, and it comes back. You go on doing that until El asks if you’ve finished.',
  },
  {
    ask: 'There was a ladder on that rail. There was also a rule about not riding on it.',
    done: 'The ladder gets from one end of the room to the other in nine seconds. It was a good rule.',
  },
  {
    ask: 'Ada Fennimore was the clerk of the Mill Company. She kept two sets of minutes. One of them was polite.',
    done: '“She watched them for us,” says El. “She was allowed to write everything down. She wasn’t allowed to say any of it.”',
    found:
      'Under every meeting she’s noted how many lamps were burning in the valley, and the last thing that anybody said. The numbers get smaller. So do the words.',
  },
  {
    ask: 'There are mice in the calendars. They’ve already eaten most of March.',
    done: 'The next morning a cat comes up the hill. It walks past all the mice and lies down on its cushion. The mice leave anyway.',
  },
  {
    ask: 'There’s an index at the back. I’d rather you read it while it’s light.',
    done: 'You put the index away on the highest shelf. In the morning it’s on the floor below, open at the same page. “You’ll need it,” says El.',
    found:
      'It’s a list of last evenings, one for each valley, with what people wrote on them. They didn’t write about fires or floods. They wrote what they’d had for supper, and that they were going to sit down for a minute.',
    heard:
      'You hear pages being turned, and a pen. A woman says a word out loud, slowly, to hear how it’s spelt. “Heavy,” she says.',
  },
  {
    ask: 'Ada read all this by one candle, in glasses as thick as the bottom of a bottle. Let’s do it properly.',
    done: 'There are sixty lamps with green shades. When they’re all burning, you can see El’s hands on the wall. She looks at them too, first one side and then the other.',
  },
  {
    ask: 'Somebody tore that page in half, so nobody would have to know all of it. The other half’s in the archive.',
    done: 'You hold the halves together, and the tear closes. “It was nearer again tonight,” says the page. “We’ve stopped writing down how near. It upsets the young ones.”',
  },
  {
    ask: 'One table. It has to be long enough for two people who aren’t speaking to each other.',
    done: 'It has forty chairs. You sit down at one end of it, and El is on the wall at the other. “I can’t hear you,” she says. You haven’t said anything.',
  },
  {
    ask: 'The last shelves, and the letters on the spines. Then I’ve got something to show you.',
    done: 'The Almanac Room stands. It has nine galleries, one above the other, and the cat has slept in all of them.',
  },
];

export const KITCHEN_TEXTS: StageText[] = [
  {
    ask: 'When the chimney draws, people come. You’ll see.',
    done: 'The smoke goes straight up. An hour later there are five people from the village at the gate, asking if something is on fire. They stay for tea.',
  },
  {
    ask: 'Rosa Oake built that oven. She could bake for three hundred. Its door is down at the kilns, because she lent it to somebody.',
    done: 'The oven is as big as a cottage. Its door shuts with a deep, satisfying thud.',
  },
  {
    ask: 'There are ninety hooks. Yes, I know. We liked hooks.',
    done: 'You hang up the last pan, and your spoon hits it by accident. All the other pans join in. It’s a quarter of an hour before you can hear yourself think.',
  },
  {
    ask: 'That’s a good place for a stove. Somebody could sit there.',
    done: 'You’re halfway through, although neither of you mentions it.',
  },
  {
    ask: 'Rosa had a jar of everything. She had one jar of nothing as well, in case anybody asked.',
    done: 'You fill the shelf, and put an empty jar at the end. When you look again, there’s a label on it. “Nothing,” it says, in very neat writing.',
  },
  {
    ask: 'It’ll be cold tonight. Listen at the window. Don’t wipe it.',
    done: 'You light the lamps, and the glass clears. “It was like that on Rosa’s last evening,” says El. “She wrote it down. She thought she’d left the kettle on.”',
    found:
      'There’s no wind. Something breathes out, very slowly, and it goes on for longer than anybody has breath. When you take your ear off the glass, there’s frost on it. It’s on the inside.',
  },
  {
    ask: 'Hang them upside down. They don’t mind.',
    done: 'El stops beside one of the bunches. “Ginger,” she says. “It didn’t grow here, the first few times.” You ask what she means by “the first few times”. She asks if that’s the kettle.',
  },
  {
    ask: 'Bake thirty loaves. Don’t ask me who they’re for.',
    done: 'You put thirty loaves out to cool. In the morning there are four left, and a row of thank-you notes. One of them has a hoofprint for a signature.',
  },
  {
    ask: 'There are twelve cups. Rosa always said that thirteen was unlucky. Then she went back for it.',
    done: 'Now there are thirteen, and one of them has four paw prints in the glaze. It rings when you touch it. For a moment you feel as heavy as a hill, and you don’t mind at all.',
  },
  {
    ask: 'A stove that’s gone out is only furniture. Give it something to burn.',
    done: 'It’s still warm in the morning, and on the morning after that. You find it harder and harder to go home.',
  },
  {
    ask: 'Whatever’s left goes into the pot. Then you can lay the table.',
    done: 'The Kitchen stands. Three hundred people could eat here. Tonight it’s you, and El, and the cat.',
  },
];

export const LOFT_TEXTS: StageText[] = [
  {
    ask: 'Now we’re going up. It’s only a roof. Think of it as a very big hat.',
    done: 'Every beam is a whole tree. You can sit on the highest one and see into four valleys, if you don’t look straight down.',
  },
  {
    ask: 'Nail them on twice. The wind up here takes anything that’s loose.',
    done: 'It’s the best roof in the nine valleys. “We had a better one,” says El. You ask who “we” is, and she talks about gutters until it’s dark.',
  },
  {
    ask: 'Gwenna kept the weather in jars. She started when Wyn went away to be a weaver.',
    done: 'There’s fog in one of them. There’s a small storm in another, and it rattles its lid when you walk past. The last seven are dry. “It didn’t rain,” says El.',
  },
  {
    ask: 'About those gutters. If you get the slope right, they sing.',
    done: 'There are two miles of gutter up here, and every bit of it is in tune. When it rains, people in the valley open their windows to listen.',
    found:
      'The rain runs along the gutter and makes one long note. There’s another one under it, so deep that you hear it with your feet. El stops talking. Then the deep one stops as well.',
  },
  {
    ask: 'Gwenna knitted six pairs of socks, and she never posted them. The address is still on the bag.',
    done: 'The socks have gone to the weavers’ hall. They’re six hundred years late, but all six pairs are by the loom now, under the blanket. “Good,” says El, and then she says it again.',
  },
  {
    ask: 'There were letters too. She told me she’d burned them. Look in the hall.',
    done: '“Would it have helped if she’d posted them?” you ask. El looks at her hands. “I told her not to,” she says.',
    found:
      'There are seven letters. All of them ask what the rain is doing, and not one of them says why.',
  },
  {
    ask: 'There’s rain coming from the north. Come up and listen to it.',
    done: 'You stay up there until it’s over. “It must be a very big hat,” you say. El doesn’t laugh, but you can see her thinking about it.',
    found:
      'It’s raining all round you, and you follow the sound with your ear. High up in the north there’s a place where no rain falls. It runs off on both sides, like water off the brim of a hat. It’s probably the wind.',
  },
  {
    ask: 'It’s only a question. We just never managed to answer it.',
    done: 'El writes the result in the minutes: “The question stays open. So does the window.”',
  },
  {
    ask: 'Now the north wall. I’ve never asked anybody to do this before.',
    done: 'The window is as high as the bell tower, and it looks out at the place without stars. You stand in front of it together for a long time. Nothing happens. “No,” says El. “It wouldn’t, at first.”',
  },
  {
    ask: 'The last of the slates, and then curtains. No. What am I saying? No curtains.',
    done: 'The Rain Loft stands. You can see all nine valleys from up here, and all nine of them can see you.',
  },
];

export const ROOM_PAGES: Record<number, PageText> = {
  25: [
    '“At noon the shadow ought to ',
    { gap: 'stead' },
    '. It doesn’t. It starts to ',
    { gap: 'wend' },
    ' as soon as I look away. I ',
    { gap: 'ken' },
    ' nobody who could tell me why, so I’ll ',
    { gap: 'steep' },
    ', and try again tomorrow.”',
  ],
  29: [
    '“',
    { gap: 'wright' },
    ' the roof, and it’ll ',
    { gap: 'temper' },
    ' for thirty years. Nobody has to ',
    { gap: 'ken' },
    ' that the book’s up there. It can ',
    { gap: 'stead' },
    ' where it is until I’m braver.”',
  ],
  36: [
    '“High water under both moons. ',
    { gap: 'reap' },
    ' the nets before the second one’s up. The red one will ',
    { gap: 'glow' },
    ' until morning, and then the tide will ',
    { gap: 'wend' },
    '.”',
  ],
  39: [
    '“Moved, that somebody ought to ',
    { gap: 'ken' },
    ' why the lamps no longer ',
    { gap: 'glow' },
    ' as they did. Carried. Moved, that we ',
    { gap: 'steep' },
    ' before we ask anybody. Carried, with relief.”',
  ],
  41: [
    '“The third valley. The lamps hardly ',
    { gap: 'glow' },
    ' now. There’s corn to ',
    { gap: 'reap' },
    ', and nobody gets up. They’d rather ',
    { gap: 'stead' },
    ' where they are.”',
  ],
  62: [
    '“I ought to ',
    { gap: 'wend' },
    ' to the post before I change my mind. But I’ve been told to ',
    { gap: 'stead' },
    ' at home, and a promise has to ',
    { gap: 'temper' },
    '. I only want to ',
    { gap: 'ken' },
    ' that you’re warm.”',
  ],
};

export const ROOM_FINDS: Record<string, FindText> = {
  hook: {
    name: 'Hob’s hook',
    signs: [
      'You’ve found two nails and a very old sandwich. He’s been here.',
      'There’s a mark on the beam where something hung for years.',
    ],
    found:
      'It was holding up one end of Nan Aldery’s washing line. He’d lent it to her, and never asked for it back.',
  },
  note: {
    name: 'what Hob left in the thatch',
    signs: [
      'You’ve found some straw that’s newer than the rest. He’s mended this bit four times.',
      'There’s a gap in the thatch, exactly the size of a book.',
    ],
    found:
      'It was pushed in so deep that only a thatcher could have put it there. His tool box was next to it.',
  },
  minutes: {
    name: 'the other minutes',
    signs: [
      'You’ve found the polite ones. They’re very polite.',
      'You’ve found an ink bottle that fills itself up again whenever you empty it.',
    ],
    found:
      'They were behind the clock. Everybody looked at it every day, and nobody ever looked behind it.',
  },
  halfPage: {
    name: 'the other half of the page',
    signs: [
      'You’ve looked through a thousand scrolls. They’re all blank.',
      'You’ve found a scrap with one straight line on it, and another lying down.',
    ],
    found:
      'It’s the only thing here that still has writing on it. Nobody can read half a page, so nobody bothered to take the words away.',
  },
  ovenDoor: {
    name: 'the door of the oven',
    signs: [
      'You’ve found a hinge as long as your arm.',
      'You’ve found the most beautiful rubbish heap you’ve ever seen. The door isn’t in it.',
    ],
    found:
      'Corin Vell had closed up the second kiln with it. There’s a flour bill stuck to the back, with writing on it.',
  },
  cup: {
    name: 'the thirteenth cup',
    signs: [
      'You’ve found a heap of perfect handles, all thrown away.',
      'You’ve found one paw print in the clay, and then another. They’re going towards the last kiln.',
    ],
    found:
      'It was on the step of the last kiln, in a flour bag. “This is the best one,” says the label. Rosa did go back to tell the potter so, but they’d already fallen asleep.',
  },
  letters: {
    name: 'Gwenna’s letters',
    signs: [
      'You’ve found a ball of wool that rolled a long way.',
      'You’ve found some wet footprints by the door. It hasn’t rained here for six hundred years.',
    ],
    found:
      'They were just outside the door of the hall, tied up with a sock. She’d brought them all the way herself, and then she hadn’t knocked.',
  },
};

export const ROOM_PLACES: Record<string, PlaceText> = {
  lamp: {
    question: 'Where should the lamp stand?',
    els: 'dial',
    options: [
      {
        id: 'arch',
        name: 'Under the arch, for people who come in',
        text: 'Now everybody’s shadow gets here a little before they do. “Good,” says El. “Then I can say hello first.”',
      },
      {
        id: 'dial',
        name: 'Beside the dial, so it works at night',
        text: 'At night it’s always the same time now. “About half past supper,” says El. “I like that.”',
      },
      {
        id: 'well',
        name: 'On the edge of the well',
        text: 'There’s a second lamp far down in the water. El looks at it for a while, as if she recognised it.',
      },
    ],
  },
  seat: {
    question: 'Where should the seat be?',
    els: 'dial',
    options: [
      {
        id: 'wall',
        name: 'By the warm wall',
        text: 'The stones are still warm long after sunset. You find out how long by staying there until they’ve gone cold, and it’s nearly midnight by then.',
      },
      {
        id: 'dial',
        name: 'Next to the dial',
        text: '“You can watch the time go by,” says El. “I’ve always thought it goes better if somebody’s watching.”',
      },
      {
        id: 'bees',
        name: 'Beside the hives',
        text: 'The bees fly round you as if you were part of the hill. They’ve decided you live here.',
      },
    ],
  },
  cushion: {
    question: 'Where should the cat’s cushion go?',
    els: 'ladder',
    options: [
      {
        id: 'sill',
        name: 'On the window sill',
        text: 'It gets the morning sun there, and it can look down on everybody.',
      },
      {
        id: 'crate',
        name: 'In the crate that the almanacs came in',
        text: 'There’s a perfectly good cushion now. The cat sleeps on the crate for the first week, to make its point.',
      },
      {
        id: 'ladder',
        name: 'On the third step of the ladder',
        text: '“There was a rule about riding on it,” says El. “It didn’t mention cats.”',
      },
    ],
  },
  chair: {
    question: 'Where should El’s chair stand?',
    els: 'stove',
    options: [
      {
        id: 'stove',
        name: 'By the stove, where the light is good',
        text: 'It’s warm there. You don’t know if she can feel it, but you put it there anyway.',
      },
      {
        id: 'window',
        name: 'By the window',
        text: 'She can see who’s coming up the hill from there. It turns out she always wanted to.',
      },
      {
        id: 'yours',
        name: 'Beside yours',
        text: 'There’s just enough room for two shadows on that piece of wall, if they get on.',
      },
    ],
  },
  cup: {
    question: 'Who gets the thirteenth cup?',
    els: 'guest',
    options: [
      {
        id: 'el',
        name: 'El',
        text: '“I can’t pick it up,” she says. Then she sees you’ve put it where its shadow is next to her hand. She can pick that up.',
      },
      {
        id: 'you',
        name: 'You',
        text: 'Everybody has a cup that’s theirs. This one has been waiting for you for four hundred years.',
      },
      {
        id: 'guest',
        name: 'Whoever comes next',
        text: '“It’s always for whoever comes next,” says El. “That’s why there’s always one more than we need.”',
      },
    ],
  },
  jars: {
    question: 'How do you put the jars in order?',
    els: 'dates',
    options: [
      {
        id: 'dates',
        name: 'By date, as Gwenna did',
        text: 'You can walk along the shelf now and see more than three years go by. The end of it is hard to look at.',
      },
      {
        id: 'loud',
        name: 'From quiet to loud',
        text: 'It begins with mist and ends with thunder. The cat won’t go past the middle.',
      },
      {
        id: 'mixed',
        name: 'So that the dry ones aren’t alone',
        text: 'There’s a jar of rain next to every dry one. In the morning the dry ones have a few drops on the inside.',
      },
    ],
  },
  vote: {
    question: 'What do you write on the paper?',
    button: 'Put it in the box',
    options: [
      {
        id: 'shutters',
        name: '“Shutters. Cover every window.”',
        text: 'El reads it and nods. “I voted for that too,” she says. “I thought if we kept it dark enough in here, it would go away.” You look at the north wall for a long time. Then you take the paper back, and ask her how large the window ought to be.',
      },
      {
        id: 'lamps',
        name: '“No shutters. One great window.”',
        text: 'El reads it twice. “That’s what the young ones wanted,” she says. “I told them it was dangerous. I didn’t tell them how I knew.”',
      },
    ],
  },
};

const seatLine: Record<string, string> = {
  wall: 'You’re both by the warm wall, you on the seat and El above it.',
  dial: 'You’re sitting next to the dial, and El is lying across it, as shadows do.',
  bees: 'You’re sitting beside the hives, and El is on the wall behind them.',
};
const chairLine: Record<string, string> = {
  stove: 'You put the second chair by the stove, where the light falls on the wall.',
  window: 'You put the second chair by the window, and a lamp on the floor in front of it.',
  yours:
    'You put the second chair beside your own, and move the lamp until they’re both on the wall.',
};
const cupLine: Record<string, string> = {
  el: 'El’s cup is the one with the paw prints.',
  you: 'Yours is the one with the paw prints.',
  guest: 'The one with the paw prints stands at an empty place.',
};
const voteLine: Record<string, string> = {
  shutters: '“We could still have shutters,” you say. “No,” says El. “We tried not being seen.”',
  lamps:
    '“Are you still afraid of it?” you ask. “Of the window?” says El. “No. Not of the window.”',
};

export const ROOM_SCENES: SceneText[] = [
  {
    id: 'hob',
    title: 'In the lid of Hob’s tool box',
    after: 30,
    isPaper: true,
    text: () => [
      'I found it in the crate the Society sent me, and I was supposed to pass it on. I didn’t want to do that to anybody. So I put it in the thatch over the beekeeper’s bed, where it might never turn up.',
      'She found it in the spring. I’ve mended that roof four times since then, and it didn’t need mending. She always asks if I’d like some honey. I always say I’m in a hurry.',
    ],
    note: 'The mark from the almanacs is under it, and “We don’t knock.” Somebody has tried to sand that off.',
    close: 'Close the lid',
  },
  {
    id: 'court',
    title: 'A finger’s width',
    after: 34,
    text: ({ choices }) => [
      `It’s noon, and there isn’t a cloud. ${seatLine[choices['seat']] ?? 'You’re sitting in the sun, and El is on the wall.'} The shadow of the hand is a finger’s width from where it ought to be. You built the dial yourself, and you know it isn’t crooked.`,
      'So you get out your string, and measure the shadow of the gate. Then you measure the shadow of the well, and the shadow of a sheep, which takes a while. They’re all wrong by a finger’s width, and all in the same direction.',
      '“What could pull at a shadow?” you ask. El is one, so she ought to know. She takes a small step to the south. “It’ll be the ground,” she says. “It’s an old hill.” “You said there isn’t a hill,” you say. She says somebody ought to see to the bees.',
    ],
    close: 'See to the bees',
  },
  {
    id: 'ada',
    title: 'Minutes that weren’t read out',
    after: 40,
    isPaper: true,
    text: () => [
      'The chairman asked who would be willing to do it. Nobody spoke for a long time.',
      'The clerk had written “I will” in the margin, and then thought that it wasn’t the clerk’s place to speak. The clerk has thought about it every day since.',
      'Present: eleven. It should say twelve. I never count myself.',
    ],
    note: 'You’ve read the polite minutes of the same evening. “It was agreed to discuss it again next week,” they say.',
    close: 'Count her',
  },
  {
    id: 'almanacs',
    title: 'This year',
    after: 46,
    text: () => [
      'You lay the thirty-one almanacs on the long table, with the index of last evenings beside them, and you look for something they have in common. There was no fire on any of those evenings, and no flood. But all of them end with the same word. “Heavy,” it says.',
      '“So they were tired,” you say. “Yes,” says El. Then she does something she’s never done before. She reaches out and turns a page. Most of the almanacs stop, she shows you. They stop in the middle of a month, with the lines already ruled for the next one. “These aren’t misprints,” you say. “No,” says El. “Each of them comes from a different world.”',
      'One of them hasn’t stopped. It has one moon, and the year on the cover is this one. There’s a row of tiny lamps down the side of every page. You count them on the first page, and then you count them on the last. “There are fewer,” you say. El closes the book. Her hand is quite steady. The shadow of the book isn’t.',
    ],
    close: 'Light another lamp',
  },
  {
    id: 'rosa',
    title: 'On the back of a flour bill',
    after: 48,
    isPaper: true,
    text: () => [
      'Told C. Vell about the lamps today, as if I’d only come to sell bread. That’s as close to breaking the rule as I dare to go.',
      'There’s a cup on the rubbish heap with a cat’s feet in the glaze. I took it home. It’s the best thing the potter has ever made. I ought to go back and say so. Tomorrow, when the bread’s out.',
    ],
    note: 'It’s dated, and you know the date. It’s the last one in Corin Vell’s firing log.',
    close: 'Put it up beside the oven',
  },
  {
    id: 'chair',
    title: 'The second chair',
    after: 50,
    text: ({ choices }) => [
      `${chairLine[choices['chair']] ?? 'You put a second chair in the kitchen.'} It takes you a while to get the angle of the light right. Then the shadow of the chair falls on the wall, and El is standing next to it.`,
      '“Nobody has ever done that,” she says. She sits down very carefully. Neither of you says anything until the kettle boils. You pour out two cups. In the morning both of them are empty, and only one of them has been washed.',
    ],
    close: 'Wash the other one',
  },
  {
    id: 'kitchen',
    title: 'A cold night',
    after: 57,
    text: ({ choices }) => [
      `There are thirteen cups on the table. ${cupLine[choices['cup']] ?? 'One of them has paw prints in the glaze.'} It’s warm by the stove, and the cat is asleep on a hat. Then El says, “Look,” and all the windows on the north side are white.`,
      'The frost is on the inside. It spreads until it covers the glass, shrinks to the size of a plate, and then spreads again. You’ve seen that before, in winter, when a child stands at a window with their nose against it. “Somebody’s looking in,” you say. You meant it as a joke.',
      '“It’s a cold night,” says El. But she asks you to put a cup of tea on the sill, close to the glass. In the morning the cup is still full, but all the colour has gone out of the tea. It’s as clear as water.',
    ],
    close: 'Leave the cup where it is',
  },
  {
    id: 'gwenna',
    title: 'Seven letters, tied with a sock',
    after: 63,
    isPaper: true,
    text: () => [
      'Dear Wyn, I’m so glad that the food is good. I’m not allowed to tell you why I ask about the rain.',
      'Dear Wyn, please come home. I can’t say why. Please just come.',
      'Dear Wyn, I’ve knitted you six pairs now. I’ll post them all together when I’m allowed to.',
    ],
    note: 'None of them has a stamp. The last one only says “Dear Wyn”, and the rest of the page is a little wrinkled, as if she’d been crying.',
    close: 'Tie them up again',
  },
  {
    id: 'arden',
    title: 'Bread for three',
    after: 64,
    text: () => [
      'Arden comes up to see the Temple. At the top of the stairs, they stop. “I know you,” they say to the wall. “On the last evening in my valley there was a shadow in the square, and nobody in front of it. It watched us all go to sleep.”',
      '“Yes,” says El. “I was there. I was in every valley.” Arden waits for the rest of it. “I counted you,” says El. “It was all I knew how to do.” Arden puts down the basket they’ve brought, and goes home without a word. There’s bread in it, enough for three.',
    ],
    close: 'Put some aside for them',
  },
  {
    id: 'box',
    title: 'The last vote',
    after: 64,
    text: () => [
      '“You’d better hear the rest of it,” says El. “We knew that something was leaning on us. We called it the weather, or the weight. In the end there were two sides. The Shutters wanted to cover every window, so there’d be no light for it to find. The Lamps wanted one great window, and a light in it that everybody would look after. They thought we could hold it off.”',
      'The Shutters pulled the Temple down. They weren’t bad people, she says. They had children in the valleys. But first there was a vote, and the box is still up on its beam. She has you tip it out. There are nineteen papers for the Shutters, and nineteen for the Lamps.',
      '“There was one more member,” says El. “They were late.” She pushes a pencil across the table, as hard as a shadow can. It moves about an inch.',
    ],
    close: 'Pick up the pencil',
  },
  {
    id: 'loft',
    title: 'The rain on the other side',
    after: 67,
    text: ({ choices }) => [
      'It rains on the first evening, and you watch it from the great window. The drops fall out of the dark, and then, a long way up, they turn aside. You follow the edge of the dry place along the glass with your finger, to see how large it is. You run out of window.',
      `“How big is it?” you ask. For once, El doesn’t ask what you mean. “I don’t know,” she says. “I’ve never seen the other side of it.” ${voteLine[choices['vote']] ?? ''}`,
      'She has turned her head to look at the rain, and you can see her face now, from the side. She looks tired, and younger than you thought. “We’ll go downstairs next,” she says. “There’s something under the floor. I’ve been putting it off.”',
    ],
    close: 'Look for the cellar door',
  },
];

/** What the rooms are called on their buttons. */
export const ROOM_NAMES = [
  'The gate',
  'The court',
  'The almanacs',
  'The kitchen',
  'The loft',
  'The cellar',
  'The crossing',
  'The ward',
  'The round room',
];

/** What a younger self sees on the hill, once there is more of it than the gate. */
export const LANDMARKS: [number, string][] = [
  [
    100,
    'At the very top there’s a lamp as tall as a mill, and it’s shining at something far away.',
  ],
  [92, 'There’s a light in the highest window, where somebody is sitting up.'],
  [84, 'Four roads lead up to it, and there’s a lamp at every milestone.'],
  [67, 'Behind it there’s a roof with a window as high as a barn.'],
  [57, 'There’s smoke coming from the chimney, and it smells of bread.'],
  [46, 'There’s a tower behind it, with a green light in every window.'],
  [34, 'Behind it there’s a court as big as a village, and somebody’s bees.'],
];
