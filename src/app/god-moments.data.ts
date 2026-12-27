import type { Moment } from './moments.data';

/**
 * Small things that happen because of a god in the lodge, or because two of them don't agree. The
 * names in curly brackets are filled in as in god-texts.data.ts. MomentService fetches this file after the
 * first download. Every id begins with "god.".
 */
export const GOD_MOMENTS: Moment[] = [
  {
    id: 'god.breath',
    gods: ['breath'],
    title: 'A chalk arrow',
    text: 'You’ve only just started, but your hands have already done the first bit by themselves, and they’ve done it properly. A chalk arrow on the table points to what comes next. {Breath} must have drawn it.',
    choices: [
      {
        name: 'Follow the arrow',
        reward: 'goods',
        text: 'There are nine more arrows after that one. When you get to the last, you’ve made a good deal more than you’d planned.',
      },
      {
        name: 'Try it your own way',
        reward: 'xp',
        text: 'It takes you longer, but now you understand why the arrow pointed where it did.',
      },
    ],
  },
  {
    id: 'god.shadow',
    gods: ['shadow'],
    title: 'Half of it is done',
    text: 'You left a heap of work to do after lunch. When you come back, half of it is done, and there’s a second bowl in the sink. {Shadow} has been here.',
    choices: [
      {
        name: 'Do the other half',
        reward: 'goods',
        text: 'You’re finished before the tea has gone cold.',
      },
      {
        name: 'Look at how it was done',
        reward: 'xp',
        text: 'It’s neater than yours. You take one piece apart to see why, and do the rest in the same way.',
      },
    ],
  },
  {
    id: 'god.names',
    gods: ['names'],
    title: 'Labels on everything',
    text: 'Somebody has tied a paper label to every single thing on your workbench. You know the handwriting, because it’s yours, but {names} wrote them.',
    choices: [
      {
        name: 'Read all of them',
        reward: 'xp',
        text: 'You learn a lot. The last label is on your own sleeve, and it says “Not finished yet”.',
      },
      {
        name: 'Look for something unusual',
        reward: 'rare',
        text: 'One label says “This isn’t what you think it is”. It’s right, and what it is instead is much better.',
      },
    ],
  },
  {
    id: 'god.hearth',
    gods: ['hearth'],
    title: 'The stove was lit',
    text: 'The stove was already lit when you came down this morning. There’s a note from {hearth} on the kettle. “You always forget,” it says.',
    choices: [
      {
        name: 'Sit down and have some tea',
        reward: 'mana',
        text: 'It’s good strong tea. There’s mana in it, and you can feel it all the way down to your toes.',
      },
      {
        name: 'Go straight to work',
        reward: 'goods',
        text: 'Your gloves have been warming on the rail. With warm hands you get a lot more done.',
      },
    ],
  },
  {
    id: 'god.weather',
    gods: ['weather'],
    title: 'A dry patch',
    text: 'It’s pouring all over the hill, except where you are. When you take a step to the left, the dry patch comes with you. {Weather} is holding the rain off you.',
    choices: [
      {
        name: 'Carry on working',
        reward: 'goods',
        text: 'Everybody else has gone indoors, so you have the whole hill to yourself.',
      },
      {
        name: 'Put out a bucket',
        reward: 'mana',
        text: 'The rain fills it to the brim. It has come from a god, so half of it is mana.',
      },
    ],
  },
  {
    id: 'god.bones',
    gods: ['bones'],
    title: 'The shelf that didn’t fall',
    text: 'You put too much on the old shelf, and the bracket snaps. But the shelf stays exactly where it is, with nothing under it. {Bones} is holding it up for you.',
    choices: [
      {
        name: 'Clear the shelf',
        reward: 'goods',
        text: 'You get everything down safely. Right at the back there’s a box that you’d forgotten about, and it’s full.',
      },
      {
        name: 'Knock on the floor to say thank you',
        reward: 'lead',
        text: 'Somebody knocks back. It comes from beside the path, where the ground sounds hollow, so you mark the place.',
      },
    ],
  },
  {
    id: 'god.doors',
    gods: ['doors'],
    title: 'A field in the cupboard',
    text: 'You open the cupboard to get a clean cloth, and there’s a field in it. The grass is wet, and you can hear a river. {Doors} must have left something open.',
    choices: [
      {
        name: 'Climb in',
        reward: 'rare',
        text: 'You come back with wet feet, and with your pockets full of things that you hardly ever see at home.',
      },
      {
        name: 'See where it leads',
        reward: 'lead',
        text: 'At the far end of the field there are some old walls in the grass. You mark them on your map and shut the cupboard.',
      },
    ],
  },
  {
    id: 'god.sleep',
    gods: ['sleep'],
    hasSleep: true,
    title: 'Only for a minute',
    text: 'You sat down for a minute, and you’ve slept for an hour. Somebody has put a blanket over you and turned down the lamp. It was {sleep}.',
    choices: [
      {
        name: 'Try to remember the dream',
        reward: 'xp',
        text: 'You were working in the dream too, but you were better at it. You try it the way you did it there, and it works.',
      },
      {
        name: 'Get up and stretch',
        reward: 'mana',
        text: 'You haven’t been this wide awake for weeks. There’s a little light coming off your hands.',
      },
    ],
  },
  {
    id: 'god.name',
    gods: ['name'],
    title: 'Somebody was listening',
    text: '“I could do with some help,” you said, to nobody in particular. A moment later there’s a knock at the door. There’s nobody outside, only a basket with a note from {name}.',
    choices: [
      {
        name: 'Take the basket in',
        reward: 'goods',
        text: 'It’s exactly what you needed. The note says “Any time”.',
      },
      {
        name: 'Say thank you to the empty yard',
        reward: 'mana',
        text: 'Every lamp in the house burns a little brighter for a moment.',
      },
    ],
  },

  // Two gods who don't agree.
  {
    id: 'god.washing',
    gods: ['hearth', 'weather'],
    title: 'An argument about the washing',
    text: 'It’s raining on the washing. Then it’s dry. Then it’s raining again. {Hearth} wants everything brought in, and {weather} keeps saying that the rain is nearly over.',
    choices: [
      {
        name: 'Bring it in',
        reward: 'goods',
        text: '{Hearth} has already warmed the cupboard. While you’re putting the sheets away, you find some things in there that you can use.',
      },
      {
        name: 'Leave it out',
        reward: 'mana',
        text: 'Five minutes later the sun is shining. {Weather} is so pleased with you that there’s mana dripping off the sheets.',
      },
    ],
  },
  {
    id: 'god.wall',
    gods: ['bones', 'doors'],
    title: 'A door in the wall',
    text: 'There’s a new door in your back wall. An hour later the wall is whole again. Then the door’s back. {Doors} wants a short cut there, and {bones} doesn’t want any holes in the house.',
    choices: [
      {
        name: 'Use the door',
        reward: 'goods',
        text: 'It opens right beside your work, so you can carry twice as much home before it closes.',
      },
      {
        name: 'Ask for the wall back',
        reward: 'lead',
        text: '{Bones} is grateful, and shows you a crack at the bottom of it. There’s an old cellar behind it that you didn’t know about.',
      },
    ],
  },
  {
    id: 'god.lamp',
    gods: ['shadow', 'sleep'],
    hasSleep: true,
    title: 'The lamp goes out again',
    text: '{Shadow} has lit the lamp, so that you can go on working. {Sleep} has blown it out, so that you’ll go to bed. That was the fifth time this evening.',
    choices: [
      {
        name: 'Work a little longer',
        reward: 'goods',
        text: '{Shadow} holds the lamp for you until you’ve finished. It was worth staying up for.',
      },
      {
        name: 'Go to bed',
        reward: 'xp',
        text: 'You wake up early, and you know how to do the thing that wouldn’t go right last night.',
      },
    ],
  },
  {
    id: 'god.oldName',
    gods: ['breath', 'names'],
    title: 'What it used to be called',
    text: '{Breath} remembers the day when somebody first did this kind of work. {Names} knows what it’s called. They can’t agree, because on that day it was called something else.',
    choices: [
      {
        name: 'Say the old name',
        reward: 'mana',
        text: 'Nobody has said it for so long that there’s still a lot of magic in it.',
      },
      {
        name: 'Write down both of them',
        reward: 'xp',
        text: 'They’re both content with that. You write down how it was done in those days as well, and you learn something from it.',
      },
    ],
  },
  {
    id: 'god.wedding',
    gods: ['weather', 'name'],
    title: 'Rain for one, sun for the other',
    text: 'A farmer has asked for rain today. The neighbours, who are getting married this afternoon, have asked for sunshine. {Name} has heard them both and passed it on to {weather}, and now the two of them are asking you.',
    choices: [
      {
        name: 'Let it rain on one field',
        reward: 'goods',
        text: 'It rains as far as the hedge and not an inch further. The farmer brings you a full basket to say thank you.',
      },
      {
        name: 'Let it rain tonight',
        reward: 'mana',
        text: 'The wedding stays dry, and it pours until morning. There’s mana in every puddle on the way home.',
      },
    ],
  },
];
