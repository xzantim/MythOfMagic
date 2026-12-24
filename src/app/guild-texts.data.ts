import type { GuildId } from './guilds.data';
import type { QuestText } from './quest-texts.data';

/** What a guild says before the player joins, and in each part of its quest line. */
export interface GuildText {
  invitation: string;
  parts: QuestText[];
}

/**
 * The words of the guilds, with the parts in the same order as in guilds.data.ts. Each ask must
 * mention everything that its part needs. Only guild-hall.ts imports this, so the browser fetches it
 * the first time that the player opens the guilds.
 *
 * Whoever performed the Waking first practised in five places, and each guild finds one of those.
 */
export const GUILD_TEXTS: Record<GuildId, GuildText> = {
  farmers: {
    invitation: 'We’ve got one field nobody can grow anything in, and I’m sick of looking at it.',
    parts: [
      {
        ask: 'The Long Field hasn’t grown a thing since my grandmother’s time, and this year we’re sowing it anyway. Go out foraging and learn what likes it round here. And buy yourself ten upgrades or buildings. I don’t let anyone near my field until their own place is in order.',
        thanks:
          'You’ve got soil under your nails, which is more than I can say for the last one who joined. We sowed it this morning. Nothing yet, but it’s only been an hour.',
      },
      {
        ask: 'The birds have found the seed. If they had a hedge full of good things to eat, they’d leave my field alone. Bring me some of what grows next to the plants you pick, the berries and so on. And keep foraging, so we know where to find more.',
        thanks:
          'They moved into the hedge before we’d finished planting it. And there’s a green shoot in the Long Field. Just one. I’ve put a fence round it.',
      },
      {
        ask: 'The cows got in and ate the shoot. Now they stand along the edge of the field in a row and look at it, and they won’t come in for milking. Brew some tonic, in case they’re ill. And read up on Green thumb, because I’d like to know what that shoot was.',
        thanks:
          'They’re not ill. They gave twice as much milk this morning, and the tonic’s done my knees good as well. Whatever that shoot was, I want a whole field of it.',
      },
      {
        ask: 'I’ve got a whole field of it. It came up overnight, and we’ve nothing to put it in. I need cloth for sacks, as much as you can weave. And make one of your stores bigger, would you? Ours are full already.',
        thanks:
          'Four hundred sacks, and we’ve filled every one. It’s still growing. My brother’s keeping some of it in the bath.',
      },
      {
        ask: 'It’s rained for nine days, everywhere except on the Long Field. The rain stops at the wall. Do some foraging out in the wet, and if anything odd happens while you’re working, deal with it and tell me. Make some mana for me too. I pour it on the soil, and it’s gone before it lands.',
        thanks:
          'So it’s only our field. My grandmother used to say that somebody drew a big circle there once and walked off before it was finished. I thought she was pulling my leg.',
      },
      {
        ask: 'It’s ripe, and we’re bringing it in tomorrow. Everybody’s coming. Forage all you can for the supper, brew enough tonic for fifty sore backs, and bring me a good load of your best plants for the table.',
        thanks:
          'That’s the last cart in. With the field bare again, we could all see the circle, as plain as a plate, and our furrows had closed it. There’ll always be a chair for you in my kitchen. I don’t say that to mages as a rule.',
      },
    ],
  },
  builders: {
    invitation: 'We’re building a bridge. It’s the fifth one, so we’ve had practice.',
    parts: [
      {
        ask: 'It’s going over the Senn. The other four fell down, always in the middle and always at night. Make me some planks to start with. And buy ten upgrades or buildings for your own place, so I can see how you go about things.',
        thanks:
          'Straight planks, and you measured them first. You’d be surprised how rare that is. Some of my best people measure with their feet.',
      },
      {
        ask: 'The old piers are no good, so we’re starting again from the riverbed. Do some mining, to get a feel for what the ground’s like down there. Then bring me stone, the kind you find next to the ore.',
        thanks:
          'They’re in, and they’re level. We found a flat rock at the bottom with a line of chalk on it. It’s been under water for a few hundred years, and the chalk won’t rub off.',
      },
      {
        ask: 'We had wooden scaffolding, and it floated away, so this time it’s metal. Smelt some bars for me. And make one of your stores bigger. I need somewhere dry to keep everything, and I’ve already told people it’ll be at yours.',
        thanks:
          'It’s up, and it hasn’t moved all week. I stood on the top and jumped. The apprentices have asked me not to do that again.',
      },
      {
        ask: 'We’re halfway across, which is where the others stopped. I need planks for the deck, a lot of them. And empower one of your upgrades or buildings while I watch. The middle won’t take any more weight, so I want to see how you make a thing stronger without making it bigger.',
        thanks:
          'We did what you did, but to the middle of a bridge. It held all night. I know that because I slept on it.',
      },
      {
        ask: 'It’s standing, so now I go round and write down what’s wrong with it. I’m at sixty-one. Improve the things you wear eight times, to get your eye in. And weave me some cloth for awnings. I’ve been told a bridge doesn’t need awnings.',
        thanks:
          'That’s fifty-nine put right. The other two are the awnings, and they’re staying. It rained on the mayor yesterday, and now the mayor likes them too.',
      },
      {
        ask: 'We open on Saturday, and there are no railings. Make planks for the stands and smelt bars for the posts. Then bring me enough finished bars to do both sides. After that you can put your feet up. I can’t, I’ve got a house to finish.',
        thanks:
          'Six hundred people walked over it, and it didn’t even creak. The water was low, so I looked down. That chalk line goes right round under all the piers, in a circle. I don’t know whose it is, but it’s holding my bridge up. You can call yourself a builder anywhere on this river.',
      },
    ],
  },
  rangers: {
    invitation: 'There are six white stones on our boundary, and somebody keeps moving them.',
    parts: [
      {
        ask: 'They’re in a different place every morning. It’s never far, about a yard. I’m going to watch them, so I need you to chop some wood for a fire. Catch a wandering wisp for me as well. It’s a softer light, and I don’t want to frighten anyone off.',
        thanks:
          'Nobody came. I looked away to put a log on, and when I looked back they’d moved. I don’t think anybody’s moving them. I think they walk.',
      },
      {
        ask: 'I’ve been round the boundary twice, and I can’t work out where they’re going. Send a familiar on a trip, and when it gets home, have a look at what’s in its fur. And chop some more wood in the meantime. It’s cold out here.',
        thanks:
          'White dust, and burrs that only grow on the far side. So it’s been all the way round, and in half the time it takes me.',
      },
      {
        ask: 'Something in the woods has started tidying up after me. This morning my fire was already laid. If anything happens while you’re out working, be kind to it. And bring me some of the good timber, the sort you find next to the logs. I’m building a hide.',
        thanks:
          'I sat in the hide all day. When I came out, there was a second hide next to it, and a better one. I’ve left a note to say thank you.',
      },
      {
        ask: 'I’m taking the long way round, to look at the stones from the other side. Send a familiar on another trip, and I’ll look out for it. And do some foraging for me, would you? I’ve only packed cheese.',
        thanks:
          'Your familiar found me before I found it. It’s strange over there. You can see that the six stones aren’t in a line at all. They’re in a ring, with a gap in it.',
      },
      {
        ask: 'Tonight I’m staying up with them. Catch me two wandering wisps, and bring me enough logs to last until morning. If I’m asleep when you get here, don’t tell the others.',
        thanks:
          'I wasn’t asleep. At about three they all shuffled along together, the way people do on a bench when somebody else wants to sit down. They’re waiting for a seventh.',
      },
      {
        ask: 'I know where it is, and it’s under three hundred years of brambles. Chop all you can, because we’ll have to cut our way in. And get plenty of practice at foraging and woodcutting before we go. Some of those paths only want you to think they’re paths.',
        thanks:
          'We rolled it into the gap this morning, and none of them has moved since. The grass inside the ring is warm. Come and walk with us whenever you like. You’re quieter than most, and you bring your own logs.',
      },
    ],
  },
  mages: {
    invitation: 'I have a candle that won’t burn down, and nobody here can tell me why.',
    parts: [
      {
        ask: 'I took it off a first-year in October. It’s only a stub, and it’s been burning on my desk ever since without getting any shorter. Refine some essence from plants, so I can test it. And make plenty of mana, please. The test uses a lot.',
        thanks:
          'It’s failed every test I know. I’ve put a glass over it. It’s still burning, and that’s another thing it shouldn’t be able to do.',
      },
      {
        ask: 'The first-years want to know how it works, and I’d rather they started with something simpler. Enchant an item for them, twice, and go slowly. And refine some essence from metal. I had a jar of it, but they’ve used it all on each other.',
        thanks:
          'Nobody cried, and only one of the desks is floating. That’s our best lesson this year. They’ve asked if you could take all of them.',
      },
      {
        ask: 'I’d like to see the stub by another light. Perform the Moonwell ritual, and leave the curtains open. And carve me some runes from plants. There’s tiny writing in the wax, and I want something to compare it with.',
        thanks:
          'It’s a sentence, and it goes all the way round the candle. The end joins up with the beginning, so I can’t tell where to start reading.',
      },
      {
        ask: 'I’ve told my class that spelling matters, and they don’t believe me. Write a word on one of your items, so they can see what happens when it’s right. And bring me some essence of wood. I’ll show them what happens when it’s wrong.',
        thanks:
          'The ceiling can be mended. They believe me now, and one of them has worked out where the sentence starts. It says: “Light the next one from me.”',
      },
      {
        ask: 'There’s a room at the top of the tower where nobody’s allowed to talk, and the stub burns brighter in there. I need an hour alone with it, and I’ve got ten minutes before my next class. So perform the Hourglass ritual for me, please. And refine some essence from wood, for the lamps on the stairs.',
        thanks:
          'There’s a circle on the floor up there. I’ve been walking over it for thirty years. It has a burnt spot for every candle but one.',
      },
      {
        ask: 'So we’re making the last candle. Refine essence from plants to go in the wax, and carve runes from metal for the holder. Then make more mana than you think we need. I’ve asked the first-years to stand well back.',
        thanks:
          'It lit the new one and went out, just like that. They didn’t stand back at all. They stood round it in a ring and held hands, and nobody had told them to. You’re welcome here at any hour. Do use the door, though.',
      },
    ],
  },
  scholars: {
    invitation:
      'You’re standing in my light. But since you’re here, do you know how to hold a trowel?',
    parts: [
      {
        ask: 'Show me, then. Finish three digs, anywhere you like, and I’ll see what you’ve missed. And do some foraging on the way back, would you? We’ve had nothing but biscuits since Tuesday.',
        thanks:
          'You missed a spoon. Everybody misses the spoon. Otherwise, very tidy. That was the first hot meal I’ve had in this trench.',
      },
      {
        ask: 'There’s a reading list. There’s always a reading list. Complete a rank of research, in any subject, and then finish three more digs and see if it’s helped.',
        thanks:
          'It has, hasn’t it? I’ve got forty years of reading in my head, and most of it is about drains. You can tell a lot about people from their drains.',
      },
      {
        ask: 'Somebody’s been taking the labels off my finds, and I think it’s Dr Pell. Bring me cloth, so I can make new ones. And finish three digs, so I’ve got something to put them on.',
        thanks: 'It wasn’t Pell. It was a jackdaw. I haven’t apologised to either of them.',
      },
      {
        ask: 'Pell says that whoever performed the Waking first got it right the first time. I say nobody does. Complete two ranks of research, and carve some runes from wood that I can check my notes against. I want to be quite sure before I’m rude to him in print.',
        thanks:
          'I’m quite sure. There’s chalk under the chalk in the first workshop, and that means corrections. Somebody practised. I’d love to know where.',
      },
      {
        ask: 'There’s a page missing from the notes, and I know which layer it’s in. Find everything in one dig, down to the last crumb, so we can be certain we haven’t stepped over it. And bring me some runes carved from wood. The page will be in that alphabet.',
        thanks:
          'Got it. It’s a list of places to practise: a field, a riverbed, a wood and the top of a tower. The fifth one only says “where nobody will look”.',
      },
      {
        ask: 'I’m giving my talk on Friday, and Pell will be in the front row. Finish five more digs, so that I’ve got my evidence. Carve me some runes from plants to hand round. And complete another rank of research, because he’ll be asking you questions too.',
        thanks:
          'He stood up, opened his mouth and sat down again. Afterwards he asked where the fifth circle was, and I showed him. It’s under my trench. I’ve had my chair on it since spring. You’re in the footnotes, by the way. People do read those.',
      },
    ],
  },
};
