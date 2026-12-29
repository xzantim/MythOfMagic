import type { DreamAid, DreamId } from './dreams.data';
import { DREAM_DRAWINGS } from './dream-drawings.data';
import type { Drawing } from './picture';

/** What the player reads about a bad dream. */
export interface DreamText extends Drawing {
  /** What it looks like. */
  looks: string;
  /** A hint for each thing that helps. */
  hints: Record<DreamAid, string>;
  /** What happens when the player sees it off, one paragraph each. */
  end: string[];
}

export const DREAM_TEXTS: Record<DreamId, DreamText> = {
  hive: {
    looks:
      'Wilf’s nightmare: a beehive as big as a haystack, without a single bee in it. It hangs over the turf house, because the woman who lived there lost her bees as well.',
    hints: {
      potion:
        'Nan Aldery lived in that house. When she was frightened, she took a drink made from plants.',
      word: 'She carved a word on a stone, so that her neighbour Joss could find the gate in the dark.',
      familiar: 'It keeps away from anything with prickles.',
    },
    end: [
      'You stand your ground until the humming gets weaker. The hive sinks down onto the grass, and as it does, it shrinks to the size of an ordinary one.',
      'Inside it there’s a jar of honey, three hundred years old and still good. The label says “For Joss”. Nan never gave it to him. You take it home, and Wilf sleeps more quietly from that night on.',
    ],
    ...DREAM_DRAWINGS.hive,
  },
  mouse: {
    looks:
      'A mouse that’s taller than the mill. It wears a hat and boots, and every night it carries off two sacks of flour. The miller always told people that it was mice.',
    hints: {
      potion: 'The mill wheel squeaks so loudly that you can’t think. The axle needs oil.',
      word: 'The Mill Company chose one word together, by thirty-nine votes to one.',
      familiar: 'However big it is, it’s still a mouse. You need somebody that mice are afraid of.',
    },
    end: [
      'The mouse backs away from you, and takes off its hat. Without it, you can see who it really is: the miller’s giant. “I only wanted to come to the meetings,” he says. “But they were all so frightened of me.”',
      'You find the old minutes of the Mill Company, and add him to the list as the forty-first household. He reads it several times. Then he goes back to sleep under the wheel, and he leaves you his hat.',
    ],
    ...DREAM_DRAWINGS.mouse,
  },
  pot: {
    looks:
      'A clay pot as big as a barn, turning on a potter’s wheel that you can’t see. Whenever it’s nearly finished it finds a fault, breaks into pieces and begins again.',
    hints: {
      potion: 'You could close the cracks if you brushed them with something that has metal in it.',
      word: 'Corin Vell carved the same word four times, and decided that the last one was good enough.',
      familiar:
        'It’s calmer when there’s a fire. You need somebody who likes to sleep in the coals.',
    },
    end: [
      'It begins to turn more slowly. You put your hand flat against the clay. “You’re good enough,” you tell it. “You were good enough the first time.”',
      'The wheel stops. The giant pot falls away like dust, and what’s left is a simple cup, with four paw prints in the glaze. It doesn’t leak. You drink your tea out of it every morning.',
    ],
    ...DREAM_DRAWINGS.pot,
  },
  surveyor: {
    looks:
      'A woman in Perrin Holloway’s coat, who stands at every crossroads after dark and sends travellers the wrong way. There were thirty of the real Perrin. This one has no face under her hat.',
    hints: {
      potion: 'There’s a lamp on each of the four roads, and all of them have run out of oil.',
      word: 'One of the real Perrins carved a word on a stone, with an arrow under it.',
      familiar: 'She can’t mislead anybody who finds their way in the dark by ear.',
    },
    end: [
      '“And which way is your home?” you ask her. She points north, and then south, and then she lowers her arm. She doesn’t know. She’s been lost all this time.',
      'So you take her by the hand, and you walk along all four roads together until she recognises one of them. She thanks you and sets off, faster and faster, and doesn’t look back. The signpost that she used to lean on is yours now. It always points to your own front door.',
    ],
    ...DREAM_DRAWINGS.surveyor,
  },
  sky: {
    looks:
      'A low, hard, empty sky without a single cloud. It shuts its eyes whenever anyone speaks to it, and the ground cracks where it leans on the fields.',
    hints: {
      potion:
        'The purple vat in the weavers’ hall has dried up. The dyers used to fill it with something made from metal.',
      word: 'The weaver’s word is on a stone that looks as if it had been standing in the rain for years.',
      familiar:
        'The last row of the big cloth was never finished. You need somebody who’s good with thread.',
    },
    end: [
      'Orla Teasel gave this sky an order, and it has never forgiven her. So you don’t tell it to do anything. You sit down on the dry step, say that you’re sorry about what happened, and ask it how it’s been. It takes most of the night to tell you.',
      'Towards morning, a cloud appears. It rains for about a minute, only on you, and you get a bottle under it just in time. One of the apprentices once wrote home for a bottle of rain. You write the name on the label: Wyn.',
    ],
    ...DREAM_DRAWINGS.sky,
  },
  night: {
    looks:
      'Hale Marrin sat up with his sick son for sixty-one nights, and cut a notch in the doorpost for each of them. This is the night that he was afraid of, the one that never ends. It coughs in the dark, and it won’t let anybody lie down.',
    hints: {
      potion: 'It has a cough. Give it something made from herbs.',
      word: 'The shepherd’s word means to stay where you’re needed.',
      familiar: 'It wants to hear the story about the horse. Bring somebody with hooves.',
    },
    end: [
      'You sit down beside it and tell it the story of the boy who wanted a horse. You have to make most of it up. It asks what the horse was called, and whether it was afraid of the rain. When you tell it a second time, the coughing has stopped.',
      'It falls asleep before you get to the end. In the morning there’s a sixty-second notch on the doorpost, and the word “Better” beside it. A small wooden horse is standing on the step. It’s for you.',
    ],
    ...DREAM_DRAWINGS.night,
  },
  nought: {
    looks:
      'A huge white wheel that comes rolling down the hill, over and over again. It’s the nought that Aldous Finch forgot in his sums. Because of that one mistake, he waited forty-one years too long.',
    hints: {
      potion: 'It comes when you’re nearly asleep. Something made from herbs would keep you awake.',
      word: 'The stargazer carved a word too, and he was always very exact.',
      familiar: 'You need somebody who sits up all night and checks the sums.',
    },
    end: [
      'It rolls towards you one last time. You step aside and hold the observatory door open. It rolls in, circles the table, slows down, and falls over on the first page of his notes. It fits exactly into the gap where it was missing.',
      'You work through the sums again with the nought in the right place. The very first night would have been good enough. In the margin, in green, his wife has written: “I could have told you that. I.” You take her pencil home with you.',
    ],
    ...DREAM_DRAWINGS.nought,
  },
  reader: {
    looks:
      'A figure in a hood and grey gloves, who sits in the reading room with a knife and scrapes the words out of every book. This is how the librarian of the archive dreamed of the Unwriter.',
    hints: {
      potion:
        'The pages are scraped bare. The librarians had something with metal in it that brings old ink back.',
      word: 'The oldest of the eight words was half scraped out, and then somebody carved it again.',
      familiar:
        'The lamp in the reading room went out long ago. You need somebody who brings a light of their own.',
    },
    end: [
      'The knife stops moving. You pull up a chair on the other side of the table, and begin to read aloud from the books that are left. The figure listens with its head bent. When you come to a gap, it tells you, very quietly, what used to be there.',
      'By morning every shelf is full again, and the chair is empty. A pair of grey gloves is lying on the table, neatly folded. You know somebody who’ll be glad that this dream is over.',
    ],
    ...DREAM_DRAWINGS.reader,
  },
  kitchen: {
    looks:
      'This is your own nightmare. You come downstairs in the morning, and the stove is cold. Hester, Linnet and all your other friends are asleep round your table, and you can’t wake any of them. You were too late.',
    hints: {
      potion: 'Lamp oil is on the list in the first workshop. You’d better bring some.',
      word: 'Eight words were carved on stones, and one of them was meant to guide somebody home in the dark.',
      familiar:
        'You need somebody who’s up even earlier than you are. Nan Aldery used to keep them.',
    },
    end: [
      'You don’t run away, although you’d like to. You light the stove. You lay the table around them, as quietly as you can, and put the kettle on. Then you sit down with your friends and wait for the morning.',
      'It gets light. Hester lifts her head and says that there’s a draught. Linnet asks if there’s any jam. And then you’re standing in front of your own stove, wide awake. There’s a hot cup of tea beside you, and you’re sure that you didn’t make it.',
    ],
    ...DREAM_DRAWINGS.kitchen,
  },
  first: {
    looks:
      'A darkness as high as the sky, and bitterly cold. From here you can’t tell where it ends, and where the patch without any stars begins behind it. It’s the first dream that anybody ever had, and it has been pushing against the nine circles from the outside since the very first night.',
    hints: {
      potion: 'You’ve got a row of lamps to keep burning out here, and they need oil.',
      word: 'It never moves from its place, so you’ll have to stay in yours. Hale Marrin had a word for that.',
      familiar:
        'It’s freezing out here. You need somebody who can breathe warm air, even if they’re still quite small.',
    },
    end: [
      'It has stopped pushing. The darkness beyond the lamps is shrinking, slowly and without a sound, and now you can see that there’s a shape in the middle of it.',
      'By the time it reaches the gate, it’s no taller than your knee.',
    ],
    ...DREAM_DRAWINGS.first,
  },
};
