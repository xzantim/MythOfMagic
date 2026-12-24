import { TotalId } from './totals.service';

/** What the player has done towards the Waking, which can also finish a chapter. */
export type WakingGoal = 'drawn' | 'given' | 'woken';

/** One part of the story. The player reads it once they have made enough of something. */
export interface Chapter {
  title: string;
  /**
   * What finishes this chapter: a total, or a step of the Waking. Neither ever goes down, so the
   * story doesn't either.
   */
  goal: { total: TotalId | WakingGoal; amount: number };
  /** The paragraphs that the player gets for reaching the goal. */
  text: string[];
}

/** What a new player reads before the first chapter. */
export const PROLOGUE = [
  'You found the book in a crate of unsold almanacs. All its pages were blank except for two in the middle, and a wisp of light was asleep in the fold between them.',
  'Those two pages hold a ritual. On the left are nine circles, one inside another, each drawn finer than the last. On the right is a list of what it takes to perform it, in a hand so small that it hurts to look at. You can read the title: the Waking.',
  'You only meant to glance at it. When you looked up, the candle had burned out, it was light outside, and you’d drawn the first circle on the kitchen table in flour.',
  'Since then you’ve put the book in a drawer, on top of the wardrobe, and once in a neighbour’s shed. Each time you went back for it within the hour.',
  'You haven’t the strength for a thing like that, or the skill, or a single item on the list. You’re going to do it anyway. It seems to have been decided, though you can’t remember deciding it.',
  'The wisp has woken up and is tugging at your sleeve. It seems to want herbs.',
];

/**
 * The chapters in order. Each total is a little below what most players have made by then. The
 * comments say in which telling that is.
 */
export const CHAPTERS: Chapter[] = [
  // The first telling.
  {
    title: 'The first word',
    goal: { total: 'gathered', amount: 100 },
    text: [
      'By the hundredth stem your hands are green to the wrist. Some of the mana drips on one of the blank pages, and where ink would have blotted, it runs into letters.',
      'They spell “Once”. You know what that ought to be. Every child knows the Myth of Magic, the one about how the world was first woken up. You must have heard it a hundred times. Try to tell it now, and you get as far as opening your mouth.',
      'The wisp goes over the word twice, the way you’d check a sum. Then it drifts back to the middle of the book and settles on the ritual, on the outermost of the nine circles. It looks at you.',
    ],
  },
  {
    title: 'Cloth, plank and bar',
    goal: { total: 'processed', amount: 150 },
    text: [
      'The book has opinions about materials. Raw logs leave it cold. Lay a sawn plank beside it, though, and within the hour another line of the list is large enough to read. “A floor that has been swept,” it says, and then, in case you were getting ideas: “Not yet.”',
      'You copy it into your own notebook, with the date. You’ve started a page there for everything you know about the Waking. So far it says that it’s long, that it’s old, and that you dreamed about it again.',
      'A few lines of the Myth have come up too. “Once there was a maker, and what the maker made stayed made.” You had always taken it for a story. Next to the ritual, it reads more like an example.',
    ],
  },
  {
    title: 'Under the washing',
    goal: { total: 'dug', amount: 5 },
    text: [
      'There has always been a green hump behind the kiln. You’d hung your washing on it for years before the prop went through the roof.',
      'It’s a house, a low one, with turf on top. You go in with a trowel and a jam jar for the small things. There’s a table under all that earth, about the size of yours, and somebody has drawn a circle on it. It wasn’t done in flour. It has been burned into the wood.',
      'The wisp won’t come further than the doorstep. When you hold the lamp up to see why, there’s another wisp on the wall, painted, with the date scratched under it. You work it out twice on your fingers. It’s eleven hundred years ago last Tuesday.',
    ],
  },
  {
    title: 'Lights on the hill',
    goal: { total: 'bought', amount: 75 },
    text: [
      'From the ridge you can count your lanterns. There are more than you remember lighting, and they reach right across a valley that has been dark since before anyone’s grandmother was born.',
      'People have begun to follow them up the hill. They all know that there was a Myth. Each of them has tried to tell it to you, and each has got stuck at the beginning.',
      '“It’s been getting darker for years,” says an old woman who has come to warm her hands at one of your wisps. “Bread doesn’t rise like it did. The river’s slow. It’s as if the whole place were dropping off to sleep.”',
      'You show her the two pages in the middle. She looks at them, and then for rather longer at you. “Well,” she says, “you’d better eat something first.”',
    ],
  },
  {
    title: 'A swept floor',
    goal: { total: 'drawn', amount: 1 },
    text: [
      'You sweep the workshop twice. You draw the circle with a burnt stick and the mana of a hundred emberroots, and then you kneel in it and breathe out, as the page says to, until the line meets itself.',
      'It takes much longer than a breath ought to. When you finally breathe in, so does the room. The curtains lean towards you. The dust comes along the floor an inch or two, and stops when you stop.',
      'That’s one. You sit there grinning like an idiot. Then you notice that you’ve picked up the stick again and are feeling about for the start of the second.',
      'The scorch mark won’t scrub out. By evening the wisps have settled all the way round it, evenly spaced, like people waiting for a play to start.',
    ],
  },
  {
    title: 'What the fire leaves',
    goal: { total: 'refined', amount: 100 },
    text: [
      'Refining is mostly loss. You’ve been keeping a tally, and the crucible takes a good deal more than it gives back. What it does give back is very pure.',
      'As an experiment, you let one drop fall on an empty page. Faint brown letters come up, and under them the marks of a knife. So the pages were never blank. The Myth has been scraped out of them, as scribes used to do when parchment was dear.',
      'There are knife marks around the ritual as well, dozens of them, all stopping dead at the edge of the ink. It looks as if the blade had slid off.',
      'The knife missed a note in the margin. “Not again,” it says. “Please.”',
    ],
  },
  {
    title: 'The kitchen shelf',
    goal: { total: 'brewed', amount: 60 },
    text: [
      'It starts with one bottle of tonic, for a headache. By now there are sixty, and you’ve had to move the plates.',
      'You label each one with what went in and what it did. Pine oil makes a saw run as if the wood had agreed to it. Copper tincture, dabbed on a wall, makes the wall try harder. Number nineteen says only “hiccups, blue”.',
      'The wisp won’t go near the corked bottles, but it’ll sit for hours by an open one. You hold a tonic up to its light and see the same slow gold in both.',
      'On the list of gifts, a line that was a smudge last week now reads “a meal for a stranger, and something to drink with it”. You look at the shelf. You had thought that this was a hobby.',
    ],
  },
  {
    title: 'Noon',
    goal: { total: 'drawn', amount: 2 },
    text: [
      '“Stand in it at noon,” says the page. “Leave when your shadow does.” You’d taken that for poetry.',
      'At noon exactly your shadow gets up off the grass, brushes its knees and walks out of the circle. You go after it. It waits for you by the gate, looking pleased with itself, and lies down again at your heels. It’s about an inch further off than it used to be.',
      'You’ve seen children stand in the circle since. Nothing happens to them, except that they come out quiet. One of them asked you if it hurt. You said it didn’t, and only afterwards wondered how she knew that there was anything to ask about.',
    ],
  },
  {
    title: 'The Unwriter',
    goal: { total: 'bought', amount: 250 },
    text: [
      'It comes on a night with no wind. You notice it first as a gap in the lamplight, about the height of a man and close enough to read over your shoulder.',
      '“You’re the ninth,” it says. “They all find the book, and they all start on the circles. Not one has got to the end of it. The valley goes to sleep first, with everyone in it, and it’s I who has to watch. So I take the words out beforehand. It’s kinder.”',
      '“You left the ritual in,” you say.',
      '“That one won’t come out.” It holds its knife up to your lamp. The edge is notched from tip to handle. “Haven’t you wondered why you want it so much? You never even liked early mornings.”',
      'You can’t think of an answer. The book can. A new line is drying on the page: “So the maker learned that what has been unwritten can be written again.” The Unwriter reads it twice, and leaves without touching anything.',
    ],
  },
  // The second telling.
  {
    title: 'The second telling',
    goal: { total: 'crafted', amount: 80 },
    text: [
      'Going back to the first word cost you the workshop, the lanterns and most of what you knew. The two circles are where you left them. They’re scorched into a floor that hasn’t been laid yet.',
      'Your hands know this staff. They find the balance of it before the wood is properly cut, because they’ve made it before, in a telling that nobody else remembers.',
      'The old woman by the fire looks at you for some time. “Have we met?” You tell her yes, a long while ago, and also this evening. She nods as if that were quite usual and moves up to make room.',
      'The note in the margin has changed. “Please” has been crossed out, and next to it, in the same small hand, it says “Go on.”',
    ],
  },
  {
    title: 'Even the ants',
    goal: { total: 'drawn', amount: 3 },
    text: [
      'It takes you four days to name everything in the third circle. Thyme, plantain, two kinds of beetle, a button. You’ve got to the ants, and are calling them all Margaret to save time, when the thyme tells you quite distinctly that it prefers to be called something else.',
      'It has a point. You cross out “thyme” and write down what it said. The circle closes with a click.',
      'On the walk home every hedge introduces itself. You’re civil to all of them. By the gate you’ve understood why the Waking wants this done early on. It’s hard to wake something up if you don’t know what it’s called.',
    ],
  },
  {
    title: 'The first alphabet',
    goal: { total: 'carved', amount: 400 },
    text: [
      'Now that things tell you their names, you’d like to write them down properly, and ink isn’t up to it. You try cutting them into essence. The letters that come out aren’t any that you were taught.',
      'You know what they say, all the same. This one is what oak calls itself. Three of them together make a word, and a word on the head of a hammer makes it a hammer that has been told what it’s for.',
      '“We had those,” says the Unwriter from the doorway. It has its hands in its sleeves. “I’ve scraped out a great many. They grow back.”',
      'It looks for some time at the word on your hammer. Then it corrects the second letter, with the tip of the knife, and goes.',
    ],
  },
  {
    title: 'Whose hand',
    goal: { total: 'refined', amount: 2_000 },
    text: [
      'It takes a great deal of essence, but in the end the scraped pages give up nearly everything. There are eight earlier tellings in there, one on top of another. Each has its maker, its valley full of lights and its last page.',
      'Each has its circles too. The makers noted them down as they went. Most of them stopped at five. Two reached the seventh. One drew the eighth, and wrote beneath it that they were very tired, and that they weren’t afraid. The rest of that page is empty.',
      'You compare the writing. The same person wrote down all eight, and the notes in the margin too.',
      'You take the book out past the last lamp and hold it open. “You were a maker,” you say to the dark. “You were the first one.”',
      'The Unwriter takes a long time to answer. “I got to eight,” it says at last. “Then I read what the ninth one asks for, and I put down the chalk.”',
    ],
  },
  {
    title: 'What the others left',
    goal: { total: 'dug', amount: 60 },
    text: [
      'You lay everything out on the workshop floor in the order that it came up: spoons, lamps, seals, and a comb with a red hair in it. Then you put the book down in the middle and go through its eight tellings again, with a pencil.',
      'It takes until morning, but they match. This spoon is in the third telling, and that lamp is on the last page of the fifth. When a valley went to sleep the grass came up over it, and the next maker built on top without knowing.',
      'The blueprints are theirs as well. Each of them worked something out that the next one had to do without. You pin the pages up over the bench, side by side, for what must be the first time.',
      '“I never went back to look,” says the Unwriter. It picks up the spoon, and puts it in its left hand without having to think.',
    ],
  },
  {
    title: 'Something like a cat',
    goal: { total: 'drawn', amount: 4 },
    text: [
      '“Light nothing,” says the page for the fourth circle. “Wait for it to be warm.” So you sit in a cold barn in your coat and feel foolish until about midnight. Then it occurs to you that you’ve taken off the coat.',
      'It’s coming from you. It isn’t much, about as much as a cat gives off. The old woman, who has been waiting up with you to make sure you don’t freeze, holds out her hands to you without a word, as she did to your first wisp.',
      'You walk home through the village at one in the morning. In each house that you pass the lamp comes on, and there’s nobody up.',
    ],
  },
  // The third telling.
  {
    title: 'A thistle that dreams',
    goal: { total: 'gathered', amount: 1_000_000 },
    text: [
      'You know every plant in these hills by name now, and this one won’t give you its own. It’s a thistle, warm to the touch, and it twitches in its sleep like a dog.',
      'You plant one behind the workshop to see what it will do. By morning there’s a field of them.',
      '“That wasn’t in mine,” says the Unwriter. It has come right up to the edge of the lamplight, nearer than it has ever stood. “I’d have remembered a thistle.”',
      'You go through the book page by page. There are no thistles in any of the nine tellings. You do recall wishing, a day or two ago, that something round here would grow without being asked. You decide to be a bit more careful about wishing.',
    ],
  },
  {
    title: 'A word with the rain',
    goal: { total: 'drawn', amount: 5 },
    text: [
      'It rains, as the page said it would. It rains into your collar and washes the circle off the hill as fast as you can draw it. You ask it to stop. It takes no notice.',
      '“And mean it,” says the Unwriter from under a tree.',
      'You think about the bread that won’t rise, and the slow river, and the old woman’s hands. You ask again. The rain stops halfway down. It hangs there, every drop of it with a small lamp inside, until you remember your manners and tell it that it can carry on somewhere else.',
      'Farmers have begun to leave things on your step. There’s cheese, mostly. There was a note with the last one, and it began “If it’s no trouble”, the way people used to write to the saints.',
    ],
  },
  {
    title: 'The workshop at the end',
    goal: { total: 'processed', amount: 20_000 },
    text: [
      'The Unwriter has taken to sitting in the workshop. For three days it only watches. On the fourth it picks up a plane, holds it the wrong way round and ruins a good plank.',
      '“I had a sister,” it tells the plank. “She was in the valley when it went to sleep. I had eight circles drawn. There was only one to go, and I stood there with the chalk and thought about it for so long that there was nobody left to do it for.”',
      'You ask what it is that the ninth circle wants. It shakes its head. “If I tell you, you’ll do it anyway. You’ll just do it sadder.”',
      'You turn the plane round in its hand and fetch another plank. This one comes out nearly straight.',
    ],
  },
  // The fourth telling.
  {
    title: 'What people keep',
    goal: { total: 'bought', amount: 1_600 },
    text: [
      'A child in the market is telling a page of the Myth that you haven’t written yet. The old woman stops to correct her on a point of detail. She’s right, too.',
      'You check when you get home. The page is there, and the ink is dry.',
      'It’s the part about the first Waking. You’d thought of the one who did it as a sort of giant. In the child’s version it’s a person who was up early anyway, and who saw that it was dark, and that everything was lying about not yet having started. “So she did the circles,” the child says, “and then there wasn’t room for her in just the one place any more.”',
      'You read that sentence a few times.',
    ],
  },
  {
    title: 'Floorboards',
    goal: { total: 'drawn', amount: 6 },
    text: [
      'You were warned about the floorboards. You go through two of them getting up out of the sixth circle, and leave a dent in the flagstone below.',
      'It wears off by lunch, or else you learn how to stand. But there’s moss in your footprints the next day, and by the end of the week there are violets. When you lean on the workbench to think, it puts out a leaf.',
      'The first maker who got this far wrote only one line about it: “I am being used as a hill.” You laugh until the tools rattle. Three valleys away, they write down the hour and the strength of it.',
    ],
  },
  {
    title: 'The eight',
    goal: { total: 'refined', amount: 9_000 },
    text: [
      'You pour the last of the crucible over the first page, and eight pairs of hands press up against it from below, as if against a frosted window.',
      'The eight valleys are still there. They lie under this one like sheets in a drawer, and everyone in them is asleep. You put your ear to the paper. They’re all breathing together, very slowly, and so is something else, much bigger, that’s nearly as far gone as they are.',
      '“She’ll be in there,” says the Unwriter. It reaches for the book and can’t quite do it. “Would they wake up? If somebody finished it?”',
      'You look at the title of the ritual, which you’ve been able to read all along, and you go and find a shovel. There’s an old metal in your notes that’s supposed to run beneath all the valleys.',
    ],
  },
  // The fifth telling.
  {
    title: 'Mythwood',
    goal: { total: 'gathered', amount: 15_000_000 },
    text: [
      'It has rings, like any tree. You count them out of habit and get far too many for its height, so you look closer. There’s one for every time that anyone, anywhere, has begun a story with “Once”.',
      'You’d been expecting nine.',
      'You sit down against the trunk and eat your lunch. It tells you its name, which takes most of the afternoon. It asks for yours. When you tell it, it says that it has heard that one before, a long time ago, before there was a tree to hear it with.',
    ],
  },
  {
    title: 'The light in the trench',
    goal: { total: 'dug', amount: 150 },
    text: [
      'You’ve got a good eye by now. You can tell a wall from a stone by the way the trowel sulks. You’ve hired a crew, too, or at any rate some people turned up with spades and wouldn’t leave.',
      'They come for you at dusk because the trench is glowing. By the time that you get there it has stopped. “It does that,” says the oldest of them. “My gran saw one come up once. She wouldn’t say what it was. But she never carried a bucket again in her life. They just came along behind her.”',
      'You ask how often it happens. They all look at their boots. “It’s mostly pots,” somebody says.',
      'You dig there until you can’t see your hands. It’s mostly pots.',
    ],
  },
  {
    title: 'More than two sides',
    goal: { total: 'drawn', amount: 7 },
    text: [
      '“Leave it by the side you did not come in by,” says the page. “There are more than two.” You try left, right and up. Then you find it, and wonder how you ever missed something so large.',
      'You walk out onto a hill in the next valley. You also walk out behind your own workshop, and onto a jetty two days’ ride away, where a man offers you half of his sandwich. You say yes, thank you, three times, in three places, and mean something slightly different by it each time.',
      'By supper you’re back down to one. It feels like taking off a good coat and putting on a tight one.',
    ],
  },
  {
    title: 'The missing chapter',
    goal: { total: 'refined', amount: 15_000 },
    text: [
      'You give the Unwriter your pen. It needs three nights. It writes a line, strikes it out and writes the same line again, while you keep the lamps filled and your opinions to yourself.',
      'On the fourth morning a woman comes up from the river in wet boots and asks if there’s any breakfast.',
      'There’s porridge. The Unwriter burns it. While it’s scraping the pan you notice that it has a face, quite an ordinary one, tired about the eyes. You couldn’t say how long it has been there.',
      'She has to be woken every hour or so. The Unwriter doesn’t complain, but you see it looking at her over the pan, and then at the last two circles in the book, and then at you.',
    ],
  },
  // The sixth telling.
  {
    title: 'Nine lamps',
    goal: { total: 'crafted', amount: 500 },
    text: [
      'You build them with the first maker, as the Unwriter now prefers to be called. There’s one lamp for each valley. The frames are mythwood and the fittings are animica, and getting a wisp to sit still in each takes longer than all the rest.',
      'When the ninth is lit the pages turn over by themselves, and the valleys open into one another like the rooms of a house. People stand in the doorways, yawning, and stare at strangers who have their noses.',
      '“It’ll hold for a while,” says the first maker. “Lamps go out, though.” They’ve been looking at you a good deal lately, sideways, as you’d look at the sun. “You do know that it’s you they’re lit from?”',
    ],
  },
  {
    title: 'A night of yours',
    goal: { total: 'drawn', amount: 8 },
    text: [
      'You lie down in the eighth circle at dusk and get up again at dawn, and there’s nothing at all in between, not even the sense of having been away. You’ve given the night up, along with all the others that you had coming.',
      'You wait to feel tired. After a week you stop waiting. The nights are long and rather beautiful, and it turns out that a great deal goes on in them. You mend things. You sit with people who are ill. They tell each other later that they dreamed of a lamp.',
      '“This is where I stopped,” says the first maker. You’re both on the wall behind the workshop, at some hour that has no name. “I’d like to say that I was being wise.”',
    ],
  },
  {
    title: 'Whose dream it is',
    goal: { total: 'bought', amount: 3_500 },
    text: [
      'You can hear it all the time now, underneath everything else. It’s the slow breathing that you first heard through the paper. It comes from the ground and the river, and from the wisps, and lately it has been leaving gaps.',
      'So you follow a wisp home, since you no longer sleep and have the time. It goes down through the hill and past the last lamp, and there, where you’d expected a spring, is the one who did the Waking the first time. They’re enormous and very faint. They’re sitting up with their eyes shut, the way you do in a warm room when you’ve promised to stay awake.',
      'All the mana that you ever picked, burned or drank was coming off them like steam.',
      'You tuck a blanket round as much of them as you can find. One of the eyes opens a crack. “Oh, good,” they say. “Is it nearly morning?”',
    ],
  },
  // The seventh telling.
  {
    title: 'Practice',
    goal: { total: 'processed', amount: 450_000 },
    text: [
      'You tell the others. It’s quiet in the workshop for a bit. “So somebody has to sit up with the world,” the old woman says finally. “And it’s been the same one the whole time? No wonder.”',
      'They set about being practical. The first maker’s sister draws up a list. The child from the market tests you: can you hold up a barn for an hour? Can you hold it up and have a conversation? Can you find one particular hen, in any of nine valleys, without looking?',
      'You can. It gets easier. What’s hard is putting the barn down afterwards and being the size of a person, with only the one pair of hands, and somebody asking whether you take milk.',
    ],
  },
  {
    title: 'The bottom of the trench',
    goal: { total: 'dug', amount: 300 },
    text: [
      'Under the ninth valley is the eighth, and under the eighth the seventh. You’ve been keeping a drawing of it, and you’ve had to paste on extra paper twice. At the bottom, where there ought to be bare rock, there’s a swept floor.',
      'It’s older than any of the eight tellings. There’s one circle on it, and it’s finished, and in the dust beside it are the marks of two knees. They’re quite small. Whoever first woke the world had to kneel down to do it, the same as you.',
      '“I always thought that they’d have been taller,” says the first maker, holding the lamp.',
      'You put the earth back, all of it, by hand. You leave them your second-best trowel, in case.',
    ],
  },
  {
    title: 'The Circle of the Name',
    goal: { total: 'drawn', amount: 9 },
    text: [
      '“This is what it wants,” says the first maker, when the chalk is already in your hand. “Your name goes in the middle, and after that it’s everybody’s. They’ll say it when they strike a match. They’ll say it when they stub a toe. You won’t get to be out.”',
      '“You could have told me that before.”',
      '“Would you have stopped?”',
      'You write it down. It looks odd there, like your own coat on somebody else’s hook. The ninth circle closes round it, and then the eighth round that, all the way out to the first, on a workshop floor that you swept such a long time ago. For a moment you can see every place where the line has ever been drawn.',
      'Then the right-hand page, the list, comes up black and sharp from top to bottom, and at last you can read all of it. Nine circles, it says. Nine gifts. One word.',
    ],
  },
  {
    title: 'Good advice',
    goal: { total: 'refined', amount: 75_000 },
    text: [
      'Everyone has an opinion about what you should do first, once you’re whatever it is you’re going to be. The farmers want a wet April. The child wants a word with whoever thought of wasps.',
      'The old woman waits until they’ve gone. “When I was a girl,” she says, “we used to thank the lamp before we blew it out. Then people got out of the habit.” She turns her cup round on the table. “I shouldn’t think it was you that we were thanking. But I shouldn’t like you to get tired, for want of somebody saying it.”',
      'You can’t trust yourself to answer, so you warm her tea up for her from across the room.',
    ],
  },
  // The last telling.
  {
    title: 'The first things',
    goal: { total: 'gathered', amount: 220_000_000 },
    text: [
      'The list asks for wakeflower, firstwood and primordium. You’d never heard of any of them. You go out to look and they’re simply there, in fields you’ve crossed a thousand times, as if they’d been waiting until you were tall enough.',
      'They were here before the first morning. The wakeflowers are open day and night and turn to watch you pass. The firstwood has one ring. You ask the primordium for its name, and it says that it was hoping you would tell it.',
      'You think about that, and give it a good one.',
    ],
  },
  {
    title: 'Nine valleys lend a hand',
    goal: { total: 'given', amount: 4 },
    text: [
      'You’d planned to carry it all up the hill by yourself. You could, these days. But when you turn round there’s a line of people behind you that goes down past the workshop and over the bridge, and each of them has hold of something.',
      '“You can’t give a gift all on your own,” says the child, when you try to argue. “Then it’s only tidying up.”',
      'They’ve started to do a thing with their hands when you go by, a sort of small wave, down by the hip, where they think you won’t see it. You wave back in the same way. It’s all over the nine valleys by nightfall.',
    ],
  },
  {
    title: 'The night before',
    goal: { total: 'given', amount: 9 },
    text: [
      'It’s all there. The hill looks like the world’s best jumble sale. You walk round once more to check it against the list, and then there’s nothing left to check.',
      'The breathing under the ground has been stopping for as long as a minute at a time. When it does, the lamps go down with it. You put out your hand, each time, and they come up again.',
      'The first maker has saved you a seat on the wall. Their sister is asleep against their shoulder, and for once nobody wakes her. “I expect you’ll be busy,” they say, “after.”',
      '“I expect I’ll be about,” you say. It’s very nearly light.',
    ],
  },
  {
    title: 'The Waking',
    goal: { total: 'woken', amount: 1 },
    text: [
      'The old one goes to sleep properly at last, somewhere under the hill, with the blanket on. You feel the whole weight of the world come across to you. You shift your grip a little, and you have it.',
      'It’s morning in nine valleys. The river has remembered where it was going. In every kitchen the bread is climbing out of its tin. The first maker’s sister sits up on the wall, looks round, and says that she feels as if she’d slept for years, and what has everyone been so worried about?',
      'They look for you, of course. The child finds you first. You’re in the lamp, and in the thyme, and all along the edge of the light where it’s coming over the ridge. You’re also sitting on the workshop step with your boots off. You find that you can do that too, whenever you like.',
      '“Is it nice?” she asks.',
      'You think it over. A moth lands on you, and a town, and a good deal of weather. “Put the kettle on,” you say, “and I’ll tell you about it. Once—”',
    ],
  },
  // The ending is above. These are for players who go on.
  {
    title: 'The child with the book',
    goal: { total: 'crafted', amount: 1_100 },
    text: [
      'You leave the book on the hill, where she’s bound to find it. The two pages in the middle are blank now. The others have filled up to the edges.',
      'She reads the first word aloud and then stops. “That isn’t how it goes,” she says to the air in general. It’s a habit that people have got into, now that the air tends to answer.',
      'You ask her how it does go, then. She has to think about it. Her version is better than yours. You see to it that a pencil is within reach, and it’s written down before she can forget it.',
    ],
  },
  {
    title: 'Borrowed tools',
    goal: { total: 'refined', amount: 200_000 },
    text: [
      'She borrows your second-best chisel and doesn’t bring it back. You know precisely where it is, naturally. It’s in the next valley with a boy who had it from his cousin, who had it from her. They’ve kept a better edge on it than you ever did.',
      'There’s a small carving over the boy’s door, of a person with a book. The nose is wrong. He wishes it goodnight.',
      'The first maker laughs so hard at this that they have to sit down. “All those years guarding the words,” they say, when they can say anything. “I could have been lending people chisels.”',
    ],
  },
  {
    title: 'Two endings',
    goal: { total: 'performed', amount: 150 },
    text: [
      'There are two versions of the Myth now. In hers, the maker never meets the Unwriter. You think of that as the best part, and you’ve said so several times, once by means of a rainbow.',
      'People argue about it in the evenings, and lamps burn late in all nine valleys. You used to worry that one version would have to give way. So far the only casualty has been a chair.',
      'Before they blow the lamps out they thank them. You hadn’t asked them to. You do sit up a little straighter.',
    ],
  },
  {
    title: 'The hand in the margin',
    goal: { total: 'enchanted', amount: 6_000 },
    text: [
      'There’s a new note in the margin, in large, careful letters with one of them backwards. “Who are you?”',
      'It takes you most of an evening to answer, though you’re also seeing to a tide at the time. You write “I was the ninth”, and cross it out. You write half a page about circles, and cross that out as well. In the end you put “A friend”.',
      'By morning somebody has drawn a wisp underneath. It’s wearing a hat.',
    ],
  },
  {
    title: 'What everybody knows',
    goal: { total: 'crafted', amount: 1_800 },
    text: [
      'She’s an old woman herself by the time she climbs the hill again. The book has got very thick. It has been rained on at least twice, for which you’ve apologised, and there’s jam on the ninth telling.',
      '“I did look for the end,” she says. “Whenever I got near it, somebody started again.” She sits down on the bench, and you make it a bit warmer for her. “Do you ever get tired?”',
      'Below you the lamps are coming on, one valley after the next. At each of them someone is saying thank you, mostly out of habit, some with their mouths full.',
      '“Not so far,” you say. “Ask me again tomorrow.” The first maker pours the tea. You listen for a while to people getting the story wrong, and then you turn the page.',
    ],
  },
];
