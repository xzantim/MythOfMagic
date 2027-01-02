import type { QuestText } from './quest-texts.data';

/** The words of every errand, by its id. Only quest-board.ts imports this, as with the quests. */
export const ERRAND_TEXTS: Record<string, QuestText> = {
  'errand.geese1': {
    ask: 'My geese are nesting, and they’re fussy about what goes in with the straw. They only like the old-fashioned plants. Could you spare a few?',
    thanks: 'They’ve pulled it all out and put it back their own way. That means they like it.',
  },
  'errand.fence1': {
    ask: 'There’s a gap by the gate. It doesn’t need good wood, because the goat will eat it anyway.',
    thanks: 'That’ll hold until she notices it. Thank you.',
  },
  'errand.lamps1': {
    ask: 'Lamp number nine has a loose foot. Any ordinary metal will do, as long as it’s heavy.',
    thanks: 'It doesn’t wobble any more. I’ve stood under it for a while, just to be sure.',
  },
  'errand.shelves1': {
    ask: 'I’ve run out of shelf again. It’s only for pots, so please don’t give me anything fancy.',
    thanks: 'It’s full already. I may have to ask you again.',
  },
  'errand.tools1': {
    ask: 'I’ve got a small hole in a barn roof to close before it rains. Older timber’s better for that. It’s done all its bending.',
    thanks: 'All dry, and the owls didn’t even wake up.',
  },
  'errand.well1': {
    ask: 'The handle’s come off our bucket. We’ve each told the other not to pull so hard. Have you got some plain metal?',
    thanks: 'It’s back on. We’ve agreed that it was the bucket’s fault.',
  },
  'errand.cough1': {
    ask: 'I’m nearly out of the simple things that I carry in my bag. People trust them, because their grandmothers used them.',
    thanks: 'That’s my bag full again. You’d be surprised how often the simple things are enough.',
  },
  'errand.wheel1': {
    ask: 'Something in the mill rattles at night. I think it only wants a wedge, so any old wood would do.',
    thanks: 'It’s stopped. Now I can hear the mice.',
  },
  'errand.kiln1': {
    ask: 'I’m after a bit of common stone to grind up for a glaze. The rare sort comes out brown. So does this, but it’s cheaper.',
    thanks: 'It came out green! I’ve no idea why, and I’ll never manage it again.',
  },
  'errand.kettle1': {
    ask: 'I’ve a kettle with a hole in it, and nothing to mend it with that isn’t worth more than the kettle.',
    thanks: 'Good as new. Well, good as old. It was never much of a kettle.',
  },
  'errand.signpost1': {
    ask: 'There are twelve at the inn tonight, and I’d planned soup for six. They won’t mind what goes in it, if it’s hot.',
    thanks: 'They asked what was in it. I said it was a family secret.',
  },
  'errand.clock1': {
    ask: 'I need some plain cloth to polish cogs with. The fine sort leaves fluff, and then the clock sneezes.',
    thanks: 'Everything shines, and it’s only four minutes fast.',
  },
  'errand.loom1': {
    ask: 'I’m teaching my nephew to sew. Would you let me have some cloth that nobody will miss?',
    thanks: 'He’s made a hat, or a bag. We’re both very proud of it.',
  },
  'errand.moon1': {
    ask: 'I was up all night with a family whose cot has one short leg. A bit of ordinary board would put it right.',
    thanks:
      'It stands straight now, and everybody in that house is asleep. The good sort of asleep.',
  },
  'errand.cistern1': {
    ask: 'We need some stone for a small repair. It’s form 12. There’s no form for a good stone, only for stone.',
    thanks: 'Thank you. We’ve both signed it, and one of us has signed it twice.',
  },
  'errand.stars1': {
    ask: 'I’m building a den and it’s secret, so don’t tell anyone. It’s behind the school. I need wood but it doesn’t have to be nice.',
    thanks:
      'It’s the best den in the valley. You can come in if you know the password. It’s “password”.',
  },
  'errand.post1': {
    ask: 'My bag’s got a hole in it, and I’ve been losing postcards since the bridge. Any cloth will do to patch it.',
    thanks: 'Nothing’s fallen out all day. And I found most of the postcards on the way back.',
  },
  'errand.books1': {
    ask: 'The poetry keeps falling over. I’m looking for something heavy to hold it up, and it needn’t be pretty.',
    thanks: 'The poems are standing up straight. They look quite different like that.',
  },
};
