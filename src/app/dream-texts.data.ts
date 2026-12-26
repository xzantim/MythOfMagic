import type { DreamAid, DreamId } from './dreams.data';
import { dots } from './night-scene';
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
      'Wilf’s nightmare: a dark beehive as big as a haystack, without a single bee in it. It hangs over the turf house, because the woman who lived there lost her bees as well.',
    hints: {
      potion:
        'Nan Aldery lived in that house. When she was frightened, she took a drink made from plants.',
      word: 'She carved a word on a stone, so that her neighbour Joss could find the gate in the dark.',
      familiar: 'It keeps away from anything with prickles.',
    },
    end: [
      'You stand your ground until the humming gets weaker. The hive sinks down onto the grass, and as it does, it shrinks to the size of an ordinary one.',
      'Inside it there’s a jar of honey, eleven hundred years old and still good. The label says “For Joss”. Nan never gave it to him. You take it home, and Wilf sleeps more quietly from that night on.',
    ],
    tint: '#e0a83f',
    parts: [
      ['bark line', 'M24 1v7'],
      [
        'dark',
        'M24 5c9 0 13 4 14 9 5 3 6 9 4 13 2 6-1 12-6 13-3 4-21 4-24 0-5-1-8-7-6-13-2-4-1-10 4-13 1-5 5-9 14-9z',
      ],
      [
        'tint',
        'M24 5c9 0 13 4 14 8H10c1-4 5-8 14-8zM8 16h32c2 2 3 5 2 8H6c-1-3 0-6 2-8zM6 27h36c1 4 0 7-2 9H8c-2-2-3-5-2-9z',
      ],
      ['night', 'M24 34a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
      ['light line', 'M13 10c3-2 6-3 9-3M10 19h5M10 30h5'],
      [
        'shine',
        'M20 26a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0zM26 26a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z',
      ],
    ],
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
    tint: '#a79a90',
    parts: [
      ['dark', 'M1 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM31 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0z'],
      ['light', 'M4 14a5 5 0 1 0 10 0 5 5 0 1 0-10 0zM34 14a5 5 0 1 0 10 0 5 5 0 1 0-10 0z'],
      [
        'dark',
        'M24 12c10 0 16 7 16 16 0 5-3 9-7 12-3 3-6 6-9 6s-6-3-9-6c-4-3-7-7-7-12 0-9 6-16 16-16z',
      ],
      [
        'tint',
        'M24 12c7 0 11 6 11 14 0 6-2 11-5 15-2 2-4 5-6 5-3 0-6-3-9-6-4-3-7-7-7-12 0-9 6-16 16-16z',
      ],
      ['light', 'M24 30c5 0 9 3 9 7-3 5-6 8.5-9 8.5S18 42 15 37c0-4 4-7 9-7z'],
      [
        'night',
        'M13.2 26a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0zM29.2 26a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0zM21 32.5h6c1.5 0 1 1.5 0 2.5l-3 2.5-3-2.5c-1-1-1.5-2.5 0-2.5zM23.5 37h1v3h-1z',
      ],
      ['shine', 'M14 25a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM30 25a1 1 0 1 0 2 0 1 1 0 1 0-2 0z'],
      [
        'paper',
        'M21.5 40h5v4c-1.5 1-3.5 1-5 0zM13 34L1 31.5l.2-1.2L13 33zM13 36.5L2 38.5l-.2-1.2L13 35.3zM35 34l12-2.5-.2-1.2L35 33zM35 36.5l11 2 .2-1.2L35 35.3z',
      ],
      ['wood', 'M14 15l2-12c5-3 11-3 16 0l2 12z'],
      [
        'bark',
        'M14.5 11.5h19L34 15H14zM24 20c-10 0-18-1.5-18-3.5S14 13.5 24 13.5s18 1 18 3-8 3.5-18 3.5z',
      ],
      ['shine', 'M18 4.5l-1 6h-1.3l1-5.5z'],
    ],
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
    tint: '#c9704a',
    parts: [
      ['dark', 'M16 8h16l-1 5c9 3 13 9 13 16 0 8-6 14-12 17H16C10 43 4 37 4 29c0-7 4-13 13-16z'],
      ['tint', 'M16 8h10l-1 5c8 3 11 9 11 16 0 8-5 14-9 17H16C10 43 4 37 4 29c0-7 4-13 13-16z'],
      ['light', 'M14 2h20c3 0 3 7 0 7H14c-3 0-3-7 0-7zM8 24c1-4 4-6 7-7-2 3-4 6-4 10-2 1-3-1-3-3z'],
      [
        'night',
        'M16 4h16v2H16zM12 22l9 4a4.5 4.5 0 0 1-9-4zM36 22l-9 4a4.5 4.5 0 0 0 9-4zM11 35l6-3 4 3 5-4 5 4 6-3-4 7-5-2-4 4-5-4-5 2zM29 9l2 0-2 5 4 4-3 4-1.5-.5 2-3.5-4-4z',
      ],
      [
        'gold',
        'M15.3 25.5a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0zM30.3 25.5a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0z',
      ],
      ['tint', 'M41 4l6 2-4 5zM1 11l5-3 1 6zM42 38l5 1-3 5z'],
    ],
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
    tint: '#6f8bb0',
    parts: [
      ['bark', 'M38 14h3.5v32H38z'],
      ['wood', 'M29 15h13l5 4.5-5 4.5H29z'],
      ['dark', 'M9 47c0-13 3-22 9-26h12c6 4 9 13 9 26z'],
      ['tint', 'M9 47c0-13 3-22 9-26h6v26zM15 24L3 18l-2 5 11 10z'],
      ['light', 'M3.5 17.5L0 18l-.5 4 2.5 1zM18 19l-5 5 8 9 2-5zM30 19l5 5-8 9-2-5z'],
      ['night', 'M17 13h14v7l-7 11-7-11z'],
      ['wood', 'M16 10l1-7c4-3 10-3 14 0l1 7z'],
      ['night', 'M15.7 7.5h16.6V10H15.7z'],
      ['bark', 'M24 14.5c-9 0-16-1.5-16-3.5s7-2 16-2 16 0 16 2-7 3.5-16 3.5z'],
      [
        'gold',
        'M22.6 36a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0zM22.6 41a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0z',
      ],
      ['shine', 'M31 18.5h9V20h-9z'],
    ],
  },
  sky: {
    looks:
      'A low, hard, empty sky without a single cloud. It turns its back on anyone who speaks to it, and the ground cracks where it leans on the fields.',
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
    tint: '#7fa9d8',
    parts: [
      ['bark', 'M0 39l8-2 8 3 8-4 9 4 7-3 8 2v9H0z'],
      [
        'night',
        'M17 39.5l5 4-2 4.5h4l1.5-5-3.5-5.5zM35 39l-4 4 2 5h3l-1-5 3-3zM7 37l3 4-3 3h2.5l3-3-2-4z',
      ],
      ['dark', 'M1 6c0-3 2-4 4-4h38c2 0 4 1 4 4v24c-4 4-8 2-12 4s-7 3-11 1-8 1-12-1-7 0-11-4z'],
      ['tint', 'M1 6c0-3 2-4 4-4h38c2 0 4 1 4 4v18c-4 4-8 2-12 4s-7 3-11 1-8 1-12-1-7 0-11-4z'],
      ['light', 'M32 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0zM5 6h9v1.8H5zM8 10h6v1.8H8z'],
      ['gold', 'M33.7 10a4.3 4.3 0 1 0 8.6 0 4.3 4.3 0 1 0-8.6 0z'],
      [
        'ink',
        'M8 15q5 4 11 1l1 1.8q-7 4-13-.6zM26 16q5 3 11-1l1 2q-6 5-13 1zM8 12l9-1 .3 1.8-9 1zM27 11l8 1-.3 1.8-8-1zM17 24q5-5 11 0l-1.3 1.3q-4-3-8.4 0z',
      ],
      ['shine', 'M10 19.5l1.5 3a1.5 1.5 0 1 1-3 0z'],
    ],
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
    tint: '#6a6fb8',
    parts: [
      ['dark', 'M7 47V25C7 13 14 7 24 7s17 6 17 18v22l-5.5-4.5L30 47l-6-4.5L18 47l-5.5-4.5z'],
      [
        'tint',
        'M7 47V25C7 13 14 7 24 7c7 0 11 4 12 10 1 8 0 17-.5 25.5L30 47l-6-4.5L18 47l-5.5-4.5z',
      ],
      ['ink', 'M8 18C10 7 18 2 28 2c8 0 14 4 17 13l-3 1c-3-4-6-5-9-5 3 2 5 5 5 8z'],
      ['paper', 'M8 17h30c3 0 3 5 0 5H8c-3 0-3-5 0-5zM40.5 17.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0z'],
      ['paper', 'M13 27.5a4.5 4.5 0 0 0 9 0zM26 27.5a4.5 4.5 0 0 0 9 0z'],
      [
        'night',
        'M16 27.5h3.5a1.8 2.3 0 1 1-3.5 0zM29 27.5h3.5a1.8 2.3 0 1 1-3.5 0zM21 37a3 3.5 0 1 1 6 0 3 3.5 0 1 1-6 0z',
      ],
      ['ink', 'M13 33q4 2.5 9 0v1.3q-5 2-9 0zM26 33q5 2.5 9 0v1.3q-4 2-9 0z'],
      [
        'gold',
        'M13 37l1 2.3 2.3 1-2.3 1L13 43.6l-1-2.3-2.3-1 2.3-1zM22 10l.6 1.4L24 12l-1.4.6L22 14l-.6-1.4L20 12l1.4-.6z',
      ],
      [
        'shine',
        'M30 37.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM35.5 35.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0zM41.7 32a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0z',
      ],
    ],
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
    tint: '#d9dfe8',
    parts: [
      ['dark', 'M27 3c10 0 16 9 16 21s-6 21-16 21S13 36 13 24 17 3 27 3z'],
      ['tint', 'M23 3c10 0 16 9 16 21s-6 21-16 21S7 36 7 24 13 3 23 3z'],
      ['light', 'M23 3C13 3 7 12 7 24c0 5 1 10 3 13C9 24 11 11 23 3z'],
      ['night', 'M23 12c5 0 8 5 8 12s-3 12-8 12-8-5-8-12 3-12 8-12z'],
      [
        'ink',
        'M9 16l6 2.5-.6 1.6-6-2.5zM37 16l-6 2.5.6 1.6 6-2.5zM10 23a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM32 23a2 2 0 1 0 4 0 2 2 0 1 0-4 0z',
      ],
      [
        'shine',
        'M10.6 22.3a0.7 0.7 0 1 0 1.4 0 0.7 0.7 0 1 0-1.4 0zM32.6 22.3a0.7 0.7 0 1 0 1.4 0 0.7 0.7 0 1 0-1.4 0zM19.2 20a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0zM25.2 27a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0zM21.4 31a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0-1.2 0z',
      ],
      ['ink', 'M19 40q4-3 8 0l-1 1.3q-3-2-6 0z'],
      [
        'steel',
        'M1 8h5v2H1zM0 14h4v2H0zM42 36h5v2h-5zM41 42h6v2h-6zM1 38l4 3-1.2 1.6-4-3zM43 6l4 3-1.2 1.6-4-3z',
      ],
    ],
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
    tint: '#8d8797',
    parts: [
      ['bark', 'M1 3h46v4H1zM1 19h46v3H1z'],
      ['paper', 'M4 8h4v11H4zM9 10h3v9H9zM36 8h4v11h-4zM41 11h4v8h-4z'],
      ['ink', 'M4 11h4v1.5H4zM36 11h4v1.5h-4zM36 15h4v1.5h-4z'],
      ['dark', 'M8 44c0-9 3-15 7-19C13 14 17 6 24 6s11 8 9 19c4 4 7 10 7 19z'],
      ['tint', 'M8 44c0-9 3-15 7-19C13 14 17 6 24 6c4 0 7 6 6 17 2 6 3 12 3 21z'],
      ['night', 'M24 10c5 0 7 5 7 10s-3 8-7 8-7-3-7-8 2-10 7-10z'],
      [
        'gold',
        'M19.6 19a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0zM25.6 19a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0z',
      ],
      ['bark', 'M0 41h48v6H0z'],
      ['paper', 'M10 39c5-2 10-2 14 0 4-2 9-2 14 0v4c-5-1.5-10-1.5-14 0-4-1.5-9-1.5-14 0z'],
      ['ink', 'M13 39.5h7v1h-7zM13 41.3h4v1h-4z'],
      ['light', 'M14 32c3 0 5 2 5 5l-5 1zM34 31c-3 0-5 2-6 5l4 2z'],
      ['steel', 'M40 22l3 1-12 16-3 .5.5-3z'],
      [
        'shine',
        'M31 37a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM34.7 36a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0zM37 38a1 1 0 1 0 2 0 1 1 0 1 0-2 0z',
      ],
    ],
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
    tint: '#5f7f96',
    parts: [
      ['iron', 'M31 0h7v14h-7zM8 42h5v5H8zM35 42h5v5h-5z'],
      ['steel', 'M31 0h3v14h-3z'],
      ['dark', 'M5 18h38v25H5z'],
      ['tint', 'M5 18h28v25H5z'],
      [
        'steel',
        'M10 14c0-6 2-8 7.5-8S25 8 25 14zM24 10l5-3 1 1.5-5 4.5zM15.9 4.5a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z',
      ],
      ['iron', 'M20 6.3c3.5.7 5 3 5 7.7h-4c.5-3 0-6-1-7.7z'],
      ['iron', 'M2 14h44v5H2z'],
      ['light', 'M2 14h44v1.5H2z'],
      ['night', 'M9 28a10 5 0 0 1 20 0v12H9z'],
      ['steel', 'M9 40c2-4 5-2 7-3.5s5 .5 6.5.5 5 0 6.5 3z'],
      [
        'light',
        'M13 30q2.5 2 5 0v1.5q-2.5 2-5 0zM21 30q2.5 2 5 0v1.5q-2.5 2-5 0zM41 3h6v1.5L43.5 9H47v1.5h-6V9l3.5-4.5H41z',
      ],
      ['gold', 'M36 24a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM36 30a2 2 0 1 0 4 0 2 2 0 1 0-4 0z'],
      ['iron', 'M35.5 35h5v5h-5z'],
      ['shine', 'M5 19.5l8 0-8 8zM6.5 21v3l3-3z'],
    ],
  },
  first: {
    looks:
      'A patch of night without any stars, as big as the sky and bitterly cold. It’s the first dream that anybody ever had, and it has been pushing against the nine circles from the outside since the very first night.',
    hints: {
      potion: 'You’ve got five lamps to keep burning out here, and they need oil.',
      word: 'It never moves from its place, so you’ll have to stay in yours. Hale Marrin had a word for that.',
      familiar:
        'It’s freezing out here. You need somebody who can breathe warm air, even if they’re still quite small.',
    },
    end: [
      'It has stopped pushing. The darkness beyond the lamps is shrinking, slowly and without a sound, and now you can see that there’s a shape in the middle of it.',
      'By the time it reaches the gate, it’s no taller than your knee.',
    ],
    tint: '#4b5596',
    parts: [
      [
        'tint',
        'M1 47C-1 32 3 20 8 14 12 5 18 1 25 1c9 0 16 5 18 14 5 8 5 20 3 32l-5-4-6 4-6-4-6 4-6-4-6 4-5-4z',
      ],
      [
        'night',
        'M2.5 45C1 32 5 21 10 15 13 7 19 2.5 25 2.500c8 0 14 4 16 13 5 8 5 18 3 29l-3-3-6 4-6-4-6 4-6-4-6 4-5-4z',
      ],
      ['light', dots(4.5, [17, 22], [32, 22])],
      ['ink', dots(2.7, [17.8, 22.6], [32.8, 22.6])],
      ['shine', dots(0.9, [16.8, 21.4], [31.8, 21.4])],
      [
        'tint',
        'M12.5 14.500q3-3 7-2.500l.2 1.500q-3.5-.3-6.3 2.200zM36.5 14.500q-3-3-7-2.500l-.2 1.500q3.5-.3 6.3 2.200zM22 33q2.5-2.5 5 0l-.8 1q-1.7-1.5-3.4 0z',
      ],
    ],
  },
};
