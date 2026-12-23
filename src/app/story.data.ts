import { TotalId } from './totals.service';

/** One part of the story. The player reads it once they have made enough of something. */
export interface Chapter {
  title: string;
  /** The total that finishes this chapter. Totals never go down, so neither does the story. */
  goal: { total: TotalId; amount: number };
  /** The paragraphs that the player gets for reaching the goal. */
  text: string[];
}

/** What a new player reads before the first chapter. */
export const PROLOGUE = [
  'You found the book in a crate of unsold almanacs. Every page was blank, and a wisp of light was asleep in the fold between two of them.',
  'Every child knows the Myth of Magic, the one about how the world was first spoken awake. You must have heard it a hundred times. Try to tell it now, and you get as far as opening your mouth.',
  'The wisp has woken up and is tugging at your sleeve. It seems to want herbs.',
];

/** The chapters in order. Each goal is a little below what most players have made by then. */
export const CHAPTERS: Chapter[] = [
  {
    title: 'The first word',
    goal: { total: 'gathered', amount: 100 },
    text: [
      'By the hundredth stem your hands are green to the wrist. Some of the mana drips on the page, and where ink would have blotted, it runs into letters.',
      'They spell “Once”. You don’t recognise the handwriting.',
      'The wisp goes over the word twice, the way you’d check a sum. Outside, the crickets have stopped.',
    ],
  },
  {
    title: 'Cloth, plank and bar',
    goal: { total: 'processed', amount: 150 },
    text: [
      'The book has opinions about materials. Raw logs leave it cold. Lay a sawn plank beside it, though, and within the hour a new line comes up: “Once there was a maker, and what the maker made stayed made.”',
      'You copy the sentence into your own notebook, with the date, in case it disappears again.',
      'Reading it back, you wonder whether it’s a story at all. It could just as well be a set of instructions.',
    ],
  },
  {
    title: 'Lights on the hill',
    goal: { total: 'bought', amount: 75 },
    text: [
      'From the ridge you can count your lanterns. There are more than you remember lighting, and they reach right across a valley that has been dark since before anyone’s grandmother was born.',
      'People have begun to follow them up the hill. They all know that there was a Myth. Each of them has tried to tell it to you, and each has got stuck at the beginning.',
      '“It was unwritten,” says an old woman who has come to warm her hands at one of your wisps. “You don’t mislay a thing that size. Somebody took it.”',
    ],
  },
  {
    title: 'What the fire leaves',
    goal: { total: 'refined', amount: 100 },
    text: [
      'Refining is mostly loss. You’ve been keeping a tally, and the crucible takes a good deal more than it gives back. What it does give back is very pure.',
      'As an experiment, you let one drop fall on an empty page. Faint brown letters come up, and under them the marks of a knife. So the book was never blank. Somebody has scraped it clean, as scribes used to when parchment was dear.',
      'The knife missed a note in the margin. “Not again,” it says. “Please.”',
    ],
  },
  {
    title: 'The Unwriter',
    goal: { total: 'bought', amount: 250 },
    text: [
      'It comes on a night with no wind. You notice it first as a gap in the lamplight, about the height of a man and close enough to read over your shoulder.',
      '“You’re the ninth,” it says. “They all get about this far. Then the tale comes to its end, and the valley ends with it, and so does everyone in the valley. I take the words out beforehand. It’s kinder.”',
      'You can’t think of an answer. The book can. A new line is drying on the page: “So the maker learned that what has been unwritten can be written again.”',
      'The Unwriter bends down to read it, and then reads it a second time. It leaves without touching the book.',
    ],
  },
  {
    title: 'The second telling',
    goal: { total: 'crafted', amount: 80 },
    text: [
      'Your hands know this staff. They find the balance of it before the wood is properly cut, because they’ve made it before, in a telling that nobody else remembers.',
      'The old woman by the fire looks at you for some time. “Have we met?” You tell her yes, a long while ago, and also this evening. She nods as if that were quite usual and moves up to make room.',
      'The note in the margin has changed. “Please” has been crossed out, and next to it, in the same small hand, it says “Go on.”',
    ],
  },
  {
    title: 'Whose hand',
    goal: { total: 'refined', amount: 2_000 },
    text: [
      'It takes a great deal of essence, but in the end the scraped pages give up nearly everything. There are eight earlier tellings in there, one on top of another. Each has its maker, its valley full of lights and its last page.',
      'You copy out a line from each to compare the writing. The same person wrote all eight, and the notes in the margin too.',
      'You take the book out past the last lamp and hold it open. “You were a maker,” you say to the dark. “You were the first one.”',
      'The Unwriter takes a long time to answer. “I was proud of it,” it says at last. “Then I got to the end, and I had to watch.”',
    ],
  },
  {
    title: 'A thistle that dreams',
    goal: { total: 'gathered', amount: 1_000_000 },
    text: [
      'You know every plant in these hills by now, and this one isn’t in your notes. It’s a thistle, warm to the touch, and it twitches in its sleep like a dog.',
      'You plant one behind the workshop to see what it will do. By morning there’s a field of them.',
      '“That wasn’t in mine,” says the Unwriter. It has come right up to the edge of the lamplight, nearer than it has ever stood. “I’d have remembered a thistle.”',
      'You go through the book page by page. There are no thistles in yours either.',
    ],
  },
  {
    title: 'The workshop at the end',
    goal: { total: 'processed', amount: 20_000 },
    text: [
      'The Unwriter has taken to sitting in the workshop. For three days it only watches. On the fourth it picks up a plane, holds it the wrong way round and ruins a good plank.',
      '“I had a sister,” it tells the plank. “I put her in a chapter near the end, and then I killed her, because the chapter was dull without it. People said it was the best thing I’d written.”',
      'You turn the plane round in its hand and fetch another plank. This one comes out nearly straight.',
    ],
  },
  {
    title: 'What people keep',
    goal: { total: 'bought', amount: 1_600 },
    text: [
      'A child in the market is telling a page of the Myth that you haven’t written yet. The old woman stops to correct her on a point of detail. She’s right, too.',
      'You check when you get home. The page is there, and the ink is dry.',
      'You had wondered where the words went each time the book was scraped. It seems that people had simply taken them home.',
    ],
  },
  {
    title: 'The eight',
    goal: { total: 'refined', amount: 9_000 },
    text: [
      'You pour the last of the crucible over the first page, and eight pairs of hands press up against it from below, as if against a frosted window.',
      'The eight valleys are still there. They lie under this one like sheets in a drawer, with their lamps lit and everybody in them waiting for the page to turn.',
      '“She’ll be in there,” says the Unwriter. It reaches for the book and can’t quite do it. “Is she in there?”',
      'You look up the oldest metal in your notes, the one that’s supposed to run beneath all the valleys, and you go and find a shovel.',
    ],
  },
  {
    title: 'Mythwood',
    goal: { total: 'gathered', amount: 15_000_000 },
    text: [
      'It has rings, like any tree. You count them out of habit and get far too many for its height, so you look closer. There’s one for every time that anyone, anywhere, has begun a story with “Once”.',
      'You’d been expecting nine.',
      'You sit down against the trunk and eat your lunch. All this time you’ve thought of the Myth as yours, and it’s a weight off your mind to find that you were wrong.',
    ],
  },
  {
    title: 'The missing chapter',
    goal: { total: 'refined', amount: 15_000 },
    text: [
      'You give the Unwriter your pen. It needs three nights. It writes a line, strikes it out and writes the same line again, while you keep the lamps filled and your opinions to yourself.',
      'On the fourth morning a woman comes up from the river in wet boots and asks if there’s any breakfast.',
      'There’s porridge. The Unwriter burns it. While it’s scraping the pan you notice that it has a face, quite an ordinary one, tired about the eyes. You couldn’t say how long it has been there.',
    ],
  },
  {
    title: 'Nine lamps',
    goal: { total: 'crafted', amount: 500 },
    text: [
      'You build them with the first maker, as the Unwriter now prefers to be called. There’s one lamp for each valley. The frames are mythwood and the fittings are animica, and getting a wisp to sit still in each takes longer than all the rest.',
      'When the ninth is lit the pages turn over by themselves, and the valleys open into one another like the rooms of a house. People stand in the doorways and stare at strangers who have their noses.',
      '“It still has to end,” says the first maker. “I’ve tried it every way I know. They always end.”',
      '“We could stop here,” you say, “and not tell anyone that it was the end.”',
    ],
  },
  {
    title: 'Once',
    goal: { total: 'mana', amount: 5e15 },
    text: [
      'All the mana there has ever been goes into the last page. The page takes it, and has room for more.',
      'You had a closing sentence ready. You’d been saving it for weeks. But when you go to write it down, you find that this isn’t the last page after all, because somebody has sewn in another one behind it. It’s blank, and there’s a wisp of light asleep in the fold.',
      'So you leave the book on the hill, where a child is bound to find it. She won’t be able to say how the Myth of Magic goes. She’ll have to make it up, like everybody else.',
      'The first maker takes your arm for the walk down. You’re nearly at the bottom when you hear her, a long way behind you, trying out the first word.',
      'Thank you for telling it.',
    ],
  },
  // The first ending is above. These are for players who go on.
  {
    title: 'The child with the book',
    goal: { total: 'performed', amount: 100 },
    text: [
      'She finds it where you left it and reads the first word aloud, since that’s the only one there. Then she stops to listen. Further down the hill, somebody has lit a candle and started on the old words.',
      'That would be you. You’ve performed the ritual so often that you no longer notice you’re doing it.',
      '“That isn’t how it goes,” she calls down. You ask her how it does go, then. She has to think about it. Her version is better than yours, and you write it down before she can forget it.',
    ],
  },
  {
    title: 'Borrowed tools',
    goal: { total: 'crafted', amount: 800 },
    text: [
      'She borrows your second-best chisel and doesn’t bring it back. It turns up in the next valley with a boy who had it from his cousin, who had it from her.',
      'Nobody there has heard of you. They’ve kept a better edge on it than you ever did.',
      'The first maker laughs so hard that they have to sit down. “All those years guarding the words,” they say, when they can say anything. “I could have been lending people chisels.”',
    ],
  },
  {
    title: 'Two endings',
    goal: { total: 'refined', amount: 45_000 },
    text: [
      'There are two versions of the Myth now. In hers, the maker never meets the Unwriter. You think of that as the best part, and you’ve said so several times.',
      'People argue about it in the evenings, and lamps burn late in all nine valleys. You used to worry that one version would have to give way. So far the only casualty has been a chair.',
      'You hold a drop of essence up to the window and look at the valley through it. Everything is upside down and perfectly clear.',
    ],
  },
  {
    title: 'The hand in the margin',
    goal: { total: 'enchanted', amount: 3_500 },
    text: [
      'There’s a new note in the margin, in large, careful letters with one of them backwards. “Who are you?”',
      'It takes you most of the evening to answer. You write “I was the ninth”, and cross it out. You write half a page about the other eight, and cross that out as well. In the end you put “A friend”.',
      'By morning somebody has drawn a wisp underneath. It’s wearing a hat.',
    ],
  },
  {
    title: 'What everybody knows',
    goal: { total: 'crafted', amount: 1_500 },
    text: [
      'She’s an old woman herself by the time she climbs the hill again. The book has got very thick. It has been rained on at least twice, and there’s jam on the ninth telling.',
      '“I never did find the end,” she says. “I looked. Whenever I got near it, somebody started again.”',
      'You move up on the bench, and the first maker pours the tea. Below you the lamps are coming on, one valley after the next, and people have begun to tell the Myth to whoever is sitting nearest. They don’t agree on the details.',
      'You listen for a while. Then you turn the page.',
    ],
  },
];
