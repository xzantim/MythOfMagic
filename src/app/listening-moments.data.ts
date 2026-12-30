import type { Moment } from './moments.data';

/**
 * Small things that happen because of what stands at the Listening Temple. MomentService fetches this
 * file after the first download. Every id begins with "temple.".
 */
export const TEMPLE_MOMENTS: Moment[] = [
  {
    id: 'temple.sheep',
    stages: 14,
    title: 'Two sheep with a complaint',
    text: 'Two sheep have come down from the Temple. They’re standing in the middle of your work, and they refuse to look at you. You’ve built a porch over the stones where they used to sit.',
    choices: [
      {
        name: 'Bring them a stone',
        reward: 'goods',
        text: 'They both sit down on it at once, although there’s only room for one. You get on with your work, and nobody disturbs you for the rest of the day.',
      },
      {
        name: 'Say that you’re sorry',
        reward: 'xp',
        text: 'It turns out that this is all they wanted. On the way out, one of them shows you a much better way through the hedge.',
      },
    ],
  },
  {
    id: 'temple.bell',
    stages: 15,
    title: 'The bell on the hill',
    text: 'The great bell of the Temple is ringing, and nobody’s up there to ring it. All the dogs in the valley have sat down.',
    choices: [
      {
        name: 'Go up and look',
        reward: 'luck',
        text: 'It’s a jackdaw. It’s been building a nest in the bell for weeks, out of everything that people have lost, and it lets you have some of it back.',
        badLuck:
          'It’s a jackdaw. It looks at you as if you were the one who was making all the noise.',
      },
      {
        name: 'Work in time with it',
        reward: 'goods',
        text: 'It keeps very good time. You’ve never got through so much in one afternoon, and nor has anybody else in the valley.',
      },
    ],
  },
  {
    id: 'temple.shadow',
    stages: 20,
    circles: 2,
    title: 'Home late',
    text: 'Your shadow wasn’t there when you got up. It comes in at noon, lies down at your feet as if nothing had happened, and smells of lamp oil. It’s been up at the Temple all night, playing cards with El.',
    choices: [
      {
        name: 'Ask who won',
        reward: 'xp',
        text: 'Your shadow won’t say, so El did. But it’s learned a trick from her, and it shows you with both hands.',
      },
      {
        name: 'Let it sleep',
        reward: 'mana',
        text: 'You sit still in the sun for an hour, so that it can lie down. It’s surprising how much mana there is in a quiet hour.',
      },
    ],
  },
  {
    id: 'temple.almanac',
    stages: 46,
    title: 'Money back',
    text: 'The woman from the market has walked all the way up to your workshop with an almanac. A customer has brought it back, she says, and he was very upset. “He says that it was right.”',
    choices: [
      {
        name: 'Look up today',
        reward: 'xp',
        text: '“A visitor before lunch,” it says. “A good day to learn something.” She’s already on her way to the door, and you spend the afternoon reading.',
      },
      {
        name: 'Buy it from her',
        reward: 'lead',
        text: 'She’s so surprised that she gives you change for more than you paid. There’s a map in the back, with a cross on it.',
      },
    ],
  },
  {
    id: 'temple.places',
    stages: 57,
    title: 'Thirteen places',
    text: 'Two roofers, the carter and Linnet are staying for supper at the Temple, and somebody has laid thirteen places. You ask who the last one is for. Everybody looks at the window on the north side, and then at their soup.',
    choices: [
      {
        name: 'Fill the last bowl',
        reward: 'mana',
        text: 'Nobody comes for it, and it’s still full when you clear the table. But the whole kitchen is humming with mana, and nobody mentions that either.',
      },
      {
        name: 'Ask them all to help you',
        reward: 'goods',
        text: 'They’re so glad to talk about something else that they come home with you, and work until it’s dark.',
      },
    ],
  },
  {
    id: 'temple.socks',
    stages: 63,
    title: 'A pair of socks',
    text: 'The weavers have sent you a parcel. They’ve found some very old socks beside a loom, they write, and nobody knows how they got there. So they’ve knitted a pair just like them, to see how it was done, and they’d like you to try them.',
    choices: [
      {
        name: 'Put them on',
        reward: 'goods',
        text: 'They’re the warmest socks that you’ve ever had. You work until long after your feet would usually have sent you home.',
      },
      {
        name: 'Feel in the toes',
        reward: 'rare',
        text: 'They’ve copied everything, even the little pocket in the left toe. It’s for a surprise, for a child who’s a long way from home, and they’ve put one in.',
      },
    ],
  },
  {
    id: 'temple.hat',
    stages: 84,
    title: 'A hat on the floor',
    text: 'The fifth door has blown open in the night, and there’s a hat lying in front of it. It isn’t one of the thirty on the wall. It’s green, and it has holes for two very long ears.',
    choices: [
      {
        name: 'Hang it on the door',
        reward: 'rare',
        text: 'The next morning the hat is gone. There’s something small in its place, wrapped in a leaf that you’ve never seen before.',
      },
      {
        name: 'Hold the door open',
        reward: 'mana',
        text: 'You stand there with the hat in your hand, and feel rather silly. Then a warm wind comes through the door, full of mana, and takes the hat back.',
      },
    ],
  },
  {
    id: 'temple.window',
    stages: 92,
    title: 'What it likes best',
    text: 'One of the children in the night ward can’t sleep. She’s standing at the window with her nose against the glass, and she wants to know what the dark out there likes best.',
    choices: [
      {
        name: 'Say that it likes your work',
        reward: 'goods',
        text: 'So she holds up everything that you’ve made this week, one piece after another. You have to make a good deal more, because she won’t give up until she’s quite sure that it isn’t going to look.',
      },
      {
        name: 'Ask her what she thinks',
        reward: 'xp',
        text: '“Nothing,” she says, as if you ought to have known. “It’s busy.” Then she breathes on the glass, draws a face on it, and goes to bed. You stay there and think about that for some time.',
      },
    ],
  },
];
