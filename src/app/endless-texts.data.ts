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
      why: 'It’s all mud out here, and the geese think it’s marvellous. I’ve only got two hands, and I need both of them for the geese.',
      thanks: 'That’s a whole day I’ve got back. I spent it scrubbing geese, but still.',
    },
    {
      why: 'There’s a gosling that follows me everywhere, and I can’t get a thing done without treading on it.',
      thanks: 'It follows you now, I notice. Bring it back when it gets tired.',
    },
    {
      why: 'The gander’s turning twelve, and I’m making a fuss of him. There’s a lot to get ready.',
      thanks: 'He bit the cake, and then he bit my sister. He’s had a lovely day.',
    },
    {
      why: 'There’s a goose up my chimney, and it’ll take me all day to coax her down. The rest of my list will have to be yours.',
      thanks:
        'She’s out. She’s black from beak to tail, and very proud of it. You got more done today than I did.',
    },
  ],
  fence: [
    {
      why: 'The goat’s eaten my list of jobs, so this is what I can remember of it.',
      thanks: 'That’s everything, I think. If it wasn’t, the goat’s not saying.',
    },
    {
      why: 'The lambs are three weeks early, and I haven’t slept since Sunday. I’m behind with all the rest.',
      thanks:
        'There’s eleven of them, and they’re all on their feet. I’m going to bed now, at two in the afternoon.',
    },
    {
      why: 'There’s snow on the top field, so I’ll be up there digging sheep out. Would you look after things down here?',
      thanks:
        'I found all the sheep and one of my own boots from last year. You’ve kept the place better than I do.',
    },
    {
      why: 'I’m taking the ewes to market, and I never get back before dark. I’d like to come home to fewer jobs than I left.',
      thanks:
        'I sold the lot, apart from the goat. Nobody wants the goat. But the work’s done, and I’m grateful.',
    },
  ],
  lamps: [
    {
      why: 'They’ve given me the streets by the river as well as my own. It’s forty more lamps, and I’ve still got the same pair of legs.',
      thanks:
        'I got round them all before midnight. The river ones have never had anybody say good night to them before, so I did.',
    },
    {
      why: 'The moths have found my lamps, all of them at once, and I spend half the night shooing. I’m behind with everything.',
      thanks:
        'They’ve gone to look at the moon instead. Thanks to you I’d nothing else to do, so I watched them go.',
    },
    {
      why: 'There’s an inspector coming to see if the lamps are bright enough. I’d like to look as if I’m ready.',
      thanks: 'He needed to borrow a lamp to write his report. It says we’re satisfactory.',
    },
    {
      why: 'It’s dark by four, so my round starts before I’ve finished my lunch. I could do with some help in the daytime.',
      thanks: 'I had a pudding today. I sat down for it. I’d forgotten that you could.',
    },
  ],
  shelves: [
    {
      why: 'I take every pot down once a year and dust behind it. That’s this week, so please don’t slam anything, and please help.',
      thanks:
        'All of them are back up, and I only had to apologise to one. You’ve a very light step.',
    },
    {
      why: 'A lady from the museum’s coming to look at my collection. I’m so nervous that I’ve stopped getting anything done.',
      thanks:
        'She stayed for six hours and cried at the teapots. I’ve been invited to give a talk. I shan’t, of course.',
    },
    {
      why: 'I’ve found that I own the same pot twice. I need to sit with that for a while, so could you see to these?',
      thanks:
        'I’ve looked again and the handles are different. What a relief. And everything’s done, too!',
    },
    {
      why: 'I’ve cracked a lid. It was me, there’s nobody else to blame. My hands won’t stop shaking, so I’m asking for yours.',
      thanks: 'I’ve turned the crack to the back. You were kind about it, and I’ll remember that.',
    },
  ],
  tools: [
    {
      why: 'It’s been blowing since Monday. Every roof that I’ve ever done wants looking at, and I can’t be on the ground as well.',
      thanks: 'They all held. Someone else’s didn’t, and I’m trying hard to be sorry about it.',
    },
    {
      why: 'I’ve twisted my knee, and I’m not allowed up a ladder till it’s mended. I’ve told everyone you’re as good as me.',
      thanks:
        'The knee’s better. I hear you were quicker than me, and I’d like you to keep that quiet.',
    },
    {
      why: 'The school’s got a hole in its roof, and they’ve asked me to be done before the holidays end. I’ve got one weekend.',
      thanks: 'I finished with an hour to spare. The children wanted to keep the hole.',
    },
    {
      why: 'There are swallows nesting in the roof I’m meant to be mending, so I’ve got to wait. I might as well catch up on everything else.',
      thanks:
        'They’ve flown! You did more than I’d have done in the time. I kept stopping to look at the nest.',
    },
  ],
  well: [
    {
      why: 'It’s wash day for the whole street, and it’s our well, so we’re the ones in charge. We can’t leave the queue.',
      thanks: 'That’s everybody clean. Somebody’s left a sock, and nobody will admit to it.',
    },
    {
      why: 'The well’s frozen, and we’ve been taking turns to shout at it. Would you get on with the rest while we do that?',
      thanks:
        'It cracked at noon with a noise like a cannon. Dot says it was her shouting that did it.',
    },
    {
      why: 'We bought a bigger bucket, and now none of us can lift it. We’re behind with everything until our arms recover.',
      thanks:
        'We’ve sold it to Tam Orrin. He’s using it as a bath. Thank you for keeping us going.',
    },
    {
      why: 'Two of us aren’t speaking, and the third’s worn out from carrying messages. It’d be good if somebody else did the work today.',
      thanks:
        'We’ve made up. Nobody can remember what it was about, though we’ve each written down who won.',
    },
  ],
  cough: [
    {
      why: 'There are nineteen people in my waiting room, and it’s only got four chairs. I can’t get out to do anything else.',
      thanks:
        'I saw the last of them at midnight. Two of them only came for the company. You’ve saved my week.',
    },
    {
      why: 'The village has had a dance, so I’ve got eight sprained ankles to bandage. You’ll have to be my legs as well.',
      thanks:
        'They’re all hopping about already, and they’re planning another dance. I’ve hidden everybody’s good shoes.',
    },
    {
      why: 'The horse is resting, so I’m doing my round on foot. It takes twice as long, and I’ve got a list at home.',
      thanks:
        'I came in soaked and found it all done. I sat down and laughed. The horse is much better.',
    },
    {
      why: 'I’ve got to count every bandage and bottle by the end of the week, and people won’t stop being ill in the meantime.',
      thanks:
        'It all adds up, apart from one jar of leeches. If you see them, don’t run. They like that.',
    },
  ],
  wheel: [
    {
      why: 'A sack’s burst, and I can’t find the floor. Until I’ve swept, I’m no use to anyone.',
      thanks:
        'I’ve found the floor. I’d forgotten that it was green. Everything else was finished before I was!',
    },
    {
      why: 'Somebody’s ordered two hundred loaves’ worth of flour. I said yes before I’d thought about it, and now I’ve thought about it.',
      thanks:
        'It went out on time. They’ve ordered again, and this time I thought first and then said yes.',
    },
    {
      why: 'There’s hardly any water in the river, so I’m turning the wheel by hand. I can’t do anything else at the same time.',
      thanks: 'It’s rained at last. I’ve got arms like a blacksmith, and nothing left on my list.',
    },
    {
      why: 'It’s mice. The cat’s made friends with them, so I’m dealing with it myself, and it takes all day.',
      thanks:
        'They’ve moved out to the hedge, and the cat visits. I’d never have managed without you.',
    },
  ],
  wedding: [
    {
      why: 'We’re going to see their mother. She’s got opinions about me, and I’d like to turn up having done something useful.',
      thanks: 'She said I was better than she’d expected! I’ve asked for that in writing.',
    },
    {
      why: 'We’re painting the kitchen, and we’ve each bought a different yellow. It’s going to take longer than we thought.',
      thanks:
        'We’ve used both. It looks like an egg. We love it, and we’d never have finished if you hadn’t helped.',
    },
    {
      why: 'It’s nearly our anniversary, and I’ve got a surprise planned. I need somebody else to look busy, so that I don’t look guilty.',
      thanks:
        'They’d planned one too, for the same hour. We both jumped out from behind the same door.',
    },
    {
      why: 'I’m learning to cook, and it needs all of my attention. Last time I looked away I lost a saucepan.',
      thanks: 'It was soup, in the end. It was meant to be a cake, but it was very good soup.',
    },
  ],
  kiln: [
    {
      why: 'The kiln’s lit, and I can’t take my eyes off it until tomorrow night. Everything outside this shed is yours.',
      thanks: 'Not one cracked! I came out and the whole list was done. I thought I’d dreamed it.',
    },
    {
      why: 'I’ve got an order for a hundred plates, and they want them all the same size. I’ve never made two things the same size.',
      thanks:
        'They’re a hundred different sizes, so I’ve told them it’s a set. They were delighted.',
    },
    {
      why: 'I’ve been digging clay all week, and it’s got into my bed, my bread and my beard. I’m going to spend today washing.',
      thanks: 'I found a spoon in there, in the beard. Thank you for giving me the day.',
    },
    {
      why: 'A pipe’s burst and the clay store’s a pond. I’ll be bailing until it’s dry, and I’m expecting to be cross.',
      thanks:
        'It’s dry, and I was cross. You had the sense to stay out of the way and get on with things.',
    },
  ],
  kettle: [
    {
      why: 'Everyone’s got family coming, and everyone’s just found out that their big pot leaks. I’m working day and night.',
      thanks:
        'That was the last one, and nobody went without soup. I’ve got burns in places I can’t explain.',
    },
    {
      why: 'I’ve bent the axle on my cart, so I’m stuck here until I’ve beaten it straight. The people down the road are still waiting for me.',
      thanks:
        'It’s straight. The horse can’t tell the difference. They’ve been told who really did the work.',
    },
    {
      why: 'I’ve taken on an apprentice. He’s keen, and he’s dropped everything I own. I need a hand from somebody who doesn’t.',
      thanks:
        'He soldered his own sleeve to a teapot, and it was the neatest join I’ve ever seen. He’ll do.',
    },
    {
      why: 'I’ve lost my good hammer. I can’t think about anything else until I’ve found it, so would you do some thinking for me?',
      thanks:
        'I was using it as a doorstop. Don’t tell anyone. You’ve done lovely work, and I can see that now.',
    },
  ],
  signpost: [
    {
      why: 'Every room’s taken, and there’s a man asleep in the bath. I can’t leave the kitchen, and I’ve got a list as long as your arm.',
      thanks:
        'They’ve all gone, and they’ve left the place spotless. The one from the bath left a tip.',
    },
    {
      why: 'We’ve got a quiz on tonight, and last time there was a fight over the capital of Upper Senn. I need to be ready.',
      thanks:
        'There wasn’t a fight. The answer was a draw, for the first time in history. Have a drink, you’ve earned it.',
    },
    {
      why: 'The cook’s run off with a man who sells umbrellas. I’m doing her work and mine, so I’m asking you to do some of it.',
      thanks:
        'She’s back. She says it never rained. I’ve put her wages up, and I’d put yours up if I paid you.',
    },
    {
      why: 'I’m having the sign repainted, and the painter can’t do faces, so I’ve got to stand here and be looked at all day.',
      thanks:
        'It looks like my uncle, but it’s a good likeness of him. Thank you for keeping the place running.',
    },
  ],
  harvest: [
    {
      why: 'It’s the fête on Saturday, and all of us are on the committee. Nobody’s doing anything apart from voting.',
      thanks:
        'It went very well. The marrow won, by eleven votes to nine, and we’d like you to join the committee.',
    },
    {
      why: 'Somebody left a gate open, and there are cows in every kitchen in Lower Senn. We’ll be a while.',
      thanks:
        'The last one’s gone. She’d shut herself in the pantry. We came out and found that you’d done our work as well.',
    },
    {
      why: 'Old Nan’s got us all doing exercises in the square, and by the time we’ve lain down for a bit it’s the afternoon. We’re getting behind.',
      thanks:
        'We can all touch our knees now. Old Nan can touch the floor. We did them outside your house today, and we hope it was you who waved.',
    },
    {
      why: 'The bridge is down, so half of us are on the wrong side of the river. This half can’t do it all.',
      thanks:
        'It’s up again. The other half had a very nice time, it seems. We’ve told them how hard you worked.',
    },
  ],
  clock: [
    {
      why: 'I’ve wound the wrong clock, and now it’s Tuesday in my workshop and Wednesday outside. I’m rather behind.',
      thanks: 'I’ve caught up, thank you. I had two lunches on the way. I may do it again.',
    },
    {
      why: 'I’m repairing a cuckoo clock, and the cuckoo won’t come out. I shall have to be patient with it, which takes time.',
      thanks:
        'It came out at noon and it won’t go back. I’ve given it a little scarf. You’ve been most helpful.',
    },
    {
      why: 'I’ve mislaid my spectacles. I can see your outline, and I believe it’s nodding. Would you help me until I’ve found them?',
      thanks:
        'They were on my head. Everybody knew. It’s been a very productive day, from what I can see of it.',
    },
    {
      why: 'The big clock at Upper Senn has stopped, and I’m going to be inside it until it starts. I’ve left some things undone.',
      thanks: 'It’s going. I’m told that you can hear me sneeze on the hour. I’m obliged to you.',
    },
  ],
  loom: [
    {
      why: 'The cat’s been in the wool. I’ve found one end, and I’m following it. I may be some time.',
      thanks:
        'I found the other end. It was in the cat’s bed, under the cat. All that work got done while I was gone!',
    },
    {
      why: 'The hill farms want blankets before the frost, all of them, all at once. I haven’t left my loom since Tuesday.',
      thanks:
        'The last one went out this morning. I stood up and my knees clicked like shuttles. Bless you.',
    },
    {
      why: 'There’s a mistake in my pattern, and I’ll have to stare at it until it shows itself. I can’t do that and be useful.',
      thanks:
        'It was upside down, and so was I, nearly. You’ve done such a lot. Come and sit by the stove.',
    },
    {
      why: 'I’m dyeing today, so everything I touch goes blue. It’d be better if somebody else touched things.',
      thanks:
        'I’m still blue up to the elbows. The postwoman waved, and I waved back, and she screamed.',
    },
  ],
  pedlar: [
    {
      why: 'I’ve bought eleven hundred left-handed gloves. It’s a long story, and I need to be somewhere else while I sort it out.',
      thanks: 'I’ve sold them as pairs. Nobody’s noticed. If they ask, you’ve never met me.',
    },
    {
      why: 'I can’t stay, I never can. But I’ve got a little job for somebody quick, and I heard your name at the last three inns.',
      thanks: 'That was quick! I’ll mention you at the next three. I’ll make you sound taller.',
    },
    {
      why: 'I’ve got something you’d like, and I’m short of a few things myself. I don’t do money. It’s heavy, and it’s got faces on it.',
      thanks: 'A fair swap, I’d say, and I’d say it wherever I happened to be. Mind how you go.',
    },
    {
      why: 'The donkey’s sat down outside your gate, and she won’t move till she’s ready. We might as well make ourselves useful.',
      thanks:
        'She’s up. It wasn’t anything we did. She looked at the hill, and sighed, and off she went.',
    },
  ],
  moon: [
    {
      why: 'I’ve got seven babies due, and they’ve all chosen the same week. I shan’t be home to do anything for myself.',
      thanks:
        'Seven, all well, and one’s been named after you. I did tell them it was a funny name for a baby.',
    },
    {
      why: 'It’s twins at the Croft house, and I’ll be there all night, I should think. I’ve left everything else half done.',
      thanks:
        'A girl at five to midnight, and a boy at five past, so they’ll have different birthdays. Thank you for finishing up.',
    },
    {
      why: 'I’m teaching a class for new fathers, and it isn’t going well. I need all my patience, so I’m giving my jobs away.',
      thanks:
        'They’ve all learned to fold a nappy, though one’s folded his hat. You’ve a gift for being useful quietly.',
    },
    {
      why: 'There’s a farm so far up the valley that I’ll be two days walking there. Will you mind things until I’m back?',
      thanks:
        'I got there just in time, and they’d already put the kettle on. Everything here was better than I’d left it.',
    },
  ],
  market: [
    {
      why: 'We open at midnight, or shortly before it, and I’ve nobody to help me set up. The last one’s now stock.',
      thanks: 'A good night. You needn’t worry about your shadow, I put it back where I found it.',
    },
    {
      why: 'I’ve a customer who wants something that he can’t describe. I’ve got to be polite to him, and it’s taking all of me.',
      thanks:
        'He wanted a sandwich. After all that! I must say that you’ve been a pleasure to deal with.',
    },
    {
      why: 'I’m closing down. I do it every year, it’s very good for trade. I could use somebody who does what they’re asked.',
      thanks:
        'I’ve closed, and I open again tomorrow. Here’s what we agreed. I’ve written it down, so it’s true.',
    },
    {
      why: 'One of my boxes was open this morning. It’s fine. Don’t look behind you. Could you keep busy, and look normal?',
      thanks:
        'It’s back in its box, and it says that it likes you. I shouldn’t answer, if I were you.',
    },
  ],
  cistern: [
    {
      why: 'We’ve found a form that we’ve never filled in. It’s about everything we haven’t done, so we’d like to do some of it first.',
      thanks: 'We’ve written ‘none’ all the way down. It’s the best form we’ve ever sent.',
    },
    {
      why: 'There’s a drip in the office. We’ve formed a committee, and we take turns with the bucket, so we can’t go out.',
      thanks: 'We found it, and it was the tea urn. The committee’s been thanked and dissolved.',
    },
    {
      why: 'We’ve got to write down what we did this year. It’s a short report at the moment. Could you do something, so we can put it in?',
      thanks:
        'It’s four pages now! We’ve called you ‘our department of works’. We hope that’s all right.',
    },
    {
      why: 'We’re having our staff outing, and both of us are going, so there’ll be nobody here. Would you be the water board till five?',
      thanks:
        'We went to see the river. It was very well run. The office was tidier than when we’d left it.',
    },
  ],
  stars: [
    {
      why: 'I’ve got homework, and it’s to help somebody, but I’m helping you to help me, so that’s two people. It’s due tomorrow.',
      thanks: 'I got a gold star!!! I’m not giving you it, but you can look at it.',
    },
    {
      why: 'I’m going to space on Saturday. Mum says that I’ve got to be back for tea. There’s lots to do first and I’m the only one who’s in charge.',
      thanks:
        'I went really high up. It was the tree, but I was higher than my brother’s ever been.',
    },
    {
      why: 'I’ve started a club, and you’re in it. There’s me and you and a worm. This is what you’ve got to do to stay in.',
      thanks: 'You’re the deputy now. The worm was the deputy, but it left.',
    },
    {
      why: 'It’s raining, so there aren’t any stars, and I’m bored of being nine. Can you do this and tell me about it?',
      thanks:
        'That was a good story! It’s stopped raining now. There’s one star, and I saw it first.',
    },
  ],
  post: [
    {
      why: 'I’ve got a letter that only says ‘You know who’. I’ve tried half the valley already, and my own jobs aren’t getting done.',
      thanks:
        'It was for the goat. I don’t know how I knew. It ate the letter, and it seemed pleased with the news.',
    },
    {
      why: 'I’ve got new boots, and they hurt so much that I’m doing my round at half speed. Would you make up the difference?',
      thanks: 'They’ve softened up at last. I did the whole round today and skipped the last bit.',
    },
    {
      why: 'It’s Valentine’s week, and my bag weighs as much as I do. Everyone in this valley’s in love, and nobody’s helping me.',
      thanks:
        'All delivered. There was one for me at the bottom. It isn’t signed, but it smells of lamp oil.',
    },
    {
      why: 'There’s a new dog at number six, and I’ve got to win him over. I’ve set the day aside for it.',
      thanks:
        'He carries the bag for me now. It took a sausage and a long talk. I couldn’t have done it without the time.',
    },
  ],
  books: [
    {
      why: 'It’s our week of silence, so I’m writing this down. I can’t ask anybody for anything until Sunday. You don’t count, if you’re reading.',
      thanks:
        'I can talk again. I’d saved up something good to say, and I’ve forgotten it. Thank you will have to do.',
    },
    {
      why: 'I’m up the tall ladder, sorting the top shelf. I won’t be down until I’ve got to Z, and I’m only on D.',
      thanks:
        'Z was one book about zinc. I came down to find that you’d been busy, and that it was autumn.',
    },
    {
      why: 'Somebody’s drawn a beard on every saint in the big psalter. I’ve got to rub them all out, and there are a lot of saints.',
      thanks:
        'I left one beard. It suited him. You’ve been a great help, and nobody would draw a beard on you.',
    },
    {
      why: 'The reading group meets tonight, and none of us has read the book. It’s nine hundred pages long, so I’ll be busy until then.',
      thanks:
        'Nobody else had finished it either. We talked about soup. It was our best meeting yet.',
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
  wood: 'brew some oil',
  metals: 'brew some tincture',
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
