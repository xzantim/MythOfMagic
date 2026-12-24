import type { DreamAid, DreamId } from './dreams.data';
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
      'It hangs over the turf house at night, as big as a haystack, and it hums. There isn’t a single bee in it.',
    hints: {
      potion:
        'Nan Aldery used to take something for her nerves at bedtime. She made it from plants.',
      word: 'She left a word on a stone, so that Joss could find the gate in the dark.',
      familiar: 'It keeps well away from anything with prickles.',
    },
    end: [
      'You stand your ground among the washing until the humming runs out of breath. It comes down slowly and settles on the grass, and by then it’s no bigger than any other hive.',
      'There’s one jar of honey in it. The label says “Joss” in Nan’s writing, and under that, “No hurry”. You put it on the shelf where you can see it from the door.',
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
      'It’s taller than the mill, and it wears a hat and boots. Every night it carries off two sacks of flour and leaves the door open.',
    hints: {
      potion: 'The mill wheel squeaks so loudly that you can’t think. The axle needs oil.',
      word: 'The Mill Company agreed on one word, by thirty-nine votes to one.',
      familiar: 'It may be huge, but it’s still a mouse.',
    },
    end: [
      'The mouse backs up against the wheel, takes its hat off and holds it in front of its chest. “It was always me,” it says. “Nobody ever asked.” So you ask. It turns out that it only wanted to come to the meetings.',
      'You write it into the minutes as the forty-first household. It goes home very quietly for something that size, and leaves you the hat. You could camp in it.',
    ],
    tint: '#a79a90',
    parts: [
      ['dark', 'M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM36 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'],
      ['light', 'M12 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM36 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'],
      ['tint', 'M24 45c-6 0-14-10-14-19 0-8 6-12 14-12s14 4 14 12c0 9-8 19-14 19z'],
      ['bark', 'M13 14h22l-2-11c-6-2-12-2-18 0z'],
      ['wood', 'M7 14c10-4 24-4 34 0v3C31 14 17 14 7 17z'],
      [
        'night',
        'M15 27a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM28 27a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM21 41c0-3 6-3 6 0 0 2-2 4-3 4s-3-2-3-4z',
      ],
      ['light line', 'M17 38L6 36M17 41L8 43M31 38l11-2M31 41l9 2'],
    ],
  },
  pot: {
    looks:
      'It’s a pot as big as a barn, turning on a wheel that isn’t there. It keeps finding something wrong with itself, and then it breaks and starts again.',
    hints: {
      potion: 'The cracks would close if you brushed them with something that has metal in it.',
      word: 'Corin Vell cut the same word four times, and decided that the last one would have to do.',
      familiar: 'It’s calmer with a fire going. You need somebody who likes to sleep in the coals.',
    },
    end: [
      'It slows down. You put your hand flat on its side, and you can feel the other two hundred and eleven in there, one inside the next. “It’s good,” you tell it. “It was good the first time.”',
      'It stops turning. All that’s left is a cup with four paw prints in the glaze, and it doesn’t leak. You’ve had your tea out of it every morning since.',
    ],
    tint: '#c9704a',
    parts: [
      ['dark', 'M15 5h18v6c8 3 12 9 12 16 0 9-8 17-14 18H17C11 44 3 36 3 27c0-7 4-13 12-16z'],
      ['tint', 'M15 5h13v6c6 3 9 9 9 16 0 9-5 17-10 18H17C11 44 3 36 3 27c0-7 4-13 12-16z'],
      ['light', 'M12 3h24v5H12z'],
      ['night line', 'M30 10l-4 7 5 5-6 7 4 6-3 8M9 21l6 4-2 6'],
      ['night', 'M12 27c0-3 6-3 6 0 0 2-6 2-6 0zM33 27c0-3 6-3 6 0 0 2-6 2-6 0z'],
    ],
  },
  surveyor: {
    looks:
      'She stands at every crossroads after dark in Perrin Holloway’s coat, and points people down the wrong road. There were thirty of the real one. This one has nothing under the hat.',
    hints: {
      potion: 'There’s a lamp on each of the four roads, and all of them have run out of oil.',
      word: 'One of the real Perrins left a word on a stone, with an arrow under it.',
      familiar: 'She can’t mislead anyone who finds their way in the dark by ear.',
    },
    end: [
      '“Which way is home?” you ask. She points north, and then south, and then at herself. It’s the first time that anyone has asked her for something she didn’t know.',
      'You walk with her along all four roads until one of them looks familiar, and she goes off down it at a good pace. The signpost that she was leaning on comes out of the ground in your hand. Whichever way you turn it, it points to your own front door.',
    ],
    tint: '#6f8bb0',
    parts: [
      ['dark', 'M24 14c10 0 15 8 17 32H7c2-24 7-32 17-32z'],
      ['tint', 'M24 14c6 0 9 10 9 32H7c2-24 7-32 17-32z'],
      ['night', 'M24 26a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'],
      ['bark', 'M15 10c0-10 18-10 18 0z'],
      ['wood', 'M8 10h32v4H8z'],
      ['gold line', 'M24 29v3M24 37v3'],
      ['dark line', 'M36 28l10-5M12 28L2 23'],
    ],
  },
  sky: {
    looks:
      'There isn’t a cloud in it, and it’s very low. It turns its back on anyone who speaks to it, and the ground cracks where it leans.',
    hints: {
      potion:
        'The purple vat in the weavers’ hall has dried up. The dyers used to fill it with something made from metal.',
      word: 'The weaver’s word is on a stone that looks as if rain has been falling on it for years.',
      familiar:
        'The last row of the big cloth was never finished. You need somebody who’s good with thread.',
    },
    end: [
      'You don’t tell it to do anything. You sit down on the dry step, say you’re sorry about all that, and ask how it’s been. It takes most of the night to answer.',
      'Towards morning it rains for about a minute, on you and nobody else. You get a bottle under it just in time. An apprentice once wrote home for a bottle of rain, so you put “Wyn” on the label.',
    ],
    tint: '#7fa9d8',
    parts: [
      ['dark', 'M2 8h44v24c-8 6-14-2-22 3-8 4-14-2-22 2z'],
      ['tint', 'M2 4h44v22c-8 5-14-2-22 2-8 4-14-1-22 2z'],
      ['gold', 'M24 20a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
      ['tint', 'M14 4h20v8c-6-3-14-3-20 0z'],
      ['ink line', 'M10 19c3 2 5 2 8 0M30 19c3 2 5 2 8 0'],
      ['bark line', 'M4 46l8-6 5 4 7-6 6 5 6-5 8 7'],
    ],
  },
  night: {
    looks:
      'There are sixty-one notches on the barrow’s doorpost, one for each night that Hale Marrin sat up. This is the night after those. It coughs, and it won’t let anybody lie down.',
    hints: {
      potion: 'It has a cough. Give it something made from herbs.',
      word: 'The shepherd’s word means staying where you’re needed.',
      familiar:
        'It wants the horse story. You haven’t got a horse, but you may know somebody with hooves.',
    },
    end: [
      'You tell it the horse story. You have to make most of it up. It wants to know the horse’s name, and if the horse minded the rain, and by the second time through it has stopped coughing.',
      'It’s asleep before the horse. In the morning there’s another notch on the doorpost, with “Better” next to it. A small wooden horse is standing on the step, with its nose against your boot.',
    ],
    tint: '#6a6fb8',
    parts: [
      ['dark', 'M24 3c13 0 20 9 20 21v21l-7-5-6 5-7-5-7 5-6-5-7 5V24C4 12 11 3 24 3z'],
      ['tint', 'M24 3c9 0 13 9 13 21v16l-6 5-7-5-7 5-6-5-7 5V24C4 12 11 3 24 3z'],
      ['light', 'M31 8a7 7 0 1 0 6 11 8 8 0 0 1-6-11z'],
      [
        'night',
        'M12 23a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM25 23a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM17 33c0-4 9-4 9 0s-9 4-9 0z',
      ],
      ['shine', 'M14 22a1 1 0 1 0 2 0 1 1 0 0 0-2 0zM27 22a1 1 0 1 0 2 0 1 1 0 0 0-2 0z'],
    ],
  },
  nought: {
    looks:
      'It’s round and white, as wide as the street, and it rolls. Whatever it rolls over happens ten times too late.',
    hints: {
      potion: 'It comes when you’re nodding off. Something made from herbs would keep you awake.',
      word: 'The stargazer’s word is correct to the quarter hour.',
      familiar: 'You need somebody who sits up all night and checks the sums.',
    },
    end: [
      'It comes down the hill at you for the last time. You step aside and let it go in through the observatory door. It rolls round the table, slower and slower, and falls over on the first page of volume 1, where it fits exactly.',
      'You go through the table again with the nought in it. The first good night was the one Aldous started on. Next to the sum it says in green: “I could have told you that. I.” You take the pencil home, and it has never been wrong yet.',
    ],
    tint: '#d9dfe8',
    parts: [
      [
        'dark',
        'M24 2c12 0 18 10 18 22s-6 22-18 22S6 36 6 24 12 2 24 2zm0 11c-5 0-7 5-7 11s2 11 7 11 7-5 7-11-2-11-7-11z',
      ],
      [
        'tint',
        'M22 2c12 0 17 10 17 22s-5 22-17 22S6 36 6 24 10 2 22 2zm1 11c-5 0-7 5-7 11s2 11 7 11 7-5 7-11-2-11-7-11z',
      ],
      ['ink line', 'M10 17l4 2M36 17l-4 2'],
      ['ink', 'M9 23a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM33 23a2 2 0 1 0 4 0 2 2 0 0 0-4 0z'],
      ['shine', 'M14 9c3-4 6-5 9-5-4 2-6 4-8 7z'],
      ['steel line', 'M2 40l4 3M1 33l3 2M42 41l4 3'],
    ],
  },
  reader: {
    looks:
      'The archive’s librarian had a bad dream about a reader with a knife. It sits with its back to you, and the shelves get emptier while you watch.',
    hints: {
      potion:
        'The pages are scraped bare. The librarians had something with metal in it that brings old ink back.',
      word: 'The oldest of the eight words was half scraped out, and then somebody went over the letters again.',
      familiar:
        'The lamp in the reading room went out long ago. You need somebody who brings their own.',
    },
    end: [
      'The knife stops. You pull up a chair on the other side of the table and read aloud from what’s left, and it listens with its head down. Whenever you come to a gap, it tells you what used to be there.',
      'By morning the shelves are full again and the chair is empty. It has left its gloves on the table, neatly folded. They’re a good deal smaller than you’d expected.',
    ],
    tint: '#8d8797',
    parts: [
      ['bark', 'M3 4h42v5H3zM3 18h42v4H3z'],
      ['paper', 'M6 9h4v9H6zM12 11h4v7h-4zM34 9h4v9h-4z'],
      ['dark', 'M24 9c8 0 11 6 11 13 6 4 8 12 8 24H5c0-12 2-20 8-24 0-7 3-13 11-13z'],
      ['tint', 'M24 9c5 0 6 6 6 13 5 4 6 12 6 24H5c0-12 2-20 8-24 0-7 3-13 11-13z'],
      ['night', 'M24 13c5 0 7 4 7 9s-3 8-7 8-7-3-7-8 2-9 7-9z'],
      ['light', 'M10 37c3-3 8-2 9 1l-2 5H9zM38 37c-3-3-8-2-9 1l2 5h8z'],
      ['steel', 'M31 38l12-10 1 3-11 9z'],
    ],
  },
  kitchen: {
    looks:
      'This one’s yours. You come down in the morning and the stove is out. Everyone in the valley is asleep round the table, and you can’t wake any of them.',
    hints: {
      potion: 'Lamp oil is on the list in the first workshop. You’d better bring some.',
      word: 'Eight words were left on stones, and one of them was meant for somebody coming home in the dark.',
      familiar:
        'You need somebody who’s up even earlier than you are. Nan Aldery used to keep them.',
    },
    end: [
      'You light the stove. You lay the table round their elbows, as quietly as you can, and put the kettle on. Then you sit down with them and wait, which is the hard part.',
      'It gets light. The old woman lifts her head off her arms and says there’s a draught. Somebody asks if there’s any jam. And then you’re standing at your own stove, wide awake, with a cup of tea beside you. It’s still hot, and you didn’t make it.',
    ],
    tint: '#5f7f96',
    parts: [
      ['dark', 'M4 10h40v32H4z'],
      ['tint', 'M4 10h30v32H4z'],
      ['steel', 'M2 7h44v5H2zM8 42h5v4H8zM35 42h5v4h-5z'],
      ['night', 'M13 20h22v15H13z'],
      ['iron line', 'M18 20v15M24 20v15M30 20v15'],
      ['iron', 'M30 7V1h7v6z'],
      ['light line', 'M9 16h6M33 16h6'],
      [
        'shine',
        'M18 27a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0zM27 27a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z',
      ],
    ],
  },
};
