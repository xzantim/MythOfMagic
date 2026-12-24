import type { RuinId } from './archaeology.data';
import type { FamilyId } from './game.data';
import type { RitualId } from './rituals.data';
import type { PlaceId } from './wayfaring.data';

/** Something to do for a request, apart from the goods. It counts from when the request comes in. */
export type Need =
  | { kind: 'dig'; ruin?: RuinId; count: number }
  | { kind: 'sweep'; count: number }
  | { kind: 'trip'; place: PlaceId; count: number }
  | { kind: 'ritual'; ritual: RitualId; count: number }
  | { kind: 'wisp'; count: number }
  | { kind: 'improve'; count: number };

/** Which goods someone wants. The best that the player can make decides the tier and the number. */
export type GoodsForm = 'raw' | 'made' | 'potion' | 'rune';
export interface Goods {
  family: FamilyId;
  form: GoodsForm;
}

export type RequestReward = 'leads' | 'candle' | 'familiar';

/** Someone in the valleys who asks the player for help. Each one needs two or three systems. */
export interface ValleyRequest {
  id: string;
  who: string;
  /** What they ask, in their own words. */
  text: string;
  goods: Goods;
  needs: Need[];
  reward: RequestReward;
  /** What they say when it's done. */
  thanks: string;
}

/** How many people can be waiting at once. */
export const MOST_REQUESTS = 3;
/** After one leaves, the next comes in this long. It goes on while the game is closed. */
export const REQUEST_SECONDS = 20 * 60;
/** Someone doesn't come back until this many others have been. */
export const REQUESTS_BETWEEN = 4;

/** The goods are worth this many seconds of the player's work, by form. */
export const GOODS_SECONDS: Record<GoodsForm, number> = {
  raw: 4 * 60,
  made: 2 * 60,
  potion: 2 * 60,
  rune: 2 * 60,
};
/** They never ask for more than this share of what the store can hold. */
export const MOST_OF_STORE = 0.4;

export const REWARD_LEADS = 2;
export const REWARD_CANDLES = 2;
/** The familiar learns as much as in this many seconds of work. */
export const REWARD_LEARNING = 60 * 60;

export const REQUESTS: ValleyRequest[] = [
  {
    id: 'geese',
    who: 'Mrs Ketteridge, who keeps geese',
    text: 'My geese have moved into that old house you’re digging up, and now they’re all wheezing. Could you chase them out while you’re in there, and bring me something green to put in their mash?',
    goods: { family: 'plants', form: 'raw' },
    needs: [{ kind: 'dig', ruin: 'house', count: 2 }],
    reward: 'leads',
    thanks:
      'They’re home, and in a foul temper. One of them had been sitting on this map. I think it’s meant for you.',
  },
  {
    id: 'fence',
    who: 'Tam Orrin, at the hill farm',
    text: 'The wind took my fence and then my gate. I need timber for new ones. And would you send one of your animals to the walled orchard? I think my goat’s in there.',
    goods: { family: 'wood', form: 'raw' },
    needs: [{ kind: 'trip', place: 'orchard', count: 1 }],
    reward: 'familiar',
    thanks:
      'Your little friend brought the goat back by the ear. I’ve shown it how I whistle for the dogs. It picked that up quicker than the dogs did.',
  },
  {
    id: 'lamps',
    who: 'Bettany Croft, the lamplighter',
    text: 'I’ve run out of oil, and the wisps keep sitting in my lamps to be admired. Catch a few of them, please, and I could do with some bars to mend the brackets they’ve bent.',
    goods: { family: 'metals', form: 'made' },
    needs: [{ kind: 'wisp', count: 3 }],
    reward: 'leads',
    thanks:
      'The brackets are straight, and there’s nothing in my lamps but flame. You see a lot from up a ladder at night, so I’ve marked two spots for you where the ground glows.',
  },
  {
    id: 'shelves',
    who: 'Old Mr Pask, who collects pots',
    text: 'I’ve got four hundred pots and nowhere to put them. Bring me planks for shelves. And show me what a dig looks like when nothing gets left behind. The last man I hired put his spade through a jug.',
    goods: { family: 'wood', form: 'made' },
    needs: [{ kind: 'sweep', count: 1 }],
    reward: 'familiar',
    thanks:
      'Beautiful work, not a chip on anything. I’ve been teaching your familiar the names of the glazes. It likes the green ones.',
  },
  {
    id: 'tools',
    who: 'Jory Penhallow, a roofer',
    text: 'I’d like to see how you get your tools so sharp. Improve a few things while I watch, and send someone to the walled orchard for me: I left my good ladder there.',
    goods: { family: 'metals', form: 'raw' },
    needs: [
      { kind: 'improve', count: 5 },
      { kind: 'trip', place: 'orchard', count: 1 },
    ],
    reward: 'leads',
    thanks:
      'So that’s how it’s done. In return, I’ve drawn you what I can see from the church roof. Those two bumps aren’t hills.',
  },
  {
    id: 'well',
    who: 'The Marlow sisters',
    text: 'Our well’s gone dry and we need stone to line a new one. We want to dig in the right place, so could you do a few digs nearby and tell us what’s under there? And take the wisps with you. They keep us up.',
    goods: { family: 'metals', form: 'raw' },
    needs: [
      { kind: 'dig', count: 3 },
      { kind: 'wisp', count: 2 },
    ],
    reward: 'familiar',
    thanks:
      'We’ve got water, and it tastes of pennies. Your familiar helped to dig. It’s much stronger than it looks, isn’t it?',
  },
  {
    id: 'cough',
    who: 'Dr Imrie, who has a long round',
    text: 'Half the valley has the same cough. I need tonics, as many as you can spare, and somebody small to run up to the fallen oak for the moss that grows under it.',
    goods: { family: 'plants', form: 'potion' },
    needs: [{ kind: 'trip', place: 'oak', count: 1 }],
    reward: 'familiar',
    thanks:
      'The coughing has stopped, apart from Mr Pask, who enjoys it. Your familiar came on my round with me. The patients all asked for it by name.',
  },
  {
    id: 'wheel',
    who: 'The new miller',
    text: 'I’ve bought the mill. Nobody told me it was under water. Could you dig there twice and see if the wheel’s still in one piece? I’ll need planks for the floor whatever you find.',
    goods: { family: 'wood', form: 'made' },
    needs: [{ kind: 'dig', ruin: 'mill', count: 2 }],
    reward: 'leads',
    thanks:
      'There’s a wheel, then. That’s more than I had yesterday. The deeds had two more plots marked on them, and I’m not buying anything else, so you can have them.',
  },
  {
    id: 'wedding',
    who: 'Ansel Reed, who is getting married',
    text: 'It’s on Saturday and I’ve only just started. I need cloth for the tables, and somebody to fetch blossom from the whispering hills. It would be lovely to have a couple of wisps there too, if you can catch them.',
    goods: { family: 'plants', form: 'made' },
    needs: [
      { kind: 'trip', place: 'hills', count: 1 },
      { kind: 'wisp', count: 2 },
    ],
    reward: 'candle',
    thanks:
      'Everybody cried, even the wisps, I think. We lit one candle together and we’d like you to have the others.',
  },
  {
    id: 'kiln',
    who: 'Hob Tarrant, a potter',
    text: 'I’ve inherited a kiln that goes out whenever I turn my back. Dig in the kiln field and see how they used to line theirs. And bring me some oil. I’d like one hot meal this week.',
    goods: { family: 'wood', form: 'potion' },
    needs: [{ kind: 'dig', ruin: 'kilns', count: 2 }],
    reward: 'leads',
    thanks:
      'Clay and horsehair, who’d have thought it. I dug my own clay out by the stream and hit two walls. Here’s where.',
  },
  {
    id: 'kettle',
    who: 'The tinker',
    text: 'I’ve left my best kettle in my own ditch and I’m too proud to go and look for it. Send somebody discreet. I’ll want metal to patch it, and I’d like to see you improve a thing or two, professionally speaking.',
    goods: { family: 'metals', form: 'made' },
    needs: [
      { kind: 'trip', place: 'ditch', count: 1 },
      { kind: 'improve', count: 10 },
    ],
    reward: 'familiar',
    thanks:
      'That’s the one. I’ve taught your familiar to solder. Don’t leave it alone with the good spoons.',
  },
  {
    id: 'signpost',
    who: 'Widow Garrick, at the inn',
    text: 'Three carts this month have ended up in my yard by mistake. Dig out the old crossroads for me, so people can read the milestone, and cut some runes for a sign that says THIS IS AN INN.',
    goods: { family: 'wood', form: 'rune' },
    needs: [{ kind: 'dig', ruin: 'milestone', count: 2 }],
    reward: 'candle',
    thanks:
      'Now they come in on purpose, which is worse for the carpets. Have a couple of candles from the best room.',
  },
  {
    id: 'harvest',
    who: 'The whole village of Lower Senn',
    text: 'The barley’s late and the whole village is worried. Could you perform a Harvest where we can all see it? Bring some of your own crop too, so there’s something on the table while we wait, and catch a couple of wisps for the children.',
    goods: { family: 'plants', form: 'raw' },
    needs: [
      { kind: 'ritual', ritual: 'harvest', count: 1 },
      { kind: 'wisp', count: 2 },
    ],
    reward: 'leads',
    thanks:
      'The barley came up overnight, all of it leaning towards your house. The plough turned up two old doorsteps in the far field. Go and have a look.',
  },
  {
    id: 'clock',
    who: 'Piers Lambourne, who mends clocks',
    text: 'The church clock runs an hour slow, and people have got used to it. I’d like to put it right in one night. That takes an Hourglass, some bars for the works, and somebody to fetch the weights out of the drowned quarry.',
    goods: { family: 'metals', form: 'made' },
    needs: [
      { kind: 'ritual', ritual: 'hourglass', count: 1 },
      { kind: 'trip', place: 'quarry', count: 1 },
    ],
    reward: 'familiar',
    thanks:
      'It’s right to the second. Everybody was early for church and blamed me. Your familiar can tell the time now, by the way.',
  },
  {
    id: 'loom',
    who: 'Sorrel Vance, a weaver',
    text: 'I want to weave the way they did in the old hall, and there’s nobody left to ask. Would you dig there, and leave nothing behind? I’ll need cloth to practise on.',
    goods: { family: 'plants', form: 'made' },
    needs: [
      { kind: 'dig', ruin: 'hall', count: 1 },
      { kind: 'sweep', count: 1 },
    ],
    reward: 'candle',
    thanks:
      'You throw the shuttle with the left hand. That’s the whole secret. I was up all night with it, and this is what’s left of my candles.',
  },
  {
    id: 'pedlar',
    who: 'The pedlar',
    text: 'I’m being followed by something very polite. Would you look into it with a Third eye? Then send somebody to my crossroads to say if it’s safe to come back, with a few tinctures in case it isn’t.',
    goods: { family: 'metals', form: 'potion' },
    needs: [
      { kind: 'ritual', ritual: 'thirdEye', count: 1 },
      { kind: 'trip', place: 'crossroads', count: 1 },
    ],
    reward: 'leads',
    thanks:
      'It only wanted to give me back my hat. Take these two maps. I was going to charge you for them.',
  },
  {
    id: 'moon',
    who: 'Isolde Fane, a midwife',
    text: 'There are three babies due and they all want to come at the full moon. Could you perform a Moonwell, so they needn’t wait for it? I’ll need tonics for the mothers too, and somebody to catch the wisps that keep getting into the cradles.',
    goods: { family: 'plants', form: 'potion' },
    needs: [
      { kind: 'ritual', ritual: 'moonwell', count: 1 },
      { kind: 'wisp', count: 3 },
    ],
    reward: 'candle',
    thanks:
      'Two girls and a boy, all of them loud. We kept one candle going the whole night and never needed the rest.',
  },
  {
    id: 'market',
    who: 'A trader from the night market',
    text: 'I sold a customer the wrong shadow and she wants a refund. Send somebody to the market with my apologies. She’ll take runes instead of money. And dig somewhere, anywhere, twice. I need fresh dark.',
    goods: { family: 'plants', form: 'rune' },
    needs: [
      { kind: 'trip', place: 'market', count: 1 },
      { kind: 'dig', count: 2 },
    ],
    reward: 'candle',
    thanks:
      'She’s delighted with the runes, and the new shadow fits. These candles are from under the counter. They’re ordinary ones, but I had to say that.',
  },
  {
    id: 'cistern',
    who: 'The water board, both of them',
    text: 'We’re responsible for the black cistern, and neither of us will go down there. Please dig there twice, look round with a Third eye, and tell us it’s fine. We’ll also need bars for a new grating, a strong one.',
    goods: { family: 'metals', form: 'made' },
    needs: [
      { kind: 'dig', ruin: 'cistern', count: 2 },
      { kind: 'ritual', ritual: 'thirdEye', count: 1 },
    ],
    reward: 'leads',
    thanks:
      'We’ve written “fine” in the book and locked the grating twice. You can have the old plans of the pipes. Two of those rooms aren’t on any other map.',
  },
  {
    id: 'stars',
    who: 'Edda Quill, who is nine',
    text: 'I’m going to be an astronomer. My mum says I can’t go to the sunken observatory, so can you go, and tell me what’s there? Please can I have some runes with stars on, and can you catch two wisps so I can see them close up?',
    goods: { family: 'metals', form: 'rune' },
    needs: [
      { kind: 'dig', ruin: 'observatory', count: 2 },
      { kind: 'wisp', count: 2 },
    ],
    reward: 'familiar',
    thanks:
      'Thank you!!! I taught your familiar all the planets. It knows them better than my brother.',
  },
];
