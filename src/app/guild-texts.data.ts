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
    invitation: 'We’ve got one field where nothing ever grows, and I want to change that.',
    parts: [
      {
        ask: 'Nothing has grown in the Long Field since my grandmother’s time, but this year we’re sowing it anyway. Go out foraging and find out which plants do well round here. And buy ten upgrades or buildings. I don’t let anyone near my field until their own place is in order.',
        thanks:
          'You’ve got soil under your nails, so I know you’ve really been out there. We sowed the field this morning. Now we’ll have to wait.',
      },
      {
        ask: 'The birds are eating the seed. If they had a hedge full of better things to eat, they’d leave my field alone. Bring me some of what grows next to the plants you pick, the berries and so on. And keep foraging, so we know where to find more.',
        thanks:
          'The birds moved into the hedge before we’d finished planting it. And there’s a green shoot in the Long Field! It’s only one, but it’s the first in sixty years. I’ve put a fence round it.',
      },
      {
        ask: 'The cows got in and ate the green shoot, and now they won’t come in for milking. Brew some tonic, in case they’re ill. And read up on Green thumb, because I’d like to know what that plant was.',
        thanks:
          'They aren’t ill at all. They gave twice as much milk this morning. Whatever that plant was, I want a whole field of it.',
      },
      {
        ask: 'Now I’ve got a whole field of it. It came up overnight, and we have nothing to put it in. I need cloth for sacks, as much as you can weave. And make one of your stores bigger, would you? Ours are full already.',
        thanks:
          'You wove enough for four hundred sacks, and we’ve filled every one. We’ve put the rest in your store and in my brother’s bath.',
      },
      {
        ask: 'It’s rained everywhere for nine days, except on the Long Field. The rain stops at the wall. Do some foraging out in the wet, and if anything odd happens while you’re working, deal with it and tell me. Make some mana for me too. I want to pour it on the soil and see where it goes.',
        thanks:
          'So it’s only our field, and the soil drinks up the mana as fast as I can pour it. My grandmother used to say that somebody drew a great magic circle there and never finished it. I always thought she’d made it up.',
      },
      {
        ask: 'The field is ripe, and we’re bringing it in tomorrow. The whole village is coming to help. Forage all you can for the supper, brew enough tonic for fifty sore backs, and bring me a good load of your best plants for the table.',
        thanks:
          'That was the last cart. Now that the field is bare, we can all see the circle in the ground. There was a gap in it, and our ploughing has closed it. That’s why things grow there again. You’re one of us now, and there’ll always be a chair for you in my kitchen.',
      },
    ],
  },
  builders: {
    invitation: 'We’re building a bridge. The last four all fell down.',
    parts: [
      {
        ask: 'It’s going over the River Senn. The other four bridges fell down in the middle, always at night, and nobody knows why. Make me some planks to start with. And buy ten upgrades or buildings for your own place, so I can see how you work.',
        thanks:
          'They’re straight, and they’re all the same length. You measured them first, and I like that. We can start.',
      },
      {
        ask: 'The old piers have crumbled, so we’re starting again from the riverbed. Do some mining, and find out what the ground’s like down there. Then bring me stone, the kind you find next to the ore.',
        thanks:
          'The new piers are in. We found a flat rock at the bottom of the river, with a line of chalk on it. It’s been under water for hundreds of years, and it still won’t rub off. I think it’s magic.',
      },
      {
        ask: 'Our wooden scaffolding floated away, so this time we’re making it out of metal. Smelt some bars for me. And make one of your stores bigger, because I need somewhere dry to keep everything.',
        thanks:
          'The scaffolding is up, and it hasn’t moved all week. I jumped up and down on the top of it to make sure.',
      },
      {
        ask: 'We’re halfway across, and that’s where all the others broke. I need a lot of planks for the deck. And empower one of your upgrades or buildings while I watch. The middle can’t carry any more weight, so I want to see how you make something stronger without making it heavier.',
        thanks:
          'We used your magic on the middle of the bridge, and it held all night. I know that because I slept on it.',
      },
      {
        ask: 'The bridge is standing, so now I’m checking every part of it. I’ve found sixty-one things to put right. Improve the things you wear eight times, so you know what to look for. And weave me some cloth for awnings. If it rains, people can stand under them.',
        thanks:
          'That’s all sixty-one put right, and the awnings are up. The mayor told me that a bridge doesn’t need awnings. Yesterday it rained, and he stood under one for an hour.',
      },
      {
        ask: 'We open on Saturday, and there are no railings yet. Make planks for the stands and smelt bars for the posts. Then bring me enough finished bars to do both sides. After that you can have a rest.',
        thanks:
          'Six hundred people walked over it, and it didn’t even creak. The water was low, so I looked down. That line of chalk is part of a great magic circle, and it goes right round all our piers. Your magic must have woken it up, because now it’s holding up my bridge. You’re a builder, and I’ll tell that to anyone who asks.',
      },
    ],
  },
  rangers: {
    invitation: 'There are six white stones on our boundary, and every night they move.',
    parts: [
      {
        ask: 'They’re about a yard away from where they were the day before. I’m going to stay up and see who does it, so I need you to chop some wood for a fire. Catch a wandering wisp for me as well. It gives a softer light, and I don’t want to frighten anybody away.',
        thanks:
          'Nobody came. I looked away to put a log on the fire, and when I looked back, the stones had moved. So nobody is moving them. They walk by themselves.',
      },
      {
        ask: 'I’ve been round the whole boundary twice, and I can’t work out where the stones are going. Send a familiar on a trip, and when it gets home, have a look at what’s in its fur. And chop some more wood in the meantime. It’s cold out here.',
        thanks:
          'There’s white dust in its fur from the stones, and burrs that only grow on the far side of the wood. So the stones are walking all the way round.',
      },
      {
        ask: 'Something in the woods has started to help me. This morning my fire had already been lit. If anything happens while you’re out working, be kind to it. And bring me some of the good timber, the sort you find next to the logs. I’m building a hide, so I can watch the stones without being seen.',
        thanks:
          'I sat in the hide all day and didn’t see anybody. When I came out, somebody had built a second hide next to it, and it’s better than mine. I’ve left a note to say thank you.',
      },
      {
        ask: 'I’m going the long way round, to look at the stones from the other side. Send a familiar on another trip, so it can bring me your news. And do some foraging for me, would you? I’ve only packed cheese.',
        thanks:
          'Your familiar found me. From over here, you can see that the six stones aren’t a boundary at all. They’re a ring, and there’s a gap in it.',
      },
      {
        ask: 'Tonight I’m staying up to see what the stones do about that gap. Catch me two wandering wisps, and bring me enough logs to last until morning. I’ll try not to fall asleep.',
        thanks:
          'I stayed awake. At about three o’clock, all six of them moved a little closer together, and the gap got wider. They’re making room for another stone. There must be a seventh.',
      },
      {
        ask: 'I know where the seventh stone is. It’s under three hundred years of brambles. Chop all you can, because we’ll have to cut our way in. And get plenty of practice at foraging and woodcutting before we go. It’s easy to get lost in there.',
        thanks:
          'We rolled the seventh stone into the gap this morning, and none of them has moved since. It’s a magic circle, and it’s finished. The grass inside it is warm. You’re a ranger now, so come and walk with us whenever you like.',
      },
    ],
  },
  mages: {
    invitation: 'I have a candle that never burns down, and I want to know why.',
    parts: [
      {
        ask: 'I took it away from a first-year in October. It’s only a stub, and it’s been burning on my desk ever since without getting any shorter. Refine some essence from plants, so I can test it. And make plenty of mana, please. The test uses a lot.',
        thanks:
          'I’ve tried everything I know. I even put a glass over it, and it went on burning without any air. Somebody must have put a very strong spell on it.',
      },
      {
        ask: 'The first-years want to know how the candle works, and I’d rather they started with something simpler. Enchant an item for them, twice, and go slowly. And refine some essence from metal, because they’ve used up all of mine.',
        thanks:
          'That was our best lesson this year. Only one of the desks is floating, and the class has asked if you’ll come again.',
      },
      {
        ask: 'I’d like to see the candle by moonlight. Perform the Moonwell ritual, and leave the curtains open. And carve me some runes from plants. There’s tiny writing in the wax, and I want something to compare it with.',
        thanks:
          'It’s a sentence, and it goes all the way round the candle. I can read the words now, but I can’t tell where it starts.',
      },
      {
        ask: 'I’ve told my class that spelling matters in magic, and they don’t believe me. Write a word on one of your items, so they can see what happens when it’s right. And bring me some essence of wood. I’ll show them what happens when it’s wrong.',
        thanks:
          'We’ll have to mend the ceiling, but they believe me now. And one of them has worked out where the sentence on the candle starts. It says: “Light the next one from me.”',
      },
      {
        ask: 'There’s a room at the top of the tower where nobody’s allowed to talk, and the candle burns brighter in there. I need an hour to find out why, and my next class starts in ten minutes. So perform the Hourglass ritual for me, please. And refine some essence from wood, for the lamps on the stairs.',
        thanks:
          'There’s a great magic circle on the floor up there, under the old wax. I’ve been walking over it for thirty years. A candle has stood in every place on it but one.',
      },
      {
        ask: 'So we need one more candle for the circle. Refine essence from plants to go in the wax, and carve runes from metal for the holder. Then make plenty of mana, more than you think we need. The first-years are all coming to watch.',
        thanks:
          'We lit the new candle from the old one, and then the old one went out at last. The circle is finished. Nobody had told the first-years what to do, but they all stood round it and held hands. You’re one of us now, and you’re welcome here at any hour.',
      },
    ],
  },
  scholars: {
    invitation:
      'You’re standing in my light. But since you’re here, do you know how to use a trowel?',
    parts: [
      {
        ask: 'Show me, then. Finish three digs, anywhere you like, and I’ll see what you’ve missed. And do some foraging on the way back, would you? We’ve had nothing to eat but biscuits since Tuesday.',
        thanks:
          'You missed a spoon, but everybody does that at first. Otherwise it was very tidy work. And that was the first hot meal I’ve had in this trench.',
      },
      {
        ask: 'Now you need to read about it. Complete a rank of research, in any subject, and then finish three more digs and see if it’s helped.',
        thanks:
          'It has helped, hasn’t it? You’re getting much faster. I’ve been doing this for forty years, and I still read every evening.',
      },
      {
        ask: 'Somebody’s been taking the labels off my finds, and I think it’s Dr Pell, who disagrees with everything I write. Bring me cloth, so I can make new ones. And finish three digs, so I’ve got something to put them on.',
        thanks:
          'It wasn’t Pell. A jackdaw took them to line its nest. I’ll have to apologise to Pell.',
      },
      {
        ask: 'Pell says that whoever performed the Waking first got it right the first time. I say that nobody could. Complete two ranks of research, and carve some runes from wood that I can check my notes against. I want to be quite sure before I print it.',
        thanks:
          'Now I’m sure. I’ve got a piece of slate here that’s older than all the ruins, and there’s old chalk under the new chalk. Somebody practised on it and corrected their mistakes. I’d love to know where else they practised.',
      },
      {
        ask: 'There’s a page missing from the first maker’s notes, and I know which layer it’s in. Find everything in one dig, so we can be certain we haven’t missed it. And bring me some runes carved from wood. The page will be in that alphabet.',
        thanks:
          'We’ve got the page! It’s a list of places where they practised: a field, a riverbed, a wood and the top of a tower. For the fifth one it only says “where nobody will look”.',
      },
      {
        ask: 'I’m giving my talk on Friday, and Pell will be there. Finish five more digs, so I’ve got my evidence. Carve me some runes from plants to hand round. And complete another rank of research, because Pell will be asking you questions too.',
        thanks:
          'Pell listened to the whole talk, and then agreed with me. That’s never happened before. And we’ve found the fifth circle. It’s under my own trench, and I’ve been sitting on it since spring. I’ve put your name in the book, because I couldn’t have done it without you.',
      },
    ],
  },
};
