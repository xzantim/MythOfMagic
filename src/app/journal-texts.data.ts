import type { JournalPageId } from './journal.data';

/** The words of one page. */
export interface JournalText {
  /** What the player wrote down, one paragraph at a time. */
  notes: string[];
  /** What they measured, if they made a table of it. */
  table?: [what: string, howMuch: string][];
  /** What they wrote underneath that. */
  more?: string[];
  /** What happens around it. */
  scene: string[];
}

/**
 * The words of the research journal. They have a file of their own so that the browser can fetch them late.
 *
 * What the player finds out here is always a little less than they would like. Until the page
 * “Two columns” they think that what breathes under the hill and what takes the light are one thing, as they do
 * in the story. The last page gives them a small piece of what is in the north, and no more than that: not what
 * it wants the light for, nor whether it has ever noticed anybody. The name that the Temple has for it
 * never comes up here.
 */
export const JOURNAL_TEXTS: Record<JournalPageId, JournalText> = {
  questions: {
    notes: [
      'I’ve started a second notebook. The first one is for the Waking. This one is for everything else I’m trying to learn, because I’ve noticed that I forget the questions sooner than the answers.',
      'Rules. Write it down on the same day. Write it down even if it’s silly. If two things don’t agree, write down both, and don’t cross out the one I like less.',
      'Herb lore. A sprig gives the most mana if you pick it early, with the dew still on it. Everybody says so, and it’s true. Nobody can tell me why.',
      'Something that doesn’t fit. I made two candles from the same wax, in the same mould, with the same wick, and I lit them at the same moment. One stood by the door, and the other one on the sill of the north window.',
    ],
    table: [
      ['By the door', '4 hours and 12 minutes'],
      ['On the north sill', '4 hours and 5 minutes'],
    ],
    scene: [
      'You look for a draught. You hold up a wet finger, and then a feather on a thread. The feather hangs quite still. It’s only seven minutes. Anybody else would say that no two candles are the same, and go to bed.',
      'You draw a line under it and leave the rest of the page empty, in case there’s more to come. Then you lick your pencil and turn the page. It’s a thick notebook, and so far you’ve got one thing that doesn’t fit.',
    ],
  },
  lamps: {
    notes: [
      'Storekeeping. I turned out the kitchen drawers, to make a list of what’s in them. Under the string there was a card in my grandmother’s handwriting. It says LAMPS, BY THE WEEK. She wrote down when to light them, for a whole year, so that nobody would have to look for the matches in the dark.',
      'I’ve followed the card for nine days. It’s no use. By the time it tells me to light the lamp, I’ve been sitting in the dark for a good while.',
    ],
    table: [
      ['This week, on my grandmother’s card', 'ten to six'],
      ['This week, in my kitchen', 'quarter past five'],
    ],
    more: [
      'I asked Hester when she lights hers. “When I can’t see my knitting,” she said. So now she writes down the time for me, on a paper bag. It isn’t only my kitchen.',
    ],
    scene: [
      'You pin the card up beside the window, and write today’s time next to hers in pencil. You’ve known all your life that it’s getting darker. People say it in the same voice as they say that summers used to be longer. It’s different when you can see it in two kinds of handwriting.',
      'You think about the woman who wrote this. She must have stood here with a clock, every week for a year, because she wanted somebody else to have an easier time of it. You wonder if she had a card from her own grandmother, and if the two of them agreed.',
      'You start a new card. You leave a wide margin on it, for whoever has to correct yours.',
    ],
  },
  earth: {
    notes: [
      'Geology. If you want to know a hill, look at its soil. I put a spoonful from the garden under the reading glass, and it was as busy as a market. There were roots as thin as hairs, half a beetle, two seeds, and something with a lot of legs that was cross about the light.',
      'Then I took a spoonful from the trench, from right above the roof of the turf house. There’s nothing in it. There isn’t a seed or a root or a leg. The grains are all the same size. I looked at it for an hour, because I thought I must be doing it wrong.',
      'Masonry. I showed it to a builder, and he offered me money for it. Sand is never as even as that, he said. You’d have to sieve it, and then sieve it again, and he wanted to know who does it for me.',
      'Questions. Where did it come from? Who would sieve a whole hillside? Grass has been growing on top of it for three hundred years. Why has nothing ever gone down to live there?',
    ],
    scene: [
      'You put the two spoonfuls in two jars, and label them GARDEN and TRENCH. After a week there’s a green shoot in the first one, although nobody has planted anything.',
      'You water the second jar as well, to be fair to it. You do that for a month. The water runs in at the top and comes out at the bottom, perfectly clean, and nothing else happens at all.',
      'It isn’t bad earth. You’ve seen bad earth, and there’s always something that likes it. This is more like the floor of a room that nobody has ever been in. You put the jar at the back of the shelf. After a while you go back and turn it round, so that the label faces the wall.',
    ],
  },
  nine: {
    notes: [
      'Distillation. The hard part is to keep the flame even, and mine isn’t. I thought it was my hands, so I tied the valve with string and sat on them. The flame still goes up and down. It goes up for nine heartbeats, and down for nine.',
      'I know that count. The river does it, and so does Wilf.',
      'Since then I’ve looked for it everywhere. This is where I’ve found it. In the flame under the still. In the sap of a birch, where I’d cut it. In a flask of mana, if you hold it up to the window. In Hester’s dough, on the one day when it had any bubbles. In the wisp, when it thinks that nobody’s watching.',
      'Not in: the kettle, the stones in the yard, or Hester.',
    ],
    scene: [
      'You try to catch it out. You count at noon and at midnight, in the rain, and once with your ears under the water by the top field. It’s always nine. It isn’t only the same count, either. All of them do it at the same moment, like people in a row who are holding on to one rope.',
      '“It’s one thing,” you write, and you underline it. Then you sit there with the pencil in your hand. You know very well what it sounds like. You’ve sat beside enough beds this year.',
      'You just can’t think of anything that would be big enough. In the end you write “Who?”, and then you put it in brackets, because it isn’t a very scientific question.',
    ],
  },
  sums: {
    notes: [
      'Steady hands. I’ve done the candles again, properly this time, in eleven pairs. I’ve stopped the gap under the window with wool. I’ve turned the table round, and changed the candles over. The one on the north sill always burns out first.',
      'Somebody has been at this page. Nothing has been scraped off. But there’s a note under my table, in small, neat handwriting. It says: “Pair seven is added up wrong. It should be eight minutes.”',
      'It’s quite right. It should be eight.',
    ],
    scene: [
      'So the Unwriter reads this one too. You put out a cup of tea and two biscuits, as you did before, and next to them a sharp pencil. In the morning all of it is gone, and there’s one more line at the bottom of your table, for a candle you never lit. The date beside it is from long before your grandmother was born.',
      'Under that there’s another one, and another. They go on over the page, and over the next. It has sat behind a great many curtains, in a great many winters, and timed the candles. In some of those years they were hardly longer than your thumb. It has never had anybody to show the numbers to.',
      '“Why did you measure them?” you write at the end. You get your answer the next morning. “I had nothing left to read,” it says.',
      'You look at that for a while, and then you copy all of its candles into your table, below your own. You check the sums. There isn’t a single mistake in them.',
    ],
  },
  fingers: {
    notes: [
      'When I started the Myth again, this notebook went with everything else. So I’ve sat down and written it out from memory. It didn’t take long. If you’ve timed a candle often enough, you don’t forget it. I’ve filled the two jars again as well. My handwriting’s better this time.',
      'Treasure sense. If you want to know how far away something is, look at it from two places. A gatepost jumps to the side when you take a step. A hill hardly moves. Surveyors do it like that, and now I’ve done it with the gap in the north.',
      'Linnet stood on the ridge. I walked south for two days, to the last hill with a view. We both measured it on the same night, at nine o’clock.',
    ],
    table: [
      ['Linnet, on the ridge', 'three fingers'],
      ['Me, two days to the south', 'three fingers'],
    ],
    more: [
      'It didn’t move to the side, either. I’d walked away from it for two days, and it was exactly where I’d left it.',
    ],
    scene: [
      '“Then it’s very far away,” says Linnet, when you show her. You’d thought of that as well. It would explain everything. The stars don’t get any smaller when you walk away from them.',
      'She looks at the two numbers for a while, with her chin on the table. “Or it’s very near,” she says. “Like when you’ve got something in your eye.”',
      'You tell her to write that down too, because of the rules. She does it in her best handwriting, with the date. You’d like to laugh about it. But you notice that you’re both blinking.',
    ],
  },
  names: {
    notes: [
      'This notebook is half full. I can ask things what they’re called now, and nearly all of them like to be asked. So here are some notes on manners, for whoever comes after me.',
      'Stones are slow. Ask, and then go and do something else. A river gives you a different name every time, and they’re all correct. Thistles are asleep, and it’s kinder not to. Never ask an ant in front of the other ants.',
      'If something doesn’t want to tell you, you can feel it. The step of the workshop wouldn’t talk to me for a month, and I knew it every time I trod on it. That isn’t the same as no answer.',
      'Tonight I’m going up to the ridge, to ask the gap in the north.',
    ],
    scene: [
      'You’ve brought a flask and a blanket, because it may take a while. You ask as politely as you can. You feel the question leave, and that’s all. You wait for the feeling of somebody who’s keeping quiet, and it doesn’t come. It’s as if you’d pushed a letter through a hole in a wall, and only then wondered if there was a house behind it.',
      'The Unwriter has come up the path behind you. “I tried shouting at it,” it says after a time. “That was in my second winter. I was very rude.” You ask what happened. “I was hoarse for a week,” it says.',
      'It sits down on the other end of the blanket, which it has never done before, and you share the flask. On the way home you stop under a lamp and write: “It has no name.” Then you see that this isn’t what you found out, and you cross it out. You write: “I asked. I don’t think anything heard a question.”',
    ],
  },
  scales: {
    notes: [
      'I’ve only just remembered something about market day. When everybody got so heavy, the baker’s scales were right in front of me, with a pound of plums on them. The needle didn’t move.',
      'So I’ve borrowed the scales. A pound of plums is a pound of plums, at noon and at ten at night, by the south wall and by the north one.',
      'I’m as heavy as a horse, because of the sixth circle. You can see that on the scales. I owe the baker a new spring.',
      'We’ve weighed Wilf too, on the big scales at the mill, and we tucked him in again afterwards. For a week before he fell asleep, he told everybody how heavy he was. He weighs exactly what he’s always weighed.',
      'So nothing has been put on them. I’ve checked it three times.',
    ],
    scene: [
      'You turn the question round, as you do with a sum that won’t come out. You carry a lamp up to the ridge every evening, and you never think about it. But one night last week it went out halfway, and you had to carry it the rest of the way in the dark. By the gate your arm was aching. The lamp hadn’t got any heavier. It just wasn’t doing anything any more except being carried.',
      'You sit and look at the scales for a long time. Then you write something down, although it isn’t a measurement. “Perhaps heavy isn’t what they get. Perhaps it’s what’s left.”',
      'In the morning you take the scales back. The baker asks you if you’ve found out what was wrong with them. “Nothing,” you tell her. “They’re very good scales.” And you buy all of her plums, and give one to everybody you meet on the way home, and ask them how they are.',
    ],
  },
  springs: {
    notes: [
      'Arden and I have made a table, with a row for each of the eight valleys. It was their idea. They wrote down how every one of them fell asleep, and they’ve never looked at all eight together. They said it might be easier with somebody else in the room.',
      'The valleys weren’t at all alike. In one of them they voted on everything. In one they wove, and in one they watched the stars, and there was one where a potter broke every plate they made. This is what the last spring was like.',
    ],
    table: [
      ['First the stars go out, from the north', 'in all eight'],
      ['Then the bread won’t rise', 'in all eight'],
      ['Then the river gets slow', 'in all eight'],
      ['Then somebody can’t be woken', 'in all eight'],
      ['What people did about it', 'eight different things'],
    ],
    scene: [
      '“I used to think I’d find a difference,” says Arden, who is holding the ruler. “I thought that if I looked at it for long enough, there’d be one thing that somebody did wrong.” Nell has fallen asleep with her cheek on the column for the river. There are ten minutes to go before somebody has to wake her, so you draw the lines round her.',
      'You point out that there’s no row for Arden. They were there every time, and they’ve left themselves out. “Leave a space,” they say. “I’ll fill it in when I know what to put.”',
      'You leave a space. While the ink is drying, you try to think what the table reminds you of. When people do something eight times, it never comes out the same. They get better at it, or they get bored, or somebody brings a cake. You’ve only ever made one other table like this. It was the one for how long water takes to boil, and that’s the same in everybody’s kitchen.',
      'You don’t say so. You wake Nell, and ask her what she’d like for supper.',
    ],
  },
  dream: {
    notes: [
      'I’ve gone back to the first page, and changed all the headings.',
      'Herb lore: how to pick a bit of somebody’s dream without bruising it. Distillation: how to keep it warm. Storekeeping: where to put it, so that none of it’s wasted. Thrift: I didn’t know the half of it.',
      'I’ve kept it in jars. I’ve polished tools with it. I once cleaned the stove with it.',
      'I wanted to know how much of it there is. I can measure what comes up out of the hill, in the herbs and the wisps and the well. I know what we use, in all nine valleys, because everybody has let me look in their cupboards. I’ve added it up four times, and so has Arden. There’s more coming up than we use. It isn’t a small mistake. I can’t find the rest of it anywhere.',
    ],
    scene: [
      'It’s late, and the bottles are glowing on the kitchen shelf. You’ve counted them hundreds of times. You’ve never once thought that somebody was losing sleep over them.',
      'Linnet has been reading over your shoulder. “Does it hurt them when we use it?” she asks. You think of the breathing under the hill, and of how it sounds on evenings when there’s music in the valley, and every lamp is lit. You tell her that you don’t think so. You think it’s what they were dreaming it for.',
      '“But they weren’t dreaming it for the rest,” says Linnet. “The bit you can’t find.”',
      '“No,” you say. She takes down a bottle of tonic, and carries it along the lane with both hands to somebody who’s got a cough. You look at your sum again. You’ve got a word for what we do with it. You don’t have one for the other line, so you leave it as a number.',
    ],
  },
  columns: {
    notes: [
      'I’ve been stupid. I’ve had two things in one column ever since page four.',
      'One of them goes in and out. That’s the old maker breathing. It’s in the river, and the sap, and the flame under the still. It used to be nine and nine, and now I never know what it’ll be.',
      'The other one is the candle on the north sill. I’d always thought it was the same breath, pulling. But the old maker says it isn’t them. So I’m going to take the breathing away and see if there’s anything left. I’ll have to do it for every candle that I’ve ever timed, and for all of Arden’s. That’s eleven hundred years of candles.',
    ],
    scene: [
      'It takes you nine nights, and you’re glad that you don’t need any sleep. When it’s done you draw what’s left, one dot for each candle, and you expect a scribble. It’s a line. It’s perfectly straight.',
      'You’ve measured nearly everything by now, and you’ve never seen that before. Hearts go up and down, and so do rivers, and the price of a goose. Even somebody who’s sawing planks stops to wipe their face. You go along the line with your finger, and look for the place where it had a rest, or changed its mind, or hurried because it was nearly finished. There isn’t one.',
      'Arden looks at it for a long time. “I always thought it must hate us,” they say at last. They sound nearly disappointed. “I’d got used to that.”',
      'You put the ruler away, and your eye falls on the jar at the back of the shelf. It’s been turned to the wall for so long that there’s dust on it. You take it down. Nothing has grown in it. Every grain is still the same size as every other. Beside the straight line you write “See page three”, and after that a question mark, because you couldn’t tell anybody why.',
    ],
  },
  known: {
    notes: [
      'This is the last page. I thought I’d know more by now. Here’s everything that I’ve found out about the dark in the north.',
      'It takes light. It doesn’t seem to mind what kind.',
      'It’s as big from here as it is from anywhere else. I can’t say how far away it is, and I’m not sure any more that it’s a sensible question.',
      'It has never stopped for a rest, and it has never done anything differently because of who was there.',
      'When a lot of people hold on at once, it gets less. I don’t think that’s because we’ve hurt it.',
      'What it wants the light for:',
    ],
    scene: [
      'You’ve left half a page for that last one, and it stays empty. But there’s something else you can try. Every candle, every lamp and every star in this notebook is a mark that says: it came as far as here, and no further. So you take the largest sheet of paper in the workshop, and put them all on it, each in its right place. It takes you most of a day.',
      'Then you hold it at arm’s length. The dots are all in one corner, in a space about as big as your thumb. They make an edge. It’s clean and sharp, and it bends a little. That’s all. You try to work out how large the sheet would have to be for the rest of it, and you stop when it’s wider than the nine valleys.',
      'It could be a shoulder. It could be the rim of a bowl, or a coast, or a fold in a cloth. Linnet turns the paper round, and then she turns it round again. “Which way is it looking?” she asks.',
      'You’d always thought of it as looking in. Everybody does. But there’s nothing on the paper that says so. That bend might just as well be a back, leaning over some work of its own, with all of you behind it. You don’t know which of the two you’d like less.',
      'You write the date in the corner, and under it “unfinished”. Then Linnet wants a turn with the pencil. In the middle of all that empty paper she draws a lamp.',
    ],
  },
};
