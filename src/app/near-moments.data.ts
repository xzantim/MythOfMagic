import type { FamiliarId } from './familiars.data';
import type { Moment } from './moments.data';

/** Things that a familiar does while it travels with the player, whatever the work is. */
export const COMPANION_MOMENTS: Moment[] = [
  {
    id: 'with.hedgehog',
    familiar: 'hedgehog',
    title: 'Stuck to the hedgehog',
    text: 'The hedgehog has rolled across your work, and half of it is stuck to its spines.',
    choices: [
      {
        name: 'Pick it clean',
        reward: 'goods',
        text: 'It takes a while to pick everything off, and there’s more than you’d expected. The hedgehog falls asleep in the middle of it.',
      },
      {
        name: 'Let it carry the lot',
        reward: 'learn',
        text: 'It carries everything home for you on its back, without dropping any of it.',
      },
    ],
  },
  {
    id: 'with.squirrel',
    familiar: 'squirrel',
    title: 'The squirrel’s hiding place',
    text: 'The squirrel is digging a hole in the corner. When it sees you, it stops and tries to look as if nothing had happened.',
    choices: [
      {
        name: 'Look in the hole',
        reward: 'luck',
        text: 'It’s been hiding a little of everything that you’ve gathered, and all of it is still here.',
        badLuck: 'There’s only one acorn in it, and the squirrel is offended.',
      },
      {
        name: 'Help it dig',
        reward: 'learn',
        text: 'The two of you dig a good deep hole, and the squirrel gets better at it.',
      },
    ],
  },
  {
    id: 'with.bat',
    familiar: 'bat',
    title: 'The bat hears something',
    text: 'The bat keeps flying down to the same patch of ground. It can hear that there’s a hollow space underneath.',
    choices: [
      {
        name: 'Mark the place',
        reward: 'lead',
        text: 'You stamp on the ground and hear an echo. You’ll come back here to dig.',
      },
      {
        name: 'Let it try again',
        reward: 'learn',
        text: 'It finds the same spot four more times, a little faster each time.',
      },
    ],
  },
  {
    id: 'with.salamander',
    familiar: 'salamander',
    title: 'The salamander is cold',
    text: 'The salamander has climbed into your lamp to get warm, and now it’s too dark to see your work.',
    choices: [
      {
        name: 'Work in the dark',
        reward: 'xp',
        text: 'You find that your hands know what to do, even when you can’t see them.',
      },
      {
        name: 'Build it a fire',
        reward: 'mana',
        text: 'It walks straight into the middle of the fire and lies down. The flames turn blue, and mana rises from them.',
      },
    ],
  },
  {
    id: 'with.spider',
    familiar: 'spider',
    title: 'A web across the door',
    text: 'The spider has started to spin a web across your doorway.',
    choices: [
      {
        name: 'Use the window',
        reward: 'learn',
        text: 'You leave it in peace. By evening the web is finished, and it’s the best one that the spider has ever made.',
      },
      {
        name: 'Ask for the thread',
        reward: 'goods',
        text: 'The spider winds it up for you. It’s very strong, and you can carry a much bigger bundle with it.',
      },
    ],
  },
  {
    id: 'with.moth',
    familiar: 'moth',
    title: 'The moth won’t settle',
    text: 'The lantern moth keeps flying in circles over something shiny on the ground.',
    choices: [
      {
        name: 'Pick it up',
        reward: 'rare',
        text: 'It’s something rare, and there’s more of it in the grass.',
      },
      {
        name: 'Light a lamp for it',
        reward: 'mana',
        text: 'Three wisps are drawn to the lamp as well, and they give off mana while they dance with the moth.',
      },
    ],
  },
  {
    id: 'with.cat',
    familiar: 'cat',
    title: 'The cat is on your notes',
    text: 'The inkwell cat is lying on your notes, with one paw on the very line that you need.',
    choices: [
      {
        name: 'Work it out yourself',
        reward: 'xp',
        text: 'You have to think it through again from the beginning, and this time you really understand it.',
      },
      {
        name: 'Wait for it to move',
        reward: 'learn',
        text: 'It takes an hour. Then the cat gets up, and it has left a neat row of paw prints beside the most important lines.',
      },
    ],
  },
  {
    id: 'with.stag',
    familiar: 'stag',
    title: 'The stag has stopped',
    text: 'The moonlit stag has stopped where the path divides. It’s looking down the way that you never take.',
    choices: [
      {
        name: 'Follow it',
        reward: 'lead',
        text: 'It leads you to a row of stones that’s far too straight to be natural. You mark them on your map.',
      },
      {
        name: 'Take the usual way',
        reward: 'goods',
        text: 'The stag comes along after a moment. You get home early, and there’s time to fetch another load.',
      },
    ],
  },
  {
    id: 'with.owl',
    familiar: 'owl',
    title: 'The owl finds a mistake',
    text: 'The reading owl has gone through your notes from this morning. It pulls out one page and drops it in front of you.',
    choices: [
      {
        name: 'Write it again',
        reward: 'xp',
        text: 'There was a mistake in it. The new version is shorter, and it’s right.',
      },
      {
        name: 'Read it aloud to the owl',
        reward: 'learn',
        text: 'It hoots whenever you read out a mistake, and it’s learning to find them faster.',
      },
    ],
  },
  {
    id: 'with.dragon',
    familiar: 'dragon',
    title: 'The dragon has a hoard',
    text: 'The small dragon is asleep on a pile of your things. The pile is bigger than it was yesterday.',
    choices: [
      {
        name: 'Take some back',
        reward: 'rare',
        text: 'You pull a few pieces out from under its tail. Some of them are much rarer than anything you’ve lost.',
      },
      {
        name: 'Add something to it',
        reward: 'learn',
        text: 'You give it a brass button. It carries the button about all day, and it’s very proud of it.',
      },
    ],
  },
  {
    id: 'with.snake',
    familiar: 'snake',
    title: 'The snake on the desk',
    text: 'You can’t see the glass snake, but it must be on your desk, because your cup has just moved by itself.',
    choices: [
      {
        name: 'Look through it',
        reward: 'xp',
        text: 'It works like a magnifying glass. You notice a crack in your work that you’d have missed.',
      },
      {
        name: 'Hold it up to the light',
        reward: 'mana',
        text: 'It throws a rainbow on every wall, and there’s mana in the light.',
      },
    ],
  },
  {
    id: 'with.bee',
    familiar: 'bee',
    title: 'The bee slows down',
    text: 'The brass bee is buzzing on a lower note than usual, and it keeps bumping into things.',
    choices: [
      {
        name: 'Wind it up',
        reward: 'learn',
        text: 'There’s a small key under its left wing. After eleven turns, it’s flying as fast as when it was new.',
      },
      {
        name: 'Work at its speed',
        reward: 'goods',
        text: 'It’s slower than your own, but you don’t need any breaks, and you get more done.',
      },
    ],
  },
  {
    id: 'with.toad',
    familiar: 'toad',
    title: 'The toad has gone blue',
    text: 'The cellar toad has tasted something from your bench, and it’s slowly turning blue.',
    choices: [
      {
        name: 'Taste it too',
        reward: 'luck',
        text: 'Your hands turn blue as well, but you have more energy than you’ve had for weeks.',
        badLuck:
          'Your hands turn blue as well, and nothing else happens. It takes three days to wear off.',
      },
      {
        name: 'Give it some water',
        reward: 'learn',
        text: 'It drinks the whole bowl and turns green again. It won’t touch that jar a second time.',
      },
    ],
  },
  {
    id: 'with.badger',
    familiar: 'badger',
    title: 'The badger’s letters',
    text: 'The barrow badger has dug up a bundle of old letters, and laid them out in a row on the floor.',
    choices: [
      {
        name: 'Read them all',
        reward: 'lead',
        text: 'They’re about a house that isn’t there any more, and one of them has a map on the back.',
      },
      {
        name: 'Give it a new one',
        reward: 'learn',
        text: 'It looks at your letter carefully, and puts it in the right place in the row.',
      },
    ],
  },
  {
    id: 'with.beetle',
    familiar: 'beetle',
    title: 'A light under the floor',
    text: 'The lamp beetle has gone under the floorboards, and you can see its light moving from one crack to the next.',
    choices: [
      {
        name: 'Follow the light',
        reward: 'lead',
        text: 'It stops under the window. There’s a tin box between the beams, and somebody has drawn a map on the inside of the lid.',
      },
      {
        name: 'Leave it a crumb',
        reward: 'learn',
        text: 'It comes up for the crumb, and shines very brightly for a moment. You think that it was saying thank you.',
      },
    ],
  },
];

/** Things that have to do with the ruin where the player dug last. */
export const RUIN_MOMENTS: Moment[] = [
  {
    id: 'near.house',
    ruin: 'house',
    title: 'Smoke from the turf house',
    text: 'There’s smoke coming from the chimney of the turf house. Nobody has lit a fire there for three hundred years.',
    choices: [
      {
        name: 'Go and see',
        reward: 'lead',
        text: 'The hearth is cold when you get there. But one of the stones has moved, and there’s a hole behind it.',
      },
      {
        name: 'Wave to it',
        reward: 'mana',
        text: 'The smoke bends over and waves back at you. All your lamps burn brighter that evening.',
      },
    ],
  },
  {
    id: 'near.mill',
    ruin: 'mill',
    title: 'An eel at the door',
    text: 'An eel from the drowned mill has come all the way up the ditch to your door. You drained its pond when you started to dig.',
    choices: [
      {
        name: 'Carry it back',
        reward: 'lead',
        text: 'You let it go in what’s left of the pond, and it swims round and round over one spot. You mark that on your map.',
      },
      {
        name: 'Dig a pond for it',
        reward: 'goods',
        text: 'It moves in the same night. In the mud that you’ve dug out, you find all kinds of useful things.',
      },
    ],
  },
  {
    id: 'near.kilns',
    ruin: 'kilns',
    title: 'One kiln too many',
    text: 'There are eleven kilns in the kiln field. You’ve just counted them from up here, and today there are twelve.',
    choices: [
      {
        name: 'Look inside it',
        reward: 'luck',
        text: 'It’s full to the roof, and everything in it is still warm. When you come back the next day, it’s gone.',
        badLuck: 'It isn’t a kiln at all. It’s a brown cow that was lying down.',
      },
      {
        name: 'Draw all twelve',
        reward: 'xp',
        text: 'In your drawing you can see how the heat went from one kiln to the next. You can use that idea.',
      },
    ],
  },
  {
    id: 'near.milestone',
    ruin: 'milestone',
    title: 'A cart on the old road',
    text: 'You can hear a cart at the buried crossroads, on the old road that nobody uses any more. There’s no cart to be seen.',
    choices: [
      {
        name: 'Follow the sound',
        reward: 'lead',
        text: 'It turns off the road at an old gatepost that you’ve never noticed before. You mark it on your map.',
      },
      {
        name: 'Ask for a lift',
        reward: 'goods',
        text: 'The sound stops beside you, and you put your load down on nothing. You find it at home, on your own doorstep.',
      },
    ],
  },
  {
    id: 'near.hall',
    ruin: 'hall',
    title: 'A loose thread',
    text: 'There’s a purple thread caught on your boot. It leads over the hill, all the way to the weavers’ hall.',
    choices: [
      {
        name: 'Wind it up as you go',
        reward: 'lead',
        text: 'The other end is tied to a peg in the floor. Somebody wanted this place to be found, so you mark it.',
      },
      {
        name: 'Keep the thread',
        reward: 'rare',
        text: 'It’s good strong thread, and there’s something small and rare knotted into it every few yards.',
      },
    ],
  },
  {
    id: 'near.cistern',
    ruin: 'cistern',
    title: 'A late echo',
    text: 'Yesterday you shouted something down into the black cistern. The echo has only just arrived, at your own window.',
    choices: [
      {
        name: 'Write it down',
        reward: 'xp',
        text: 'The words have changed on the way. Now it’s an answer to a question that you’ve been working on.',
      },
      {
        name: 'Shout back',
        reward: 'mana',
        text: 'All the glasses on the shelf begin to ring, and they glow with mana for some time.',
      },
    ],
  },
  {
    id: 'near.barrow',
    ruin: 'barrow',
    title: 'A knock from the barrow',
    text: 'You always knock before you go into the long barrow. Today somebody has knocked at your own door, but there’s nobody there.',
    choices: [
      {
        name: 'Say “Come in”',
        reward: 'mana',
        text: 'You don’t see anybody. But the room is warm and bright all day, as if you had a guest.',
      },
      {
        name: 'Look on the doorstep',
        reward: 'rare',
        text: 'Somebody has left you a small present, wrapped in a leaf. They must have noticed that you always knock.',
      },
    ],
  },
  {
    id: 'near.observatory',
    ruin: 'observatory',
    title: 'A star at noon',
    text: 'You’ve learned at the sunken observatory how to see the stars by day. There’s one above your house now, at noon.',
    choices: [
      {
        name: 'Note where it is',
        reward: 'lead',
        text: 'It’s straight above a bare patch in the next field. You mark the place on your map.',
      },
      {
        name: 'Work by its light',
        reward: 'goods',
        text: 'Its light is faint, but it’s very clear, and you get a great deal done.',
      },
    ],
  },
  {
    id: 'near.archive',
    ruin: 'archive',
    title: 'A word on the scroll',
    text: 'You brought a blank scroll home from the scraped archive. This morning there’s one word on it.',
    choices: [
      {
        name: 'Learn it',
        reward: 'xp',
        text: 'It’s an old word for doing something properly the first time. You try to remember it while you work.',
      },
      {
        name: 'Hold it over a candle',
        reward: 'luck',
        text: 'More brown writing appears. It’s a list of what they had in the storeroom, and where they hid it.',
        badLuck: 'The scroll catches fire, and there’s nothing left but ash.',
      },
    ],
  },
  {
    id: 'near.workshop',
    ruin: 'workshop',
    title: 'Your bench has been tidied',
    text: 'Somebody has laid out your tools in a new order overnight. It’s the same order that you saw in the first workshop.',
    choices: [
      {
        name: 'Leave them that way',
        reward: 'xp',
        text: 'Every tool is exactly where your hand reaches for it. You work better this way.',
      },
      {
        name: 'Look under the bench',
        reward: 'lead',
        text: 'There’s an arrow on the floor, drawn in chalk, and it points at the hill. You mark that direction on your map.',
      },
    ],
  },
];
