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
  'The book was blank when you found it, except for one wisp of light asleep between its pages.',
  'Every child knows the Myth of Magic: how the world was spoken awake, and by whom. But when you try to say it aloud, there is nothing there. Someone has taken the words.',
  'The wisp stirs. It would like you to pick some herbs.',
];

/** The chapters in order. Each goal is a little below what most players have made by then. */
export const CHAPTERS: Chapter[] = [
  {
    title: 'The first word',
    goal: { total: 'gathered', amount: 100 },
    text: [
      'You crush the hundredth stem, and the mana runs down your wrist and onto the page. It does not stain. It writes.',
      'One word, in a hand that is not yours: “Once”.',
      'The wisp turns a slow circle above it, as if reading. Out in the dark, something that had been listening stops.',
    ],
  },
  {
    title: 'Cloth, plank and bar',
    goal: { total: 'processed', amount: 150 },
    text: [
      'Raw things forget quickly. A log is only a tree that has lost its place. But a plank has been told what it is for, and it remembers.',
      'The book likes this. It gives you a whole sentence: “Once there was a maker, and what the maker made stayed made.”',
      'You read it twice. The second time, it sounds less like a story and more like an instruction.',
    ],
  },
  {
    title: 'Lights on the hill',
    goal: { total: 'bought', amount: 75 },
    text: [
      'From the ridge you can see it now: your lanterns, your circles, your little fires, strung across a valley that had been dark for longer than anyone could say.',
      'People have started to walk towards them. They bring no news and few names. They all remember that there was a Myth, and none of them can tell it.',
      '“Someone unwrote it,” says an old woman, warming her hands at a wisp. “You do not lose a thing that big. It has to be taken.”',
    ],
  },
  {
    title: 'What the fire leaves',
    goal: { total: 'refined', amount: 100 },
    text: [
      'Most of what you put in the crucible is lost. You have stopped minding. What is left at the bottom is the part that was true.',
      'You try it on the book: a drop of essence on an empty page. Letters rise like something surfacing through ice, and you see that the pages were never blank. They were scraped.',
      'In the margin, very small, the same hand as before has written: “Not again. Please.”',
    ],
  },
  {
    title: 'The Unwriter',
    goal: { total: 'bought', amount: 250 },
    text: [
      'It comes on a windless night. It has no face, only a place where the lamplight does not go, and it is looking at your book the way a tired man looks at a locked door.',
      '“You are the ninth,” it says. “They all build it this high. Then the tale reaches the part where it ends, and it ends, and everything in it. I take the words out first. It is kinder.”',
      'When you look down, a new line is drying on the page: “So the maker learned that a story that can be unwritten can also be rewritten.”',
      'The Unwriter reads it too. For the first time, it seems unsure.',
    ],
  },
  {
    title: 'The second telling',
    goal: { total: 'crafted', amount: 80 },
    text: [
      'You know this staff. Your hands knew the shape of it before the wood did. You have made it before, in a telling that nobody else remembers.',
      'The old woman at the fire squints at you. “Have we met?” she asks. You say yes. You say it was a long time ago, and that it was tonight.',
      'In the margin the small handwriting has changed. It no longer says “Please”. It says: “Go on.”',
    ],
  },
  {
    title: 'Whose hand',
    goal: { total: 'refined', amount: 2_000 },
    text: [
      'With enough essence the scraped pages give up nearly everything. There were eight tellings before yours. Eight makers, eight valleys full of lights, eight endings.',
      'Every one of them is in the same handwriting, and it is the hand from the margin.',
      'You carry the book out past the last lamp and hold it up to the dark. “You were a maker,” you say. “You were the first.”',
      'It is a long while before the Unwriter answers. “I wrote it so well,” it says, “that I could not bear how it ended.”',
    ],
  },
  {
    title: 'A thistle that dreams',
    goal: { total: 'gathered', amount: 1_000_000 },
    text: [
      'There is no thistle like this one in any valley. You know, because you have picked every flower in all of them. It is warm when you hold it. It is dreaming, and what it dreams is a field.',
      'You plant one. By morning there is the field.',
      '“That was not in mine,” the Unwriter says. It is standing at the edge of the lamplight, closer than it has ever come. “I never wrote a thistle.”',
      'You look at the book. Neither did you.',
    ],
  },
  {
    title: 'The workshop at the end',
    goal: { total: 'processed', amount: 20_000 },
    text: [
      'The Unwriter has started coming to the workshop. It says nothing for days. Then it picks up a plane, badly, and spoils a good plank.',
      '“I had a sister,” it says. “She was a chapter near the end. I wrote her death because the story needed one. It was a very good chapter.”',
      'You hand it another plank. This one it does not spoil.',
    ],
  },
  {
    title: 'What people keep',
    goal: { total: 'bought', amount: 1_600 },
    text: [
      'They are remembering without you now. A child in the market recites a page that you have not written yet. The old woman corrects her, and is right.',
      'You check the book. The page is there. The ink is dry.',
      'So this is where the words went, all those tellings. You cannot scrape a page clean once somebody has read it aloud.',
    ],
  },
  {
    title: 'The eight',
    goal: { total: 'refined', amount: 9_000 },
    text: [
      'You pour the last of the crucible across the first page, and eight hands press up through the paper, as if from the far side of a window.',
      'They were never destroyed. They were only not being told. The eight valleys are all still there, one beneath another, lamps lit, waiting for somebody to turn the page.',
      '“She is in there,” says the Unwriter. It cannot make itself touch the book. “Is she in there?”',
      'You find the place where the oldest metal sleeps, under all of them, and begin to dig.',
    ],
  },
  {
    title: 'Mythwood',
    goal: { total: 'gathered', amount: 15_000_000 },
    text: [
      'It has rings like any tree. But when you count them they are not years. They are tellings: one for each time that anybody, anywhere, began with “Once”.',
      'There are a great many more than nine.',
      'You sit against the trunk for a while. You had been thinking of this as your story. It is a relief, in the end, to be wrong about that.',
    ],
  },
  {
    title: 'The missing chapter',
    goal: { total: 'refined', amount: 15_000 },
    text: [
      'You give the Unwriter the pen. It takes three nights. It writes one line and crosses it out, and writes it again, and you keep the lamps full and say nothing.',
      'On the fourth morning a woman walks up from the river with wet boots and asks whether there is any breakfast.',
      'The Unwriter has a face, you notice. It is an ordinary, tired, kind one. It must have been there for some time.',
    ],
  },
  {
    title: 'Nine lamps',
    goal: { total: 'crafted', amount: 500 },
    text: [
      'You make them together, the first maker and the ninth. One lamp for each valley, of mythwood and animica, with a wisp in every one.',
      'When the last is lit, the pages turn by themselves, and the valleys open into each other like the rooms of one house. People stand in doorways and look at people who have their eyes.',
      '“It still has to end,” says the Unwriter. “I did try. They always end.”',
      '“Yes,” you say. “But we could stop there and not call it the end.”',
    ],
  },
  {
    title: 'Once',
    goal: { total: 'mana', amount: 5e15 },
    text: [
      'All the mana there ever was goes into the last page, and the last page takes it, and is still not full.',
      'You had expected a great final sentence. You had saved some good words for it. But when you set down the pen you see that the page is not the last at all. Somebody has sewn in another. It is blank, and there is a wisp of light asleep on it.',
      'You leave the book on the hill, where a child will find it. She will not be able to say how the Myth of Magic goes. She will have to make it up.',
      'The first maker takes your arm. Behind you, in the dark, very quietly, somebody says: “Once.”',
      'Thank you for telling it.',
    ],
  },
  // The first ending is above. These are for players who go on.
  {
    title: 'The child with the book',
    goal: { total: 'performed', amount: 100 },
    text: [
      'She finds it where you left it. She reads the first word aloud, because it is the only one she can see, and then she stops, because somebody on the hill below has lit a candle and begun the old words.',
      'It is your ritual. You have performed it for so long that you no longer notice.',
      '“That isn’t how it goes,” she calls down. You ask her how it goes. She thinks about it. Then she tells you, and it is better.',
    ],
  },
  {
    title: 'Borrowed tools',
    goal: { total: 'crafted', amount: 800 },
    text: [
      'She borrows your second-best chisel and does not bring it back. You find it in the next valley, in the hands of a boy who had it from a cousin, who had it from her.',
      'Nobody there has heard of you. They all know how to sharpen it.',
      'The first maker laughs until they have to sit down. “All that time,” they say. “All that time I thought it was the words I had to keep.”',
    ],
  },
  {
    title: 'Two endings',
    goal: { total: 'refined', amount: 45_000 },
    text: [
      'There are two versions now. In hers, the maker never meets the Unwriter at all. In yours, that is the best part.',
      'People argue about it in the evenings, and lamps burn late in all nine valleys. You had worried that one of the two would have to go.',
      'You hold a drop of essence up to the light and look at the valley through it. It is upside down, and just as true.',
    ],
  },
  {
    title: 'The hand in the margin',
    goal: { total: 'enchanted', amount: 3_500 },
    text: [
      'There is a new note in the margin, in a round and careful hand with one letter backwards. It says: “Who are you?”',
      'You take a long time over your answer. You write: “I was the ninth.” You cross it out. You write: “A friend.”',
      'In the morning there is a drawing of a wisp beneath it. It has been given a hat.',
    ],
  },
  {
    title: 'What everybody knows',
    goal: { total: 'crafted', amount: 1_500 },
    text: [
      'She is old when she climbs the hill again. The book is thick by then. It has been rained on, and there is jam on the ninth telling.',
      '“I never found the end,” she says. “I looked. Every time I got close, somebody started again.”',
      'You make room on the bench. The first maker pours the tea. Below you the lamps come on, one valley and then the next, and from somewhere among them, not quite together, come the words that everybody knows.',
      'You all say them. Then you turn the page.',
    ],
  },
];
