import { VERSION } from './version';

/** One version of the game, and what a player will notice about it. */
export interface Release {
  version: string;
  /** The day it went live, as year-month-day. */
  date: string;
  /** What it's about, in a sentence or two. */
  about: string;
  /**
   * The changes, most important first. Everybody can read these from the first minute, so they
   * mustn't give the story away.
   */
  changes: string[];
}

/** Every version with a number, newest first. The first one here has to be the VERSION itself. */
export const RELEASES: Release[] = [
  {
    version: VERSION,
    date: '2027-01-02',
    about: 'This version gives you more to wear, more to master and more to be proud of.',
    changes: [
      'You can wear something on your back now: a cape, a pack or a cloak. It also counts in dreams and for deeds about a full outfit, so it’s worth making one soon.',
      'There are five more kinds of equipment: lanterns, spectacles, coats, shoes and bells. Shoes and bells turn up once you’ve met a familiar. Each new kind has two bonuses, for things like rare finds, research costs and trips.',
      'Mastery does more. Tasks with a material get 5% faster at level 5, fail half as often at level 15, sometimes use no materials from level 35, and give 40% more at level 40 instead of 20%.',
      'The Mastery tab on your character page shows every material you’ve worked with, how far you are and what comes next.',
      'After your first few quests, people also come by with errands. They ask for something simple that you’ve long known how to make, and you hand it over straight from the board. An errand takes up none of your three quest places.',
      'There are more than twenty new deeds, for errands, spells, lost texts, festivals, your research journal and more.',
      'There are new titles too. One is for 100 quests, and one is for an outfit that’s improved and enchanted as far as it goes.',
      'Pushing a boat back out to the void works more often with driftwood, at 50%. It works less often with firefly, moonlit and starlit boats: 25%, 15% and 5%.',
      'The ring in the Call to the Void is red, and the circles on the Waking tab glow more with each one you finish.',
      'You can’t waste a spell any more when it would do nothing.',
      'Each task shows how close you are to the next mastery level, and Send half makes room even when more is waiting at the step.',
    ],
  },
  {
    version: '0.103.0',
    date: '2027-01-01',
    about:
      'This version gives the story a beginning, and makes every screen easier to look through.',
    changes: [
      'A new game opens with a picture and a short introduction. If you’re playing already, it’s the first page on the Story tab.',
      'Every later telling has a short opening of its own. You see it when you begin again, and it stays on the Story tab.',
      'Every task is one row now, on a computer too, so you see more of them at once.',
      'Long lists show your newest materials. The others are behind “Older materials”, which tells you how many of them you can make now. Tasks that you’re doing or have in the queue always show.',
      'On a computer, your mana and the inventory buttons stay in view while you scroll. You choose which lists are open, and long lists hide what you have none of.',
      'The tabs show how many things are waiting for you there.',
      'You can make the text bigger under Settings.',
      'The parts of Settings and of your character page open and close, and Settings shows what you’ve chosen next to each name. The Feedback button is at the top of Settings now.',
      'On a phone, the story comes first on the Story tab until you can draw a circle. Deeds start with the ones you’re closest to, and “?” on the Research tab shows what each subject is about.',
      'The game is easier to use with a keyboard or a screen reader, and it has less to load when it starts.',
    ],
  },
  {
    version: '0.102.0',
    date: '2027-01-01',
    about: 'This version makes the game calmer on a phone.',
    changes: [
      'On a phone, every task is one row. Tap the “i” to see your mastery and the chance of a rare material.',
      'Your side tasks, tools and queue are behind one button next to Stop, with a number that says how many there are.',
      'Your chapter and what’s waiting for you are at the top, where the title was. The title is still on the Story tab.',
      'You choose plants, wood or metals with three pictures next to the skill.',
      'Cards don’t repeat how much mana you have, because it’s always at the top of a small screen.',
      'On a phone, the explanations on the Crafting tab start folded. Tap “?” to read them.',
    ],
  },
  {
    version: '0.101.0',
    date: '2027-01-01',
    about: 'This version changes the pace of the whole game.',
    changes: [
      'When a store is full, tasks that make something for it now wait. They use nothing and teach you nothing until there’s room. The bar at the bottom tells you, and so do the task cards.',
      'Quests, guilds and festivals never ask you to make more of something than fits in its store.',
      'You can send half of what’s full to the valley with one tap, wherever you see that. The apothecary, the log road and the mana channels now take everything from your stores, not only raw materials.',
      'After your first gift a neighbour lends you a cart. It makes room by itself when your task has none left, also while you’re away. Two more come with later seals.',
      'Every fifth level of a work finishes something in the village, and the valley thanks you with mana.',
      'The book is a lot shorter, most of all in the later tellings. Levels need less XP, and circles, gifts and chapters ask for less. Your skills keep their levels.',
      'Circles come about halfway through a telling now, and not at its very end. Each chapter also belongs to a telling, so they come one by one. The last ruin waits for its chapter too. You keep all the chapters and ruins that you have.',
      'Early in your third telling you can choose one of three new perks for free: Second thoughts, A fair swap or Something in the cart. Your fifth telling has three more: A bookmark, A teaching hand and A standing invitation. The others then join the list.',
      'Much later in the game, it speeds up more evenly. What you’ve done before helps you with the big ritual, and levels take more XP for a while.',
      'While the game is closed, tasks, Magic and buildings work at 50% speed instead of 70%.',
      'Quests, events, festivals and daily rewards teach a skill at most 5 levels at once, and a boat from the void at most 10 unless it’s gold. If that leaves out most of the XP, you get mana for the rest.',
    ],
  },
  {
    version: '0.100.0',
    date: '2026-12-31',
    about: 'This version gives you a research journal, and more to research.',
    changes: [
      'There’s a journal on the Research tab. It has twelve pages, and you get the next one whenever you’ve learned enough of all the research. You keep them when you rewrite the myth.',
      'There are nine new subjects: Assaying, Patience, Note-taking, Wayfinding, Fieldwork, Simmering, Penmanship, Chandlery and Fireside lessons.',
      'Somebody at the library has a longer story for you. Its quests come as your research grows.',
      'The best ending now asks for a finished journal too. If you’ve seen that ending already, nothing changes for you.',
    ],
  },
  {
    version: '0.99.1',
    date: '2026-12-31',
    about: 'This version ties more of the game to its story.',
    changes: [
      'You can read now where your apprentice comes from, what the seals are, how your star chart got into your book and who does your second task.',
      'The apothecary, the log road and the mana channels have a part in the story. Once you’ve helped with one of them, a later chapter mentions it.',
      'The story explains better what stays with you when you rewrite the myth.',
      'Nothing about the rules has changed.',
    ],
  },
  {
    version: '0.99.0',
    date: '2026-12-31',
    about: 'This version gives older materials, gardens, camps and mines a use for the whole game.',
    changes: [
      'When a store is full, what your gardens, camps and mines make is no longer lost. It goes into three works for the valley: the apothecary, the log road and the mana channels.',
      'Each level of a work gives you more XP, task speed or mana from Magic. There’s no last level, and old buildings help as much as new ones. The works start again when you rewrite.',
      'You can also give half of your raw plants, logs or ore to a work yourself. You find each one above its buildings on the Buildings tab.',
      'From tier 3 on, new gardens, camps, mines and towers also take some raw materials from an older tier.',
    ],
  },
  {
    version: '0.98.1',
    date: '2026-12-31',
    about: 'This version changes how you concentrate potions.',
    changes: [
      'Each step is now made from the one before it. Three ordinary bottles make a Strong potion, two Strong ones make a Potent one, and so on up to Primal.',
      'The strongest potions take more in all than before: a Primal one adds up to 48 ordinary bottles instead of 20, and more essence and rare materials too.',
      'Perilous and Primal potions are stronger in return. Bottles you already have get stronger as well.',
      'With the perk Slow simmer, a Strong potion takes two bottles instead of three. The other steps always take two.',
    ],
  },
  {
    version: '0.98.0',
    date: '2026-12-30',
    about: 'This version has something new on the Magic tab. It’s very dark out there.',
    changes: [
      'After the first chapter, you can call to the void. You need a loose page from an almanac for it, and each time a paper boat comes in with something on board.',
      'You can keep what it brings, or push it back out and hope for something better. It may not come back at all.',
      'There are six colours of boat. The rarest comes once in 1,000 calls, and the game shows you all the chances.',
      'You get a new page every day, and one for a rewrite, once a day. Now and then one turns up while you’re doing something else.',
      'Every day you come back brings a reward now, and the seventh brings a gift. If you miss a day, only the extra task speed starts again.',
      'There’s a place for code words in Settings.',
      'The whole game has been read and tested again. A few lines are clearer, two deeds no longer have the same name, and enormous numbers are easier to read.',
    ],
  },
  {
    version: '0.97.3',
    date: '2026-12-30',
    about: 'The whole game has been played from beginning to end to look for mistakes.',
    changes: [
      'A quest that you’ve already done part of keeps that progress, even if you rewrite and can’t work on it for a while.',
      'If you rewrite during a fight with a bad dream, the fight ends too. Before, it carried on in the next telling.',
      'Large numbers fit on a narrow phone now, both on the cards and at the top of the screen.',
    ],
  },
  {
    version: '0.97.2',
    date: '2026-12-30',
    about: 'This version is about the story: its parts now agree with each other.',
    changes: [
      'We’ve read the whole story again, and corrected the places where one part said something different from another.',
      'Some lines that were hard to follow are clearer now, and a few numbers and phrases that came back too often have been changed.',
    ],
  },
  {
    version: '0.97.1',
    date: '2026-12-30',
    about: 'This version is about the words: the whole game should be nicer to read.',
    changes: [
      'All of the text in the game has been checked again, and hundreds of lines that sounded stiff or odd have been rewritten.',
      'Most of the changes are in the newest parts of the game. Fights there tell you more clearly what’s happening.',
      'Nothing about the rules has changed.',
    ],
  },
  {
    version: '0.97.0',
    date: '2026-12-30',
    about: 'This version has something new for your workshop: tools that work by themselves.',
    changes: [
      'Once you’ve settled in, you learn how to wake a tool. It weaves cloth, saws planks or smelts bars alongside whatever you’re doing, even while the game is closed.',
      'A tool works at half your speed, and you learn nothing from what it does. While it works, it uses up part of the mana from your Magic upgrades and towers, so it’s up to you when it’s worth it.',
      'New research, two deeds, a perk, a title and a mana shaping make tools need less mana, so you can look after more than one.',
      'Tap your mana to see where it comes from and where it goes.',
      'There are two new scenes, each with a painting, and a few more things to find for whoever uses the tools.',
      'Some parts of the story have changed, mostly towards the end. If you’ve read it already, you’ll find some different words there.',
    ],
  },
  {
    version: '0.96.0',
    date: '2026-12-29',
    about: 'This version has more story, from the first evening to the last.',
    changes: [
      'There are five new scenes between the chapters, each with a painting of its own. If you’re past one of them already, you’ll find it in its place on the Story tab.',
      'Many of the chapters are longer. Keep an eye on the north.',
      'Some of the people you know from the ruins turn up again, and a few old questions have an answer now.',
      'If you’ve finished one of the longer quests or the Long Stair, some of the chapters remember it.',
      'There’s more to read in some of the lost texts, and in every ending.',
      'All of the text in the game has been checked again, and a few things that didn’t fit together have been put right.',
    ],
  },
  {
    version: '0.95.0',
    date: '2026-12-29',
    about: 'This version has something to build that goes on through the whole game.',
    changes: [
      'You know the heap of stones on the hill behind your workshop, where the sheep like to sit? Once you’re a little way into the story, you can find out what it used to be, and build it up again. It’s on the Buildings tab.',
      'You build it in a hundred small stages. Each one is a few small jobs and gives you a small, permanent bonus.',
      'It never starts again. Whatever you’ve built there stays, even when you rewrite the myth.',
      'There’s a new story to go with it, with someone to talk to, old papers to find and a few choices that are only about how you’d like things to look.',
      'Some of the jobs are new: you listen to walls, fill the gaps in damaged pages, look for lost things in the ruins and decide where they go. If you don’t enjoy one of them, somebody can do it for you.',
      'You can see it in the picture of the valley, and it grows with everything you do there.',
      'People have noticed too. There are new events, more to hear on the quest board, something new to ask the guild leaders, and new lines in several chapters.',
      'There are two new titles, and tips for the new area.',
    ],
  },
  {
    version: '0.94.0',
    date: '2026-12-29',
    about: 'This version has somewhere new to explore, and a new way to get stronger for it.',
    changes: [
      'There’s a new area on the Explore tab. Once you’re far enough into the story, one of your digs shows you the way. You go down floor by floor, cast spells at what waits there, and learn new ones on the way.',
      'You can train now, in a new area on the Character tab that opens at the same time. There are five attributes. Training carries on alongside your tasks, even while you’re away, and it helps a little with everything else too.',
      'You can go down as far as you like, and it gets harder all the way. You’ll find 30 different monsters there, more powerful versions of them further down, and something to keep from every tenth floor. Some floors have a rule of their own.',
      'Monsters show what they’re about to do, and each move has a spell that stops it. You can also let the fights go on by themselves, but you get further and find more if you play them yourself.',
      'What you keep from there stands in a room of its own, and each piece is a strong, permanent bonus. It gets better when you win it again further down, or when you go there with empty hands.',
      'What you find there also makes small, permanent improvements to things you already do, such as spells, rituals and potions.',
      'What you wear adds to your attributes, and you can choose one of your outfits for the new area. Two of the words and one of the rituals help as well.',
      'The game shows you where to go: the “Waiting for you” list tells you when there’s something new in the ground, and the first fights wait for you while you learn them.',
      'Familiars can go there on trips too, and tell you what waits further down. A new enchantment makes an item better for your attributes.',
      'There’s also a new familiar, a new path for Mana shaping, a perk, a few deeds, and a quest from the water board.',
    ],
  },
  {
    version: '0.93.0',
    date: '2026-12-29',
    about: 'This version has a new, much shorter tutorial that gets you to the fun sooner.',
    changes: [
      'The tutorial has 12 steps instead of 30 and takes about five minutes. Nearly every step is something to do, and it takes you to your first dig, your first wandering wisp and the first chapter of the story.',
      'What the tutorial no longer explains has tips now, such as levels, the queue, research and quests. They appear when you first need them.',
      'The first dig in the tutorial always has something special in it, and your wisp shows you where to start.',
      'The first chapter of the story comes after 20 materials instead of 100.',
      'On a phone, the tutorial’s card gets out of the way when there’s something to tap.',
      'Good news now pops up during the tutorial too. The question about sound and the news about festivals come a little after it, one at a time.',
      'The list of things to do after the tutorial has new entries, such as your first quest.',
    ],
  },
  {
    version: '0.92.0',
    date: '2026-12-29',
    about: 'This version brings Mana shaping, a game on a star chart that gives you a bonus.',
    changes: [
      'There’s a new area on the Magic tab: Mana shaping. It opens once you’ve carved your first rune. The sections of a star chart light up, and you repeat the pattern. Each round adds one more, and the further you get, the stronger your bonus is and the longer it lasts.',
      'You choose what the bonus is for. There are twelve paths, such as faster tasks, more from quests, or research that does more. After a game you need to rest for 15 minutes, and a new bonus takes the place of the old one.',
      'The bonuses from quests that last until you rewrite the myth have no limit any more. Past 40%, or 20% for task speed and skill XP, more of the same still helps, but less and less.',
    ],
  },
  {
    version: '0.91.0',
    date: '2026-12-29',
    about:
      'This version is about quests: they’re shorter, they give you more, and some of them tell a longer story.',
    changes: [
      'Some people have a longer story for you now, told in five to ten quests. There are six of these stories, and they turn up now and then once you’ve finished a few quests. At the end of each you get a large reward, and the first time also a memento with a small permanent bonus.',
      'Quests ask for much less when you have strong bonuses, so a better workshop makes them quicker. A quest that asks for several kinds of goods wants some from older tiers too.',
      'The board shows whether a quest is quick, standard or long. Standard and long quests give bigger rewards than before, and long ones also teach you a skill.',
      'The bonuses from quests that last until you rewrite the myth can add up to 40% now instead of 25%. For task speed and skill XP it’s 20%.',
      'Quests you’re on already ask for the same as before, until you rewrite the myth.',
      'Tasks, upgrades and actions show how much you have of what they make, and how much fits.',
    ],
  },
  {
    version: '0.90.2',
    date: '2026-12-28',
    about: 'This version lets you consume every plant you have.',
    changes: [
      'You can now consume a plant as soon as you have one, even if your Foraging level is too low to forage it. The same goes for channelling essence.',
    ],
  },
  {
    version: '0.90.1',
    date: '2026-12-27',
    about: 'This version fixes the last few mistakes from another check of every text and picture.',
    changes: [
      'Flamewood and empyrium ore are now on fire in their pictures, as their descriptions say.',
      'Two pictures in the later chapters now match the story.',
      'A few small mistakes in the lost texts, the guild stories and the rune descriptions are gone.',
    ],
  },
  {
    version: '0.90.0',
    date: '2026-12-27',
    about:
      'This version checks the whole game: every text and every picture. That’s why its number is so much higher.',
    changes: [
      'Your keepsake is in more pictures of the story, wherever a chapter mentions it.',
      'Some pictures that didn’t match their texts have been drawn again.',
      'A few parts of the story that contradicted each other now agree, most of them close to the end.',
      'The tips about your keepsake now also appear if you first open the Character tab after a rewrite.',
      'A few deeds, quests and paths have new names, because the old ones were wrong or used twice.',
    ],
  },
  {
    version: '0.24.0',
    date: '2026-12-27',
    about: 'In this version, your keepsake is in the pictures of the story.',
    changes: [
      'Your keepsake is now in some of the pictures of the story, in the form and the colours you’ve given it. If you change it, those pictures change too.',
      'The last parts of the story have new and better pictures. If you’ve got that far already, you can look at them again.',
    ],
  },
  {
    version: '0.23.0',
    date: '2026-12-27',
    about: 'In this version, your keepsake is part of the story.',
    changes: [
      'Your keepsake now appears in the story, under the name and in the form you’ve given it. Some of your older chapters have changed, and you can read them again on the Story tab.',
      'The end of the story is longer, and so are some of the last chapters. If you’ve got that far already, you can read it all again.',
      'The game opens a little faster.',
    ],
  },
  {
    version: '0.22.0',
    date: '2026-12-27',
    about: 'This version gives you more to do with your keepsake after the Waking.',
    changes: [
      'Your keepsake gets stronger when you perform the Waking, and has room for one more mark.',
      'If you’ve started again after the Waking, there’s something new to add to it, once in each book. You can also choose all its marks again. You’ll find both under Keepsake on the Character tab.',
      'Some of what makes your later books faster comes from your keepsake now. They take as long as before, and you have everything for the books you’ve finished already.',
    ],
  },
  {
    version: '0.21.0',
    date: '2026-12-27',
    about: 'This version is about something you keep.',
    changes: [
      'One thing you’ve made stays with you now when you rewrite the myth. You can work on it once more after each seal, and it gets stronger every time. Look for Keepsake on the Character tab after your first rewrite.',
      'You choose its name, its colours, one of six forms and a mark for each seal. The forms are good at different things, and each mark changes a rule of the game.',
      'If you’ve opened seals already, your keepsake is as strong as if you’d had it all along. You only have to choose its form and its marks.',
      'From the ninth tier on, tasks take 2% to 18% longer, and buildings and Magic make less each second. That makes up for what the keepsake adds, so a whole game is as long as before.',
    ],
  },
  {
    version: '0.20.0',
    date: '2026-12-27',
    about: 'This version gives the story more time.',
    changes: [
      'The whole game takes about 30% longer. From the third tier on, tasks take longer, and buildings and Magic make less each second. The first two tiers are as quick as before.',
      'Prices, XP and everything you have already are the same as before.',
      'The title Quicker Than Ink gives you 5 hours now instead of 4.',
      'Some texts say more exactly what you keep when you rewrite the myth.',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-12-27',
    about: 'This version is about what comes after the Waking.',
    changes: [
      'If you’ve performed the Waking and started again, there’s more to find: new pages on the Story tab, new events, and something new in the picture of your valley. Some people and some things have more to say as well.',
      'If you look at your older chapters again, you may find a note in the margin.',
    ],
  },
  {
    version: '0.18.0',
    date: '2026-12-27',
    about: 'This version is about the story up to the Waking.',
    changes: [
      'The book, the tutorial and many of the chapters say more clearly why you want to perform the Waking, and why you have to become stronger first.',
      'People have started to talk about Moonwell Pass, where every herb in the world is said to grow. There’s a new scene about it, for players who have drawn seven circles.',
      'Your familiars can go on trips to one more place, from Wayfaring level 56. There are six new notes to bring home.',
      'You can read all your older chapters again on the Story tab, with their new words.',
    ],
  },
  {
    version: '0.17.0',
    date: '2026-12-27',
    about: 'This version is about the very end of the story.',
    changes: [
      'The story can end in four ways now, and what you’ve done decides which one you get. If you’ve seen the last ending already, that still counts.',
      'The last five chapters come after the end now. If you’ve read any of them, you keep those.',
      'The page at the back of the collection book has a new text.',
    ],
  },
  {
    version: '0.16.0',
    date: '2026-12-27',
    about: 'This version also changes what comes after the Waking.',
    changes: [
      'If you’ve performed the Waking and chosen something on the Story tab, some of the things there do more than before, or something different. Have another look at the cards.',
      'What you had chosen before still counts, and gives you the new version.',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-12-27',
    about:
      'This version changes what comes after the Waking. If you haven’t got that far yet, we’d rather not tell you about it here.',
    changes: [
      'If you’ve performed the Waking, there’s something new for you on the Story tab. Anything you had there before counts for the new version.',
      'If you had chosen something there that has gone, you get something else for every book you’ve passed on.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-12-26',
    about: 'This version changes what a rewrite needs, and how much you make while you’re away.',
    changes: [
      'Seals look at the average level of your skills now, so a strong skill can make up for a weaker one. Each seal also has a minimum that every skill needs.',
      'The Rewrite screen shows your average, and every skill that is still below the minimum.',
      'From the second seal on, levels can go 4 higher than before until you open the next one.',
      'While the game is closed, tasks, Magic and buildings now work at 70% speed and stop after 12 hours. Trips, eggs, leads and your garden go on as before.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-12-26',
    about: 'This version puts everything you make on one tab.',
    changes: [
      'The Processing tab is now called Crafting. It has four areas: Processing, Alchemy, Runecrafting and Equipment.',
      'You find Process and Refine under Processing, and Brew and Concentrate under Alchemy.',
      'You make, improve and enchant items under Equipment on the Crafting tab, and write words on them there too. The Equipment tab still has what you’re wearing, your outfits and your familiars.',
      'An empty slot on the Equipment tab has a button that takes you to what you can make for it.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-12-26',
    about: 'This version is about how the game looks. Nearly every picture has been painted again.',
    changes: [
      'Materials, potions, runes, equipment and buildings look like what they’re made of: metal shines, wood has grain, and cloth is woven.',
      'All the familiars have fur, feathers or scales, and eyes that look back at you.',
      'The chapter paintings and the portraits have more detail, and you can see the brush strokes.',
      'Trips, ruins and festivals have new skies, mountains and woods.',
      'Everything you can dig up has been painted again, and so have the bad dreams, the flowers in the garden, the guild crests and you in the mirror.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-12-26',
    about: 'This version makes the first hour easier for new players.',
    changes: [
      'The tutorial has 30 steps instead of 37. The other things it explained now have tips, which appear when you first need them.',
      'Other news waits while a step of the tutorial is open, so it doesn’t cover what you’re reading.',
      'When you finish the tutorial, you get a list of things to do next. It ticks them off as you do them.',
      'Your first quest is a short one.',
      'Areas you can’t use yet are hidden. Each one appears on its tab, with a dot, once there’s something you can do there. After your first rewrite you always see nearly all of them.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-12-26',
    about: 'This version is about potions. Each one now does something of its own.',
    changes: [
      'No two tonics, oils or tinctures help with the same things any more. Low tiers do one thing well, and higher tiers do up to five at once.',
      'You can concentrate potions on the Processing tab. It takes several bottles to make one that’s stronger, and there are five steps, from Strong to Primal.',
      'The strongest potions also have drawbacks. A higher Alchemy level and a new perk make those smaller, and another new perk saves you bottles.',
      'You no longer choose a use for each potion. If a potion was working when you last played, it carries on with its new effects.',
      'On the Alchemist’s path, two tonics, two oils and two tinctures can work at the same time.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-12-25',
    about:
      'This is the first version with a number. The whole story is in it, and testers are playing it before the real release. These are the biggest changes from the days before it.',
    changes: [
      'Crafting is a skill now. It levels up as you make things, and at a higher level you make better items more often.',
      'The story has five new short scenes between its chapters.',
      'There’s a lot more to do after the Waking. The Story tab shows you where to start once you get there.',
      'Each chapter has a painting, the people who give you quests have faces, and there’s new music.',
      'The tutorial is shorter and takes about 15 minutes. Some of it has moved to tips that appear when you first need them.',
      'The task queue works properly: tasks start when it’s their turn, and you can choose how many times each one runs.',
      'Settings has a list of what’s new, and the credits.',
    ],
  },
];
