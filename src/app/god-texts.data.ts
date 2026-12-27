import { SEAT_IDS, SeatId } from './divinity.data';
import type { DivinityService } from './divinity.service';

/*
 * How the gods turn up in the books after their own. A name in curly brackets, such as {hearth}, is where
 * DivinityService.tell() puts what the player has called that god, or "the god of home". {Hearth}
 * is the same at the start of a sentence. None of these texts say "of" or "’s" about them, because
 * "the god of home’s" isn't English.
 *
 * The first download doesn't have this file. Only parts that load late may use it.
 */

/** What somebody in the valley says about a god. */
export interface Hearsay {
  /** The id of one of the PEOPLE in quest-list.data.ts. */
  person: string;
  text: string;
}

export interface GodTexts {
  /**
   * The page at the start of the next book, in the words of the god who has just joined. That is the
   * player from the book before, and every page says so.
   */
  page: string[];
  /** A note in the margin of the chapter about their circle, in the player's own handwriting. */
  margin: string;
  hearsay: Hearsay;
  /** What people say about things in their care, by the id of a resource or an upgrade. */
  notes: Record<string, string>;
}

export const GOD_TEXTS: Record<SeatId, GodTexts> = {
  breath: {
    page: [
      'Good morning. I’m {breath}, and until last night I was you. Then I sat down in my chair at the lodge, and I found that I could remember how everything was done for the first time. The first loaf, the first step, the first fire that somebody managed to keep alight.',
      'You’ll take out your knife this morning, and your hand will go to the right stem. That’s my doing. I cut the wrong one eleven times when I was you, so you don’t have to.',
      'There’s one thing that I’ve left for you to find out by yourself, because you’ll enjoy it. I’m not going to tell you which.',
    ],
    margin:
      'Sweep under the bench as well. I forgot to, and {breath} remembers it every time we have visitors.',
    hearsay: {
      person: 'moon',
      text: 'Before every birth I ask {breath} to stand beside the bed. I don’t know who taught me that. But the babies start to breathe at once, so I go on asking.',
    },
    notes: {
      plantRune1: 'Teachers say that {breath} drew it first, with a wet finger on a table.',
      metalRune1: 'Before they cut it, apprentices ask {breath} for a steady hand.',
      wisp: 'When the first one was too shy to come in, {breath} held the door open for it.',
    },
  },
  shadow: {
    page: [
      'Hello. I’m {shadow}. When I was you, I looked after this whole workshop by myself, so I know how long your days are.',
      'There are two pairs of muddy boots at your door this evening, and all four of them are your size. One pair is mine. While you were out picking herbs, I was behind the house, stacking wood. You saw my shadow go past the window and thought that it was your own.',
      'I don’t get tired any more, so leave the heavy things to me. If there’s any soup, you could keep a bowl of it for me. I don’t need to eat, but I still like soup.',
    ],
    margin:
      'If you come home and the wood has been chopped, that wasn’t your shadow. It was {shadow}. Say thank you.',
    hearsay: {
      person: 'tools',
      text: 'When I count the people on my roof at noon, there’s always one too many, and that one works the hardest. My father told me it’s {shadow}. He said you should put out an extra lunch and not stare.',
    },
    notes: {
      timber3:
        'Sometimes a new handle is worn smooth already, and then people say that {shadow} has been using it.',
      bar2: 'On some Mondays there’s one more in the stack than there should be, and they thank {shadow} for it.',
      tonic3: 'They always pour out one cup more than they need, for {shadow}.',
    },
  },
  names: {
    page: [
      'Hello. I’m {names}. I know what everything is called now, and I’ve started to write it all down. So far I’ve got to the beetles.',
      'You’ll find some ink on your right thumb, although you haven’t written anything today. I had to borrow your hand, because I can’t hold a pen from up here. I’ve put three notes in the margins of your book. One of them is about words. There’s room for a fourth rune in every word, and nobody has ever tried it, because all the old books say three.',
      'I looked up your name as well. It’s the same as mine, because I was you until I took this chair.',
    ],
    margin:
      'The list goes on at the back, where {names} has added the moss. There are two hundred kinds of moss.',
    hearsay: {
      person: 'books',
      text: 'There’s a shelf at the back of the library that I’ve never put anything on. Every winter there’s one more book on it. They’re all by {names}, and the new one is about moss. It’s very good.',
    },
    notes: {
      plant1:
        'There are thirty-one kinds in this handful, and {names} knows what each of them is called.',
      timber1:
        'If the writing is too faded to read, people leave the letter on a windowsill for {names}, and it’s clear again by morning.',
      stone1:
        'The miners asked {names} what the tin was saying. It was only complaining about the cold.',
    },
  },
  hearth: {
    page: [
      'Good morning. I’m {hearth}. The first thing that I did up here was to light the stove. The second thing was to light yours.',
      'When I was you, I used to worry that I’d gone out and left the lamp burning. I had, every single time. You can stop worrying now, because I’m here all day. I stir the pots, and I turn the cloth over so that it dries on both sides. I’ve put up some more shelves as well. They go back further than the wall does, so don’t lean in too far.',
      'When you come home tonight, it’ll be warm. I know how much you like that.',
    ],
    margin:
      'I always thought that Hester and I had been alone in the barn that night. This time I looked in the straw, and there were three cups. {Hearth} had brought the tea.',
    hearsay: {
      person: 'signpost',
      text: 'My grandmother prayed to {hearth} whenever the bread wouldn’t rise. I never asked her who that was. But I do it too, and people come to this inn for the bread.',
    },
    notes: {
      oil2: 'People in the valley say good night to {hearth} before they blow the lamp out.',
      plantRune3:
        'Children say that the flame is a picture of {hearth}, and they wave to it at bedtime.',
      bar1: 'The first spoonful out of a new pan goes into the fire, for {hearth}.',
    },
  },
  weather: {
    page: [
      'Good morning. I’m {weather}. It rained on your beans last night, and nowhere else. I was practising.',
      'When I was you, I got wet nearly every day, so I thought that this would be easy to put right. It isn’t. The farmers want rain, the weavers want sunshine, and there’s a boy at the end of the village who asks for snow every day. So I’ve made a rule. Whoever is going out to work can choose. Today that’s you. Tell me what you want to gather, and I’ll see to the sky.',
      'The boy got his snow in the end. It was one small cloud over his own back yard, for ten minutes. He told me it was the best day of his life.',
    ],
    margin:
      'You can also just ask {weather}. But do say please. I didn’t, and it hailed on my hat all the way home.',
    hearsay: {
      person: 'fence',
      text: 'I was grumbling to {weather} about how dry the top field was. I didn’t mean anything by it. Half an hour later it rained on the top field, and it stopped exactly at the fence.',
    },
    notes: {
      cloth4:
        'When there’s a cool breeze over the fields, the people who are harvesting take off their hats to {weather}.',
      log5: 'They keep a chair free for {weather}, and by the end of the evening there’s a puddle on it.',
      oil4: 'It was {weather} who tested it, with a whole night of rain on a single lamp.',
    },
  },
  bones: {
    page: [
      'Hello. I’m {bones}. Put your hand flat on the floor. It used to shake a little whenever a cart went by, and now it doesn’t. That’s because I’m holding it.',
      'When I was you, everything that I’d built was gone the next morning whenever I began the story again. I couldn’t bear it. All those chimneys! So I’ve taken hold of the houses from underneath. You can go back to the first page as often as you like now, and the walls will still be there.',
      'You needn’t worry that it’s too much for me. To me, a tower weighs about as much as a full bucket does to you. Build as many as you want.',
    ],
    margin:
      'I broke two floorboards here. {Bones} mended them the same night, from below, and the nails point upwards. Wear shoes.',
    hearsay: {
      person: 'shelves',
      text: 'I’ve got four hundred pots on that shelf, and it has never even creaked. I put it up myself, and I’m hopeless with a hammer. So I dust the wall underneath it once a week and say thank you to {bones}.',
    },
    notes: {
      woodRune2:
        'When people move into a house, they knock twice on the doorstep to say hello to {bones}.',
      tincture2:
        'Builders brush the first drop onto the lowest beam and ask {bones} to look after the rest.',
      mine1:
        'There’s a third prop further in, and nobody remembers putting it there. The miners say that it’s {bones}.',
    },
  },
  doors: {
    page: [
      'Good morning. I’m {doors}. I went for a walk through all nine valleys today, and when I got back, my tea was still hot.',
      'When I was you, that would have taken me a month. But it’s quite simple. Every door is next to every other door, and nobody notices, because people only use one at a time. I’ve left a few of them open for your familiars, so don’t be surprised if one comes home from the garden with sand on its feet.',
      'You’ll come to places where the path divides, and the book will tell you to choose. You don’t have to. Go both ways. I’ll see to it that you meet yourself again at the other end.',
    ],
    margin:
      'There’s a fourth way out as well. {Doors} showed me. It comes out in the larder, so take a plate.',
    hearsay: {
      person: 'post',
      text: 'It’s nine miles to the last house on my round, and on some days I’m there before I’ve finished my apple. I used to think that I was a fast walker. Then I met {doors} on the road, holding a gate open for me.',
    },
    notes: {
      berry3:
        'These days they end up where they wanted to go anyway, because {doors} moves the path.',
      woodRune4:
        'Some of them have a small door added to it, so that {doors} can find them at sea.',
      plantRune5:
        'Travellers touch it before they open a door in a strange place, and think of {doors}.',
    },
  },
  sleep: {
    page: [
      'Good evening. I’m {sleep}. You’ve slept well since you found the book, haven’t you? I’ve been sitting at the end of your bed.',
      'At night I go from house to house. Hester dreams that her bread is rising, and it makes her laugh in her sleep. When a bad dream comes up the path, I stop it at the gate and ask what it wants. Usually it only wants somebody to listen to it, and then it goes home.',
      'Put a candle on the windowsill when you go to bed. If I sit next to it, one candle lasts as long as two. When I was you, I gave my nights away to help other people. You can keep yours. I’m awake anyway.',
    ],
    margin:
      'I asked {sleep} what became of this night. They’ve kept it for me, and I can have it back when all of this is over.',
    hearsay: {
      person: 'cough',
      text: 'When somebody can’t sleep, I give them hot milk and tell them about {sleep}. It’s the second part that works. I once ran out of milk, and it made no difference.',
    },
    notes: {
      berry2: 'If you want a particular dream, tell {sleep} about it before you close your eyes.',
      cloth3:
        'Shepherds say that when they wake up, the blanket has been tucked in, and that {sleep} does it.',
      plantRune2: 'Parents draw it over a cradle, to show {sleep} where the baby is.',
    },
  },
  name: {
    page: [
      'Hello. I’m {name}. I can hear everybody who asks for help. There are more of them than you’d think, and most of them only want somebody to know about it.',
      'This morning somebody asked, very quietly, whether a person who’d never done any magic could learn it from an old book. That was you. You said it to the wisp, and you thought that nobody else was listening. I said the same thing to the same wisp, when I was you.',
      'The answer is yes. When a seal opens, hold out both hands. I’ll put something in each of them.',
    ],
    margin:
      'When you write your name here, you’ll hear somebody say it back to you. Don’t be frightened. It’s only {name}, saying hello.',
    hearsay: {
      person: 'stars',
      text: 'I asked {name} for a telescope. The next day the pedlar came past with one, and it cost exactly as much as I’d saved up. I asked for a pony as well, but I think that takes longer.',
    },
    notes: {
      bar3: 'On the back of the mirror they scratch whatever they’d like to ask {name}.',
      log3: 'They tie a ribbon to it for each thing that they’ve asked {name}, and take it off again when it comes true.',
      lantern:
        'When somebody has lost their way in the fog and calls out, {name} makes the nearest one burn brighter.',
    },
  },
};

/** What people say about a thing because of the god who looks after it, if that one is in the lodge. */
export function godNote(id: string, gods: DivinityService): string | null {
  const seat = SEAT_IDS.find((each) => GOD_TEXTS[each].notes[id]);
  return seat && gods.has(seat) ? gods.tell(GOD_TEXTS[seat].notes[id]) : null;
}
