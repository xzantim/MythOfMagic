import type { EndingId } from './endings.data';
import type { KeepsakeService } from './keepsake.service';
import { FORMS } from './keepsake-texts.data';

/**
 * How the keepsake comes into the story, with the name and the form that the player has given it. This
 * loads late, together with the texts that use it.
 */

/** People in the valleys don't agree on what the maker carried. These are what the others say. */
const GUESSES = ['a staff', 'a hammer', 'a lantern'];

/**
 * Fills in the keepsake in a text: {keepsake} is its name, or {Keepsake} at the start of a sentence.
 * {form} is what it is, such as "a lantern", {legend} is that with its name or its history, and
 * {guesses} are two things that it isn't.
 */
export function tellKeepsake(
  text: string,
  { name, steps, form }: Pick<KeepsakeService, 'name' | 'steps' | 'form'>,
): string {
  const called = name() || (steps() > 0 ? 'your keepsake' : 'the burnt stick');
  const is = FORMS.find(({ id }) => id === form())?.inText ?? 'a burnt stick';
  const history = form() ? `${is} that was a burnt stick at first` : is;
  const words: Record<string, string> = {
    keepsake: called,
    Keepsake: called[0].toUpperCase() + called.slice(1),
    form: is,
    legend: name() ? `${is} called ${name()}` : history,
    guesses: GUESSES.filter((guess) => guess !== is)
      .slice(0, 2)
      .join(', and others say '),
  };
  return text.replace(/\{(\w+)\}/g, (whole, id: string) => words[id] ?? whole);
}

/** A paragraph that the epilogue has after one of the endings, and the place in the chapter for it. */
interface Legend {
  at: number;
  after: Partial<Record<EndingId, string>>;
}

const LEGENDS: Record<string, Legend> = {
  'Borrowed tools': {
    at: 2,
    after: {
      good: 'He carves the twigs that the young tree in the gateway drops. He never cuts one off, because he says that the tree has enough to do.',
      utopian:
        'He gets his wood from the great tree on the hill, like everybody else. There’s a basket of fallen twigs at the foot of it. Anyone can take one, burn the end on their own stove, and draw a first circle with it. Magic belongs to all of them now.',
    },
  },
  'Two endings': {
    at: 2,
    after: {
      moderate:
        'They don’t agree about what the maker carried either. Some say that it was {guesses}. In Linnet’s version it’s {legend}. She’s sure of that, because she has seen it beside the stove in the lodge, and has been allowed to hold it.',
      good: 'They don’t agree about what the maker carried either. Some say that it was {guesses}. In Linnet’s version it’s {legend}, and one night the maker planted it in a gateway and let go of the world. When people don’t believe her, she takes them up the hill and shows them the tree.',
      utopian:
        'They don’t agree about what the maker carried either. Some say that it was {guesses}. In Linnet’s version it’s {legend}, and the great tree grew out of it in a single night. Visitors come from all ten valleys to see if that’s true. They stand under the branches for a long time, and most of them go home and tell the story to somebody else.',
    },
  },
  'What everybody knows': {
    at: 1,
    after: {
      moderate:
        'She has been in the lodge first, to say hello to the First Dream. {Keepsake} was leaning beside the stove as usual. In all these years there hasn’t been a night when nobody was there to hold it.',
      good: 'On the way up she has stopped in the gateway and put her hand on the tree, as everybody does. It’s taller than the lodge now. It has held up the world for all these years, and it hasn’t lost a single branch.',
      utopian:
        'She has walked up under the great tree. She tells the Myth there on summer evenings, and so many people come that the ones at the back can’t hear her and tell it to each other. The tree adds a ring each time. As long as they go on, the rivers will run, the bread will rise, and nobody in the ten valleys will fall asleep for a hundred years again. Children look for the marks of {keepsake} in the bark, and they say it’s lucky to find one.',
    },
  },
};

/** The words of a chapter, with what has become of the keepsake in the best ending so far. */
export function withLegend(title: string, text: string[], ending: EndingId | null): string[] {
  const legend = LEGENDS[title];
  const more = ending && legend?.after[ending];
  return more ? [...text.slice(0, legend.at), more, ...text.slice(legend.at)] : text;
}

/** What the player notices about the keepsake after each ending, on its own screen. */
export const KEEPSAKE_AFTER: Partial<Record<EndingId, string>> = {
  moderate:
    'In the evening it leans beside the stove in the lodge. Whoever sits up with the First Dream that night holds it, and the dream looks at its light until it falls asleep again.',
  good: 'You planted it in the gateway on the hill, and a tree grew out of it that holds up the world. The next morning it was leaning against the trunk, as good as new. It has always stayed with you, and it still does.',
  utopian:
    'You planted it in the gateway on the hill, and the greatest mythwood tree of all grew out of it. People in ten valleys tell stories about that. The next morning it was leaning against the trunk, as good as new. It has always stayed with you, and it still does.',
};

/** What the player reads in the lodge about the tree, once there is one. */
export const TREE_IN_THE_GATEWAY =
  'From your chair you can see the tree in the gateway. It holds up the world now, so all of you can sleep in, apart from the one who’s keeping the lamps. People come up the hill to look at it, and somebody always goes out to tell them how it got there.';
