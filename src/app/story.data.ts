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
  'Every child knows the Myth of Magic: how the world was sung awake, and by whom. But when you try to say it aloud, there is nothing there. Someone has taken the words.',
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
];
