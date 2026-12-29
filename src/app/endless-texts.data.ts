import { RUINS } from './archaeology.data';
import { inText } from './archaeology.service';
import type { FamilyId, SkillId } from './game.data';
import { endlessReason } from './endless-quests';
import type { QuestText } from './quest-texts.data';
import type { CountKind, GoodsForm, Need, Person, Quest } from './quests.data';
import { RITUALS } from './rituals.data';
import { PLACES } from './wayfaring.data';

/** Why someone needs help again, and what they say when they have had it. What they need comes between. */
interface Reason {
  why: string;
  thanks: string;
}

/** By the id of the person, in the order of ENDLESS_TITLES. */
const REASONS: Record<Person['id'], Reason[]> = {
  geese: [
    {
      why: 'There’s mud everywhere after the rain, and I’m washing all my geese today. I won’t have time for anything else.',
      thanks: 'You’ve saved me a whole day’s work, and the geese are clean. Thank you.',
    },
    {
      why: 'One of my goslings has decided that I’m its mother. It follows me everywhere, and I have to carry it while I work, so I’m very slow.',
      thanks:
        'It’s old enough to swim with the others now, so I’ve got both hands free again. Thank you for helping out.',
    },
    {
      why: 'My old gander is twelve today, and I’m giving a party for him. There’s a lot to get ready.',
      thanks: 'He ate most of his cake, and then he bit my sister. It was a lovely party.',
    },
    {
      why: 'One of my geese has fallen down the chimney, and it’ll take me all day to coax her out. Could you do my other jobs?',
      thanks:
        'She’s out. She’s black with soot from beak to tail, but she isn’t hurt. And you’ve done everything else on my list!',
    },
  ],
  fence: [
    {
      why: 'The goat’s eaten my list of jobs, but I can remember some of what was on it.',
      thanks:
        'That’s everything I could remember. If there was more, only the goat knows about it.',
    },
    {
      why: 'The lambs are three weeks early, and I haven’t slept since Sunday. I’m behind with all the rest.',
      thanks:
        'There are eleven of them, and they’re all on their feet. I’m going to bed now, at two in the afternoon.',
    },
    {
      why: 'There’s snow on the top field, so I’ll be up there digging sheep out. Would you look after things down here?',
      thanks:
        'I found all the sheep and one of my own boots from last year. You’ve kept the place better than I do.',
    },
    {
      why: 'I’m taking the ewes to market, and I never get back before dark. I’d like to come home to fewer jobs than I left.',
      thanks:
        'I sold all of them for a good price, and I came home to find the work done. I’m very grateful.',
    },
  ],
  lamps: [
    {
      why: 'They’ve given me the streets by the river as well as my own. That’s forty more lamps to light every evening, and I can’t keep up with my other work.',
      thanks:
        'I got round all of them before midnight. The people by the river came out to say thank you, and I told them about you.',
    },
    {
      why: 'Hundreds of moths have found my lamps, and I spend half the night shooing them away from the flames. I’m behind with everything.',
      thanks:
        'They’ve gone. There’s a full moon now, so my lamps don’t look so bright to them. Thank you for helping me through it.',
    },
    {
      why: 'An inspector’s coming to see if the street lamps are bright enough. I’ve got to clean every one of them before then.',
      thanks:
        'He says that they’re the brightest in the whole valley. I couldn’t have cleaned them all without your help.',
    },
    {
      why: 'It’s dark by four, so my round starts before I’ve finished my lunch. I could do with some help in the daytime.',
      thanks:
        'I had time to sit down and eat a proper lunch today. I haven’t done that since the autumn. Thank you.',
    },
  ],
  shelves: [
    {
      why: 'Once a year I take all my pots down from the shelves and dust them. There are more than four hundred, so I won’t have time for anything else this week.',
      thanks: 'They’re all back up, and not one of them is broken. You’ve been a great help.',
    },
    {
      why: 'A lady from the museum’s coming to look at my collection. I’m so nervous that I’ve stopped getting anything done.',
      thanks:
        'She stayed for six hours, and she wants to show some of them in the museum. I’ve never been so proud.',
    },
    {
      why: 'I’ve found out that I’ve got the same pot twice, and I’ve never written down what I own. I’m making a list of all of them now. Could you do these jobs for me?',
      thanks:
        'The list is finished, and the two pots aren’t the same after all. They’ve got different handles. Thank you for giving me the time.',
    },
    {
      why: 'I’ve cracked the lid of my oldest pot. I’m going to mend it, but it’ll take me days, and my hands need to be steady.',
      thanks:
        'You can hardly see the crack now. Thank you for doing the heavy work, or my hands would still be shaking.',
    },
  ],
  tools: [
    {
      why: 'There’s been a storm since Monday, and I’ve got to check every roof that I’ve ever built. I won’t be down on the ground much.',
      thanks:
        'They all held, every one of them. And thanks to you, my other work got done as well.',
    },
    {
      why: 'I’ve twisted my knee, and I’m not allowed up a ladder till it’s mended. I’ve told everyone you’re as good as me.',
      thanks:
        'The knee’s better. Everybody tells me that you were quicker than I am, so I’d better get back to work.',
    },
    {
      why: 'The school’s got a hole in its roof, and it has to be mended before lessons start again. I’ve only got one weekend.',
      thanks: 'I finished with an hour to spare. The children were hoping that I wouldn’t.',
    },
    {
      why: 'There are swallows nesting in the roof that I’m meant to be mending. I won’t disturb them, so I’m catching up on everything else until they leave.',
      thanks:
        'They’ve flown, all five of them! I can start on the roof now, and everything else is done.',
    },
  ],
  well: [
    {
      why: 'It’s wash day for the whole street, and everybody uses our well. We’ve got to stay here and help them, so we can’t do our own work.',
      thanks:
        'Everybody’s washing is on the line. Thank you for doing ours. Somebody’s left a sock here, if it’s yours.',
    },
    {
      why: 'The well’s frozen, and we’re taking turns to chip at the ice. Would you get on with our other jobs while we do that?',
      thanks:
        'It cracked at noon with a noise like a cannon, and we’ve got water again. Thank you for helping.',
    },
    {
      why: 'We bought a bigger bucket, and it’s so heavy that we’ve all hurt our backs. We can’t do much until they’re better.',
      thanks:
        'We’ve sold it to Tam Orrin, who’s using it as a bath. Our backs are better, and we aren’t behind with anything. Thank you.',
    },
    {
      why: 'Two of us have had a quarrel, and we won’t work in the same room. That makes everything twice as slow.',
      thanks:
        'We’ve made up again. None of us can remember what the quarrel was about. Thank you for helping us out.',
    },
  ],
  cough: [
    {
      why: 'There are nineteen people in my waiting room, and it’s only got four chairs. I can’t get out to do anything else.',
      thanks:
        'I saw the last of them at midnight. Two of them only came for the company. You’ve saved my week.',
    },
    {
      why: 'There was a dance in the village last night, so I’ve got eight sprained ankles to bandage. I won’t get round to anything else.',
      thanks:
        'They’re all on their feet again, and they’re already planning the next dance. Thank you for your help.',
    },
    {
      why: 'The horse is resting, so I’m doing my round on foot. It takes twice as long, and I’ve got a list at home.',
      thanks:
        'I came home soaked and found it all done. I could have hugged you. The horse is much better, too.',
    },
    {
      why: 'Once a year I have to count every bandage and every bottle that I own. It’s got to be finished by the end of the week, and I’ve still got patients to see.',
      thanks:
        'It’s all counted, and there’s only one jar of leeches missing. If you find it, please don’t open it.',
    },
  ],
  wheel: [
    {
      why: 'A sack has burst, and there’s flour all over the mill. I’ll be sweeping until tonight.',
      thanks:
        'I can see the floor again! And when I’d finished, everything else had been done as well. Thank you.',
    },
    {
      why: 'Somebody’s ordered enough flour for two hundred loaves, and I said yes without thinking about it. I’ll be grinding day and night.',
      thanks:
        'It went out on time, and they were so pleased that they’ve ordered again. Thank you for your help.',
    },
    {
      why: 'There’s hardly any water in the river, so I’m turning the wheel by hand. I can’t do anything else at the same time.',
      thanks:
        'It’s rained at last, and the river’s turning the wheel again. My arms have never been so tired. Thank you for doing the rest.',
    },
    {
      why: 'There are mice in the mill, and the cat won’t chase them. I’m catching them myself and carrying them outside, and it takes all day.',
      thanks:
        'They’ve moved out to the hedge, and the cat visits. I’d never have managed without you.',
    },
  ],
  wedding: [
    {
      why: 'We’re going to visit my mother-in-law tomorrow, and there’s a lot to do before we can leave.',
      thanks:
        'She was so pleased to see us that she wants us to come every month. Thank you for looking after things here.',
    },
    {
      why: 'We’re painting the kitchen. We each bought a different yellow, so now we have to paint it twice. It’s going to take longer than we thought.',
      thanks:
        'We’ve used both yellows, and we love it. We’d never have finished if you hadn’t helped.',
    },
    {
      why: 'It’s nearly our anniversary, and I’m planning a surprise. Please don’t tell anybody. I need some help with my other work, or I’ll never be ready.',
      thanks:
        'It turned out that we’d both planned a surprise, for the same hour! It was a wonderful day. Thank you.',
    },
    {
      why: 'I’m learning to cook, and I can’t take my eyes off the pan. Last time I looked away, I burned a hole in it.',
      thanks:
        'The soup was very good, and the pan is still in one piece. Thank you for doing everything else.',
    },
  ],
  kiln: [
    {
      why: 'The kiln’s lit, and I have to watch it until tomorrow night. I can’t leave this shed, so I need help with everything else.',
      thanks: 'Not one pot has cracked! And when I came out, the whole list was done. Thank you.',
    },
    {
      why: 'I’ve got an order for a hundred plates, and they all have to be the same size. I’ve never done that before, so it’s taking me a long time.',
      thanks:
        'They’re finished, and you can stack them. I couldn’t have done it without the extra time you gave me.',
    },
    {
      why: 'I’ve been digging clay all week, and now it’s in my bed, my bread and my beard. I’m going to spend today cleaning up.',
      thanks: 'I’m clean again, and so is the house. Thank you for giving me the day.',
    },
    {
      why: 'A pipe’s burst, and there’s water all over my clay store. I’ll be bailing it out until tonight.',
      thanks: 'It’s dry, and I’ve saved most of the clay. Thank you for doing the rest of my work.',
    },
  ],
  kettle: [
    {
      why: 'Everybody’s got family coming to stay, and they’ve all found out that their big pot leaks. I’m mending pots day and night.',
      thanks:
        'That was the last one. Everybody will have hot soup for their guests, and I can go to bed. Thank you.',
    },
    {
      why: 'I’ve bent the axle on my cart, so I’m stuck here until I’ve beaten it straight. The people down the road are still waiting for me.',
      thanks:
        'It’s straight again, and I’m back on the road. I’ve told everybody who did the rest of the work.',
    },
    {
      why: 'I’ve taken on an apprentice. He’s keen, but he drops everything, and I can’t leave him alone in the workshop yet.',
      thanks:
        'He’s getting better. Yesterday he mended a teapot all by himself, and it doesn’t leak. Thank you for giving me the time to teach him.',
    },
    {
      why: 'I’ve lost my good hammer, and I can’t work without it. While I’m looking for it, could you help me with these?',
      thanks:
        'I found it. I’d been using it as a doorstop. Thank you for doing the work in the meantime.',
    },
  ],
  signpost: [
    {
      why: 'Every room’s taken, and I’ve got forty people to cook for. I can’t leave the kitchen.',
      thanks:
        'They’ve all gone home, and they said that they’d never eaten so well. Thank you for helping.',
    },
    {
      why: 'There’s a quiz here tonight, and the whole village is coming. I’ve got to write fifty questions by then.',
      thanks: 'It was a great success, and it ended in a draw. Have a drink. You’ve earned it.',
    },
    {
      why: 'My cook has gone away with a man who sells umbrellas. I’m doing her work as well as mine, so I need some help.',
      thanks:
        'She’s come back. She missed the kitchen, and I’ve put her wages up. Thank you for helping me until then.',
    },
    {
      why: 'I’m having a new sign painted for the inn, with my face on it. I have to sit still for the painter all day.',
      thanks: 'Everybody says it looks just like me. Thank you for keeping the place running.',
    },
  ],
  harvest: [
    {
      why: 'The village fête is on Saturday. We’re all on the committee, and so far we’ve only had meetings. There’s a lot left to do.',
      thanks: 'It went very well, thanks to you. Would you like to join the committee next year?',
    },
    {
      why: 'Somebody left a gate open, and there are cows in every kitchen in Lower Senn. It’ll take us all day to get them out.',
      thanks:
        'That was the last cow. She was in the pantry. And now we see that you’ve done our other work as well. Thank you!',
    },
    {
      why: 'Old Maud’s got the whole village doing exercises in the square every morning. We’re so tired afterwards that we’re getting behind with our work.',
      thanks:
        'We’re not tired any more. We feel ten years younger! Thank you for helping us until we got used to it.',
    },
    {
      why: 'The bridge is down, and half the village is on the other side of the river. The rest of us can’t do all the work by ourselves.',
      thanks:
        'The bridge is mended, and everybody’s home again. We’ve told them how hard you worked.',
    },
  ],
  clock: [
    {
      why: 'I’m mending the clocks for the whole village, and I’ve wound mine wrongly. It’s a whole day behind, and so am I.',
      thanks: 'I’ve caught up, thank you, and all the clocks are right again.',
    },
    {
      why: 'I’m repairing a cuckoo clock, and the cuckoo won’t come out. It’s very small work, and I can’t hurry it.',
      thanks: 'It came out at noon today, exactly on time. You’ve been most helpful.',
    },
    {
      why: 'I’ve mislaid my eyeglass, and I can’t read my own list without it. Would you help me until I’ve found it?',
      thanks: 'It was on my head. Thank you for your help, and please don’t tell anybody.',
    },
    {
      why: 'The big clock at Upper Senn has stopped. I have to climb inside it to mend it, and I’ve left some things undone here.',
      thanks: 'It’s going again, and you can hear it across the whole valley. I’m obliged to you.',
    },
  ],
  loom: [
    {
      why: 'The cat’s been playing with my wool, and now it’s all in one enormous knot. It’ll take me all day to undo it.',
      thanks:
        'The knot’s undone, and the cat’s been sent outside. And all that work got done in the meantime! Thank you.',
    },
    {
      why: 'The hill farms want blankets before the frost, all of them, all at once. I haven’t left my loom since Tuesday.',
      thanks:
        'The last one went out this morning, and the frost came tonight. Everybody up there will be warm. Bless you.',
    },
    {
      why: 'There’s a mistake somewhere in my new pattern, and I have to go through it thread by thread. I can’t do anything else until I’ve found it.',
      thanks:
        'I’d been holding the pattern upside down. Now it’s right. You’ve done such a lot, so come and sit by the stove.',
    },
    {
      why: 'I’m dyeing cloth today, and my hands are blue up to the elbows. Everything that I touch turns blue as well, so could you do these for me?',
      thanks: 'My hands are nearly clean again, and nothing else has turned blue. Thank you.',
    },
  ],
  pedlar: [
    {
      why: 'I’ve bought eleven hundred gloves, and they’re all left-handed. I’ve got to find somebody who’ll take them, so I need some help here.',
      thanks:
        'The market in Upper Senn took all of them, to put on scarecrows. You’ve been a real help.',
    },
    {
      why: 'I’m only here for the day, and I’ve got a job for somebody quick. People told me about you at the last three inns.',
      thanks: 'That was quick! I’ll tell them about you at the next three inns.',
    },
    {
      why: 'I’ve got something that you’d like, and I’m short of a few things myself. Shall we swap? I don’t use money, because it’s too heavy to carry.',
      thanks: 'That was a fair swap. I’ll be back this way soon.',
    },
    {
      why: 'My donkey has sat down outside your gate, and she won’t go on until she’s had a rest. I might as well do some work while we wait.',
      thanks: 'She’s on her feet again, and we’ve done more today than we do in a week. Thank you.',
    },
  ],
  moon: [
    {
      why: 'I’ve got seven babies due, and all in the same week. I won’t be home to do anything for myself.',
      thanks: 'All seven are here, and they’re all healthy. One’s been named after you.',
    },
    {
      why: 'It’s twins at the Croft house, and I’ll be there all night, I should think. I’ve left everything else half done.',
      thanks:
        'A girl at five to midnight and a boy at five past, so they’ve got different birthdays. Thank you for finishing my work.',
    },
    {
      why: 'I’m teaching a class for new fathers, and they’ve got a lot to learn. It’s taking up all my time.',
      thanks: 'They can all fold a nappy now, and hold a baby properly. Thank you for helping me.',
    },
    {
      why: 'There’s a farm so far up the valley that I’ll be two days walking there. Will you mind things until I’m back?',
      thanks:
        'I got there just in time, and it’s a healthy little boy. Everything here was in better order than when I left it.',
    },
  ],
  market: [
    {
      why: 'We open at midnight, and I’ve got nobody to help me set up the stalls. The last helper touched something that they shouldn’t have.',
      thanks:
        'It was a good night, and we sold nearly everything. You did well not to touch the goods.',
    },
    {
      why: 'I have a customer who can’t tell me what they want. I have to show them everything on the stall, one thing after another.',
      thanks: 'They bought a very small lamp, in the end. It’s been a pleasure to deal with you.',
    },
    {
      why: 'I’m having my yearly sale, and everything on the stall has to go. I could use somebody reliable.',
      thanks:
        'Everything’s sold, and tomorrow I’ll start again with new goods. Here’s what we agreed.',
    },
    {
      why: 'Something has escaped from one of my boxes. It isn’t dangerous, but I have to catch it before morning. Could you do some work for me until then?',
      thanks:
        'It’s back in its box. It had been hiding under your chair. Thank you for staying so calm.',
    },
  ],
  cistern: [
    {
      why: 'We’ve found a form that we should have filled in years ago. It’s got four hundred questions, so we need help with our other work.',
      thanks: 'We’ve answered all four hundred. It’s the best form that we’ve ever sent.',
    },
    {
      why: 'There’s a leak in the roof of our office, and one of us always has to stand there with a bucket. We can’t go out and do our work.',
      thanks:
        'The roof’s been mended, and the papers are nearly dry. Thank you for doing our work.',
    },
    {
      why: 'We have to write a report about everything we did this year, and it’s still very short. Could you help us get some things done?',
      thanks: 'Our report has four pages now, and you’re mentioned on every one of them.',
    },
    {
      why: 'We’re having our staff outing, and both of us are going, so there’ll be nobody here. Would you be the water board till five?',
      thanks:
        'We went to see the river, and it was a lovely day. When we came back, the office was tidier than we’d left it. Thank you.',
    },
  ],
  stars: [
    {
      why: 'For my homework I’ve got to help somebody. I want to help you, but I’m only little, so you’ve got to do most of it. It’s due tomorrow.',
      thanks: 'I got a gold star!!! You can come and look at it.',
    },
    {
      why: 'I’m going to climb the tallest tree in the valley on Saturday. I need lots of things done first, and I can’t do them all by myself.',
      thanks: 'I got really high up! I went higher than my brother’s ever been.',
    },
    {
      why: 'I’ve started a club, and you’re in it. We help people. These are the first things we’ve got to do.',
      thanks: 'We did it! You’re the deputy now, and I’m the boss.',
    },
    {
      why: 'It’s raining, so I can’t look at the stars and I’m bored. Can you do this and tell me about it?',
      thanks: 'That was a good story! It’s stopped raining now, and I can see one star already.',
    },
  ],
  post: [
    {
      why: 'I’ve got a letter without a name on it, and I’m asking at every house in the valley. My own jobs aren’t getting done.',
      thanks:
        'It was for the very last house, of course. They’d been waiting for it for a month. Thank you for helping me.',
    },
    {
      why: 'I’ve got new boots, and they hurt so much that I’m doing my round at half speed. Would you help me with the rest?',
      thanks: 'The boots have softened up at last, and I’m as fast as I ever was. Thank you.',
    },
    {
      why: 'The spring dance is on Saturday, and everybody’s writing to the person they’d like to go with. I’ve got three times as many letters as usual.',
      thanks:
        'They’re all delivered, and there was one for me at the bottom of the bag! It isn’t signed, but I think I know the writing.',
    },
    {
      why: 'There’s a new dog at number six, and he won’t let me through the gate. I’ve set today aside to make friends with him.',
      thanks:
        'It took a sausage and a long talk, and now he walks the whole round with me. I couldn’t have done it without the time.',
    },
  ],
  books: [
    {
      why: 'It’s our week of silence, so I’m writing this down. I’m not allowed to ask anybody for help out loud until Sunday.',
      thanks: 'I can talk again, so I can say it properly now. Thank you!',
    },
    {
      why: 'I’m sorting the top shelf of the library, and it’s a very tall ladder. I’m not coming down until I’ve got to Z, and I’m only on D.',
      thanks:
        'I’ve got to Z, and I can find everything again. And I see that you’ve been busy while I was up there. Thank you.',
    },
    {
      why: 'Somebody’s drawn a beard on every queen in our oldest book. I’ve got to rub all of them out, and I have to be very careful.',
      thanks: 'The queens are clean, and the pages are as good as new. You’ve been a great help.',
    },
    {
      why: 'The reading group meets tonight, and I haven’t read the book yet. It’s nine hundred pages long, so I’ll be busy until then.',
      thanks:
        'Nobody else had finished it either, so we talked about soup. It was our best meeting yet. Thank you.',
    },
  ],
};

/** These ask as "we", because there is more than one of them. */
const SEVERAL: Person['id'][] = ['well', 'harvest', 'cistern'];

/** What someone asks for, to go after "Could you bring me ...". */
const GOODS: Record<FamilyId, Record<GoodsForm, string>> = {
  plants: {
    raw: 'something green and fresh',
    second: 'some mushrooms or berries, whatever grows near the plants',
    made: 'some good cloth',
    essence: 'some plant essence',
    potion: 'some tonic',
    rune: 'some runes, the plant sort',
    rare: 'a little fey dew',
  },
  wood: {
    raw: 'some logs',
    second: 'some of the odd timber you find in the woods',
    made: 'some planks',
    essence: 'some wood essence',
    potion: 'some oil',
    rune: 'some wooden runes',
    rare: 'some amber',
  },
  metals: {
    raw: 'some ore',
    second: 'some of the stone you find beside the ore',
    made: 'some metal bars',
    essence: 'some metal essence',
    potion: 'some tincture',
    rune: 'some metal runes',
    rare: 'some rough gems',
  },
};
const FAMILY_WORDS: Record<FamilyId, string> = { plants: 'plant', wood: 'wood', metals: 'metal' };

// What someone wants the player to do, to go after "Could you ...".
const MAKING: Record<FamilyId, string> = {
  plants: 'do some weaving',
  wood: 'saw some planks',
  metals: 'smelt some bars',
};
const BREWING: Record<FamilyId, string> = {
  plants: 'brew some tonic',
  wood: 'press some oil',
  metals: 'distil some tincture',
};
const PRACTICE: Record<SkillId, string> = {
  foraging: 'practise your foraging',
  woodcutting: 'practise your woodcutting',
  mining: 'practise your mining',
  refining: 'practise your refining',
  processing: 'practise your processing',
  alchemy: 'practise your alchemy',
  runecrafting: 'practise your runecrafting',
};
/** Some need other words for one than for more. A # is where the number goes. */
const DOING: Record<CountKind, string | { one: string; more: string }> = {
  sweep: {
    one: 'dig out a whole site, until there’s nothing left in it',
    more: 'dig out # whole sites, until there’s nothing left in them',
  },
  wisps: {
    one: 'catch a wisp, so there’s light to see by',
    more: 'catch # wisps, so there’s light to see by',
  },
  events: 'deal with anything odd that turns up while you work',
  trips: {
    one: 'send one of your familiars travelling, and tell {me} what it saw',
    more: 'send your familiars on # trips, and tell {me} what they saw',
  },
  improve: 'improve some of your equipment',
  craft: {
    one: 'make a new piece of equipment for yourself',
    more: 'make # new pieces of equipment for yourself',
  },
  enchant: {
    one: 'put an enchantment on a piece of your equipment',
    more: 'put # enchantments on your equipment',
  },
  write: {
    one: 'write a word on a piece of your equipment',
    more: 'write # words on your equipment',
  },
  buy: 'buy some more upgrades or buildings for your place',
  store: {
    one: 'make one of your stores bigger',
    more: 'make your stores bigger, by # levels in all',
  },
  empower: {
    one: 'empower one of your upgrades or buildings',
    more: 'empower your upgrades or buildings # times',
  },
  research: 'get on with some research',
  floors: {
    one: 'clear a floor of the Long Stair, and tell {me} who was in',
    more: 'clear # floors of the Long Stair, and tell {me} who was in',
  },
  drink: {
    one: 'drink a potion, and tell {me} what it’s like',
    more: 'drink # potions, and tell {me} what they’re like',
  },
};
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

function doingText(kind: CountKind, count: number): string {
  const text = DOING[kind];
  if (typeof text === 'string') return text;
  return count === 1 ? text.one : text.more.replace('#', NUMBERS[count] ?? String(count));
}

function toDo(need: Exclude<Need, { kind: 'give' }>): string {
  switch (need.kind) {
    case 'work':
      return workText(need.skill, need.family);
    case 'train':
      return PRACTICE[need.skill];
    case 'mana':
      return 'make some mana';
    case 'learn':
      return doingText('research', 1);
    case 'dig': {
      const ruin = RUINS.find(({ id }) => id === need.ruin);
      return ruin
        ? `do some digging in ${inText(ruin.name)}`
        : 'do some digging, wherever you like';
    }
    case 'trip': {
      const { name } = PLACES.find(({ id }) => id === need.place)!;
      return `send one of your familiars to ${inText(name)} and back`;
    }
    case 'ritual':
      return `perform the ${RITUALS.find(({ id }) => id === need.ritual)!.name} ritual`;
    default:
      return doingText(need.kind, need.count);
  }
}

function workText(skill: SkillId, family: FamilyId): string {
  switch (skill) {
    case 'foraging':
      return 'go out picking for a while';
    case 'woodcutting':
      return 'chop some wood';
    case 'mining':
      return 'do some mining';
    case 'refining':
      return `refine some ${FAMILY_WORDS[family]} essence`;
    case 'processing':
      return MAKING[family];
    case 'alchemy':
      return BREWING[family];
    case 'runecrafting':
      return `carve some ${family === 'wood' ? 'wooden' : FAMILY_WORDS[family]} runes`;
  }
}

// How someone asks for the first, the second and the third thing. A star is where the thing goes.
const BRING = [
  ['Could you bring {me} *?', '{I} need *.', '{I} could do with *.'],
  ['{I}’ll need * too.', 'And could you spare {me} *?'],
  ['Last of all, {I} need *.', 'And if you’ve got enough, bring {me} *.'],
];
const DO = [
  ['Could you *?', 'Would you *?', 'It would help if you’d *.'],
  ['And would you *?', 'While you’re at it, could you *?'],
  ['Last of all, could you *?', 'If you’ve got time after that, *.'],
];

/** The words of a quest that the game has made up. It says the same thing every time. */
export function endlessText({ id, person, needs }: Quest): QuestText {
  const { why, thanks } = REASONS[person.id][endlessReason(id)];
  // A number from the id, so that each quest chooses its own way to ask.
  const pick = [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const asks = needs.map((need, index) => {
    const ways = (need.kind === 'give' ? BRING : DO)[Math.min(index, 2)];
    const thing = need.kind === 'give' ? GOODS[need.family][need.form] : toDo(need);
    return ways[(pick + index) % ways.length].replace('*', thing);
  });
  const isSeveral = SEVERAL.includes(person.id);
  const ask = [why, ...asks]
    .join(' ')
    .replaceAll('{me}', isSeveral ? 'us' : 'me')
    .replaceAll('{I}', isSeveral ? 'we' : 'I')
    // "We" can start a sentence.
    .replace(/([.?!] )we\b/g, '$1We');
  return { ask, thanks };
}
