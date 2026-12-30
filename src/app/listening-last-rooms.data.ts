import type { FindText, PageText, PlaceText, SceneText, StageText } from './listening-texts.data';

/*
 * What there is to read in the last four rooms of the Listening Temple. It belongs to
 * listening-texts.data.ts, which puts everything together.
 *
 * Ilse Finch is the first who gives a name to what is outside, in the eighth room. El tells where she
 * comes from in the ninth. Her whole name only comes in the ending.
 */

export const UNDERCROFT_TEXTS: StageText[] = [
  {
    ask: 'There’s a door behind the onions. Rosa kept them there because I asked her to.',
    done: 'There are three hundred steps. On the way back up you count two hundred and ninety-nine. El says that it’s always been like that.',
  },
  {
    ask: 'Props first. Everything down here is holding something up.',
    done: 'You can stand up straight now, and so can the ceiling. It creaks a little, like somebody turning over in bed.',
  },
  {
    ask: 'Una Reed lived next door to a shepherd. She cooked for him, and she never told him who it was. One of her bowls is still there.',
    done: '“He washed them all,” you say. “So he knew.” “He knew that there was somebody,” says El. “None of us ever signed anything.”',
  },
  {
    ask: 'Dig for a bit. Then read me what it says on that sack. It’s about earth.',
    done: 'You plant a bean in the earth from the sack. After a week you dig it up again. It hasn’t grown, and it hasn’t rotted. There’s nothing left in that earth to do either with.',
    found:
      'Una sent some of it to every learned person that she could think of. One of them wrote back. “Very clean,” he says.',
  },
  {
    ask: 'Listen at the far end. I’ll wait here on the stairs, if you don’t mind.',
    done: 'You’ve come to the end of the earth that covered the oldest valley. Its edge is perfectly straight. El still hasn’t come down from the stairs.',
    found:
      'It’s as quiet as a bedroom. You notice that you’re holding your breath, so as not to wake anybody.',
  },
  {
    ask: 'It needs a lamp at the deep end. I don’t like it when I can’t see myself.',
    done: 'There’s never been a light down here before. Somebody has drawn a line on the wall, as if round the edge of something, and the rest of it is behind the rubble.',
  },
  {
    ask: 'Clear that corner. There’s something of yours in it.',
    done: 'You put the lamp out when you leave. Halfway up the stairs you turn round, go back and light it again.',
  },
  {
    ask: 'Twelve pillars. What’s up there is heavier than it looks.',
    done: 'You plant a small blue herb between them, from Moonwell Pass, because it likes the dark. Nobody has ever known what it’s called. El does. She says the name twice, and asks if one of them could stand on the sill upstairs.',
  },
  {
    ask: 'The last stones, and oil for the night. Then go and look at that edge again. I’ve got something to do upstairs.',
    done: 'The Undercroft stands, and everything above it stands a little better.',
  },
];

export const CROSSING_TEXTS: StageText[] = [
  {
    ask: 'Four roads used to meet here. We built a hall round them, so that it wouldn’t rain on the signposts.',
    done: 'You open the four doors, one after the other. There’s a road behind each of them, and none of those roads is outside. “Don’t tell the sheep,” says El.',
  },
  {
    ask: 'There’s a fifth door. Carve the runes round it, please, and don’t open it.',
    done: 'The runes are all in their places, and the door hasn’t moved. “What’s in there?” you ask. “It’s a cupboard,” says El.',
    found:
      'There’s no wind behind it, and no echo. It’s like holding a shell to your ear that has never been near a sea.',
  },
  {
    ask: 'Perrin Holloway could be in thirty places at once. Tobit told her apart by her hats.',
    done: 'You put up thirty pegs in a ring, so that all of them can see each other. “She’d have liked that,” says El. “She was always just missing herself.”',
  },
  {
    ask: 'Perrin measured the way to the north. She got the same answer thirty times, and she thought that she was wrong.',
    done: 'You measure it yourself, from the gate, with a good chain. Then you put the chain away, and you don’t tell anybody.',
    found:
      '“Nought,” it says at the bottom, thirty times, always in the same writing. The last one is underlined so hard that the pencil broke.',
  },
  {
    ask: 'Signposts, indoors. People laughed at us for that. Then they got lost.',
    done: 'The first one to use them is a hedgehog. It stops, looks up, and goes back the way it came.',
  },
  {
    ask: 'Tobit gave his chair away on the last day, to somebody who was tired. He ought to have one.',
    done: 'You make it wide enough for two. “He’d only have stood next to it,” says El. “Yes,” you say. “But she’d have seen that there was room.”',
  },
  {
    ask: 'Light all of them, as far as you can see. There’s always somebody who’s still on the way.',
    done: 'There’s a lamp at every milestone now, on all four roads. Late in the evening somebody whom you’ve never met comes in by the east door, has some soup, and goes out by the west one.',
  },
  {
    ask: 'The last signs and the last lamps. Then you can ask me about the cupboard.',
    done: 'The Crossing stands. From here you can get to any of the nine valleys, and still be home for supper.',
  },
];

export const WARD_TEXTS: StageText[] = [
  {
    ask: 'Nine beds, one for each valley. Nobody has to lie in them. People sleep better if they know that there’s a bed.',
    done: 'You make all nine of them, and sweep the floor afterwards. Then you look at the dustpan for a while. You empty it outside, a long way from the beds.',
  },
  {
    ask: 'Something for the nerves. Aldery’s No. 4, if you can still get it.',
    done: 'You take one spoonful, as it says on the label. El would like to know what it tastes of. “Honey,” you say. “And as if somebody had just told you that it doesn’t matter.”',
  },
  {
    ask: 'Ilse Finch wrote in green, so that Aldous could tell it wasn’t him. She was one of us. He never knew that.',
    done: '“She wrote to me as well,” says El. “Once. I’ve never shown it to anybody.” She points to the drawer that it’s in.',
    found:
      'There’s a note like this under every “cloudy”, in all the volumes. She wrote them in ink that only shows up beside a lamp, and Aldous always worked in the dark.',
  },
  {
    ask: 'You know that star in the almanacs, the one that opens and closes? Listen first. Then we’ll look at it, through her lens.',
    done: 'You only look through the lens for a second. It isn’t a star. It has a ring round it, and it’s black in the middle, and the middle is pointing at you.',
    found:
      'It’s very slow. Something closes, without a sound, and you feel it in the floor. You count to four thousand. Then it opens again.',
  },
  {
    ask: 'More blankets. It isn’t cold. I’d just like them to be there.',
    done: 'Somebody in every house in the valley has knitted a square. One of the squares is supposed to be a horse.',
  },
  {
    ask: 'Would you stay up with me tonight? I count the lights, and it’s easier with two.',
    done: '“Eleven fewer than last week,” says El in the morning. You tell her that all the lamps in the valleys were burning. You checked. “Yes,” she says. “I didn’t mean those.”',
    found:
      'You listen at the open window, both of you. It’s so quiet that you can hear lamps burning, a very long way up, each with its own small hiss. One of them stops.',
  },
  {
    ask: 'There’s one more page by Ilse. She worked it out in a single evening, all by herself.',
    done: '“So it isn’t angry with us,” you say. “No,” says El. “It isn’t anything with us.” She says it as other people would say that the river is rising.',
    found:
      'You read it three times. The writing gets bigger towards the end, and then it slopes down, and runs off the edge of the paper.',
  },
  {
    ask: 'Clean sheets, and something hot to drink. Then I’ll stop putting it off.',
    done: 'The Night Ward stands. Nobody in it is ill. They’ve only come up for a night with the lamp on, and somebody awake next door.',
  },
];

export const ROUND_TEXTS: StageText[] = [
  {
    ask: 'This is the top. It’s all in pieces. It was the first thing that they broke.',
    done: 'Under the very last stone there’s a wooden tag on a string. Somebody must have dropped it on the way up.',
  },
  {
    ask: 'No corners, please. I don’t want anybody to be able to stand in one.',
    done: 'The room is as big as a field, and you can hear a whisper from one side of it to the other. El tries it. “Thank you,” says the wall behind you.',
  },
  {
    ask: 'They never put their names on anything. That was my rule. I’d like to break it.',
    done: 'There are nine names in the floor. The librarian never told anybody theirs, so you’ve carved “The librarian”, and left some room beside it.',
  },
  {
    ask: 'Put your ear to the floor. Then there’s a page to read. It’s in my writing. You’d better sit down.',
    done: '“I’ll tell you the rest now,” says El, “before I think of something else that needs doing.”',
    found:
      'You’ve never seen El’s writing before. It’s very small and very straight. At the bottom there’s one line standing up, and one lying on the ground: a person, and their shadow.',
    heard:
      'You hear a room full of people, a long way down, and spoons in bowls. You’ve heard them before. “She’s gone up,” says somebody. Then you don’t hear anything at all.',
  },
  {
    ask: 'It has to have a window. A big one, to the north. That’s the bit that we left out.',
    done: 'The window goes from the floor to the roof, and the whole workshop would fit through it. “There,” says El. “Now the light has somewhere to go.”',
  },
  {
    ask: 'We need a wick as thick as a tree. Bring a tree, if you’re not sure.',
    done: 'It takes forty people to carry it up the stairs. They come from all the valleys, and nobody asked them to.',
  },
  {
    ask: 'There was a second line over the gate. It said, ‘We don’t knock.’ I scratched it out myself. Put something better there.',
    done: 'El has you read it out loud, twice, to hear what it sounds like from the inside. “Yes,” she says.',
  },
  {
    ask: 'It’s ready. So am I, I think. Would you hold the match with me?',
    done: 'The Listening Temple stands, every stone of it. Neither of you looks at it. You’re both looking out of the window.',
    found:
      'You can feel her fingers. The flame runs up the wick, and the whole lamp catches, from the bottom to the top, with a sound like a great many people breathing in.',
  },
];

export const LAST_PAGES: Record<number, PageText> = {
  70: [
    '“You can ',
    { gap: 'reap' },
    ' a whole basket of it, and there won’t be one seed. The worms all ',
    { gap: 'wend' },
    ' round it. I ',
    { gap: 'ken' },
    ' what earth looks like, and this isn’t earth. It’s what’s left of something.”',
  ],
  79: [
    '“I ',
    { gap: 'wend' },
    ' north for a day, and I measure it. I ',
    { gap: 'stead' },
    ' at the gate for a day, and I measure it. It’s always the same. I’ll have to ',
    { gap: 'wright' },
    ' a better chain, since I don’t ',
    { gap: 'ken' },
    ' what I’m doing wrong.”',
  ],
  86: [
    '“He’s put ‘cloudy’ again. I ',
    { gap: 'ken' },
    ' that it wasn’t. The stars ',
    { gap: 'glow' },
    ' as they always did, except where there aren’t any. I’ve told him to ',
    { gap: 'steep' },
    '. I say it to myself as well, and now we’re both old.”',
  ],
  90: [
    '“It only comes to ',
    { gap: 'reap' },
    '. It takes whatever will ',
    { gap: 'glow' },
    ', and one lamp can’t ',
    { gap: 'temper' },
    ' under anything so large. I’d give a lot to ',
    { gap: 'ken' },
    ' what forty would do.”',
  ],
  95: [
    '“We wanted it to ',
    { gap: 'glow' },
    ' so far that somebody would ',
    { gap: 'ken' },
    ' where we were. There was a window missing. I said that it would ',
    { gap: 'temper' },
    ' without one. They said that we ought to ',
    { gap: 'steep' },
    '. I was in a hurry.”',
  ],
};

export const LAST_FINDS: Record<string, FindText> = {
  bowl: {
    name: 'Una’s last bowl',
    signs: [
      'You’ve found sixty bowls just inside the door. They’ve all been washed, and stacked by size.',
      'You’ve found a wooden horse. You put it back where he can reach it.',
    ],
    found:
      'It was on the step outside, under the grass. It’s the only one that nobody washed. Something is scratched into the bottom.',
  },
  hat: {
    name: 'Perrin’s last hat',
    signs: [
      'You’ve found eleven hats in the ditch along the road to the south.',
      'That makes twenty-nine. You try one on. For a moment you know the way to everywhere.',
    ],
    found:
      'The thirtieth is quite an ordinary one. It was on the toll keeper’s chair, as if somebody had wanted to keep the seat.',
  },
  lens: {
    name: 'Ilse’s lens',
    signs: [
      'You’ve found a great many plates on the stairs. He must have eaten some of it, at least.',
      'You’ve found a second pair of slippers, beside the telescope.',
    ],
    found: 'It was at the bottom of her sewing basket, in a napkin. She’d been looking too.',
  },
};

export const LAST_PLACES: Record<string, PlaceText> = {
  trowel: {
    question:
      'Your second-best trowel has fallen through the floor of the first workshop. Where does it go?',
    els: 'light',
    options: [
      {
        id: 'back',
        name: 'Back up through the gap',
        text: 'You did say that it was a thank-you. You push it up between the boards. After a moment you hear it being straightened.',
      },
      {
        id: 'wall',
        name: 'On a nail beside the drawing',
        text: 'It hangs next to the hand of whoever is kneeling there, as if they’d only put it down for a minute.',
      },
      {
        id: 'light',
        name: 'In front of the lamp, for El',
        text: 'Its shadow falls on the wall beside her, and she picks it up. “I’ve wanted to help with the digging,” she says, “since the nettles.”',
      },
    ],
  },
  signposts: {
    question: 'Where should the signposts point?',
    els: 'supper',
    options: [
      {
        id: 'valleys',
        name: 'Each to a valley of its own',
        text: 'Nobody gets lost any more. A few people say that they miss it.',
      },
      {
        id: 'supper',
        name: 'All of them to the Kitchen',
        text: '“From there you can ask,” says El. “That’s what kitchens are for.”',
      },
      {
        id: 'blank',
        name: 'Nowhere yet, with a pencil on a string',
        text: 'By the end of the week they say “Good view”, “Bees”, “Not this way”, and “Sorry, this way after all”.',
      },
    ],
  },
  names: {
    question: 'How do the nine names go into the floor?',
    els: 'ring',
    options: [
      {
        id: 'ring',
        name: 'In a ring, so that nobody’s first',
        text: 'Hob, Ada, Rosa, Gwenna, Una, Tobit, Ilse, the librarian, and Mrs Merrow. You can begin with any of them, and you always come back to them.',
      },
      {
        id: 'path',
        name: 'In a row, from the stairs to the lamp',
        text: 'You go past all of them on the way to the light. “That’s how it was,” says El.',
      },
      {
        id: 'window',
        name: 'Under the window, where they can see out',
        text: '“They never got to look,” says El. “They only got to write it down.”',
      },
    ],
  },
  motto: {
    question: 'What should it say over the gate, under “What is it looking for?”',
    button: 'Carve it into the stone',
    options: [
      {
        id: 'in',
        name: '“Come in.”',
        text: 'It’s the shortest thing that’s ever been written up here. “It took us long enough,” says El.',
      },
      {
        id: 'ask',
        name: '“Ask us anything.”',
        text: '“Anything?” says El. You tell her that you don’t have to know the answer. She’s quiet for a moment. “No,” she says. “You don’t, do you?”',
      },
      {
        id: 'knock',
        name: '“Knock loudly, we’re listening.”',
        text: 'El laughs. You’ve never heard it before. It’s much louder than she is.',
      },
    ],
  },
};

const nameLine: Record<string, string> = {
  ring: 'She walks once round the ring of names, and stops at the last one.',
  path: 'She reads the names one by one, all the way from the stairs to the lamp.',
  window: 'She goes to the window, and reads the names in the light from outside.',
};
const mottoLine: Record<string, string> = {
  in: '“Come in,” it says over the gate, and they have.',
  ask: '“Ask us anything,” it says over the gate, and for once nobody does.',
  knock:
    'All of them knocked at the gate on their way up, as it tells them to, and you could hear it for an hour.',
};

export const LAST_SCENES: SceneText[] = [
  {
    id: 'una',
    title: 'Scratched into the bottom of a bowl',
    after: 70,
    isPaper: true,
    text: () => [
      'Left broth for H.M. and the boy. Didn’t go in. Sixty-one bowls.',
      'He called out “Who’s there?” on the last night. I had my hand on the latch.',
    ],
    note: 'The letters are deep and uneven. She must have done it with the spoon, on the step, in the dark.',
    close: 'Wash the bowl',
  },
  {
    id: 'floor',
    title: 'The underside of the floor',
    after: 74,
    text: () => [
      'You’ve dug a long way north, under the hill and under the trench. Now there’s a ceiling over you made of old boards. Light is coming down between them, in nine thin rings. You know this floor. You’ve been on the other side of it.',
      'There are two small dents in the boards, where somebody knelt. Below them, on the cellar wall, somebody has drawn round the shadow of a person kneeling. There’s only the outline.',
      '“They were about your size,” says El. “I’d come a long way, and theirs was the only light that was still on.” You ask her where she’d come from. She says that it’s late.',
    ],
    close: 'Say good night',
  },
  {
    id: 'folded',
    title: 'The straight edge',
    after: 76,
    text: () => [
      'At the end of the cellar you can see the earth that covered the oldest valley. You run your trowel along it. There are no roots and no stones, and it’s as fine as flour. It doesn’t thin out towards the end, as it would if it had slid down here. It stops, in a line as straight as a ruler, as if something had been lying there and had been picked up afterwards.',
      'You’ve seen that before, but not in a trench. You’ve seen it on your own floor, under the bench, every time that you’ve sawn a plank. “El,” you say, “I don’t think that anybody buried them. I think that this is the sawdust.”',
      'There’s nobody on the wall. She comes back after two days, and she doesn’t say where she’s been.',
    ],
    close: 'Don’t ask her',
  },
  {
    id: 'tobit',
    title: 'A page from the toll book',
    after: 80,
    isPaper: true,
    text: () => [
      'P. Holloway asked me what I write down all day. I said, the tolls. She said, “All thirty of me think that you look like somebody who’d rather be asked in.” I said that it was my job to stay at the gate.',
      'She has measured how far it is to the thing in the north. She did it from all thirty places. It came out as nought every time. She thinks that she did it wrong. I don’t.',
    ],
    note: 'It’s signed “Tobit Lane, toll keeper”. He’d torn it out very neatly, along a ruler, so that nobody would miss it.',
    close: 'Put it back into the book',
  },
  {
    id: 'quarrel',
    title: 'Sixty-one bowls',
    after: 82,
    text: () => [
      '“Rosa could have knocked,” you say. You hadn’t planned to say it. “So could Una, and Gwenna, and Tobit was only standing at a gate. Any of them could have said one word. And you told them not to.” “Yes,” says El. “It was a good rule.” You tell her that it was a terrible rule. You’ve never shouted at a wall before.',
      '“You don’t know what happens when somebody knocks,” says El. “Then tell me,” you say. The lamp burns, and nobody’s on the wall. You go home, and you don’t sleep very well.',
      'In the morning there are two shadows of cups on the wall, and only one cup on the table. “I’m not used to being asked twice,” says El. “Ask me again when we’re at the top. I’ll tell you. I’d like to be holding on to something.”',
    ],
    close: 'Say that you’ll ask again',
  },
  {
    id: 'crossing',
    title: 'The fifth door',
    after: 84,
    text: () => [
      '“It isn’t a cupboard,” says El. She asks you to open it, so you do. There’s no road behind it. It isn’t even dark. There’s nothing for your eyes to hold on to, and after a moment you find that you’re looking at the door frame. “That one used to be mine,” she says.',
      'You ask how far it was. “Nought,” says El. “It’s nought to anywhere, if you know the door. That’s what Perrin found out. She thought that the thing in the north was a long way off and coming nearer. But it’s always been right here, on the other side of everything, like the light on the back of a page.”',
      'You ask if you should shut the door again. She has turned round, and for the first time she’s looking straight at you. She has a kind face, and it’s very tired. “Leave it open a bit,” she says. “You never know. Somebody might want to come in.”',
    ],
    close: 'Put a lamp beside it',
  },
  {
    id: 'ilse',
    title: 'In green',
    after: 87,
    isPaper: true,
    text: () => [
      'To the Society. I resign.',
      'I’ve checked Aldous’s first page, and there’s a nought missing. I know the rule. I’m going to tell him at supper, and then I’m going to tell him about you.',
      'And you’ve all been asking the wrong question. It isn’t making us sleep. It takes the light, and we’re only what the light was for. I’d call it an onlooker, because we have to call it something. If it has ever seen us, I don’t think that it cared.',
      'I’ll just sit down for a minute until he comes.',
    ],
    note: 'You turn the page over. There’s nothing in green on the other side.',
    close: 'Put it back in the drawer',
  },
  {
    id: 'ward',
    title: 'The Onlooker',
    after: 92,
    text: () => [
      'You stand at the window, all of you: you, and El, and a few people in nightshirts who can’t sleep either. The patch without stars is larger than it was in spring. “It isn’t doing anything to us,” you say. “It’s doing something else. It’s only that we need the light too.” El nods. “We were so sure that it must want something from us,” she says. “That would have been easier.”',
      '“Then it has to be told,” you say. You take the lamp from the sill, and hold it up as high as you can, and wave. “Put that down!” says El. You’ve never heard her raise her voice. All the shadows in the room jump. You put it down.',
      '“That’s how it found us,” she says. Nobody speaks for a while. “Us?” you say. El looks at the stairs that lead up to the last room. “Yes,” she says. “I know. I said that I’d tell you.”',
    ],
    close: 'Go up with her',
  },
  {
    id: 'librarian',
    title: 'A reader’s ticket that was never filled in',
    after: 93,
    isPaper: true,
    text: () => [
      'The reader with the gloves was crying again today, over the map of a valley that isn’t there any more. I put up a notice about knives.',
      'I should have put up a chair.',
    ],
    note: 'There’s a line on the front for the name of the reader. Arden would like to have the ticket, when you show it to them. They don’t fill it in. They only hold it.',
    close: 'Bring Arden a chair',
  },
  {
    id: 'merrow',
    title: 'The last of the Askers',
    after: 95,
    text: ({ choices }) => [
      `Somebody is standing on the stairs, out of breath, with a bag of onions. It’s the woman from the market who can never sell her almanacs. “They tell me that I’m in the floor,” she says. ${nameLine[choices['names']] ?? 'She reads all nine of the names.'} “Mrs Merrow,” she reads. “Well. I’m not dead, you know.”`,
      'She had the crate from her mother, and her mother had it from hers. “I’m the last one,” she says. “I was never sure if that’s still a society. I wasn’t allowed to tell you anything. So I put them out every week, right at the front, and hoped that somebody would spill something on them.” You ask her about the book that was at the bottom of the crate. “I packed thirty-one almanacs,” says Mrs Merrow. “I’ve never put a book in there in my life.” You tell her that it’s all right, and that you know who it was.',
      'El has come down the wall as far as the floor. “We used to meet on Thursdays,” she says. Mrs Merrow looks at the shadow, and at the empty place in front of it. She doesn’t seem to be surprised at all. “I know,” she says. “I’ve always kept them free.”',
    ],
    close: 'Find out what day it is',
  },
  {
    id: 'other',
    title: 'The other Temple',
    after: 96,
    text: () => [
      '“It had two moons,” says El. “I should have told you that first. We had two moons and a river, and it got dark there too. We worked out why. So we built a Temple, bigger than this one, with a lamp on top that you could see from anywhere. We thought that if there was anybody else out there, they’d come and help.”',
      '“It wasn’t finished. There was still a window to put in. I said that we couldn’t wait, and I went up and lit it.” She’s looking at her hands. “Something did come. Mine was the biggest light that there had ever been, and there was only me up there to hold on to it. I had thirty-nine friends in the room downstairs. I could hear them talking, and then I couldn’t.”',
      '“There are others,” she says. “There are hundreds, all with their lamps lit, and none of them knows about the rest. I’ve been to eleven. I thought that it was me, bringing it along behind me. So I made a rule. Watch, write it down, and don’t ever knock on anybody’s door again. I called it science.”',
      'She’s waiting for you to say something. You think about thirty-nine coats, and about somebody holding up a lamp in the dark, because she was sure that somebody would come. “You were right,” you say. “You knocked, and here we are. It only took a while for somebody to answer.”',
    ],
    close: 'Sit with her until it’s light',
  },
  {
    id: 'answer',
    title: 'Somebody to answer the door',
    after: 100,
    text: ({ choices }) => [
      `There are a thousand steps to the round room, and people from all nine valleys are standing on them. ${mottoLine[choices['motto']] ?? ''} The lamp is as tall as a mill. It doesn’t shine into the valleys. It shines the other way, out through the great window to the north, where there are no stars.`,
      'Nothing happens. Everybody waits. Then the dark comes down over the great window, and the lamp sinks to a blue spark. You feel yourself getting heavy. Somebody on the stairs takes hold of the next person’s hand, and that one takes the next, all the way down, and the lamp comes up again. It comes up until you can’t look at it, and the dark slides off the glass. “It’ll be back,” says El. “It doesn’t care how often.” She looks down the stairs, at all of them. “But look at that. They do.”',
      'Where the dark was, there’s one small light, a very long way off. It goes out, and comes on again. Then there’s another. “Those aren’t stars,” says El, and her voice isn’t quite steady. “Those are lamps. Somebody’s answering.”',
      'Behind her, on the floor, there’s a long dark shape in a coat. It takes you a moment to understand it. She’s standing in front of the lamp, and she has a shadow of her own.',
    ],
    close: 'Wave back',
  },
];
