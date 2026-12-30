import type { InterludeId } from './interludes.data';

/** The scenes between the chapters, one paragraph each. The browser only fetches them to read. */
/** One more paragraph in the scene about the broom, for a player who had woken a tool before it. */
export const PLANE_WITH_BROOM = {
  at: 2,
  text: 'You do ask the plane. It gets as far as the door with the broom, and then it lies down. Some work has to be your own.',
};

export const INTERLUDE_TEXTS: Record<InterludeId, string[]> = {
  bees: [
    'Hester asks you to sit with her neighbour Wilf for a night, so that she can get some sleep. He went to bed on the first day of spring, and nobody has been able to wake him since. He looks peaceful enough, and he snores.',
    'At about two in the morning he starts to toss and turn. “Bees,” he mutters. “Where are all the bees?” You hear a deep humming, and it’s coming from him. Then a dark shape rises out of his blankets like smoke. It drifts across the room and out through the wall, and the humming goes with it.',
    'You run after it through the lanes in your socks. It stops above the buried house behind your kiln, where you can see what it is: a beehive as big as a haystack, without a single bee in it. Wilf’s nightmare has escaped from his sleep and become real.',
    'Hester has never heard of such a thing, but she isn’t surprised. “If nobody wakes up any more, their bad dreams have to go somewhere,” she says. It can’t be left to hang over the valley. Somebody will have to go out there and drive it away, and it will have to be you.',
  ],
  broom: [
    'The book is clear about the first circle: you have to draw it on a floor that you’ve swept yourself. You look round the workshop. You haven’t swept it for months, and you don’t own a broom.',
    'By the afternoon the whole hill knows about it, and everyone has some advice. The carter says that you should always sweep towards the door. Hester says that you should never do it after dark, because it’s bad luck. A farmer lends you his grandmother’s broom.',
    'It takes you all day. You carry the table and the benches out into the yard, and you sweep the boards until there isn’t a speck of dust left on them. When Hester brings your supper you eat it outside, because neither of you wants to drop a crumb in there.',
    'After dark your wisps float down from the rafters and drift over the clean floor. They gather in the middle, in a ring, exactly where the circle should go. You’re ready to draw it. But you’re worn out, and the book says that it takes a steady hand, so you decide to do it properly another day.',
  ],
  candles: [
    'The Myth isn’t the only thing that was scraped out of the book. Where you spilled some essence last week, four small drawings have appeared. Each of them shows a candle: one next to an hourglass, one in a field, one beside a well, and one with an eye in its flame.',
    'They’re rituals, but much smaller than the Waking. You light a candle, say the words, and the magic lasts until the candle has burned down. “For busy days,” says a note beside them. It’s in the same neat handwriting as the one that said “Not again. Please.”',
    'You try the one with the hourglass, using a candle stub from the kitchen drawer. Everything around you seems to slow down. By the time the flame goes out, you’ve chopped enough wood for a week, and the clock says that only a few minutes have passed.',
    'Hester was watching from the gate. She says you moved so fast that she could hardly see you. She wants to know if it would work for the washing-up.',
  ],
  river: [
    'Hester says the river is slower every year. You want to know how slow, so you fold a sheet of paper into a boat, put it in the water by the top field and walk along the bank beside it. You have to stop twice so that it can catch up with you.',
    'When Hester’s husband was young, he needed a rope round his waist to cross here, because the current was so strong. Now you could wade over with a tray of cups. The trout hang almost still in the water, and they don’t move away when you put your hand in.',
    'You time it by counting your own heartbeats. The river flows for nine of them, and then for nine it hardly moves. You’ve counted that before. It’s exactly how Wilf breathes, on the nights when you sit with him. The river is falling asleep in the same way that he did.',
    'You fish the boat out of the reeds and take it home, and you write down what you’ve found. If the river stops, the mill stops, and the fields dry up. You need to get on with the circles.',
  ],
  line: [
    'You write your notes about the Waking in a notebook of your own, in ordinary ink. On Thursday one line is missing. It hasn’t faded. The paper is thin and rough there, because somebody has scraped the words away with a knife.',
    'You remember what it said: “Find out what happened to the others who tried this.” You write it in again. The next day it’s gone once more. Somebody comes into your workshop at night, and they don’t want you to ask that question.',
    'So you write it a third time. Beside the notebook you put a cup of tea and two biscuits. Whoever it is, you’d rather talk to them than fight them.',
    'In the morning the tea is gone, and the cup has been washed up. This time your line is still there. Under it is an answer, in small, neat handwriting: “They all failed.”',
  ],
  stars: [
    'Linnet wants to learn the stars. So on the first clear night you take a blanket and a flask up to the ridge, and the two of you lie down in the grass. She knows more of them than you do already. She shows you the Ladle, the Heron and the Fox.',
    '“And the Goose goes there,” she says, and points to the north. There’s nothing there. It’s the piece of sky that you’ve always taken for a cloud. But there isn’t a cloud anywhere tonight, and its edge is as sharp as if somebody had put a lid on that part of the world.',
    'In the morning you ask Hester. Her grandmother taught her the Goose, she says, when she was smaller than Linnet. She draws it for you on the back of an envelope. It has eleven stars, and every one of them has gone.',
    'That night you measure the gap, by holding your hand up against the sky. It’s as wide as three fingers. Linnet’s hand is half the size of yours, and when she measures it, it’s three fingers for her as well. You write that in your notebook, with the date. Then you go inside, because it feels rude to stare at it for so long. You can’t get rid of the idea that you weren’t the one who started.',
  ],
  evening: [
    'It’s raining, and the Unwriter hasn’t left yet. You put a cup of tea on the end of the bench for it and go on with your work. After a while it begins to talk, with its back to you.',
    '“You asked me about the earth,” it says. “I don’t know where it came from. But I was there.” On the last evening in its valley, it went from house to house and knocked, and nobody got up. It didn’t know what else to do, so it sat down on the edge of the well with a lantern.',
    '“It was a clear night. Then the stars went out, one after another, beginning in the north. It wasn’t a cloud. It was like somebody going through a house and putting out the lamps, who doesn’t know that there’s anybody in it.” It’s holding the cup with both gloves. “I’ve never been so heavy. I hid the lantern under my coat, and I don’t know how long I sat there. In the morning there was earth against all the doors. By the end of the summer I couldn’t find the chimneys.”',
    'You ask if there was any sound. “You know when everybody in a room stops talking at the same moment?” it says. “It was like that. But nobody had been talking.”',
    'You ask what it was. “I’ve read every book in nine valleys to find that out,” says the Unwriter. “There isn’t a word for it in any of them.”',
    'When it has gone, you find the cup on the sill of the north window. You pull the curtain back by the width of a finger and look out. Then you close it again, and you light a second lamp, although you can see perfectly well with one.',
  ],
  market: [
    'It’s market day, and it’s nearly noon. The carter is arguing about the price of a goose. Somebody has dropped a tray of buns, and Hester is telling them how to pick them up.',
    'Then everybody stops in the middle of a word. The woman with the eggs sits down on the cobbles. The carter puts his head on his horse’s neck, and the horse lies down. They aren’t asleep, because their eyes are open. “I’m only so heavy,” says Hester, very slowly. The lantern over the baker’s door burns all day now, and its flame is lying on its side, pointing to the north.',
    'You’re the only one who’s still on your feet, and it’s hard work. It feels as if somebody were standing behind you and reading your sums. So you do the first thing that comes into your head. You say good morning to the carter, loudly, by his name. You say it to the egg woman, and to the horse. You go from stall to stall and ask everybody how they are, and one after another they blink, and tell you.',
    'By the time you’ve been all the way round, the flame is standing up straight again. It can’t have taken more than a few minutes. The clock over the market has stopped, and so has every watch in the square. The carter’s hasn’t gone since his father died, and even that one has moved on to be there with the others. He thinks that it must have been the weather, and nobody else wants to talk about it.',
    'Hester lets you walk her home, which she’s never done before. “It went away when we were all talking,” she says at her gate. “Did you notice that? I don’t think it knows what to do with a lot of people at once.”',
  ],
  north: [
    'Nineteen people are asleep in the valley now. Their neighbours take turns to sit with them, and you go round with a lamp to see if anybody needs anything. You turn their pillows, and you tell them what day it is.',
    'On Tuesday night, at ten past three, Wilf turns his head. He does it slowly, with his eyes shut, until his face is towards the north wall. You think nothing of it. But in the morning the baker says that her mother did the same, at ten past three. So did the twins at the mill. All nineteen of them did, each in their own bed. There’s an empty cradle at the mill that nobody has touched for years, and in the morning that was facing north too.',
    '“It was like that in my valley too,” says the Unwriter. “I used to go round and turn them back.” You ask if it helped. “No,” it says. “But I’d have felt worse if I hadn’t.”',
    'So that’s what you do, and the whole village helps. Every night at ten past three there’s somebody with a lamp beside every bed. When the head begins to turn, they turn it back, and say: “No, love. We’re over here.”',
    'On the fifth night, Wilf’s head stays where it is. You’re so pleased that you nearly miss what he says. He says it quite clearly, without waking up. “Close the curtains, would you? It’s looking in.”',
  ],
  moonwell: [
    'You’ve known the stories about Moonwell Pass all your life, and you never thought that it was a real place. But since the Circle of Doors, you can leave a room by ways that nobody else can see. One evening you take one that smells of snow and thyme, and you come out on a mountain pass between two white peaks.',
    'There’s a round well in the middle, with a low stone wall. The sky is cloudy, but the moon is shining at the bottom of the water. A warm mist comes up from it. When you put your hand in, you can feel what it is. It’s pure mana, and it’s rising from somewhere far below the valleys. You’ve seen this well before. It’s the one next to the candle, in the drawing of the Moonwell ritual.',
    'Herbs grow all round the well, hundreds of kinds, and the snow doesn’t harm them. You ask for their names. You know some of them from your own hills, and some from dry crumbs in the ruins. But most of them come from valleys that aren’t in any of the eight tellings. The pass is so high that the earth has never covered it.',
    '“Which valley are you from?” you ask a small grey sage. “It’s gone,” it says. “It was a long way under the ones that you know. Everybody there fell asleep, and nobody came to wake them. After a very long time they stopped breathing.”',
    'You look at all the hundreds of herbs, and you understand that each of them is the last thing left of a whole valley. The people in your eight are still breathing, and so is Wilf. The sage lets you take one leaf. You put it between the pages of your book, go home, and start work before it’s light.',
  ],
  watch: [
    'You don’t sleep any more, so you’ve taken over the night watch. You walk along the ridge until it gets light, and look after the lamps. In the darkest hour of every night, all the flames lean over to the north and stay like that for a while, although there isn’t any wind. One of the lamps is beside a window, and you can see its reflection in the dark glass. The two flames ought to lean towards each other. They’re both leaning the same way.',
    'You think that you know the reason. If somebody that size is lying under the hill and breathing in, it’s bound to pull at the lamps. So you go down to ask the old maker if they could turn over.',
    '“That isn’t me,” says the old maker. They need a long time for every word. “It’s behind me. I’ve had my back to it since the first night. I felt that there was something there, and I never dared to turn round.” You ask what it wants. “I don’t know. I only know that it comes closer when there are fewer lights. And there have been fewer every year. It’s very heavy when it looks. I keep as much of that off you as I can, and I’m so tired.”',
    'You pull the blanket up for them, and go and find Arden on the wall. You tell them all of it. Arden doesn’t say anything. They get up, go into the workshop, and stop in front of the north window, where they drew the curtain on the night that you met. Then they pull it open, and put a lamp on the sill.',
    '“Eleven hundred years,” says Arden, “and all I ever thought of was to hide the light.” By the end of the week there’s a lamp in every north window from the bridge to the mill. At the darkest hour the flames still lean. But they don’t lean quite so far.',
  ],
  tools: [
    'You fall asleep at the bench with a plank half finished, and you wake up because somebody is planing it. There’s nobody there. The plane is going up and down the wood by itself, slowly and very neatly, and a long curl of pine drops on the floor.',
    'You think about it over breakfast. Your hands have been full of mana for weeks, and the handle of that plane has soaked it up like butter. You try the hammer, and then the spindle. You hold each of them for a while and think hard about what you’d like it to do. When you let go, it doesn’t fall.',
    'They only know what your hands know, and your hands learn nothing from watching. The plane makes the same mistake at the end of a board that you do. It takes twice as long over it, because it stops now and then, as if it were waiting for something to arrive.',
    'By the evening there’s a neat pile of planks, and you haven’t touched one. You ought to be delighted. But the lamps are burning lower than they should, and your wisps have come down from the rafters to sit on the floor. You’ve yawned eleven times since supper. You put the plane back on its hook, only to see. It stops moving, and all the lamps in the room stand up straight.',
  ],
  hook: [
    'You need a shelf for all the flasks from the night watch. So you take the plane off its hook and show it a board. The lamps sink, as they always do. You don’t even look up any more.',
    'Linnet does. “Does the lamp mind?” she asks. You tell her that a lamp can’t mind. “Did you ask it?” You start to laugh, and then you don’t. You’ve never wished that lamp any harm. You weren’t thinking about it at all. You were thinking about a shelf.',
    'She has fetched the broom. The dust under the bench is as fine as flour, and it lies in a straight line where the board was. You’ve seen dust like that before. You’ve been digging through it for years. “What was it making?” says Linnet. She has always been quicker than you.',
    'You look at the north window. You’ve spent years wondering what the dark has against you all. It has never crossed your mind that it might not care whether you’re here. You try to imagine what it could be making, and you get about as far as the lamp would, if you asked it what a shelf is for. Then you hang the plane back on its hook, and finish the board by hand. It takes you until midnight. In the north, nothing changes.',
  ],
};
