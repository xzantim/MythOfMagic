/** What someone says when they ask for help, and when they have had it. */
export interface QuestText {
  ask: string;
  thanks: string;
}

/**
 * The words of every quest, by its id. This file is big, so only quest-board.ts imports it, and the
 * browser fetches the two together the first time that the player opens it.
 */
export const QUEST_TEXTS: Record<string, QuestText> = {
  geese1: {
    ask: 'My geese have moved into that old house you’re digging up, and now they’re all wheezing. Could you chase them out while you’re in there, and bring me something green to put in their mash?',
    thanks:
      'They’re home, and in a foul temper. One of them had been sitting on this map. I think it’s meant for you.',
  },
  geese2: {
    ask: 'I line the nests with whatever’s growing, and I’ve used up everything this side of the lane. Would you go out picking for a while? I don’t need any of it. I only want to walk behind you and see where you find it.',
    thanks:
      'I’ve been going to the wrong side of the hill for thirty years. You showed me yours, so here’s mine: pick before the dew’s off.',
  },
  geese3: {
    ask: 'The gander’s feet are cold and he takes it out on the postman. I need cloth to wrap them in. And could you make something yourself, anything at all, while I watch how you do a hem?',
    thanks:
      'He’s kicked one off already, but the postman says it’s the thought. You waste a lot of cloth, dear. I’ve marked where you could cut it closer.',
  },
  geese4: {
    ask: 'Something’s getting into the coop at night, and it shuts the gate after itself. Put a couple of wisps where I can see by them, would you? And do some foraging along the hedge, and tell me if you see tracks.',
    thanks:
      'It was my sister, borrowing eggs. She could have asked. You’ve got sharp eyes, anyway, and they’ll be sharper after a week of that hedge.',
  },
  geese5: {
    ask: 'I make an ointment that’s good for everything, and I’ve run out of the part that works. Could you brew me some tonic to put in it? Try a bottle or two yourself first. I’d like to know it’s safe.',
    thanks:
      'Well, you’re still standing. I’ve rubbed some on the cat. The trick with a tonic is to stop stirring before you want to.',
  },
  geese6: {
    ask: 'I’ve promised them a pond. The ground’s all rock, so I need you to mine a hole in it, and I’d like some of the odd stone you find beside the ore, for the edge. If anything strange turns up while you’re working, deal with it, please. I’ve got enough on.',
    thanks:
      'They got in before the water did. Take these, they came up where we dug. I’ve washed them, mostly.',
  },
  geese7: {
    ask: 'They’ve started to lay and they won’t stop. I need planks for a bigger shed. And could you do a bit of building on your own land, and put up some more storage while you’re at it? I’d like to leave a few hundred eggs with you.',
    thanks:
      'The shed’s full, and so’s yours. The geese walked round your new buildings and only hissed at one of them. I’d look at that one again.',
  },
  geese8: {
    ask: 'All of them are staring at the same field. They’ve done it for three days. I’d like you to dig about until you’ve got your eye in, and clear one site right down to nothing. Pick me some fodder in between, as they won’t leave the spot to eat.',
    thanks:
      'They’ve gone back to staring at me. I drew a line from each beak and put a cross where they met. You’ll want to look there.',
  },
  geese9: {
    ask: 'I’ve got two hundred geese and enough feed for eighty. I need greens, a lot of them, and berries or mushrooms on top. Read up on Green thumb before you start, or you’ll strip my hedges bare and there’ll be nothing next year.',
    thanks:
      'They’ll be fat as bolsters. I’ve never seen the hedges cut so kindly, and they’re thicker already. You can pick there whenever you like.',
  },
  geese10: {
    ask: 'It’s the Senn show on Sunday, and I’m entering the gander. He needs a coat, so I want good cloth, and I’d like you to make a couple of things and improve what you’ve got, so we don’t look shabby standing next to him. Have one of your animals home from its travels as well. He behaves better with company.',
    thanks:
      'He bit the judge and won anyway. She said she’d never seen such presence. I told everybody who’d dressed him, and they all asked what your secret was.',
  },
  fence1: {
    ask: 'The wind took my fence and then my gate. I need timber for new ones. And would you send one of your animals to the walled orchard? I think my goat’s in there.',
    thanks:
      'Your little friend brought the goat back by the ear. I’ve shown it how I whistle for the dogs. It picked that up quicker than the dogs did.',
  },
  fence2: {
    ask: 'My back’s gone, and there’s a whole stand of trees I should have been through by now. Would you do some chopping up there? Keep what you cut. I only need the light to get in.',
    thanks:
      'The top field’s had sun on it for the first time since my dad died. I’ve sharpened your axe while you were eating. You’ll notice.',
  },
  fence3: {
    ask: 'She’s gone in and she won’t come out, and it’s pitch dark. I need planks for a ramp. Bring a wisp if you can catch one, so I can see which end of her I’m talking to.',
    thanks:
      'It was the wrong end. She’s out now, and she’s very fond of you. You learn a lot about carpentry when a goat’s watching.',
  },
  fence4: {
    ask: 'The barn’s leaning on the oak, and the oak’s getting tired. I need planks and some bars for brackets. It’d help to see how you do yours, so put up some more buildings of your own first and I’ll copy.',
    thanks:
      'It’s straight, or the hill’s crooked too. I’ve been over to look at your corners again. If you wedge them the way I did mine, they’ll take more weight.',
  },
  fence5: {
    ask: 'I’ve got ninety fleeces and I’ve never woven a thing in my life. Could you do some weaving where I can see you? Pick some plants for the dye while you’re out, too. My wife wants a green one.',
    thanks:
      'It’s come out brown. She says it’s the best brown she’s ever seen. Here, we had a lot of the dye plants left over.',
  },
  fence6: {
    ask: 'They’re all coming tonight. I need tonic for the ewes, and I need your animals here, so call a couple of them home from wherever they’ve got to. They’re small enough to get into the corners.',
    thanks:
      'Thirty-one lambs, and yours sat up with every one. They’ve learned to do a job without being told twice. I wish you’d leave me one.',
  },
  fence7: {
    ask: 'The ram’s found out he can knock things over at the old mill. Dig round it for me, would you, so there’s less for him to climb on? And improve your gear first, as he’ll have a go at you too.',
    thanks:
      'He got you once, I saw, but you stayed up. He’d dug out more than you had with those horns. I’ve picked the shiny bits out for you.',
  },
  fence8: {
    ask: 'The cart’s been in the ditch three times this week, and I was only driving it twice. The track needs ore and rubble underneath, so I need what you’ve got, and then I need you to go back and mine some more. Make some room in your stores first. It comes out faster than you’d think.',
    thanks:
      'You can get up here in half the time now. So can my mother-in-law. I’ve cut you a short way through the bottom field as well.',
  },
  fence9: {
    ask: 'I’m doing the whole boundary this year, all two miles of it. I need the bendy sort of wood, the kind that grows between the big trees, and I need you out there chopping with me. Have a look at Forestry first. A hedge knows when you’re guessing.',
    thanks:
      'You could walk along the top of that. I’ve been doing this since I was six, and you’ve only cut your thumb the once. Here’s how I hold the billhook.',
  },
  fence10: {
    ask: 'Don’t ask. My daughter’s eight, and it’s been planned since spring. We need cloth for a veil and greenery for the aisle, and she wants some of your magic writing on something, a couple of words, wherever you like. And if any small emergencies come up on the day, could you see to them? I’ll be giving the bride away.',
    thanks:
      'She ate the veil and half the aisle. Best day we’ve had here in years. My daughter says you’re to come to the christening.',
  },
  lamps1: {
    ask: 'I’ve run out of oil, and the wisps keep sitting in my lamps to be admired. Catch a few of them, please, and I could do with some bars to mend the brackets they’ve bent.',
    thanks:
      'The brackets are straight, and there’s nothing in my lamps but flame. You see a lot from up a ladder at night, so I’ve marked a place for you where the ground glows.',
  },
  lamps2: {
    ask: 'There are sixty lamps on the north road, and I’ve been filling every other one and hoping. I need oil. Good oil, please. The last lot smelled of herring.',
    thanks:
      'I had all sixty lit by nine. If you stand at the end you can’t tell which are mine and which are your wisps. I’ve turned a few of the reflectors your way.',
  },
  lamps3: {
    ask: 'I’ve got to write down how many wisps there are for the parish, and they won’t keep still. Would you catch some, one at a time, so I can put a tick next to each?',
    thanks:
      'Either there are four or there’s one that keeps coming back. I’ve written four. You’ve got a very steady hand with them. What do you do, talk to them?',
  },
  lamps4: {
    ask: 'It goes out every night at ten to three, and I’m sick of walking down there. I thought a rune or two on the post might help. Write a word on something of your own first, so I can see how the letters are meant to join up.',
    thanks:
      'It’s still lit. It’s got a very smug look about it. I noticed something about your letters, by the way: they’re stronger if you cut the last stroke first.',
  },
  lamps5: {
    ask: 'Mine folds up when it feels like it. I need planks for a new one, and I’d like to see you make something and then improve it a bit, because I’ve only ever learned the first half of that.',
    thanks:
      'I’ve been up and down it all evening for the fun of it. You buy your nails from the wrong person. Tell her I sent you.',
  },
  lamps6: {
    ask: 'You couldn’t see your own hand last night. I walked into a cow. If you could make plenty of mana for a while, the glow gets everywhere, and that’s worth more than my lamps. A few wisps caught and tied along the lane wouldn’t hurt.',
    thanks:
      'It was like walking about inside a pearl. There was more than the lane could use, so I scooped up what was left. Is a bucket all right?',
  },
  lamps7: {
    ask: 'It’s my first in nine years. I need enough oil for the round, and two of your animals back from their travels to carry it, as nobody else can reach the hooks on Mill Row. Something’s bound to go wrong. Would you see to it?',
    thanks:
      'I sat in a chair. It was very odd. Yours did the whole round and left paw marks on every lamp, all at the same height. I’ve taught them how to trim a wick.',
  },
  lamps8: {
    ask: 'The lamps on Mill Row all lean towards the old mill, and the ones up by yours lean towards the turf house. I’d like to know what they’re leaning at. Dig in both places, please, and make a bit of mana while you’re there so I can watch which way it runs.',
    thanks:
      'So it’s downhill to both. I’d never have guessed that. I went round with a plumb line and found some other places where things lean.',
  },
  lamps9: {
    ask: 'It’s midwinter, sixteen hours of dark, and the council’s given me the oil for ten. I need the rest from you. Catch some wisps for the gaps, and read a bit further in Attunement, because I think you could get your own lights to burn brighter without any oil at all.',
    thanks:
      'Nobody noticed a thing, which is what you want in a lamplighter. Your lights were up by a good hand’s breadth. Keep them there.',
  },
  lamps10: {
    ask: 'There’s a house at the very end where nobody’s lived for years, and somebody puts a hand on the glass when I go past. I want to give it a lamp. That takes bars and oil, and a few wisps to keep it company, and you’ll need to empower something of yours so there’s power to spare up there.',
    thanks:
      'The hand waved. I waved back. I’ve been thinking about it ever since, and I can’t find anything in it to be frightened of.',
  },
  shelves1: {
    ask: 'I’ve got four hundred pots and nowhere to put them. Bring me planks for shelves. And show me what a dig looks like when nothing gets left behind. The last man I hired put his spade through a jug.',
    thanks:
      'Beautiful work, not a chip on anything. I’ve been teaching your familiar the names of the glazes. It likes the green ones.',
  },
  shelves2: {
    ask: 'I’ve gone and built a shelf with one space too many. Would you dig for a bit and see if anything turns up? Anywhere will do. I’ll know it when I see it.',
    thanks:
      'That one. No, turn it round. Yes. You dig where the ground’s easy, and I’d try next to it. People bury things where they were already standing.',
  },
  shelves3: {
    ask: 'Do you know how much dust settles on four hundred and one pots? I need cloth, the soft kind, and as much as you can weave.',
    thanks:
      'I can see my face in the big one. I look dreadful. I was watching how you carry things, and you could get a third more in that basket if you’d pack it the way I pack pots.',
  },
  shelves4: {
    ask: 'It’s the jug I told you about, the one that met a spade. I’d like to fill the hole with essence, the metal sort. And would you refine some more where I can see? I want to understand how it goes from a lump to a line.',
    thanks:
      'It’s better than it was. I’ve put the mended side to the front. You’re patient with a crucible, and I don’t say that to everyone.',
  },
  shelves5: {
    ask: 'I have a pot from the kiln field with no lid, and a pot from the turf house with no lid. It’s my belief that somebody swapped them. Dig in both, please, until I can prove it.',
    thanks:
      'Neither fits either. I’ve never been happier, because it means there’s a third pot. I’ve worked out where they’d have taken it.',
  },
  shelves6: {
    ask: 'Somebody’s been in. Nothing was taken, but they’d put three pots back the wrong way round. I need bars for the door. Make something new while you’re at the anvil, so I can compare, and then write one of your words on something. I want to know if a word can keep people out.',
    thanks:
      'It was me. I found the footprints and they’re in my slippers. The lock’s very fine, though. I’ve worked out how you could save a bar on the next one.',
  },
  shelves7: {
    ask: 'I’m told the crew won’t dig on my side of the valley any more, because I stand behind them and breathe. So it’ll have to be you. Do a good few digs, please, and if anything peculiar happens in between, make a note of what you did about it. I’m writing a book.',
    thanks:
      'Chapter four is all about you. In return I’ve told everybody in the pottery trade to send you word whenever a spade hits something.',
  },
  shelves8: {
    ask: 'The museum’s asked for a list. I need runes, to number the pots with, as ink comes off. I’d like you to finish some research, any at all, so that one of us sounds educated. And clear a site completely while you’re at it. They’ve asked how it’s done, and I said “with difficulty”.',
    thanks:
      'The list is ninety pages long. The museum has written back to say thank you, and would I please stop. I’ve kept a copy of the notes for you.',
  },
  shelves9: {
    ask: 'I’ve got a calendar with a square for each day, and I colour one in when a dig comes up clean. I’d like to colour in three, and it doesn’t matter how many digs it takes you. The untidy ones I’ll do in pencil.',
    thanks:
      'I’ve framed it. These were in the sieve at the end of each day. They aren’t pots, so I’ve no use for them.',
  },
  shelves10: {
    ask: 'There’s one shelf left, by the window, and I’ve been saving it. I need planks to do it properly and some metal essence to line it, and I need you to dig with your mind on it. Read more of Treasure sense first. I’m eighty-three, and I’d like it to be a good one.',
    thanks:
      'I’m leaving the space empty. I’ve decided I like having something to look for. Go on, take my lens. It works better for people who still bend.',
  },
  tools1: {
    ask: 'I’d like to see how you get your tools so sharp. Improve a few things while I watch, and bring me some ore to practise on. And could you send someone to the walled orchard for me? I left my good ladder there.',
    thanks:
      'So that’s how it’s done. In return, I’ve drawn you what I can see from the church roof. That bump isn’t a hill.',
  },
  tools2: {
    ask: 'I’ve run out of slate and the quarry’s shut till Thursday. Would you do some mining and leave the flat bits by the gate? You can keep everything that’s worth something.',
    thanks:
      'That’ll do half a chapel. You swing from the shoulder and you ought to swing from the hip. I’ve shown you now, so there’s no excuse.',
  },
  tools3: {
    ask: 'I drop about one in three. It’s a long way down, and I’m not going after them. If you could bring me some bars, I’ll cut my own.',
    thanks:
      'I dropped a hammer as well, but I heard someone say thank you. You’re using twice the metal you need to for a rivet. Look, like this.',
  },
  tools4: {
    ask: 'Every roof’s got one bit that nobody wants to do, and I’ve got four of them this week. I need planks. And if you improve your gear while I’m up there, I can shout down what I’d change.',
    thanks:
      'All four are done, and it isn’t even Friday. I’ve never worked with anyone who listens. Shift your grip down an inch and you’ll get a day back every week.',
  },
  tools5: {
    ask: 'I want to put a vane on the inn. The arm has to be light, so I need that thin timber you get off the smaller trees. And have two of your animals come home while I’m up there. I’d like to see if it points at them.',
    thanks:
      'It points at whoever’s coming. Garrick loves it. I watched your two come in over the ridge, and I’ve told them which side of it to walk on.',
  },
  tools6: {
    ask: 'My knee says rain, and my knee’s never wrong. Get what you can under cover: more room in your stores, and a bit of building. I’ll need you to smelt for a while as well, because I can’t do gutters without lead, and yours is the only fire that’s lit.',
    thanks:
      'It hailed. The knee’s apologised. Your gutters have been running with something all night, and it isn’t water, so I put a tub under them.',
  },
  tools7: {
    ask: 'I fell off the chapel. I’m fine, I landed on the vicar. But I’d like something about me that doesn’t want to fall, so could you enchant a few things and let me see what suits? Make one item new and improve the rest. I don’t trust anything second-hand.',
    thanks:
      'I’ve jumped off the shed twice, and it’s like stepping down off a kerb. If you warm the thing up before you start, the magic goes in deeper. It’s the same with slate.',
  },
  tools8: {
    ask: 'It’s the big one. I’ll need planks for the battens and bars to hold them, more than I’ve ever asked anybody for. The scaffolding needs good footings, too, so dig a few holes for me and tell me what’s down there. I’ve had a tower move on me before.',
    thanks:
      'You can see all of three valleys from the ridge. I sat up there with my sandwich and drew everything that looked too square to be a field.',
  },
  tools9: {
    ask: 'The guild won’t let me call myself a master until I’ve been judged, and they’ll want to meet whoever taught me about edges. So make a couple of things, improve everything you own until it shines, and bring me essence from your best metal for the inlay. Read some more of Thrift, too. They always ask about costs.',
    thanks:
      'I passed. The oldest one put his glasses on for your work and then didn’t say anything for a bit. He told me to give you this, and to stop swinging from the shoulder.',
  },
  tools10: {
    ask: 'I’ve done two hundred roofs, and my own leaks. I’m starting again from the ground up, so I need a lot of planks. I’ve been told to build the way you do, so go on: put up more on your own land, empower one lot of it, and make a store bigger. I’ll be behind you with a notebook.',
    thanks:
      'It rained last night and I lay there and listened to it staying outside. You did everything right except the ridges. I’ve been round and done yours while you were asleep.',
  },
  well1: {
    ask: 'Our well’s gone dry and we need ore to line a new one. We want to dig in the right place, so could you do a few digs nearby and tell us what’s under there? And take the wisps with you. They keep us up.',
    thanks:
      'We’ve got water, and it tastes of pennies. Your familiar helped to dig. It’s much stronger than it looks, isn’t it?',
  },
  well2: {
    ask: 'We’ve only got one bucket between the three of us, and it’s caused a lot of trouble. Could we have planks for two more?',
    thanks:
      'Now we argue about whose is whose. Dot says you should have a yoke, to carry two at once, so she’s made you one out of what was left.',
  },
  well3: {
    ask: 'It’s gone down a foot since Sunday. We think it needs somebody who knows rock, so would you go and do some mining, and come back and tell us what you’d do? Have a bottle of something before you go. You look tired.',
    thanks:
      'You said to leave it alone, and it came back by itself. We’d never have thought of that. You know a great deal more about rock than you did last month.',
  },
  well4: {
    ask: 'We brought up a spoon. On Tuesday we brought up another. Would you dig about a bit and see if there’s a kitchen? And if anything else odd happens, just deal with it. Hettie can’t take any more surprises.',
    thanks:
      'There was a whole set of them in the end. They’d been laid out, as if for guests. The handles all point the same way, so we’ve marked where.',
  },
  well5: {
    ask: 'Dot wants a stone rim, Hettie wants a nice one, and I want it done. If you bring us some of the pretty stone, the kind you find next to the ore, they can both be right. Stay with the mining for a while, though, as they’ll change their minds.',
    thanks:
      'They changed them back. It’s lovely, and it’s finished. If you ever need two people to stop talking and get on with something, tell them there’s a third who can’t manage.',
  },
  well6: {
    ask: 'It’s so hot the frogs have moved into the kitchen. We need tincture to keep the water sweet, enough for the whole summer. Drink some yourself, whatever you’ve got. Hettie says a brewer who doesn’t is hiding something.',
    thanks:
      'The frogs won’t leave now, it’s too nice. We kept your bottles in the well overnight, and Hettie swears they’re stronger for it. Try it.',
  },
  well7: {
    ask: 'We’ve seen a picture of one. It’s all bars and planks, as far as we can tell, and it looks like a duck. Could you bring us enough for that, and make something of your own first, so we can see how things go together?',
    thanks:
      'It works, and it quacks. Dot worked out that you could leave out a whole third of the metal. You’re welcome to the drawing.',
  },
  well8: {
    ask: 'Hettie leaned over to look for the bucket, and somebody told her she’d dropped it. Would you come and look down there with a Third eye? We’ll need plant essence to pour in, as you should always bring something, and a couple of wisps, so we can see who it is.',
    thanks:
      'It was only the echo from last week. It’d got lost on the way up. We lit a candle for it, and it went. There are some left.',
  },
  well9: {
    ask: 'The whole valley’s come to us with buckets. We need a second well and there’s nothing under us but rock, so we’re asking you to mine as if you meant it, and give us a good part of the ore. Read some Geology first. You’ll need more room to store things, too. We know what people are like in a dry year.',
    thanks:
      'Nobody went without. We’ve never had so many people in the yard, and they all wanted to know who’d built what. We’ve sent the good ones up to you.',
  },
  well10: {
    ask: 'It’s a year since you found us water, and we’re having everyone round. We need greens, and tonic to drink, and something you’ve made with your own hands for the table. Bring your animals. Call two of them home if they’re off somewhere. And could we have a few of the wisps back, only for the evening?',
    thanks:
      'They kept us up till four, and we didn’t mind a bit. We each told everybody how it happened. It’s a better story when Dot does it. She’s given you a sword.',
  },
  cough1: {
    ask: 'Half the valley has the same cough. I need tonics, as many as you can spare, and somebody small to run up to the fallen oak for the moss that grows under it.',
    thanks:
      'The coughing has stopped, apart from Mr Pask, who enjoys it. Your familiar came on my round with me. The patients all asked for it by name.',
  },
  cough2: {
    ask: 'I’ve been cutting up my own shirts and I’m down to this one. Cloth, please. It needn’t be pretty.',
    thanks:
      'I’ve got shirts again. I noticed that you fold the edge under before you cut. If you do it after, you’ll get an extra strip out of every length.',
  },
  cough3: {
    ask: 'Somebody’s been picking the wrong ones, and I’ve had four people in who can hear colours. Would you go foraging and see what’s growing up there? Take a potion first. Any will do, it’s only so that you’ve got something in your stomach.',
    thanks:
      'It was the little grey ones. You found them faster than I would have, and you didn’t eat any, which puts you ahead of the vicar.',
  },
  cough4: {
    ask: 'There are eleven farms up the valley, and I’ve got one horse, who’s lame. If two of your animals have legs to spare when they come home, I’ll borrow them. They can carry the tonics.',
    thanks:
      'Eleven farms before lunch! They found a way through the reeds that I didn’t know was there. I’ve put it on their maps.',
  },
  cough5: {
    ask: 'They shake, these days. It’s nothing, but I can’t measure drops. Would you brew for me this week, where I can sit and tell you when to stop? And bring some of what grows under the hedges, the berries and caps. I’d like to show you which ones to use.',
    thanks:
      'You’ve got it. It’s all in the wrist, and yours are good. I taught four students, and none of them ever let the pot cool as slowly as that.',
  },
  cough6: {
    ask: 'He’s off his food and he won’t say why. A horse needs a stronger dose than you’d think, so I want metal tinctures and I want a lot of them. Do some mining on your way over, if you would. He likes a lump of ore to lick.',
    thanks:
      'He’s eaten a hat. I take that as a good sign. He turned this lot over in the paddock on his way to it.',
  },
  cough7: {
    ask: 'There’s a fever at Upper Senn, and I’ll be there till it breaks. I need somebody brewing down here, and light to work by, so catch me some wisps to send up. Whatever else comes to your door while I’m gone, it’s yours to deal with. You’ll do fine.',
    thanks:
      'It broke on Wednesday. I hear you had a baby, a broken toe and a man with a ferret. That’s a normal week. You’ve just had a year of medical school.',
  },
  cough8: {
    ask: 'My bag was my mother’s and it’s come apart in the rain. I’d like a new one, so I need cloth for the bag and bars for what goes in it. Make a few things of your own first and improve them, and I’ll tell you which clasp I like.',
    thanks:
      'I’ve filled it, and it still shuts. I’ve gone back to the old clasp, I’m afraid, but I’ve written down what I paid for everything for forty years. You’re being overcharged.',
  },
  cough9: {
    ask: 'I’m too old to go to everybody, so they’ll have to come to me. I need planks for a room with a door that shuts. Do some building of your own, and see which of your rooms stays warmest. I want a shelf of tinctures as well, so keep brewing, and read more Cellaring so that they last.',
    thanks:
      'The first patient was me. I sat in my own waiting room for an hour, to see what it’s like. Then I went and shook up all your bottles. They need it, you know, about once a week.',
  },
  cough10: {
    ask: 'I’d like to write it all down while I still can. Bring me runes, because ink fades. Finish some research, so there’s somebody to check my sums. Then look at my notes with a Third eye and tell me what I’ve left out. And brew, please, the whole time. I think better with the smell.',
    thanks:
      'It’s forty pages. You were right about the liver. I’ve put your name on it under mine, and some of my margins are for you.',
  },
  wheel1: {
    ask: 'I’ve bought the mill. Nobody told me it was under water. Could you dig there twice and see if the wheel’s still in one piece? I’ll need planks for the floor whatever you find.',
    thanks:
      'There’s a wheel, then. That’s more than I had yesterday. The deeds had another plot marked on them, and I’m not buying anything else, so you can have it.',
  },
  wheel2: {
    ask: 'Everything’s wet. I put a cup down and it floated. If you’d chop some wood for me to burn, and refine a bit of it, I’m told the essence dries a room out in an hour.',
    thanks:
      'It’s dry enough to sit down. You’ve got sap all over you. My grandfather used to say that means you did it properly.',
  },
  wheel3: {
    ask: 'There are eels in the flour. They seem to think it was theirs first. I’m told they’ll follow a trail of greens, so bring me plenty. And if something else happens on the way, would you mind sorting it out? I’m holding a door shut.',
    thanks:
      'They’ve gone back to the pond in single file. The greens they left are glowing a bit. I’d eat those yourself, if I were you, and see what you get.',
  },
  wheel4: {
    ask: 'I’ve ordered the grain, and I’ve got nothing to put it in. Could you do some weaving? I’ll need sacks, but I can sew. It’s only the cloth I can’t do, so make it by the mile, and keep it till I ask.',
    thanks:
      'I made one out of a shirt to try, and it held. I watched you do it for an hour. You could double the thread on the way back and it wouldn’t cost you anything.',
  },
  wheel5: {
    ask: 'I got a cat for the mice, and it’s frightened of them. Yours aren’t frightened of anything. Could a couple of them come by when they get back from wherever they are, and show it how? It’d like a bit of cloth to sleep on, and wisps to chase.',
    thanks:
      'It caught one! It let it go again, but it’s a start. Yours are good teachers. I think they learned as much as it did.',
  },
  wheel6: {
    ask: 'The wheel turns and nothing else does. I need bars for the gears and some big logs for the shaft. And I’d like you to improve a few things of your own, to see how you get two edges to meet.',
    thanks:
      'It turns! It all turns! It’s so loud. I’ve measured the whole lot, and there’s a spare shaft that goes right past your buildings. Hook on whatever you like.',
  },
  wheel7: {
    ask: 'I found the old ledger. This mill used to feed forty households, and they’ve all turned up. I need crop, more than I’ve got, and I need you to go out and gather again when that’s gone. Can you make room for the sacks in one of your stores?',
    thanks:
      'There wasn’t a loaf left by noon. They all insisted on paying, and nobody had any money. So this is from everyone’s back step.',
  },
  wheel8: {
    ask: 'It turns by itself at midnight, backwards. I’m not going down there. Would you dig round the footings and see what’s pushing it? Leave some wisps with me. And if you know a word that means “stop that”, write it on something.',
    thanks:
      'It was the eels. They’re grinding something of their own. They’ve shown me where they get it from, and I don’t understand it at all, so here.',
  },
  wheel9: {
    ask: 'One stone’s no good without the other, and the other’s at the bottom of the pond. I need a new one. That means the good hard stone, and somebody mining until we find a piece without a crack, and bars to band it. Study Steady hands before you cut it. I’ve only got the money for one try.',
    thanks:
      'It’s as smooth as an egg. I put a hand on it while it was turning and it was warm. You work differently since you did that, have you noticed? You don’t stop and start.',
  },
  wheel10: {
    ask: 'We open on Monday. I need a counter, a sign and a door that isn’t a plank, so I need a great many planks, and I need you sawing till I’ve got them. Build something of your own as well, and empower one lot of buildings. If the mill’s running, half the valley will want what you’ve got.',
    thanks:
      'We’ve sold out for a month. The sign says THE DRY MILL. I’m not new any more, am I? You can put your feet up. I’ve got the next lot.',
  },
  wedding1: {
    ask: 'I haven’t asked them yet. I want to do it properly, with a present. Could you make something nice while I watch, so I know what a nice thing looks like? And pick some flowers. I’d get the wrong ones.',
    thanks:
      'I said it all in the wrong order and dropped the flowers in the soup. They said yes before I’d finished. You make it look easy, making things.',
  },
  wedding2: {
    ask: 'Everyone says there has to be a ring. I’ve got the ring. It needs a stone, so I’d like some gems to choose from. Could you enchant a couple of things first as well? I want to see if it leaves a mark.',
    thanks:
      'It doesn’t leave a mark, but it does leave a glow. They noticed straight away. I held your work next to the jeweller’s, and I’ve told you what she does differently.',
  },
  wedding3: {
    ask: 'There are three aunts in three valleys, and each one has to hear it first. If your animals are coming and going anyway, could they take the news? I need runes for the invitations. The aunts won’t open anything that’s only ink.',
    thanks:
      'They’re all coming, and all three think they were first. Yours have made friends along the way, too. There’ll be a bowl out for them at every inn.',
  },
  wedding4: {
    ask: 'My father’s suit fits me if I don’t breathe. I’d like a new one, so I need good cloth. And could you go on weaving for a bit after that? I’ll spill something. I know I will.',
    thanks:
      'I spilled something. I’m wearing the second one. There was enough left for a proper gathering bag, with a pocket for your knife.',
  },
  wedding5: {
    ask: 'I’ve got two left feet, and I’m told the way round it is to keep moving and not think. Would you show me? Have something to drink, get on with your processing, and whatever comes up, just turn with it. I’ll copy your feet.',
    thanks:
      'I went round the whole barn without stepping on anyone. You’d got into the swing of it by the end, and so had the work.',
  },
  wedding6: {
    ask: 'It’s got five floors. The baker wants berries, and something green to go round the edge, and somewhere cool to keep it. If you made one of your stores bigger, it could stand in there till Saturday. Please don’t let the geese near it.',
    thanks:
      'The geese got the bottom floor. We just called it a four-floor cake. The baker over-ordered on everything, and he says to take it away before he eats it.',
  },
  wedding7: {
    ask: 'It’s on Saturday and I’ve only just started. I need cloth for the tables, and somebody to fetch blossom from the whispering hills. It would be lovely to have a couple of wisps there too, if you can catch them.',
    thanks:
      'Everybody cried, even the wisps, I think. We lit one candle together and we’d like you to have the others.',
  },
  wedding8: {
    ask: 'We’re married! We’ve got nowhere to live. There’s a cottage with no floor that we can have if we put one in. So we need planks, and a good stack of firewood chopped, and somebody whose tools are in better shape than mine. Improve yours a bit more first, would you?',
    thanks:
      'We’ve got a floor. We just stood on it for a while. The old hearth had something bright banked up under the ash, and neither of us knows what to do with it. You would.',
  },
  wedding9: {
    ask: 'We’ve got a table, and that’s it. We need curtains, so more cloth, please. We’d like a couple of your words over the door for luck, so write a few and we’ll choose. And could we come round and watch you buy things? I’ve never set up a house. We’ll leave you in peace to finish your research, I promise.',
    thanks:
      'We didn’t leave you in peace, did we? Sorry. But we brought all the books that came with the cottage, and you’re in half of them.',
  },
  wedding10: {
    ask: 'We found out this morning, and you’re the first person I’ve told. I want to build a cradle, so I need planks. Dr Imrie says tonic, every day. And they’d like a Moonwell over the house and a few wisps in the window, because that’s what their mother had.',
    thanks:
      'It’s a girl. We called her Wednesday, because I panicked. She won’t go to sleep for anyone but you, and I’ve never seen you learn anything so fast as how to hold her.',
  },
  kiln1: {
    ask: 'I’ve inherited a kiln that goes out whenever I turn my back. Dig in the kiln field and see how they used to line theirs. And bring me some oil. I’d like one hot meal this week.',
    thanks:
      'Clay and horsehair, who’d have thought it. I dug my own clay out by the stream and hit a wall. Here’s where.',
  },
  kiln2: {
    ask: 'I can get it hot and I can get it cold. It’s the middle I can’t do. Could you do some refining, wood would be best, and let me stand near your fire and see what you look at?',
    thanks:
      'You look at the top of the flame, and I’d been looking at the bottom. I’ve brought you a brick from mine. Put it at the back, it holds the heat.',
  },
  kiln3: {
    ask: 'It eats a tree a day. I’ve burned the fence, and the sign that said FENCE. Can you spare some logs, and then go back and chop some more? I’m ashamed to ask, but the table’s next.',
    thanks:
      'The table’s safe. You’ve got a way of finding the tree that wants to come down. I’d burn the others for spite.',
  },
  kiln4: {
    ask: 'I want a blue. There’s a tile in the kiln field with the right one, and nobody alive can make it. I think it’s ground-up gems and plant essence. Bring me some of each and we’ll find out.',
    thanks:
      'It’s green. It’s a very good green, though. I got so used to looking for gems in the dust that I kept finding them. You have to look from the side.',
  },
  kiln5: {
    ask: 'You may have heard it. I need bars to hold the door on, and more wood chopped, and I’d be grateful if you’d take care of anything odd in the area for a day or two. I think I’ve upset something.',
    thanks:
      'It wasn’t me after all, it was a wasp. A big one. It left a lot of timber lying about, and it’s cut to a very even length.',
  },
  kiln6: {
    ask: 'People keep asking me for bricks. I don’t want to make bricks. But the money’s good, so would you mine for me and get some metal refined to go in the mix? Then build something, and tell me what’s wrong with them.',
    thanks:
      'Nothing’s wrong with them? I’m almost disappointed. You can have the ones with my thumb in. They’re the strongest.',
  },
  kiln7: {
    ask: 'There’s a colour after white, and I’ve seen it once. I’d like to see it again before my eyebrows grow back. Work at your refining for a while, the hotter the better. If you’ve got the essence for it, put an enchantment or two on something, because that’s what set it off last time.',
    thanks:
      'There! Did you see it? Don’t blink next time. When it’s that colour it can’t go wrong, so wait for it, and then pour.',
  },
  kiln8: {
    ask: 'A cat walks over everything I make while it’s wet. I put one down to the wind and she did it again, looking straight at me. Would you go back and dig in the kiln field, and see if they had this trouble? Bring some cloth, so I can cover things. And one of your animals, whichever’s home next. It could have a word with her.',
    thanks:
      'Paw marks on every tile, eleven hundred years’ worth. I’ve stopped covering them. She brought me these this morning, and I think they’re an apology.',
  },
  kiln9: {
    ask: 'The inn wants a hundred, all the same, by the end of the month. I’ve never made two the same. I need metal essence for the rims, and I need your fire next to mine, so keep refining. And clear some space for me in a store. Have a drink when you need one. I shan’t stop.',
    thanks:
      'A hundred and one. The last is for you. It was the only one I made without counting. You’d got so quick by the end that I was trying to keep up.',
  },
  kiln10: {
    ask: 'I know what I did wrong. It has to go in twice. I need gems, and the best metal essence you can manage, and you refining alongside, because it wants two fires and one of them has to be calmer than me. Read up on Distillation first. I’ve only got the one tile to match it to.',
    thanks:
      'Look at it. Look. That’s been gone from the world for a thousand years. I’ve written down how it’s done, all of it, and the first copy’s yours.',
  },
  kettle1: {
    ask: 'Everybody in this valley’s got a pan with a loose handle, and they’ve all brought it to me today. I need ore, as I’m out of rivets. And let me see you improve a few of your own things. I like to know who I’m up against.',
    thanks:
      'You’ve got good hands. You’re heavy on the solder, though. I’ve scratched a line on your ladle, so fill it to there and no further.',
  },
  kettle2: {
    ask: 'It’s the hole that’s the trouble. It’s bigger than the pan. I want some bars to build it up again, and then I want to stand and watch you smelt some more, if you don’t mind me talking.',
    thanks:
      'It holds water. It holds more than it used to, and I’ve stopped wondering about that. You’ve picked up a trick or two while I was going on.',
  },
  kettle3: {
    ask: 'I’ve left my best kettle in my own ditch and I’m too proud to go and look for it. Send somebody discreet. I’ll want bars to patch it, and I’d like to see you improve some things, professionally speaking.',
    thanks:
      'That’s the one. I’ve taught your familiar to solder. Don’t leave it alone with the good spoons.',
  },
  kettle4: {
    ask: 'I’ve got sixty knives and a flat grindstone. Find me another stone, would you? I want one of the good ones you get beside the ore, and I want a few of them, in case I sneeze. You’ll have to do some mining to get there.',
    thanks:
      'Listen to that edge. I did your tools on the same stone while you were out the back. You’ll notice it about halfway through the morning.',
  },
  kettle5: {
    ask: 'It’s gone, and I’m outside your gate, so I’m your problem now. I need planks. If one of your animals is coming home, have it keep an eye out for my wheel. And you might put up a bit more of your own while I’m stuck here. I’d like something to look at.',
    thanks:
      'Here’s the wheel, and here’s me on my way. The ditch it was in had square corners. Ditches don’t, as a rule.',
  },
  kettle6: {
    ask: 'I sold a spoon that stirs by itself, and now they all want one. I can do spoons. I can’t do the other part. Bring me bars, make something yourself while I set up, and then enchant something, slowly, so I can see where your thumbs go.',
    thanks:
      'Mine stirs backwards. I’ve sold it to the new miller. I had a lot of metal over in the end, so you’d better have it back, with some of mine.',
  },
  kettle7: {
    ask: 'There’s an essence in metal that’ll join two pieces with no fire at all. My old master did it once and wouldn’t say how. Refine a good lot of metal where I can see, and leave me some of what you make to play with.',
    thanks:
      'Cold as a frog, and it won’t come apart with a hammer. The secret’s in when you stop. Watch the surface, and stop just before you’d want to.',
  },
  kettle8: {
    ask: 'There’s a crack in it as long as my arm. I’ll need a cartload of bars, and essence run fresh while I pour, so stay by your fire and refine for me. And clear some room in one of your stores, as they want it off the tower tonight.',
    thanks:
      'They rang it at noon, and every dog in the valley sat down. If you put a spell on a thing while it’s still ringing, it goes right through. I thought you’d like to know that.',
  },
  kettle9: {
    ask: 'There’s another tinker. He’s got a painted cart. I want us to look busy when he comes by, so improve everything you can lay hands on, make a couple of new things and put in some real work at the bench. I’ll walk up and down looking worried about all the orders.',
    thanks:
      'He’s gone. He asked me how long I’d been training you. I said years. You’d better have this, or it’s a lie.',
  },
  kettle10: {
    ask: 'I’m not dying, but you never know, and that kettle needs a proper home. I want to do it up first. That’s bars, and gems for the lid, and you to read more of Craftsmanship so I can leave it to somebody competent. And practise a word on something. I want one on the bottom.',
    thanks:
      'It says WARM. You’re down as the next owner. Until then it lives with me, and I’ve been round your gear and tightened every rivet you’ve got.',
  },
  signpost1: {
    ask: 'I’ve got forty for supper, and there’s nothing in the pot but the spoon. Bring me something green, a good armful, and then go out and get some more for tomorrow. They’ll still be here tomorrow.',
    thanks:
      'They had thirds. One of them cried. He’s left you a sack of what they grow where he comes from, and I haven’t the space for it.',
  },
  signpost2: {
    ask: 'The back room’s been shut since my husband went, and I’d like to open it. That needs a fire kept in, so chop me some wood, and planks to go over the damp patch. Don’t look at the damp patch.',
    thanks:
      'There’s a card game in there already. An old forester in the corner told me where he’d go for timber if he had the knees, and I wrote it on a beer mat for you.',
  },
  signpost3: {
    ask: 'I had one mouse and I was fond of it. Now it’s got cousins. When one of your animals gets back from its travels, would you lend it to me for the night? I’ll want cloth too, to stop the hole up after.',
    thanks:
      'They’ve all moved to the church. Yours sat on the bar till closing and had half a pie. It heard a lot of stories, and I think it was taking them in.',
  },
  signpost4: {
    ask: 'A gentleman’s written to ask for a room with a view, and I haven’t got one. He could look at yours. So build something, would you, and smarten up what you carry, and send me oil for his lamp. He says he reads at night.',
    thanks:
      'He looked at your place for three hours and went home happy. He’d left a book under the pillow about putting spells on hinges. I got bored, but you might not.',
  },
  signpost5: {
    ask: 'Three carts this month have ended up in my yard by mistake. Dig out the old crossroads for me, so people can read the milestone, and cut some runes for a sign that says THIS IS AN INN.',
    thanks:
      'Now they come in on purpose, which is worse for the carpets. Have some candles from the best room.',
  },
  signpost6: {
    ask: 'It’s gone flat, all of it, the whole year. I’m told a brewer could wake it up. Would you do your brewing in my cellar this week, near the barrels? And bring berries, or whatever the hedge has got. I’ll tip them in when nobody’s looking.',
    thanks:
      'It took the lid off a barrel and put it through the ceiling. Don’t change anything. I’ve told you what I add, so try it in your own, only a drop.',
  },
  signpost7: {
    ask: 'Room four’s been paid for a month ahead, and nobody’s in it. There’s a light under the door. Would you catch what’s making the light? Then dig about a bit outside, under the window, as that’s where it goes. And if anything else knocks, answer it for me.',
    thanks:
      'It was wisps, and they’d made the bed. They’d been going down to the same place every night with a bit of my good soap. I’ve marked it. I’d like the soap back.',
  },
  signpost8: {
    ask: 'It’s once a year and it’s tomorrow. Tablecloths. Knives. That’s cloth and bars, as much as you can carry down. They’ll want somewhere to leave their things as well, so if you could make one of your stores bigger, I’ll send them up to you.',
    thanks:
      'Eleven fights and two engagements, so that’s a good year. They all talked shop for hours, and I made them tell me it again slowly, so I could pass it on.',
  },
  signpost9: {
    ask: 'It’s been going to come down for sixty years, and I’ve decided I’m not going to be under it. I need big timber, and I need more of it cut to the length. Then set your own buildings going at full power for me, empower one lot of them, because Jory says he can use whatever spills over to do the lifting.',
    thanks:
      'It’s up. I bought the old beam a drink and burned it. Jory says your lot were carrying more than half of the weight and hadn’t noticed, so you might as well ask them for it.',
  },
  signpost10: {
    ask: 'My grandmother opened that door on this day, and I’m doing it again with everybody here. I need tonic for the toasts and greens for the table. I want a word or two written on something, to show off, and wisps in the yard. And get your gear looking its best. You’re at the top table.',
    thanks:
      'They toasted her and then they toasted you, and then they toasted the damp patch. I haven’t been to bed. I heard more good advice in one night than in the forty years before it. It’s all in here, with gravy on.',
  },
  harvest1: {
    ask: 'We’ve overslept. All of us. It’s the ploughing that does it. Would you go out and do some picking, where people can see you from their windows? It’d shame us into it.',
    thanks:
      'It worked, thank you. Most of us are dressed. Old Nan says you’re leaving the best of it behind, down by the roots, and she’s shown the children how, so they can show you.',
  },
  harvest2: {
    ask: 'Ours has gone. We think he left. We’d like to make a new one, so could we have some cloth for the coat and a bit of timber for the inside? We’re doing the face ourselves.',
    thanks:
      'He’s very good. The crows bring him things. He was holding this when we came out this morning, and it’s in your handwriting.',
  },
  harvest3: {
    ask: 'Somebody left the gate open and the goat had them. We need everyone shod by Sunday, and we can sew if somebody else will weave. Could you show us how you improve things, too? The baker’s made his soles out of bread.',
    thanks:
      'Ninety-one pairs. We’ve got one shoe left over and nobody’s limping. We all sat and worked at it together, and the weaver’s boy timed it, and he says this is the quickest way to do it.',
  },
  harvest4: {
    ask: 'The barley’s late and the whole village is worried. Could you perform a Harvest where we can all see it? Bring some of your own crop too, so there’s something on the table while we wait, and catch a couple of wisps for the children.',
    thanks:
      'The barley came up overnight, all of it leaning towards your house. The plough turned up an old doorstep in the far field. Go and have a look.',
  },
  harvest5: {
    ask: 'It’s got a cart in it. It’s got two carts in it. We’re going to drain the whole thing, so we need you to mine rock for the bank, and then chop stakes. You can keep whatever we don’t use, there’s always more. We can’t do both at once.',
    thanks:
      'Four carts, and a door. We don’t know whose door. The carts were full of wood when they went in, and it’s dried out beautifully, so have that.',
  },
  harvest6: {
    ask: 'We’ve got nineteen children and a teacher, and she says she can’t work without desks. So we need planks. And would you do your research somewhere they can watch? They think it’s something you’re born with.',
    thanks:
      'They’ve started a notebook. Page one is called WHAT IT COSTS, and they’ve been through your sums. You’ve been paying for two things twice.',
  },
  harvest7: {
    ask: 'The river’s in the church. We need planks for a wall and ore to weigh it down, and we need them now. Put up what you can on your own land as well, in case we’ve got to come to you. If your animals are on their way home, ask them to look for the Orrins’ goat.',
    thanks:
      'It held. We were all on it at midnight with our backs against it, and it held. The goat was on the roof. When the water went down we built the rest of the way up to you, so your lot are joined on to ours now.',
  },
  harvest8: {
    ask: 'There’s the yearly match against Upper Senn, picking and chopping, and we’ve lost it every year since the war. We’d like to put you in for both. You’ll have to train for it, and you’d better have a drop of something strong beforehand, everyone does. It isn’t cheating if you live here. We’ve voted that you live here.',
    thanks:
      'WE WON. They’ve asked for a recount of the logs. We carried you round the green, if you remember. You don’t work like someone from outside any more.',
  },
  harvest9: {
    ask: 'One table, right through the village, and everybody at it. We’ve never managed it, as we always run out of table. We need planks and a lot of greens and enough tonic that Dr Imrie can sit down for once.',
    thanks:
      'It went round the corner and past the pond. There was a bit left at the end with nobody at it, so we set a place. Everyone wrote something down for you, and there are some good ones in there.',
  },
  harvest10: {
    ask: 'It’s the best year anyone’s seen and we haven’t got the hands. We need you out in the field from first light, and what you’ve got already can go on the first cart. Read about Full baskets, so that you’re not up and down all day. And could the last of it go in with yours, if you make a store bigger?',
    thanks:
      'That’s everything. The field looks naked. We’ve kept the last sheaf, and you should have it over your door. It’s for luck, and Nan says it works.',
  },
  clock1: {
    ask: 'I had it in my hand. It’s a very small cog. If you gave me some bars I could cut another, and I’d be obliged if you’d make something at the same time. I find I drop less when someone else is concentrating.',
    thanks:
      'It was in my turn-up. Now I have two. I did notice how you marked out your work. If you scribe it once and trust it, you’ll save a surprising amount.',
  },
  clock2: {
    ask: 'There’s a clock at the pit that keeps losing Tuesday, and I can’t get down there with my chest. If you put in a shift or two of mining, you could tell me what it says when you come up. Take a wisp. It’s dark, and I’d like to know what it thinks of the time.',
    thanks:
      'It said Wednesday, both times. That’s very helpful. And you’re so much better at that than when you went down that I think you may have been there for longer than you noticed.',
  },
  clock3: {
    ask: 'The church clock runs an hour slow, and people have got used to it. I’d like to put it right in one night. That takes an Hourglass, some bars for the works, and somebody to fetch the weights out of the drowned quarry.',
    thanks:
      'It’s right to the second. Everybody was early for church and blamed me. Your familiar can tell the time now, by the way.',
  },
  clock4: {
    ask: 'Ordinary oil gums up a watch within the year. I need the best you can brew. Would you also refine a little wood, so that I can try the pure essence on a balance wheel? It’s the size of a lentil. I shan’t need much.',
    thanks:
      'It’s run for a week and lost nothing. I oiled your door, your pump and the handle of your spade while I was waiting. You’ll find there’s less to push against.',
  },
  clock5: {
    ask: 'Mrs Ketteridge says that her geese are never up on time. I need planks for the case and bars for the works. If something should happen on your side of the hill meanwhile, please deal with it without me. I have to be here when it strikes.',
    thanks:
      'They attacked it. It fought back, which I had not built it to do. She’s delighted, and she’s paid me in firewood. I haven’t got a fireplace.',
  },
  clock6: {
    ask: 'I’ve forty watches in and they all disagree. I need gems for the bearings. And could I trouble you to improve a few of your things by the clock while I take notes? If two of your animals could check in with me on their way home, I’d have something to set the time by.',
    thanks:
      'They agree now, to the half-second. Your two were never late once. I wrote up how they do it and read it back to them, and they seemed to find it useful.',
  },
  clock7: {
    ask: 'There’s a minute missing from last Thursday, between ten past four and eleven minutes past. I think it was buried by mistake. Please dig wherever you think best, and I’d like one site cleared completely. A minute’s quite small.',
    thanks:
      'Found it! It was under a jug. You wouldn’t want it, it’s mostly someone sneezing. But these were packed round it, and I believe they’re in your line.',
  },
  clock8: {
    ask: 'I hear one, at two in the morning, and there’s no railway. I’d like to be able to see it. If you were to make a great deal of mana one evening, I think it would show up. Catch the wisps first, or they’ll be all I see. And dig a trial hole or two, in case there’s track.',
    thanks:
      'There’s track. It runs from under the bakery to under the hill. I didn’t see the train, but I got a very good look at the timetable, and it stops at some places I’ve never heard of.',
  },
  clock9: {
    ask: 'There’s an extra day coming that nobody’s prepared for. I need bars, for a hand that points at it. I need an Hourglass, to stretch the evening. Carry on with your mining and your research as if nothing were the matter. The day can tell if you’re waiting for it.',
    thanks:
      'It came, and it was sunny, and I spent it with my feet in the river. A candle burns slower on a day like that, did you know? I’ve bottled some of the air.',
  },
  clock10: {
    ask: 'I’d like to make one large one before I stop. It’ll show the hour, the moon and who’s in the inn. I need bars and planks, a great many, and the brightest essence you can get out of your metal. Learn some more of Steady hands. You’ll be holding the other end. And if you’d empower something of yours, I could drive it for a year without winding.',
    thanks:
      'Twenty to nine, a half moon, and Ansel. It’s all correct. I’ve taken a second off each of your hours, here and there, where you weren’t using them. You’ll find them at the end of the day.',
  },
  loom1: {
    ask: 'I dropped it on Monday and I’ve been unpicking since. Would you weave for a while, so that I can hear a loom that’s going forwards? And I need fresh fibre, the greener the better, as I’ve worn this lot out.',
    thanks:
      'It was only the one, and it had gone all the way down. You beat the cloth harder than I do. Keep doing it, but turn your wrist at the end.',
  },
  loom2: {
    ask: 'You can’t get a red. You can get a pink, and a brown. I want a red, and I think it’s in the hedge. Would you go out and pick, and bring me berries, anything with a stain in it? Wear old clothes.',
    thanks:
      'It’s red! My hands are red, the cat’s red and so’s the sink. While you were out I wrote down every plant you brought, and what it did. There’s more in a hedge than I knew.',
  },
  loom3: {
    ask: 'I want to weave the way they did in the old hall, and there’s nobody left to ask. Would you dig there, and leave nothing behind in one of your digs? I’ll need cloth to practise on.',
    thanks:
      'You throw the shuttle with the left hand. That’s the whole secret. I was up all night with it, and this is what’s left of my candles.',
  },
  loom4: {
    ask: 'It’s for the shepherds’ hut, and it’s got to be big enough for whoever’s caught out. I need a lot of cloth. When a couple of your animals come home from a trip, ask them where they were coldest, would you? I’ll make it thicker there.',
    thanks:
      'They told me, or they shivered and pointed. I made two small ones out of the offcuts. They’ve been off over the ridge in them already, and they were back by lunch.',
  },
  loom5: {
    ask: 'I want a cloth that weighs nothing. I’ve tried goose. I think it’s plant essence, spun, with a wisp or two about to keep it up in the air. I’ll be watching the wheel and I can’t look away, so anything else that happens today is yours.',
    thanks:
      'It floated off. It went over the church. Everyone saw it, so I’ve got eleven orders and no cloth. They’ve all paid in plants, for some reason. Take them, please, I can’t get to the door.',
  },
  loom6: {
    ask: 'She’s coming on Friday, and she counts threads. I need the best cloth you can make. I’d like you to make something next to me and then improve things till they’re right, because she gives marks for the state of the workshop.',
    thanks:
      'Four hundred to the inch, and she only took off a mark for the cat. She looked at your work, too. She says you buy like a baron, and she’s put crosses by what you don’t need.',
  },
  loom7: {
    ask: 'They wove maps at the old hall, with the hills raised up so you could read them in the dark. I’ve got half of one. I’ll need cloth to finish it, and I’ll need you to dig wherever you like and tell me how the ground lies. Your animals might know the far edge, if a couple of them are back.',
    thanks:
      'Run your thumb along there. That ridge is ours. That’s the river. Now what do you suppose that is? I’ve no idea, and it’s in the oldest part. You’d better go and see.',
  },
  loom8: {
    ask: 'A man at the dew pond wants sails for a boat. The dew pond’s four foot across. But he’s paid, so I need cloth, and I need you weaving, too, because I can’t do that width. Make some mana while you’re at it. He says it isn’t wind he’s after.',
    thanks:
      'He went up. Straight up, and waved. I kept the pattern. If you hang a piece of it anywhere near your tower it fills by itself, all day long.',
  },
  loom9: {
    ask: 'Someone’s ordered a cloak, and left no name and a great deal of money. It’s to have dew on the hem that never dries, and a metal thread. So I need cloth, and fey dew, and essence of metal. Then I’d like you to enchant a few things and let me hang it next to them, to see if it catches.',
    thanks:
      'They collected it at midnight and it fitted. They left the old one. I’ve cut that up and lined everything you own with it. It isn’t like any cloth I know.',
  },
  loom10: {
    ask: 'I’ve nearly got it. There’s one corner missing, and it’s down there in the hall, so would you go back and dig? I’ll need cloth to try it on, a lot of it, and a second loom going, which is you. Read some more about Craftsmanship first. This one’s got nine threads and they all cross.',
    thanks:
      'There. It’s a picture of a loom, with two people at it. I’ve never seen anyone draw the second one before. I’ve made you a copy, and it’s set up on yours already.',
  },
  pedlar1: {
    ask: 'I’ve got a wardrobe to sell that’s only slightly on fire. I need planks for the back of it. You could improve a thing or two of your own while I’m here. It brings people over, watching somebody work.',
    thanks:
      'Sold! He likes a warm coat, he said. You drew a crowd, and I heard what they were saying about how you hold a hammer. I wrote down the useful bits.',
  },
  pedlar2: {
    ask: 'I’m being followed by something very polite. Would you look into it with a Third eye? Then send somebody to my crossroads to say if it’s safe to come back, with a few tinctures in case it isn’t.',
    thanks:
      'It only wanted to give me back my hat. Take this, it’s a map. I was going to charge you for it.',
  },
  pedlar3: {
    ask: 'I’ve sold a saint’s toe. I haven’t got a saint’s toe. Do some digging, would you, and see if there’s anything toe-shaped? I’ll want cloth to wrap it in. It’s all in the wrapping.',
    thanks:
      'She says it’s cured her knee. I feel terrible, or I think I do. You can have all the bits that didn’t look like toes.',
  },
  pedlar4: {
    ask: 'It gets heavier every year, and I sell things out of it. I need cloth for a new one. If one of your animals gets in from the road, ask it how it manages with so little. And take a drop of something with me before I go. I don’t like to drink alone.',
    thanks:
      'It says you leave everything behind and go back for whatever you miss. I got to Upper Senn in an hour. I’ve shown yours a gap in the wall that I don’t tell customers about.',
  },
  pedlar5: {
    ask: 'It’s got no snake in it, and I’m told there’s hardly any oil. I’d like to sell one honest bottle before I retire. Would you brew some while I hold the funnel? I need enough for the whole pack.',
    thanks:
      'They work! I’ve had a man come back to say thank you. It was horrible, I didn’t know where to look. I used to get twenty bottles out of one of yours. I’ll show you how, and you can leave out the water.',
  },
  pedlar6: {
    ask: 'You pay too much, and it hurts me to watch. Let’s go round together. You buy what you’d buy anyway, make something, get yourself more room in the stores, and I’ll stand behind you and suck my teeth.',
    thanks:
      'You see? He came down a third, and all I did was breathe in. It’s through the teeth, slowly. Practise it at home.',
  },
  pedlar7: {
    ask: 'I bought it off a man who was glad to see it go. It’s got letters round the lid. I think it wants runes, metal ones, and some bars to lever with if I’m wrong. Write one of your words on something first. I want to see which way up they go.',
    thanks:
      'There was a smaller box in it. There was a smaller one in that. The last one’s got a hill on the lid, with a door in the hill, and I know that hill.',
  },
  pedlar8: {
    ask: 'I’ve got the wrong one. Look, it’s got a pipe. I must have picked it up at the night market. Get plenty of mana going, so that it’s good and dark behind me, and catch some wisps to hold up in front. If it runs off, or anything runs off, you go after it. I’ve got my pack on.',
    thanks:
      'That’s mine, there’s the bad shoulder. The other fellow shook my hand. He went and stood under your tower, and he says he’ll stay, he likes the warm. You’ll find that it draws better now.',
  },
  pedlar9: {
    ask: 'There’s a road I’ve never been to the end of. I’ve sold a lot of maps of it. I’d like to go before my knees do. I’ll need tonic and a good thick roll of cloth, and I want to hear from three of your animals that are fresh in off the roads. Have a few bottles yourself while we talk. It’s a long list of questions.',
    thanks:
      'It goes to the sea. I stood there with my boots in it. Yours came to meet me at the crossroads, all of them, as if they’d known what day it was, and I told them the whole thing.',
  },
  pedlar10: {
    ask: 'I’m packing it in, and I’d like to go out with one really good stall. Gems, fey dew, amber, all of it real for once. You’ll need to know what you’re looking at, so read up on Treasure sense. I never did, and I bought a lot of glass.',
    thanks:
      'I sold the lot by ten, and then I gave the money to a girl who wanted a pack. I’m keeping the hat. Here’s my eyeglass. It’s the only thing I never lied about.',
  },
  moon1: {
    ask: 'I never have enough, and I never get them back. Cloth, please, as much as you can manage. I’ve nine due before the end of the month.',
    thanks:
      'Nine, and all well. One of them’s been wrapped in your cloth so long that she won’t have anything else. The way you finish an edge matters, you know. I’ve shown you a softer one.',
  },
  moon2: {
    ask: 'It’s for the last few weeks, and I’m clean out. Would you go foraging, and pick the hedge fruit as you go? The leaves I can use and the berries I’ll eat.',
    thanks:
      'That’s the whole winter seen to. You bruised some of the leaves in your pocket, and they were far better for it. Try it with your own.',
  },
  moon3: {
    ask: 'There are three babies due and they all want to come at the full moon. Could you perform a Moonwell, so they needn’t wait for it? I’ll need tonics for the mothers too, and somebody to catch the wisps that keep getting into the cradles.',
    thanks:
      'Two girls and a boy, all of them loud. We kept one candle going the whole night and never needed the rest.',
  },
  moon4: {
    ask: 'They all do it. I need somebody to be useful in the yard while I’m upstairs: chop some wood, see to whatever turns up, and have something from a bottle ready to put in his hand when he comes round. You can try it first.',
    thanks:
      'It’s a boy, and the father’s fine, he caught the edge of the bath. You were very steady. I’ve told the family you’d done it a dozen times, and from what I saw, you might as well have.',
  },
  moon5: {
    ask: 'It’s been round the valley for eighty years, and a rocker’s split. I need planks, and oil to rub into it. Would you get your tools in good order first? There’ve been two hundred babies in that. I’d hate it to be you who left a splinter.',
    thanks:
      'It rocks like it did for me. The Orrins had been keeping wood for a new one, and now they won’t need it. They’d like you to have it.',
  },
  moon6: {
    ask: 'I’ve walked into the same gatepost three times. I need oil for my lamp, and wisps for when the oil runs out. When your animals come home, could a couple of them show me how they get about in the dark? I think I’m doing something wrong with my feet.',
    thanks:
      'You put the outside edge down first. That’s all it is! I haven’t touched the gatepost in a week. I took yours on a call as thanks, and now they know every back door in the valley.',
  },
  moon7: {
    ask: 'I can hear two. She doesn’t know yet, and I’d like to have everything ready before I tell her. That’s twice the cloth and twice the tonic. And would you keep a pot going after that? They never come when they say they will.',
    thanks:
      'It was three. I can count, but one of them was behind the others. You kept on without being asked, all night. People pay for years to learn that.',
  },
  moon8: {
    ask: 'My grandmother tied a knot in the cord and said a word over it, and I never asked her what the word was. I’ve got a list of the ones it might be. If I had some wooden runes to lay them out with, and plant essence for the ink, and you wrote a couple of yours on something so I can hear how they go, I’d know it.',
    thanks:
      'It was the third one. I said it this morning and the baby looked straight at me. It’s got a breath in the middle that isn’t written down. Try yours like that.',
  },
  moon9: {
    ask: 'We had one when I was new, and I can smell another. I want tonic put by for every house with a child in it, and tinctures brewing for the old ones, and more room to keep it all. And firewood. You can’t have chopped too much. I’ll tell you when.',
    thanks:
      'All of them. Every single one came through, and Mr Pask, too. We opened the last bottle in March, and it was stronger than the first. Keep them where the frost can just get at them.',
  },
  moon10: {
    ask: 'I’ve got one more to do, and then I’ll hand over my bag. It’s my own granddaughter’s. I want a Moonwell for it. I want good cloth, and metal essence to put in the water, the way they used to. You finish that research, so that I’ve something to read while we wait. And call a couple of your animals home from their travels. She’s fond of them.',
    thanks:
      'She’s here, she’s got my nose. I sat and held her and your lot sat round us in a ring. I’ve told them everything I know. It seemed a shame to only tell one person.',
  },
  market1: {
    ask: 'I’m told you’re good for business. Let’s find out. One wisp, please, in anything with a lid. And some ore, because my scales want to be reassured.',
    thanks:
      'That’s all in order. The scales are calmer. Here’s what a customer paid for a yawn, and you can have it all, as I can’t get it to stay on the shelf.',
  },
  market2: {
    ask: 'Mine’s gone stale. You’ll find the good stuff at the bottom of holes, so dig a couple, please, and then go down and mine a while. Leave the lid off the jar. It gets in by itself.',
    thanks:
      'Oh, that’s very black. You could lose a cat in that. Have some on your eyelids. No? It’s how we find the small things, the ones that shine.',
  },
  market3: {
    ask: 'I sold a customer the wrong shadow and she wants a refund. Send somebody to the market with my apologies. She’ll take runes instead of money. And dig somewhere, anywhere, twice. I need fresh dark.',
    thanks:
      'She’s delighted with the runes, and the new shadow fits. These candles are from under the counter. They’re ordinary ones, but I had to say that.',
  },
  market4: {
    ask: 'People drop it, you know, usually in fields. I need three holes dug in case it’s been trodden in, and one of your sites cleared right out, because luck gets into the corners. I’d go myself, but I’m not allowed on grass.',
    thanks:
      'There’s half a pound of it here, some hardly used. I’ve kept the good luck and the bad, and you can have the beginner’s. It suits you.',
  },
  market5: {
    ask: 'He says I sold him an hour that had already been used. I’d like some bars, for the counter. You look after anything peculiar that wanders over from my side while I talk to him. Drink something first. He can smell nerves.',
    thanks:
      'He’s accepted a slightly longer hour. You were terribly good. I’ve put it down as experience, and as I don’t need any, here you are.',
  },
  market6: {
    ask: 'It has to be cut on the night, and it won’t lie flat. I need cloth to back it with, and a great deal of mana in the air so that it doesn’t crease. You’ll have to perform the Moonwell yourself. I can only sell it, I can’t make it do anything.',
    thanks:
      'Beautiful. She’s wearing it to a funeral. There was a strip left over along the edge, and I’ve tacked it round your tower where nobody will see. You’ll feel it.',
  },
  market7: {
    ask: 'I’ve got to count everything once a century, and some of it hides. I’ll put a rune on each thing, so I need metal ones, all the same size. Go on carving as well, any you like from the plants, because I always run out. And could I use one of your stores? You’ll have to make it bigger. Some of the stock’s bigger inside.',
    thanks:
      'Nine thousand and four, and a cough. I watched you work and I think you hold the knife too politely. It’s a letter. Be firm with it.',
  },
  market8: {
    ask: 'I’m owed. If three of your animals are coming home, have them call in at a few doors for me. Each door gets a rune, so that they know who’s asking, and a tincture, so that they know I’m not upset.',
    thanks:
      'Two paid. One had moved, and left the front door behind with nothing at the back of it. I’ve no use for a door in a field. I’ve written down where.',
  },
  market9: {
    ask: 'You’ve never asked what I charge. It’s polite of you, but it makes me nervous, so I’ll tell you. For this one I want dew and wood essence. Do some research into me, if you like, I don’t mind. And enchant a few things and leave them where I can see. I’ve got to put the wick into something.',
    thanks:
      'There. It burns at both ends and gets longer. I’ve only ever made two. Light the others from it, and you’ll find that they come quicker.',
  },
  market10: {
    ask: 'There’s an empty pitch beside mine, and I’ve put you down for it, just for the one night. Bring things you’ve made, all improved, with your words on at least a couple of them, and gems. People like gems. Read some more Thrift first. They’ll haggle, and some of them have been doing it for eight hundred years.',
    thanks:
      'You sold a hat to somebody without a head. I’ve never been so proud. You can’t come back, it’s once each. But they all know you now, and you’ll get the price that we give each other.',
  },
  cistern1: {
    ask: 'We’ve been asked to inspect the pipes, and neither of us has seen a pipe. We believe they’re made of ore. Would you go and mine some, and leave a sample at the office? We’re in on Tuesdays.',
    thanks:
      'Thank you. That isn’t a pipe. We’ve filled in the form for you, and it says you’re now qualified, and since there are two signatures on it, you are.',
  },
  cistern2: {
    ask: 'It’s in the office. We’ve put a cup under it, and then a bucket, and now we’ve each got a boot off. Please bring some bars. It might be as well if you smelted some more in case it spreads. One of us is very worried.',
    thanks:
      'It’s stopped. It was the tap. We timed you, as we’re supposed to, and there’s a gap of four seconds in the middle where you could be doing something else.',
  },
  cistern3: {
    ask: 'We’re responsible for the black cistern, and neither of us will go down there. Please dig there twice, look round with a Third eye, and tell us it’s fine. We’ll also need bars for a new grating, a strong one.',
    thanks:
      'We’ve written “fine” in the book and locked the grating twice. You can have the old plans of the pipes. There are rooms on them that aren’t on any other map.',
  },
  cistern4: {
    ask: 'We hold a meeting every month, and we need a third person for it to count. You could do your research in the corner, we don’t mind. Bring runes, as we’ve run out of the letter E. If anything comes up under Any Other Business, that would be you.',
    thanks:
      'The meeting was a success. It’s our first since the flood. We’ve taken very full notes, and one of us thinks some of what you said ought to be kept.',
  },
  cistern5: {
    ask: 'We charge by the bucket and nobody’s ever paid. You’ve got a lot of buildings, so perhaps you’d show us how it ought to look when things are done properly. Buy a few more, make a store bigger, and let some mana run through. We’ll bring a ruler.',
    thanks:
      'It was up to the second mark on the ruler, and there are only two marks. We don’t know how to bill for that. We’ve let you off, and we’ve sent back the overflow.',
  },
  cistern6: {
    ask: 'One of us dropped a hat down the grating. We’ve drawn lots, and you’ve lost. Please dig in the cistern until you see it. It’s brown. You’ll want oil for the hinges, and cloth to dry it with, and we’d like to have those here before you start.',
    thanks:
      'That’s not the hat. It’s a very old hat, though, so he’s wearing it. These came up with it and he says that they dig into his head.',
  },
  cistern7: {
    ask: 'The needle’s in the red. We didn’t know there was a red. The manual says to pour something strong into it, so we’ll need tinctures. It would help if you were refining, to draw some of it off your way. And please improve your equipment beforehand. We’ve read what happened to the last board.',
    thanks:
      'It’s back in the white. We were both very brave. You had it running through your fire all afternoon, and it seems to have cleaned out the flue.',
  },
  cistern8: {
    ask: 'There’s a river on the plan that isn’t on the ground. We’d like it found, because we may be responsible for it. Dig wherever you hear water. Ask any animals of yours that get home if their feet are wet. Take some wisps for the dark bits. We’ll be in the office.',
    thanks:
      'It goes under the whole valley. We’ve called it the Brenda. There are landing stages all along it, with steps going up to nothing. We’ve put them on the map, and then we had a sit down.',
  },
  cistern9: {
    ask: 'We’ve issued an order that it’s to rain, and it hasn’t. We’d like you to enforce it. We suggest a Harvest, and as much mana as you can make, with some tonic to pour on the ground. You should have somewhere to keep the rain. Make a store bigger. We’ve allowed for four inches.',
    thanks:
      'Four and a quarter. We’ve written to say sorry. It’s still coming down round your tower a bit, only there, and it isn’t really water. It’s very pretty.',
  },
  cistern10: {
    ask: 'We’d like to retire, and we can’t till it’s signed off. It needs new bars on everything. It needs somebody down in the cistern again, digging, until there’s nothing left to report. You’d better read up on Masonry, as there’s a wall. Put up plenty of your own, and empower one of them, so that there’s something to take over from us.',
    thanks:
      'We’ve been down. Both of us, and holding hands. It’s beautiful, why did nobody say? We’re not retiring. We’ve connected you to the main, though, and we don’t think anybody’s ever been connected to the main.',
  },
  stars1: {
    ask: 'I want one, and my brother says you can’t get them. Can you mine me one? Or dig it up, if it fell a long time ago? It’ll be black, I think. I’ve got fourpence.',
    thanks:
      'It’s got a stripe!!! My teacher says it’s from the quarry, but she’s not an astronomer. I did you a drawing of how to find more. It’s got all the steps.',
  },
  stars2: {
    ask: 'It’s going to be an observatory. It’s a den now. Please can I have some planks? And can you build something as well, so that I can see how you make it stay up? Mine lies down.',
    thanks:
      'It’s got a door and a rule about brothers. I measured all of yours with string and they’re wonky, so I told them. They’re standing up straighter now.',
  },
  stars3: {
    ask: 'I’m doing an experiment about which is brighter, a wisp or a lamp. I need three wisps, because it’s got to be fair, and some oil. You can’t help with the counting.',
    thanks:
      'It’s wisps. But if you leave the lid off, it’s lamps. I’ve got lots of leaves from the other experiment, and I’m not allowed to keep them indoors any more.',
  },
  stars4: {
    ask: 'I’m going to be an astronomer. My mum says I can’t go to the sunken observatory, so can you go, and tell me what’s there? Please can I have some runes with stars on, and can you catch two wisps so I can see them close up?',
    thanks:
      'Thank you!!! I taught your familiar all the planets. It knows them better than my brother.',
  },
  stars5: {
    ask: 'I need a tube and I need something see-through, so that’s bars and gems, please. And you’ve got to make something at the same time, so I don’t feel silly if mine doesn’t work.',
    thanks:
      'IT WORKS. You can see right into people’s fields. There are lots of bumps. When I see a new one, I’m going to run and tell you.',
  },
  stars6: {
    ask: 'It’s on you. I’ve got to say what you do all day, and it’s got to be true. Can you do some research, and lots of runecrafting, and go slowly? I’m going to ask why a lot.',
    thanks:
      'I got a star, and the teacher read all of it out. I asked why forty-one times. You didn’t know nine of them, so I looked them up for you.',
  },
  stars7: {
    ask: 'You’re the sun. Your animals are the planets, but they’ve got to come home first or there’s only you. You’ve got to keep moving, so pick some things and improve some things. I’m the moon. I get to run round everybody.',
    thanks:
      'That was the BEST one. Yours remembered which way to go, and I didn’t even tell them twice. They want to play it again. They said.',
  },
  stars8: {
    ask: 'I’ve written it, but it’s got to be in runes or they can’t read it. Can I have some wooden ones? And you do a word on something of yours, so there’s one that’s spelled right. Then you’ve got to make loads of mana so it goes up.',
    thanks:
      'They wrote back! It isn’t words. It’s dots, and I put it on top of the map from school, and one of the dots is right next to you.',
  },
  stars9: {
    ask: 'There’s going to be a comet and I’m allowed to stay up for it. I want a Moonwell, because of the dark bits, and lots of oil for everyone’s lamps, and wisps in jars all the way up the hill. If anything goes wrong, it’s your job. I’ll be looking up.',
    thanks:
      'It had TWO tails. I didn’t fall asleep, I was resting. I saved you all the candle ends from the hill, and I worked out how to make them last.',
  },
  stars10: {
    ask: 'There’s a society, and you’ve got to be eleven. But they said that if I sent them something really good, they’d think about it. So I need a proper big telescope, which is bars, and runes for all the numbers. You’ve got to go back to the observatory and dig up how they did it. And do Deep study, because they’ll ask me things, and I’ll ask you.',
    thanks:
      'I’M IN. I’m the youngest one ever, and they spelled my name wrong. I’ve got to give a talk. I’m going to say you’re my assistant. You can have my notes, I know it all now.',
  },
  post1: {
    ask: 'The bag leaks. There’s a Mrs Smudge on my round now, and there never used to be. I need cloth to line it, and if you’d chop some wood for the stove, I can get this lot dry before anyone notices.',
    thanks:
      'They’re all right, a bit wavy. Somebody’d sent the Orrins a card about where the good picking is, and I couldn’t help but read it, it was stuck to my glove.',
  },
  post2: {
    ask: 'It isn’t big. It’s the way it waits. I’ll have some tonic for after, and I’d feel better if your gear was improved, as I’m bringing you with me. If the dog does something new, that one’s yours.',
    thanks:
      'It wanted its ears done! Four years, I’ve been going over that wall. You learn a thing or two about standing still, don’t you, on a job like that?',
  },
  post3: {
    ask: 'I’ve got a parcel for you with nothing on it for stamps. You could give me some runes. They’re near enough stamps. And it’s so heavy that I think it ought to be weighed against something, so go and mine a bit till they balance.',
    thanks:
      'Off you go, then, open it. It’s all metal! Who sends metal? There’s no note. I looked.',
  },
  post4: {
    ask: 'I do eleven miles a day, and I know there’s a quicker way, because the cat does it. When your next two come home, ask them which way they came. I’d dig a hole or two along there as well. There’s a rumble when I walk over it, and I’ve got a trolley.',
    thanks:
      'Eight miles! I’m home before the kettle’s cold. I showed them the bit behind the chapel that they’d missed.',
  },
  post5: {
    ask: 'There’s a drawer at the office for the ones that never got anywhere. I’ve got the key. I need cloth to clean them up, and a couple of wisps to see through the envelopes. You get on with some research, and if a name comes up, shout it out.',
    thanks:
      'Eleven found, and nine of them pleased. This one’s to a house, and there’s no house there now. I thought you might like to deliver it.',
  },
  post6: {
    ask: 'You’ll have heard that I do the whole round in one go. It’s a knack. I’ll teach you, but you’ve got to do something of each: saw some planks, refine some plants, go out picking, and don’t sit down in between. I’ll be the one shouting.',
    thanks:
      'You’ve got it. You were already thinking about the second thing while your hands did the first. It doesn’t come off, once you’ve got it.',
  },
  post7: {
    ask: 'It’s one of me, and eleven hundred parcels. I need planks for a sledge, and cloth to wrap the ones that have come undone, which is all of them. They’ll have to go somewhere, so make a store of yours bigger. I’m having any animal that comes home, too. I’ve got little hats.',
    thanks:
      'Every one, by midnight, and only one to the wrong house. They kept it. Yours wore the hats. You sorted four hundred by hand, and I timed the last hundred, and you want to be careful or they’ll offer you a round.',
  },
  post8: {
    ask: 'There isn’t a king. There’s a letter for him, though, and I’ve never not delivered one. I think if it had a jewel on, and somebody had enchanted a few things nearby so that it knew what it was for, it might go by itself. I’ll want oil, too. I’m sitting up with it.',
    thanks:
      'I shut my eyes for one second. There’s a scorch on the table in the shape of a crown. I had my hand on your work when it went and I still can’t feel my thumb. It’s gone in very deep.',
  },
  post9: {
    ask: 'It’s Peg’s, she trained me. She’s doing it once more with the old handcart, and it’s got no wheels to speak of. I need bars for those, and tonic for every stop, because everyone’ll want to give her a drink and I’d sooner it was that. You have a couple with us. And let’s have your animals at the corners, as many as come home, so she isn’t on her own.',
    thanks:
      'She did it in the time she did it in when she was thirty. She gave yours her whistle. She’s told them what every dog’s called.',
  },
  post10: {
    ask: 'It’s got your writing on it, and it’s dated next year. I shouldn’t give it to you. But you could write the reply now, and then we’d be straight. You’ll need runes, and practice: put a couple of words on something, and read more Rune lore, so that it’s good. And do it under an Hourglass. The last collection’s at five.',
    thanks:
      'It went off at a minute to. I still don’t know what was in it. I saw you smile, though, and then you went and did that thing properly that you’ve been getting wrong for weeks.',
  },
  books1: {
    ask: 'You have a book of ours. It was due back in the spring. There’s no fine if you can show me that you’ve used it, so do some research with it, please, any you like, and I’ll look the other way.',
    thanks:
      'There’s jam on page thirty. I’ve decided that’s research. Take the second volume. It would have saved you a lot of money with the first.',
  },
  books2: {
    ask: 'There’s only one, but it’s been here since we opened, and it’s eaten the whole of geography. I’d like some tonic to paint on the spines. And could you lend me a wisp? I think it comes out when it’s dark.',
    thanks:
      'It was reading. It turns out that it reads first. We had a talk, and I’m to leave the encyclopedias out. It asked me to pass on something from volume six.',
  },
  books3: {
    ask: 'We’ve eleven thousand books, and shelves for eight. Planks, please. While you’re making things, make something for yourself, and buy whatever you need on the way, because I’ve found a book of trade prices from the year the bridge was built. I want to see how far they’ve gone up.',
    thanks:
      'They haven’t gone up at all! You’ve just been told that they have. I’ve lent you the book. Put it on the counter, open, and don’t say anything.',
  },
  books4: {
    ask: 'We’ve a rule about naked flame and a great many candles. I’d like to change to oil. But the last thing in the rule book is that a change has to be read out for a full hour, and it’s a short rule, so I’ll need an Hourglass to stretch it. And would you dig over the back garden, two spits deep, in case any of the Brothers object?',
    thanks:
      'Nobody objected, and most of them have been out there three hundred years. That’s settled, then. You’d better have the candles.',
  },
  books5: {
    ask: 'It’s been cut, very neatly, and it’s the page with the map on. I’m told that people who do that tend to bury things. Would you dig a few likely spots, and go right through one of them until there’s nothing left? If you did some research, too, you might work out what was on it.',
    thanks:
      'Look, you can see it when you hold the next page to the light. He pressed so hard with his pencil. It’s all there but the name.',
  },
  books6: {
    ask: 'It’s got as far as poetry. I need bars for a grate, and a good stack of wood chopped to burn in it. And I’m told that mana keeps the damp off, if there’s enough of it about. Could you leave yours running?',
    thanks:
      'It’s dry down there, and the poetry’s only improved. Something had been keeping your mana from getting through, and it was a shelf. I’ve moved it.',
  },
  books7: {
    ask: 'We used to have twelve, and now it’s me, and I’ve got cramp. If I had runes I could print. Metal ones, a full set. Then would you carve for a few days at the next desk? I don’t get much company, and wooden ones are quite soothing to listen to.',
    thanks:
      'We did the whole of the herbal. I noticed that you cut the hard letters first and get them over with. I’ve always saved them. Now look, we both do it your way, and I’ve sharpened your knives.',
  },
  books8: {
    ask: 'It’s chained up, and I’ve got to dust it. I’d like you with me, with a Third eye open. Bring some plant essence, as they like the smell. And write a word or two on whatever you’re wearing. I’ve got one on my vest.',
    thanks:
      'They were very well behaved. One of them opened itself at a page and coughed, so I copied it out for you. I think it’s how the words used to be said before we all got careless.',
  },
  books9: {
    ask: 'I found out why nobody can find anything. It’s in order of size. I’m going to do it again, by subject, which needs planks for a cabinet and a rune for each drawer. And I’ll need a scholar about, finishing off some research, to say what the subjects are.',
    thanks:
      'There are four hundred and nine subjects, and geese comes up in most of them. A great deal fell out while I was moving things. These are notes, and some of them seem to be to you.',
  },
  books10: {
    ask: 'I’ve kept one free since I came. It’s for a book that hasn’t been written, and I think it’s yours. I don’t want it yet. But do your research, and go further into Deep study, and practise your words on something, and bring me the runes for the title. I’ll have the spine done.',
    thanks:
      'It looks very well there. There’s nothing in it. I’ve told the others that it’s on loan. I sat with it for a while last night, and I’ll tell you something, it’s heavier than it was this morning.',
  },
};
