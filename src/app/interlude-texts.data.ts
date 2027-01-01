import type { InterludeId } from './interludes.data';

/** One more paragraph in the scene about the broom, for a player who had woken a tool before it. */
export const PLANE_WITH_BROOM = {
  at: 2,
  text: 'You do ask the plane. It gets as far as the door with the broom, and then it lies down. Some work has to be your own.',
};

/** The scenes between the chapters, one paragraph at a time. The browser only fetches them to read. */
export const INTERLUDE_TEXTS: Record<InterludeId, string[]> = {
  bees: [
    'Hester asks you to sit with her neighbour Wilf for a night, so she can get some sleep. He went to bed on the first day of spring, and nobody has been able to wake him since. He looks peaceful enough, and he snores.',
    'At about two in the morning he starts to toss and turn. “Bees,” he mutters. “Where are all the bees?” You hear a deep humming, and it’s coming from him. Then a dark shape rises out of his blankets like smoke. It drifts across the room and out through the wall, and the humming goes with it.',
    'You run after it through the lanes in your socks. It stops above the buried house behind your kiln, where you can see what it is: a beehive as big as a haystack, without a single bee in it. Wilf’s nightmare has escaped from his sleep and become real.',
    'Hester has never heard of such a thing, but she isn’t surprised. “If nobody wakes up any more, their bad dreams have to go somewhere,” she says. It can’t be left to hang over the valley. Somebody will have to go out there and drive it away, and it will have to be you.',
  ],
  broom: [
    'The book is clear about the first circle: you have to draw it on a floor you’ve swept yourself. You look round the workshop. You haven’t swept it for months, and you don’t own a broom.',
    'By the afternoon the whole hill knows about it, and everyone has some advice. The carter says you should always sweep towards the door. Hester says you should never do it after dark, because it’s bad luck. A farmer lends you his grandmother’s broom.',
    'It takes you all day. You carry the table and the benches out into the yard, and you sweep the boards until there isn’t a speck of dust left on them. When Hester brings your supper you eat it outside, because neither of you wants to drop a crumb in there.',
    'After dark your wisps float down from the rafters and drift over the clean floor. They gather in the middle, in a ring, exactly where the circle should go. You’re ready to draw it. But you’re worn out, and the book says it takes a steady hand, so you decide to do it properly another day.',
  ],
  candles: [
    'The Myth isn’t the only thing that was scraped out of the book. Where you spilled some essence last week, four small drawings have appeared. Each of them shows a candle: one next to an hourglass, one in a field, one beside a well, and one with an eye in its flame.',
    'They’re rituals, but much smaller than the Waking. You light a candle, say the words, and the magic lasts until the candle has burned down. “For busy days,” says a note beside them. It’s in the same neat handwriting as the one that said “Not again. Please.”',
    'You try the one with the hourglass, using a candle stub from the kitchen drawer. Everything around you seems to slow down. By the time the flame goes out, you’ve chopped enough wood for a week, and the clock says that only a few minutes have passed.',
    'Hester was watching from the gate. She says you moved so fast that she could hardly see you. She wants to know if it would work for the washing-up.',
  ],
  river: [
    'Hester says the river is slower every year. You want to know how slow, so you fold a sheet of paper into a boat, put it in the water by the top field and walk along the bank beside it. You have to stop twice so it can catch up with you.',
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
    '“And the Goose goes there,” she says, and points to the north. There’s nothing there. It’s the piece of sky you’ve always taken for a cloud. But there isn’t a cloud anywhere tonight, and its edge is as sharp as if somebody had put a lid on that part of the world.',
    'In the morning you ask Hester. Her grandmother taught her the Goose, she says, when she was smaller than Linnet. She draws it for you on the back of an envelope. It has eleven stars, and every one of them has gone.',
    'That night you measure the gap, by holding your hand up against the sky. It’s as wide as three fingers. Linnet’s hand is half the size of yours, and when she measures it, it’s three fingers for her as well. You write that in your notebook, with the date. Then you go inside, because it feels rude to stare at it for so long. You can’t get rid of the idea that you weren’t the one who started.',
  ],
  evening: [
    'It’s raining, and the Unwriter hasn’t left yet. You put a cup of tea on the end of the bench for it and go on with your work. After a while it begins to talk, with its back to you.',
    '“You asked me about the earth,” it says. “I don’t know where it came from. But I was there.” On the last evening in its valley, it went from house to house and knocked, and nobody got up. It didn’t know what else to do, so it sat down on the edge of the well with a lantern.',
    '“It was a clear night. Then the stars went out, one after another, beginning in the north. It wasn’t a cloud. It was like somebody going through a house putting out the lamps, without knowing there was anybody in it.” It’s holding the cup with both gloves. “I’ve never been so heavy. I hid the lantern under my coat, and I don’t know how long I sat there. In the morning there was earth against all the doors. By the end of the summer I couldn’t find the chimneys.”',
    'You ask if there was any sound. “You know when everybody in a room stops talking at the same moment?” it says. “It was like that. But nobody had been talking.”',
    'You ask what it was. “I’ve read every book in nine valleys to find that out,” says the Unwriter. “There isn’t a word for it in any of them.”',
    'When it has gone, you find the cup on the sill of the north window. You pull the curtain back by the width of a finger and look out. Then you close it again, and you light a second lamp, although you can see perfectly well with one.',
  ],
  market: [
    'It’s market day, and it’s nearly noon. The carter is arguing about the price of a goose. Somebody has dropped a tray of buns, and Hester is telling them how to pick them up.',
    'Then everybody stops in the middle of a word. The woman with the eggs sits down on the cobbles. The carter puts his head on his horse’s neck, and the horse lies down. They aren’t asleep, because their eyes are open. “I’m just so heavy,” says Hester, very slowly. The lantern over the baker’s door burns all day now, and its flame is lying on its side, pointing to the north.',
    'You’re the only one who’s still on your feet, and it’s hard work. It feels as if somebody were standing behind you and reading your sums. So you do the first thing that comes into your head. You say good morning to the carter, loudly, by his name. You say it to the egg woman, and to the horse. You go from stall to stall and ask everybody how they are, and one after another they blink, and tell you.',
    'By the time you’ve been all the way round, the flame is standing up straight again. It can’t have taken more than a few minutes. The clock over the market has stopped, and so has every watch in the square. The carter’s hasn’t worked since his father died, but even its hands have moved round to the same time as all the others. He thinks it must have been the weather, and nobody else wants to talk about it.',
    'You walk Hester home, as you did from the barn that night. “It went away when we were all talking,” she says at her gate. “Did you notice that? I don’t think it knows what to do with a lot of people at once.”',
  ],
  north: [
    'Nineteen people are asleep in the valley now. Their neighbours take turns to sit with them, and you go round with a lamp to see if anybody needs anything. You turn their pillows, and you tell them what day it is.',
    'On Tuesday night, at ten past three, Wilf turns his head. He does it slowly, with his eyes shut, until his face is towards the north wall. You think nothing of it. But in the morning the baker says that her mother did the same, at ten past three. So did the twins at the mill. All nineteen of them did, each in their own bed. There’s an empty cradle at the mill that nobody has touched for years, and in the morning that was facing north too.',
    '“It was like that in my valley too,” says the Unwriter. “I used to go round and turn them back.” You ask if it helped. “No,” it says. “But I’d have felt worse if I hadn’t.”',
    'So that’s what you do, and the whole village helps. Every night at ten past three there’s somebody with a lamp beside every bed. When the head begins to turn, they turn it back, and say: “No, love. We’re over here.”',
    'On the fifth night, Wilf’s head stays where it is. You’re so pleased that you nearly miss what he says. He says it quite clearly, without waking up. “Close the curtains, would you? It’s looking in.”',
  ],
  moonwell: [
    'You’ve known the stories about Moonwell Pass all your life, and you never thought it was a real place. But since the Circle of Doors, you can leave a room by ways that nobody else can see. One evening you take one that smells of snow and thyme, and you come out on a mountain pass between two white peaks.',
    'There’s a round well in the middle, with a low stone wall. The sky is cloudy, but the moon is shining at the bottom of the water. A warm mist comes up from it. When you put your hand in, you can feel what it is. It’s pure mana, and it’s rising from somewhere far below the valleys. You’ve seen this well before. It’s the one next to the candle, in the drawing of the Moonwell ritual.',
    'Herbs grow all round the well, hundreds of kinds, and the snow doesn’t harm them. You ask for their names. You know some of them from your own hills, and some from dry crumbs in the ruins. But most of them come from valleys that aren’t in any of the eight tellings. The pass is so high that the earth has never covered it.',
    '“Which valley are you from?” you ask a small grey sage. “It’s gone,” it says. “It was a long way under the ones you know. Everybody there fell asleep, and nobody came to wake them. After a very long time they stopped breathing.”',
    'You look at all the hundreds of herbs, and you understand that each of them is the last thing left of a whole valley. The people in your eight are still breathing, and so is Wilf. The sage lets you take one leaf. You put it between the pages of your book, go home, and start work before it’s light.',
  ],
  watch: [
    'You don’t sleep any more, so you’ve taken over the night watch. You walk along the ridge until it gets light, and look after the lamps. In the darkest hour of every night, all the flames lean over to the north and stay like that for a while, although there isn’t any wind. One of the lamps is beside a window, and you can see its reflection in the dark glass. The two flames ought to lean towards each other. They’re both leaning the same way.',
    'You think you know the reason. If somebody that size is lying under the hill and breathing in, it’s bound to pull at the lamps. So you go down to ask the old maker if they could turn over.',
    '“That isn’t me,” says the old maker. They need a long time for every word. “It’s behind me. I’ve had my back to it since the first night. I felt there was something there, and I never dared to turn round.” You ask what it wants. “I don’t know. I only know it comes closer when there are fewer lights. And there have been fewer every year. It’s very heavy when it looks. I keep as much of that off you as I can, and I’m so tired.”',
    'You pull the blanket up for them, and go and find Arden on the wall. You tell them all of it. Arden doesn’t say anything. They get up, go into the workshop, and stop in front of the north window, where they drew the curtain on the night you met. Then they pull it open, and put a lamp on the sill.',
    '“Eleven hundred years,” says Arden, “and all I ever thought of was to hide the light.” By the end of the week there’s a lamp in every north window from the bridge to the mill. At the darkest hour the flames still lean. But they don’t lean quite so far.',
  ],
  tools: [
    'You fall asleep at the bench with a plank half finished, and you wake up because somebody is planing it. There’s nobody there. The plane is going up and down the wood by itself, slowly and very neatly, and a long curl of pine drops on the floor.',
    'You think about it over breakfast. Your hands have been full of mana for weeks, and the handle of that plane has soaked it up the way dry wood soaks up oil. You try the hammer, and then the spindle. You hold each of them for a while and think hard about what you’d like it to do. When you let go, it doesn’t fall.',
    'They only know what your hands know, and your hands learn nothing from watching. The plane makes the same mistake at the end of a board as you do. It takes twice as long over it, because it stops now and then, as if it were waiting for something to arrive.',
    'By the evening there’s a neat pile of planks, and you haven’t touched one. You ought to be delighted. But the lamps are burning lower than they should, and your wisps have come down from the rafters to sit on the floor. You haven’t stopped yawning since supper. You put the plane back on its hook, only to see. It stops moving, and all the lamps in the room stand up straight.',
  ],
  hook: [
    'You need a shelf for all the flasks from the night watch. So you take the plane off its hook and show it a board. The lamps sink, as they always do. You don’t even look up any more.',
    'Linnet does. “Does the lamp mind?” she asks. You tell her that a lamp can’t mind. “Did you ask it?” You start to laugh, and then you don’t. You’ve never wished that lamp any harm. You weren’t thinking about it at all. You were thinking about a shelf.',
    'She has fetched the broom. The dust under the bench is as fine as flour, and it lies in a straight line where the board was. You’ve seen dust like that before. You’ve been digging through it ever since you found the first buried house. “What was it making?” says Linnet. She has always been quicker than you.',
    'You look at the north window. All this time you’ve been wondering what the dark has against you all. It has never crossed your mind that it might not care whether you’re here. You try to imagine what it could be making, and you can’t. Then you hang the plane back on its hook, and finish the board by hand. It takes you until midnight. In the north, nothing changes.',
  ],
  'telling.3': [
    'You start the Myth again from the first word, and by morning the workshop is empty. You have one chair and one cup. Hester comes up the hill with a flat loaf under her arm, the way she does every time, and you get ready to explain who you are.',
    '“Don’t tell me,” she says at the gate. She shuts her eyes and holds up one finger. The loaf slides a little. “Socks,” she says.',
    'You tell her that’s right. She’s so pleased that she has to sit down. Then she opens one eye and asks you what about them. So you tell her about Wilf and the lanes in the dark, and she nods all the way through, as you’d nod to a song you used to know. Last time, you had to get as far as the bees before any of it came back. This time she’d brought a piece of it with her.',
    'The carter drives past and wishes you good morning, as he would any stranger. You decide to start with him tomorrow. When you come in from the yard that evening, your cup has been washed up and put back on the shelf, with the handle to the left, where you like it. So there’s still somebody who doesn’t need reminding. The next day you buy a second cup.',
  ],
  'telling.4': [
    'You’ve started the Myth again. The lanterns are gone, the shelves are bare, and you’ve told eleven people about the socks since breakfast. It’s getting quicker. The carter remembered everything before you’d even reached the bees.',
    'Hester has been standing at your gate for some time. She’s holding the corner of her apron and frowning at it. “I tied a knot in this,” she says. “Last time. I thought, if I forget it all again, I’ll see the knot, and then I’ll know there was something.”',
    'You both look at the corner. There’s no knot in it. There isn’t even a crease. You tell her, as kindly as you can, that this is a new telling, and that the knot went with the old one.',
    '“But I remember tying it,” says Hester. She thinks about that, and smooths the apron flat with both hands. “It worked, then,” she says, and goes in to put the kettle on.',
  ],
  'telling.5': [
    'You’ve only just started the Myth again, and you haven’t even lit the stove, when somebody knocks. It’s Hester. She’s wearing her coat over her nightgown, and her boots are on the wrong feet.',
    '“I was halfway up the hill before I wondered why,” she says. “I woke up and thought, I’d better get up there. And then I thought, up where?” She looks past you at the bare shelves and the cold stove. “Oh, you poor thing,” she says. “You’ve got to do it all again.”',
    'Nobody has ever said that to you before. You tell her that you don’t mind, and that it gets quicker every time. You find you have to look for the matches for rather a long while.',
    'She doesn’t ask you for the story. She tells it to you, to see how much of it she has. It’s nearly all there. She only goes wrong once, at the third circle, when she says that there were two hundred ants. “A hundred and twelve,” you say. “It’ll have felt like more,” says Hester.',
  ],
  'telling.6': [
    'On the first morning of a telling you always go and look at what’s left. This time you run. The circles are still there. So is the wall behind the workshop, and Arden is sitting on it. Beside them, wrapped in their coat, is Nell. “She hasn’t gone,” says Arden, before you can ask. They look as if they’ve been holding on to her sleeve all night.',
    'Nell remembers Arden, and the river, and the porridge. She doesn’t remember you. You take a breath to begin, but Hester is already coming through the gate with a loaf. “Sit down,” she tells you. “I’ll do it. You always rush the beginning.”',
    'So Hester tells it. She does the beehive with both arms. She does Wilf’s snoring, and she does the Unwriter so well that Arden looks at their boots. Nell falls asleep twice. Both times Hester stops, wakes her up, and goes back to the start of the sentence.',
    'Nobody has ever told you your own story before. It’s longer than you thought, and you come out of it rather well. But she has left out the socks, and you wonder if you ought to say something. Then Nell puts up her hand. “When you ran after the beehive,” she says to you, “what did you have on your feet?”',
  ],
  'telling.7': [
    'You’ve started the Myth again. You don’t sleep any more, so you’re ready long before it’s light. The first thing you do is look for the nine lamps, and all of them are still burning. They live on the strength that the circles gave you, and you’ve brought that with you. You put on your coat to go round the village and tell everybody who you are. The first time, that took you a week.',
    'The baker opens the door before you’ve knocked. “Hester’s been,” she says. Hester has been next door as well, and at the house after that. The carter remembers you perfectly. He also remembers that he lent you a wheelbarrow, in the last telling, and he’d like to know what you’re going to do about it.',
    'You catch up with her at Wilf’s. She’s sitting beside his bed with her hat on and her basket in her lap, and she’s telling it to him too, from the very first word. He’s snoring.',
    '“He can’t hear you, can he?” you ask. “We don’t know that,” says Hester. “And he’s missed such a lot. I won’t have him wake up and nobody’s told him.” So you sit down on the other side of the bed. When she gets to the bees, Wilf stops snoring, and he doesn’t start again until she’s finished.',
  ],
  'telling.8': [
    'You start the Myth again. It’s nine in the morning, and it isn’t light yet. You stand at the gate, ready to explain everything, and watch a lantern coming up the hill.',
    'Hester doesn’t stop at the gate. “You’ll want that stove lit,” she says, and she walks past you and puts a loaf on the floor, where the table ought to be. “The carter’s bringing you a chair.” You wait for her to ask you something. She asks you where the bread knife is. “So you haven’t forgotten?” you say. “Forgotten what?” says Hester.',
    'You eat the bread by the light of her lantern. It’s so quiet that you can both hear the breathing under the ground, and how long it takes until the next breath comes. “This is the last time, isn’t it?” she says after a while. You tell her that you think so.',
    '“Then I’d better hang on to this one,” says Hester. She takes hold of the corner of her apron, and ties a knot in it.',
  ],
  'gift.cloth': [
    'There isn’t a loom in the nine valleys that’s as wide as a hill. So Orla Teasel has had all the looms carried out into the yard of the weavers’ hall and set up in one long row. She walks up and down behind them with a tape measure round her neck. When she wants something she asks for it, and then she says thank you.',
    'The old cloth goes in the middle, the one with every lamp of her valley in the right window. The last row was never finished, because in the end there was nobody awake to finish it. The needle is still in it.',
    'In one corner of the sky there aren’t any stars. You ask Orla if she’d like to put some in, now that she has the thread. She looks up at the north, and thinks about it. “No,” she says. “That’s how it was. People ought to know.”',
    'It’s Wyn who finishes the last row. After all those years, it takes ten minutes. Wyn bites off the thread, puts the needle away, and asks if you have any paper. “I told Mam I’d write her a proper letter when I’d done this,” says Wyn.',
  ],
  'gift.plank': [
    'The door has to stand in the exact middle of the field, so you ask Perrin Holloway to find it for you. Eleven of her come. They measure the field from eleven sides, get the same answer, and shake hands on it.',
    'Hanging the door takes longer. It has no house, so nobody can say which side of it is the front. Five of her are certain that it opens inwards. “Into what?” asks the sixth. They have to stop for lunch.',
    'By the afternoon it’s hanging straight, and it shuts with a click. The wind is still coming through the keyhole. Perrin takes out her measuring chain and feeds the end of it through the hole, to see how far it goes. She lets out all the chain she has. You both walk round to the other side, and there’s only grass there. She winds the chain in again, and she doesn’t write anything down.',
    '“Well, somebody ought to try it,” she says, and she knocks. Somebody knocks back. It’s only her, of course. One of her had gone round to look at the hinges. She opens the door, and the two of them stand there face to face. “So that’s what it’s like to find me in,” says Perrin.',
  ],
  'gift.bar': [
    'The great lamp is lying in the meadow beside the mill, and it’s longer than the mill is. All forty households have come to look at it. They sit down in the grass, somebody rules a page, and the meeting is opened.',
    'The chairman reads out what has to be done. It will take sixty people on the ropes. And one more has to stand underneath, where most of the weight is, and guide the foot of it into the ground. “Who would be willing to do that?” asks the chairman, and then looks up from the paper. The Mill Company has been asked that before.',
    'Nobody speaks, for about as long as it takes to breathe in. Then there are forty hands in the air, and behind them there’s another one, much bigger than the rest. An argument starts about who was first. Tam Fennimore, who is six, has put up both.',
    'By evening the lamp is standing, with the giant underneath it and everybody else giving him advice. The secretary writes: “Moved, that the lamp be raised. Carried.” Then the secretary looks at it for a moment, and adds: “By all of us.”',
  ],
  'gift.berry': [
    'The list says it has to be a meal for a stranger. It doesn’t say who the stranger is, or when they’ll come. “Then it had better be something that’s good cold,” says Nan Aldery, and she rolls up her sleeves. It’s going to be a pie.',
    'You offer to help her. She thanks you, and says that she can manage. She has always managed. So you sit down outside on her step. Through the door you can hear a knife, and a heap of potatoes that isn’t getting any smaller.',
    'The knife stops. For a while it’s quiet in there. Then the door flies open, and Nan shouts across the lane: “Joss! Have you got a minute?” He must have been standing right behind his gate, because he’s there before she’s finished asking.',
    'He’s no good at it. He cuts off more potato than peel, and he talks the whole time. She could have done it faster by herself, and she says so, twice. Then she moves the lamp over so that he can see better, and hands him another one.',
  ],
  'gift.timber': [
    'Nobody in the nine valleys knows more about fires than Corin Vell, so they’ve offered to stack the wood. It isn’t difficult. It has to be as high as a barn, and it has to burn.',
    'By noon it’s as high as a barn. Corin walks round it three times. Near the bottom there’s a log that sticks out by the width of a thumb. They walk round it once more. Then they take the whole stack down as far as that log, and start again.',
    'By evening it’s as high as a barn for the second time. Now there’s a gap on the side that faces the valley. Corin climbs up, and already has the top log in their arms. You’ve brought them some soup, and you don’t say anything. They stand up there for so long that the soup stops steaming.',
    '“No,” says Corin. “It was fine.” They put the log back, a little crooked, and climb down. They get as far as the gate before they turn round to look. A cat has found its way to the very top, and it’s washing its paws. “There,” says Corin. “Now it’s finished.”',
  ],
  'gift.stone': [
    'Hale Marrin has found the right stone, a flat grey one from above the sheepfold, and he’s cutting the word into it. The book says that you’ll stand on it. It doesn’t say how high a step should be. So Hale has asked Pip, who has strong opinions about steps.',
    'Pip tries it with his left foot, and then with his right. Then he tries it with his clay horse, whose name is Gallop. It’s too high for Gallop. Hale takes off an inch. It’s still too high, so he takes off another.',
    'The dust gets into Pip’s throat, and he coughs. Hale’s chisel slips. All the colour has gone out of his face, and there’s a small notch in the edge of the stone. You find that you’re holding your breath as well. “It’s only the dust,” says Pip, and he coughs again, to show you both how it’s done.',
    'Hale looks at the notch for a long time. Then he makes it into an ear, and cuts the rest of a horse to go with it. It’s on the side, low down, where you’d only notice it if you were about six. There’s a word of power on the top of that stone. But when people come to see it, Pip shows them the horse.',
  ],
  'gift.plantEssence': [
    'You pour it out by hand, one bottle at a time, and you say a name for each of them. Thyme. Plantain. Emberroot. Linnet is holding the list. Everything that has ever told you what it’s called is on it, and it takes the two of you from breakfast until supper.',
    'Some of the names belong to herbs that Linnet has never seen. They’re the ones from Moonwell Pass, and each of them is the last thing left of its valley. “Do they still count?” she asks. “If there’s nobody there any more?” You tell her that they count most of all.',
    'You open your book to check the next line, and a leaf drops out. It’s from the grey sage beside the well. It’s as thin as paper by now, and it hardly smells of anything. “You can grow sage from a leaf,” says Linnet. You start to explain that this one is much too old, and that the place it came from has been gone for longer than anybody can count.',
    'She isn’t listening. She has made a hole in the ground with her finger, and she’s patting the earth flat again. “There,” she tells it. “You’re from here now.” All round her, the grass is beginning to turn green.',
  ],
  'gift.woodEssence': [
    'You’ve carried the essence of every tree there ever was up the hill, and the list doesn’t say when you should pour it out. So you ask Aldous Finch, who once made a table of favourable nights. He goes a little pink, and fetches volume one.',
    'He runs his finger down the first column, and gets out his pencil. Ilse is standing behind him with her arms folded. She doesn’t say a word. You can see that it isn’t easy for her.',
    'Aldous looks up at the sky. It’s cloudy. He looks at the column again. Then he shuts the book. “Tonight,” he says. You ask him if it’s a good night. “I have no idea,” says Aldous Finch. “It’s the one we’ve got.”',
    'He pours out the first bottle himself. In all nine valleys the leaves begin to move, and there isn’t any wind. In the morning you find volume one on the wall, where he forgot it. Under the last “Cloudy” somebody has written, in green: “It went very well. Supper was late, and I didn’t mind. I.”',
  ],
  'gift.metalEssence': [
    'One of the gifts is the essence of all the metal and stone there is. Arden reads that line twice. Then they go indoors, and come back with their old knife. It’s notched from one end to the other, and there’s butter on it.',
    '“It says all of it,” says Arden. “I cut eight valleys out of the book with this. I’d like it to go into the hill.” They hold it out over the grass, and their hand isn’t quite steady.',
    '“Don’t you dare,” says Nell. You’d thought she was asleep. “That’s the only one that does the bread properly.” She gets up, takes the knife out of their hand, and wipes it on her sleeve. For a moment nobody knows what to say. Then Arden starts to laugh, and it’s some time before they can stop.',
    'They’d still like to give something. So Nell uses the knife to cut the buttons off a pair of grey gloves, and Arden drops them into the grass, one after another. You pour the essence over them. The hill settles under your feet, like somebody getting comfortable in a chair. Then Nell takes the knife back to the kitchen, because it’s nearly supper time.',
  ],
};
