import { FAMILIARS, FamiliarId } from './familiars.data';
import type { Moment } from './moments.data';

/** Things that a familiar does while it travels with the player, whatever the work is. */
export const COMPANION_MOMENTS: Moment[] = [
  {
    id: 'with.hedgehog',
    familiar: 'hedgehog',
    title: 'Stuck to the hedgehog',
    text: 'The hedgehog has rolled through your work, and half of it is now stuck to its back.',
    choices: [
      {
        name: 'Pick it clean',
        reward: 'goods',
        text: 'It takes a while, and it’s more than you thought you’d lost. The hedgehog falls asleep halfway.',
      },
      {
        name: 'Let it carry the lot',
        reward: 'learn',
        text: 'It walks beside you all afternoon without dropping a thing. It’s very proud of this.',
      },
    ],
  },
  {
    id: 'with.squirrel',
    familiar: 'squirrel',
    title: 'The squirrel’s savings',
    text: 'The squirrel is digging a hole in the corner. When it sees you looking, it stops and whistles.',
    choices: [
      {
        name: 'Look in the hole',
        reward: 'luck',
        text: 'It’s been taking a little of everything since you met, and it’s all in here.',
        badLuck: 'There’s one acorn in it. The squirrel doesn’t speak to you until supper.',
      },
      {
        name: 'Help it dig',
        reward: 'learn',
        text: 'You make a good deep hole together. It shows you which paw to use.',
      },
    ],
  },
  {
    id: 'with.bat',
    familiar: 'bat',
    title: 'The bat hears something',
    text: 'The bat keeps flying at the same patch of ground and coming back to look at you.',
    choices: [
      {
        name: 'Mark the place',
        reward: 'lead',
        text: 'You stamp on it and it sounds hollow. You’ll come back with a spade.',
      },
      {
        name: 'Ask it to show you again',
        reward: 'learn',
        text: 'It does it four more times, a little faster each time, and then hangs on your sleeve to rest.',
      },
    ],
  },
  {
    id: 'with.salamander',
    familiar: 'salamander',
    title: 'The salamander is cold',
    text: 'The salamander has climbed into your lamp to get warm, and now you can’t see what you’re doing.',
    choices: [
      {
        name: 'Work in the dark',
        reward: 'xp',
        text: 'Your hands know more than you’d realised. The salamander snores.',
      },
      {
        name: 'Build it a fire',
        reward: 'mana',
        text: 'It walks straight into the middle and turns round twice. The flames go blue, and so does the air above them.',
      },
    ],
  },
  {
    id: 'with.spider',
    familiar: 'spider',
    title: 'A thread across the door',
    text: 'The spider has spun a thread across the doorway at the height of your chin.',
    choices: [
      {
        name: 'Go round by the window',
        reward: 'learn',
        text: 'By evening the thread is a whole web, and there’s a small gap in it that’s exactly your shape.',
      },
      {
        name: 'Ask for the thread',
        reward: 'goods',
        text: 'It winds it up for you. You tie your bundles with it, and for once nothing falls off on the way home.',
      },
    ],
  },
  {
    id: 'with.moth',
    familiar: 'moth',
    title: 'The moth won’t settle',
    text: 'The lantern moth is flying in circles round something shiny on the ground.',
    choices: [
      {
        name: 'Pick it up',
        reward: 'rare',
        text: 'There are more just like it underneath. The moth lands on the biggest and won’t get off.',
      },
      {
        name: 'Light a lamp for it',
        reward: 'mana',
        text: 'Three wisps come to the lamp as well. The four of them dance until the oil runs out.',
      },
    ],
  },
  {
    id: 'with.cat',
    familiar: 'cat',
    title: 'The cat is on your notes',
    text: 'The inkwell cat is lying across your notes with one paw on the line you need.',
    choices: [
      {
        name: 'Read round the cat',
        reward: 'xp',
        text: 'The bits you can see turn out to be the important ones.',
      },
      {
        name: 'Wait for it to move',
        reward: 'learn',
        text: 'It takes an hour. When it gets up there are paw prints down the margin, and they’re all in the right places.',
      },
    ],
  },
  {
    id: 'with.stag',
    familiar: 'stag',
    title: 'The stag has stopped',
    text: 'The moonlit stag has stopped where the path forks, and it’s looking down the way you never take.',
    choices: [
      {
        name: 'Follow it',
        reward: 'lead',
        text: 'It stops again beside a row of stones, too straight to be natural. You put them on your map.',
      },
      {
        name: 'Take the usual way',
        reward: 'goods',
        text: 'It catches you up without a word. You’re home early, with time for another load.',
      },
    ],
  },
  {
    id: 'with.owl',
    familiar: 'owl',
    title: 'The owl disagrees',
    text: 'The owl has read what you wrote this morning. It pulls out the page and drops it at your feet.',
    choices: [
      {
        name: 'Write it again',
        reward: 'xp',
        text: 'The second version is half as long, and this time it’s right.',
      },
      {
        name: 'Read it aloud to the owl',
        reward: 'learn',
        text: 'It hoots at every mistake. There are eleven, and you agree about nine of them.',
      },
    ],
  },
  {
    id: 'with.dragon',
    familiar: 'dragon',
    title: 'The dragon has a hoard',
    text: 'The small dragon is asleep on a heap of your things. The heap is bigger than it was yesterday.',
    choices: [
      {
        name: 'Take some back',
        reward: 'rare',
        text: 'You ease a handful out from under its tail. Some of these were never yours.',
      },
      {
        name: 'Add something to it',
        reward: 'learn',
        text: 'You leave it a brass button. When it wakes up it carries the button about all day, and it has certainly grown.',
      },
    ],
  },
  {
    id: 'with.snake',
    familiar: 'snake',
    title: 'Where the snake is',
    text: 'You can’t see the glass snake, but your cup has just moved a little to the left.',
    choices: [
      {
        name: 'Look through it',
        reward: 'xp',
        text: 'Everything on the other side is bigger. You see a crack in your work that you’d have missed.',
      },
      {
        name: 'Hold it up to the light',
        reward: 'mana',
        text: 'There’s a rainbow on every wall. The snake looks at them all and seems pleased.',
      },
    ],
  },
  {
    id: 'with.bee',
    familiar: 'bee',
    title: 'The bee is running late',
    text: 'The brass bee is buzzing on a lower note than usual, and it keeps flying into your ear.',
    choices: [
      {
        name: 'Wind it up',
        reward: 'learn',
        text: 'You find the key under its left wing. After eleven turns it’s purring like a cat.',
      },
      {
        name: 'Work to its rhythm',
        reward: 'goods',
        text: 'It’s slower than yours, but you don’t have to stop so often. You end the day well ahead.',
      },
    ],
  },
  {
    id: 'with.toad',
    familiar: 'toad',
    title: 'The toad has gone blue',
    text: 'The cellar toad has tasted something on the bench, and it’s turning a deep, even blue.',
    choices: [
      {
        name: 'Taste it too',
        reward: 'luck',
        text: 'You’re blue until Thursday, but you’ve never had so much energy in your life.',
        badLuck: 'You’re blue until Thursday. That’s all it does.',
      },
      {
        name: 'Give it some water',
        reward: 'learn',
        text: 'It drinks the lot, hiccups and goes green again. Then it writes a warning on the jar, in slime.',
      },
    ],
  },
  {
    id: 'with.badger',
    familiar: 'badger',
    title: 'The badger’s letters',
    text: 'The barrow badger has laid out a row of old letters on the floor, from the smallest to the largest.',
    choices: [
      {
        name: 'Read them in that order',
        reward: 'lead',
        text: 'It makes no sense until the last one, which has a map on the back.',
      },
      {
        name: 'Hand it one of yours',
        reward: 'learn',
        text: 'It measures your letter with a claw and puts it fourth. You feel you’ve passed a test.',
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
    text: 'There’s smoke coming out of the turf house. You haven’t lit a fire there, and nor has anyone else for eleven hundred years.',
    choices: [
      {
        name: 'Go and see',
        reward: 'lead',
        text: 'The hearth is cold by the time you get there, but one of its stones has moved. There’s a hole behind it.',
      },
      {
        name: 'Wave from here',
        reward: 'mana',
        text: 'The smoke leans over and waves back. Your lamps burn brighter all evening.',
      },
    ],
  },
  {
    id: 'near.mill',
    ruin: 'mill',
    title: 'An eel at the door',
    text: 'One of the eels from the drowned mill has come all the way up the ditch to your door. It wants its pond back.',
    choices: [
      {
        name: 'Carry it home',
        reward: 'lead',
        text: 'You pour it back in, and it swims three times round the same spot. You mark that on your map.',
      },
      {
        name: 'Dig it a pond here',
        reward: 'goods',
        text: 'It moves in that night. In the morning there’s a neat pile of things on the bank that must have been in the ditch for years.',
      },
    ],
  },
  {
    id: 'near.kilns',
    ruin: 'kilns',
    title: 'The twelfth kiln',
    text: 'You counted eleven kilns in the kiln field. You’ve just counted again from up here, and there are twelve.',
    choices: [
      {
        name: 'Look inside the new one',
        reward: 'luck',
        text: 'It’s full to the roof, and everything in it is still warm.',
        badLuck: 'It’s a cow lying down. She isn’t pleased.',
      },
      {
        name: 'Draw all twelve',
        reward: 'xp',
        text: 'From the drawing you can see how the draught went from one to the next. It’s clever, and you can use it.',
      },
    ],
  },
  {
    id: 'near.milestone',
    ruin: 'milestone',
    title: 'A cart on the old road',
    text: 'You can hear a cart at the buried crossroads, setting off down the road nobody uses. There’s no cart to be seen.',
    choices: [
      {
        name: 'Walk along beside it',
        reward: 'lead',
        text: 'The sound turns off the road at a gatepost you’ve never noticed before. You leave a ribbon on it.',
      },
      {
        name: 'Ask it for a lift',
        reward: 'goods',
        text: 'The wheels stop. You put your load down on nothing at all, and find it waiting for you at home.',
      },
    ],
  },
  {
    id: 'near.hall',
    ruin: 'hall',
    title: 'A loose thread',
    text: 'There’s a purple thread caught on your boot. It goes out of the door, over the hill and down to the weavers’ hall.',
    choices: [
      {
        name: 'Wind it up as you go',
        reward: 'lead',
        text: 'At the other end it’s tied round a peg in the floor, with a tidy knot. You mark the peg.',
      },
      {
        name: 'Cut it and keep it',
        reward: 'rare',
        text: 'You get a good ball of it. There are small bright things knotted in every few yards.',
      },
    ],
  },
  {
    id: 'near.cistern',
    ruin: 'cistern',
    title: 'A late echo',
    text: 'You shouted something in the black cistern yesterday. The answer has just come in through your window.',
    choices: [
      {
        name: 'Write it down',
        reward: 'xp',
        text: 'It isn’t what you shouted. It’s better, and it’s about your work.',
      },
      {
        name: 'Shout back',
        reward: 'mana',
        text: 'All the glasses on the shelf ring together, and they go on glowing for some time.',
      },
    ],
  },
  {
    id: 'near.barrow',
    ruin: 'barrow',
    title: 'A knock from the barrow',
    text: 'You always knock at the long barrow before you go in. Today there was a knock at your own door, and nobody there.',
    choices: [
      {
        name: 'Say “Come in”',
        reward: 'mana',
        text: 'Nobody does, but the room is warm all day, and your second chair creaks now and then.',
      },
      {
        name: 'Look on the doorstep',
        reward: 'rare',
        text: 'Someone has left you a small present, wrapped in a dock leaf. You must have been polite enough.',
      },
    ],
  },
  {
    id: 'near.observatory',
    ruin: 'observatory',
    title: 'A star at noon',
    text: 'You’ve looked at the sky from the bottom of the sunken observatory so often that you can now see one star at noon from here.',
    choices: [
      {
        name: 'Note where it is',
        reward: 'lead',
        text: 'It’s straight above a bare patch in the next field. You’d never have looked there.',
      },
      {
        name: 'Work by its light',
        reward: 'goods',
        text: 'It isn’t bright, but everything it touches looks very clear. You get a great deal done.',
      },
    ],
  },
  {
    id: 'near.archive',
    ruin: 'archive',
    title: 'A word comes back',
    text: 'You brought a blank scroll home from the scraped archive. This morning there’s one word on it.',
    choices: [
      {
        name: 'Learn it',
        reward: 'xp',
        text: 'It’s an old word for doing a thing properly the first time. There’s no newer one.',
      },
      {
        name: 'Hold it over a candle',
        reward: 'luck',
        text: 'The rest of the page comes up brown. It’s a list of what they had in their stores, and where they hid it.',
        badLuck: 'The scroll catches fire. At least you still have the word.',
      },
    ],
  },
  {
    id: 'near.workshop',
    ruin: 'workshop',
    title: 'Your bench has been tidied',
    text: 'Your tools are laid out in the order you saw in the first workshop. You didn’t do it.',
    choices: [
      {
        name: 'Leave them that way',
        reward: 'xp',
        text: 'Each one is where your hand goes first. You can’t think why you ever had them any other way.',
      },
      {
        name: 'Look under the bench',
        reward: 'lead',
        text: 'There’s a stick of chalk, and an arrow drawn on the floor. It points at the hill.',
      },
    ],
  },
];

/** The familiar's name in the middle of a sentence, such as "the bat". */
export const familiarInText = (id: FamiliarId): string =>
  `the ${FAMILIARS.find((each) => each.id === id)!.name.toLowerCase()}`;
