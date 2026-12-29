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
    ask: 'My geese have run off to that old turf house, and the dust in there makes them wheeze. Would you do a couple of digs in the house and chase them out while you’re there? And bring me something green to mix into their food, please.',
    thanks:
      'They’re home, and they’re breathing better already. One of them had been sitting on this map in the old house. I think it’ll be useful to you.',
  },
  geese2: {
    ask: 'I line my geese’s nests with fresh leaves, and I’ve used up everything that grows near my house. Would you go out picking for a while? You can keep it all. I’d just like to come along and see where you find it.',
    thanks:
      'I’ve been going to the wrong side of the hill for thirty years! In return, here’s something I know: pick your plants before the dew has dried, and you’ll get more out of them.',
  },
  geese3: {
    ask: 'My old gander gets cold feet, and then he bites the postwoman. I want to make him some boots, so I need cloth. And could you make something yourself, anything at all, so that I can see how you sew a hem?',
    thanks:
      'He’s kicked one of them off already, but he hasn’t bitten anybody today. I noticed that you waste a lot of cloth, dear. I’ve marked where you could cut it closer.',
  },
  geese4: {
    ask: 'Somebody gets into my goose house at night, and they shut the gate after them, so it can’t be a fox. Catch a couple of wisps for me, so I’ve got light to watch by. And do some foraging along the hedge, and tell me if you find any tracks.',
    thanks:
      'It was my sister, taking eggs. She only had to ask! You were the one who found her footprints. You learned a lot by looking so closely at that hedge.',
  },
  geese5: {
    ask: 'I make an ointment for sore joints, and I’ve run out of tonic to put in it. Could you bring me some? And drink a couple of potions yourself first, please. I’d like to know that what you brew is safe.',
    thanks:
      'You look very well, so it must be safe. My knees feel better already. Here’s a tip for your next tonic: take it off the fire a little earlier than you think.',
  },
  geese6: {
    ask: 'I’ve promised my geese a pond. The ground here is solid rock, so I need you to do some mining and break it up. Bring me some of the stone that you find beside the ore, too, to go round the edge. And if anything odd happens while you’re working, please deal with it.',
    thanks:
      'They jumped in before it was even half full. These plants came up beside the water, and there are far more than I need, so take them with you.',
  },
  geese7: {
    ask: 'My geese are laying forty eggs a day, and I’ve got nowhere to put them. I need planks for a bigger shed. Could you buy some more upgrades or buildings for your own land as well, and make one of your stores bigger? Then I can leave some of the eggs with you.',
    thanks:
      'The shed’s full, and so is your store. While I was at your place I had a good look at how your buildings are put up. I’ve written down a few things that you could do better.',
  },
  geese8: {
    ask: 'All my geese are standing in a row and staring at the same field. They’ve done it for three days, so I think there’s something under it. Would you do some digging, and clear one site right out until there’s nothing left? And do some foraging for them, because they won’t leave the spot to eat.',
    thanks:
      'They’ve stopped staring and they’re eating again. You were right about there being old things down there. I’ve marked the places that they were looking at, and I think you should dig there next.',
  },
  geese9: {
    ask: 'Winter’s coming, and I’ve only got enough feed for half of my geese. I need a lot of greens, and some berries or mushrooms as well. Please read up on Green thumb before you start, so that you don’t damage the hedges.',
    thanks:
      'Now they’ll all get through the winter. And the hedges are growing back thicker than before, because you cut them so carefully. You can pick there whenever you like.',
  },
  geese10: {
    ask: 'I’m entering my gander in the show at Lower Senn on Sunday. I need good cloth to make him a coat. We’ve got to look smart too, so make a couple of new things to wear, and improve what you’ve already got. And bring one of your familiars home from a trip. He behaves better in company.',
    thanks:
      'He won first prize! Then he bit the judge, but she didn’t take it back. Everybody asked who had made his coat, and I told them about you.',
  },
  fence1: {
    ask: 'The storm blew down my fence, and now my goat has run away. I need logs for a new fence. And would you send one of your familiars to the walled orchard? I think she’s in there, eating the apples.',
    thanks:
      'Your familiar brought her home. I’ve taught it the whistle that I use for my dogs, and it learned that faster than they did.',
  },
  fence2: {
    ask: 'I’ve hurt my back, and the trees at the top of my field need thinning before the frost. Would you do some chopping up there for me? You can keep all the wood. I just want to let some light in.',
    thanks:
      'The top field’s got sun on it for the first time since my dad died. I’ve sharpened your axe for you, to say thank you. You’ll notice the difference.',
  },
  fence3: {
    ask: 'My goat’s gone down into the well-house, and she can’t get back up the steps. I need planks to build a ramp. And bring a wisp if you can catch one, because it’s pitch dark in there.',
    thanks:
      'She walked up the ramp all by herself. You’ve learned a bit of carpentry today, and she’s learned to stay out of the well-house. At least, I hope so.',
  },
  fence4: {
    ask: 'My barn’s leaning over, and the only thing holding it up is the oak tree next to it. I need planks to mend it, and metal bars for the brackets. And put up some more buildings or upgrades of your own first, so I can see how you do it.',
    thanks:
      'The barn’s standing up straight again. I’ve been to look at your buildings, too. If you put a wedge in the corners, the way we did with the barn, they’ll take more weight.',
  },
  fence5: {
    ask: 'I’ve sheared ninety sheep, and I’ve never woven anything in my life. Could you do some weaving and show me how it’s done? Then go out foraging for a while, and look for plants that make a good dye. My wife would like a green coat.',
    thanks:
      'It’s come out brown, but she likes it, so I’m happy. We had a lot of the dye plants left over, and you’re welcome to them.',
  },
  fence6: {
    ask: 'All my lambs are coming tonight, and I can’t look after every ewe by myself. I need tonic for them. And please call a couple of your familiars home from their trips, because they’re small enough to get into the corners of the shed.',
    thanks:
      'We’ve got thirty-one lambs, and all of them are well. Your familiars stayed up all night with me. You can learn a lot from them, you know. They never need to be shown a thing twice.',
  },
  fence7: {
    ask: 'My ram’s gone to live in the ruins of the old mill, and he charges at anybody who comes near. Would you do some digs there, and see if you can get him out? Improve the things you wear first. You’ll need the protection.',
    thanks:
      'He got tired of it in the end, and followed me home. He’d been digging as well, with his horns, and he’d turned up some old shards. I’ve collected them for you.',
  },
  fence8: {
    ask: 'The track to my farm is so bad that the cart’s been in the ditch three times this week. I want to fill the holes with ore, so I need some of yours, and then I need you to mine some more. You’d better make one of your stores bigger first, to have room for it.',
    thanks:
      'The cart hasn’t been in the ditch once since then. You can get up here in half the time now, and I’ve cut you a short way through the bottom field as well.',
  },
  fence9: {
    ask: 'I’m planting a new hedge round the whole farm this year, and that’s two miles. I need the bendy sort of wood that you find between the big trees, and I need you to help me with the chopping. Read up on Forestry first, so that you know how to cut a branch without killing it.',
    thanks:
      'That’s the best hedge in the valley, and every bit of it is alive. I’ve been doing this since I was six, so let me show you how I hold the knife. You’ll gather more.',
  },
  fence10: {
    ask: 'My daughter’s eight, and she’s decided that our goat is getting married on Saturday. We need cloth for the veil and some greenery to decorate the yard. She’d like you to write a couple of magic words on your things, for luck. And if anything goes wrong while we’re busy, would you deal with it?',
    thanks:
      'The goat ate her veil and most of the decorations, and we haven’t laughed so much in years. My daughter says thank you. You’ve made her very happy.',
  },
  lamps1: {
    ask: 'Wisps keep flying into my street lamps, and they’ve bent the brackets. Would you catch a few of them for me? And I need some metal bars to mend the damage.',
    thanks:
      'The lamps are straight again, and there’s nothing in them but oil. From the top of my ladder I saw a place where the ground was glowing. I’ve marked it on this map for you.',
  },
  lamps2: {
    ask: 'There are sixty lamps on the north road, and I’ve only got enough oil to light half of them. People keep walking into the ditch. Could you bring me some, please?',
    thanks:
      'I had all sixty of them lit by nine o’clock, and nobody’s been in the ditch since. It was very good oil. Here’s what I know about getting more light from less of it.',
  },
  lamps3: {
    ask: 'I’ve got to count all the wisps on my streets for the council, but they won’t keep still. Would you catch some for me, one at a time, so that I can write them down?',
    thanks:
      'There were four of them. Or it was the same one, four times. I’ve written down four. You’re very good at catching them now, and you’re gentle with them, too.',
  },
  lamps4: {
    ask: 'The lamp by the bridge goes out every night at ten to three, and I can’t find anything wrong with it. I’d like to put some wooden runes on the post, to keep it burning. Would you write a word on something of your own first, so that I can see how it’s done?',
    thanks:
      'It’s been burning all night, every night. I noticed something about your letters, by the way. They’re stronger if you cut the last stroke first.',
  },
  lamps5: {
    ask: 'My ladder folds up while I’m standing on it. I need planks to build a new one. Would you make something as well, and then improve your things a little? I’d like to see how you get everything to fit so well.',
    thanks:
      'It doesn’t even wobble. I got the nails from a friend of mine, who sells them for half of what you pay. I’ve told her to do the same for you.',
  },
  lamps6: {
    ask: 'The fog was so thick last night that I walked into a cow. My lamps are no use when it’s like that, but mana glows, and that helps. Could you make plenty of it for a while, and catch a few wisps to put along the lane?',
    thanks:
      'Everything was glowing, and I could see right to the end of the lane. We didn’t need all the mana, so I’ve kept the rest for you.',
  },
  lamps7: {
    ask: 'I’m having my first night off in nine years. I need enough oil for the whole round, and two of your familiars back from their trips to light the lamps for me. If anything else happens while you’re working, would you deal with it?',
    thanks:
      'I sat in a chair all evening and read a book. Your familiars lit every single lamp. I’d shown them how to trim a wick, and they do it very well.',
  },
  lamps8: {
    ask: 'The lamps on Mill Row are all leaning towards the ruins of the old mill, and the ones up near you are leaning towards the turf house. Would you dig in both places and find out what’s pulling them? And make some mana while you’re there, so I can see if it flows that way too.',
    thanks:
      'So there’s old magic under both ruins, and it pulls at everything. I’ve found some more lamps that lean, in other places. I’ve marked them on this map, so that you can dig there.',
  },
  lamps9: {
    ask: 'It’s midwinter. It’s dark for sixteen hours, and the council’s only given me enough oil for ten. Could you bring me the rest? Catch some wisps for the darkest corners, too. And read more about Attunement, because I think you could make your own lights burn brighter.',
    thanks:
      'There was light in every street until the morning, and nobody noticed that we’d been short of oil. Your own lights are brighter, too. I could see them from the bridge.',
  },
  lamps10: {
    ask: 'The last house on my round has been empty for years, but somebody puts a hand on the window when I walk past. I think it’s a ghost, and that it’s lonely. I want to put a lamp there. I need metal bars and oil, and a few wisps to keep it company. And please empower one of your upgrades or buildings, so there’s enough magic up there to keep the lamp burning.',
    thanks:
      'The hand waved to me, so I waved back. I was frightened of that house for years, and there was never any reason to be.',
  },
  shelves1: {
    ask: 'I’ve got four hundred old pots and not enough shelves, so I need planks. And would you clear out a whole dig for me, until there’s nothing left in it? You might find some pieces that belong to mine. The last man I hired put his spade through a jug.',
    thanks:
      'The shelves are straight, and you didn’t chip a single thing. Your familiar sat with me while I put the pots back. It knows the names of all the glazes now.',
  },
  shelves2: {
    ask: 'I’ve built a new shelf, and there’s room on it for one more pot. Would you do some digging for me and see if you can find one? It doesn’t matter where.',
    thanks:
      'What a beautiful one! That makes four hundred and one. Here’s something I’ve learned about digging: when you find one good thing, look right next to it. People often buried things together.',
  },
  shelves3: {
    ask: 'Four hundred and one pots collect a lot of dust. Could you bring me some soft cloth, so that I can clean them?',
    thanks:
      'They’re all so clean that I can see my face in them. I watched you carrying the cloth, and you could get a third more into that basket. Let me show you how I pack my pots.',
  },
  shelves4: {
    ask: 'The last digger I hired broke my best jug, and there’s a hole in it now. I’d like to fill it with metal essence, so I need some of yours. And would you refine some more while I watch? I want to understand how it works.',
    thanks:
      'You can see where it was broken, but I think it’s even more beautiful now. You’re very patient with your crucible. You’ve learned a lot since I first met you.',
  },
  shelves5: {
    ask: 'I’ve got a pot from the kiln field without a lid, and a pot from the turf house without a lid. I think that somebody mixed them up a long time ago. Would you dig in both places, and see if you can find the lids?',
    thanks:
      'You found two lids, and neither of them fits! So there must be more pots somewhere. I’ve worked out where they could be, and I’ve marked it on this map.',
  },
  shelves6: {
    ask: 'Somebody’s been in my house and turned three of my pots round. I need metal bars for a lock on the door. Would you make something new while I watch, so I can see how you work the metal? And write one of your words on something. I’d like to know if a word can keep a door shut.',
    thanks:
      'There wasn’t a burglar. The cat had been up on the shelf. But I’m very happy with my new lock, and I’ve worked out how you could use less metal for the next one.',
  },
  shelves7: {
    ask: 'The diggers won’t work near me any more. They say that I stand too close and ask too many questions. So would you do some digs, and let me watch you? And if anything peculiar happens while you’re working, deal with it and tell me about it. I’m writing a book.',
    thanks:
      'The whole of chapter four is about you. I’ve asked everybody who sells old pots to send you a message when they hear of something in the ground.',
  },
  shelves8: {
    ask: 'The museum would like a list of all my pots. I need runes to number them with, because ink comes off. Would you finish some research as well, so that you can help me with the difficult words? And clear out one dig completely. They want to know how it’s done.',
    thanks:
      'The list is ninety pages long, and the museum’s very pleased with it. I’ve made a copy of my notes for your own books.',
  },
  shelves9: {
    ask: 'I’d like to have some diggings where nothing at all was missed, so that I can write down exactly how everything lay in the ground. Would you do some digs for me, and find everything in three of them?',
    thanks:
      'You found every last piece, and now my drawings are complete. There were some shards in the sieve as well. They aren’t pots, so you can have them.',
  },
  shelves10: {
    ask: 'There’s one space left on the shelf by the window, and I’ve been saving it for something special. I need planks and some metal essence, to make a case for it. Read more about Treasure sense, and then do some digs and look for my last pot. I’m eighty-three, so please make it a good one.',
    thanks:
      'They’re all lovely, but I’m going to leave the space empty. I like having something to look for. Take my magnifying glass. You’ll use it more than I do now.',
  },
  tools1: {
    ask: 'Your tools are much sharper than mine, and I’d like to know how you do it. Improve a few of your things while I watch, and bring me some ore to practise on. And could one of your familiars go to the walled orchard? I left my good ladder there.',
    thanks:
      'So that’s how you do it! In return, I’ve drawn you what I can see from the roof of the bell tower. One of those hills is much too round. I think there’s something under it.',
  },
  tools2: {
    ask: 'I’ve run out of slates, and the quarry’s shut until Thursday. Would you do some mining, and leave the flat pieces of rock by my gate? You can keep everything else that you find.',
    thanks:
      'That’s enough for half a barn. You’re much better with a pickaxe than when you started, too. You were using your shoulders, and now you’re using your whole back.',
  },
  tools3: {
    ask: 'I need two thousand nails for my next roof, and the smith can’t make them in time. If you bring me some metal bars, I’ll cut them myself.',
    thanks:
      'That was enough, and I’ve got some left over. You use twice as much metal for a rivet as you need to. Look, you can do it like this.',
  },
  tools4: {
    ask: 'There are four houses with a damaged gable this week, and it’s the hardest part of a roof. I need planks for them. And improve your own things while I’m up there. I’ll watch, and tell you if I see an easier way.',
    thanks:
      'All four are done, and it’s only Thursday. Try holding your hammer a little further down. You’ll get through your work faster.',
  },
  tools5: {
    ask: 'The landlady wants a weather vane on the roof of the inn, and it has to be light, so I need the thin timber that you find in the woods. And would you call two of your familiars home from a trip? I want to see from which direction they come, so that I can set it right.',
    thanks:
      'It’s up, and it turns with the lightest breeze. I watched your two familiars come home over the ridge, and I saw a much shorter way. I’ve shown it to them.',
  },
  tools6: {
    ask: 'There’s a big storm coming on Friday. Make some more room in one of your stores, and buy some upgrades or buildings, so that you’re ready for it. And would you smelt some bars while you’re at it? I need them to mend everybody’s gutters.',
    thanks:
      'It hailed all night, and every roof held. The rain came through your workshop, and it was full of mana when it ran out of the gutters. I caught it in a tub for you.',
  },
  tools7: {
    ask: 'I fell off the school roof last week. I wasn’t hurt, but I’d like something magical that stops me from falling. Could you enchant a few of your things, so I can choose one? Make one new item too, and improve the others, so I can see which kind of magic lasts best.',
    thanks:
      'I jumped off the shed to try it out, and I came down as lightly as a leaf. I found something out, too. If you warm a thing up first, the magic goes in deeper.',
  },
  tools8: {
    ask: 'I’m going to mend the roof of the bell tower, and it’s the highest one in the valley. I need a lot of planks, and metal bars to hold them. The scaffolding has to stand on firm ground, so do some digs for me and find out what’s down there.',
    thanks:
      'It’s finished, and it’ll last for a hundred years. You can see three valleys from up there. I’ve drawn you a map of all the places that look as if there had once been a building on them.',
  },
  tools9: {
    ask: 'The guild’s going to decide if I can call myself a master, and they’ll want to see your work too, because you’ve taught me so much. So make a couple of new things, and improve what you’ve got. I need metal essence to decorate my best hammer. And read some more about Thrift. They always ask what everything cost.',
    thanks:
      'I passed! The oldest master looked at your work for a very long time, and then he asked me where he could meet you. We’ve both learned a lot this year.',
  },
  tools10: {
    ask: 'I’ve mended two hundred roofs, and my own still leaks. So I’m building myself a new house, and I need a lot of planks. I want to do it the way you do. Buy some more upgrades or buildings, empower one of them, and make a store bigger, and I’ll come and take notes.',
    thanks:
      'It rained last night, and I lay in bed and listened to it, and I didn’t get wet. Thank you. I’ve been up on all your roofs as well, and they’ll last much longer now.',
  },
  well1: {
    ask: 'Our well’s gone dry, and we need a new one. Could you bring us some ore to line it with? And do a few digs near here, so that we know where to find water. We work at night when it’s cool, so please catch a couple of wisps to give us some light.',
    thanks:
      'We’ve got water again, and it’s lovely and clear. Your familiar helped us with the digging. It’s much stronger than it looks!',
  },
  well2: {
    ask: 'We’ve only got one bucket between the three of us, and we quarrel about it every morning. Could we have some planks to make two more?',
    thanks:
      'Now we’ve got one each, and we haven’t quarrelled all week. There was some wood left over, so Dot’s made you a yoke. You can carry two baskets at once with it.',
  },
  well3: {
    ask: 'The water in our well’s gone down by a foot since Sunday. We need to know what the rock’s like down there. Would you do some mining nearby, and then tell us what to do? And drink a potion before you go. It’s hard work.',
    thanks:
      'You told us to wait, and now the water’s come back by itself. You know a lot more about rock than you did last month.',
  },
  well4: {
    ask: 'We keep finding old spoons in our bucket. There must be something down there. Would you do some digging near the well? And if anything odd happens while you’re working, please deal with it. Hettie’s nervous enough already.',
    thanks:
      'So there was a whole kitchen under our garden! We found twelve spoons in the end, and an old map with them. You should have it, as you did all the work.',
  },
  well5: {
    ask: 'We want to build a wall round the well, and we can’t agree on what it should look like. Bring us some of the pretty stone that you find beside the ore, and we’ll decide when we see it. And carry on with your mining for a while, in case we need more.',
    thanks:
      'We’ve all got our way. It’s red on the outside, white on the inside, and very strong. We watched you working, and we’ve thought of a way to save you some time.',
  },
  well6: {
    ask: 'It’s so hot that the water in our well’s going bad. We need tincture to keep it clean, enough for the whole summer. And please drink a few potions yourself. Hettie won’t trust a brewer who doesn’t.',
    thanks:
      'The water’s as fresh as in spring. We kept your bottles down in the well overnight, and we think that they’re stronger now. You should try that at home.',
  },
  well7: {
    ask: 'We’re tired of pulling up buckets, so we’re going to build a pump. We need metal bars and planks for it. And would you make something of your own first? We’ve never built anything like this, and we’d like to watch you.',
    thanks:
      'It works! It squeaks a bit, but it works. Dot’s found out that you can use a third less metal, and she’s drawn it for you.',
  },
  well8: {
    ask: 'We hear a voice in our well at night, and we’d like to know who it is. Would you perform the Third eye ritual and find out? We need some plant essence to pour in, because one should always bring a present. And please catch a couple of wisps, so we can see down there.',
    thanks:
      'So it was a water spirit, and it was lonely. We talk to it every evening now. It doesn’t like the dark, so we bought it some candles, and these are for you.',
  },
  well9: {
    ask: 'It hasn’t rained for weeks, and the whole valley comes to us for water. We need a second well. Read some more about Geology, and then mine as much as you can and bring us some of the ore to line the well. Please make your stores bigger as well, because everybody needs somewhere to keep their water.',
    thanks:
      'Nobody in the valley’s had to go without water. They all wanted to know who had built the well, and some of the best builders would like to work for you.',
  },
  well10: {
    ask: 'It’s a year since you found water for us, and we’re giving a party for the whole valley. We need greens for the salad and tonic to drink, and please make something with your own hands for the table. Call two of your familiars home from their trips, because they’re invited too. And could you catch a couple of wisps, for the lights?',
    thanks:
      'Everybody stayed until four in the morning. We told the whole story of the well, from the beginning, and everybody drank to you.',
  },
  cough1: {
    ask: 'Half the valley’s got the same cough, and I’ve run out of medicine. I need some tonic, as much as you can spare. And would you send one of your familiars to the fallen oak? There’s a moss growing there that helps.',
    thanks:
      'The cough’s gone, and everybody’s back at work. Your familiar came with me on my round, and the patients loved it. It’s learned a lot about people.',
  },
  cough2: {
    ask: 'I’ve run out of bandages, and I’ve started to cut up my own shirts. Could you bring me some cloth, please? It doesn’t have to be pretty.',
    thanks:
      'That’ll last until spring. I noticed how you cut your cloth. If you fold the edge after cutting and not before, you’ll get one more strip out of every length.',
  },
  cough3: {
    ask: 'Four people have eaten the wrong mushrooms, and I need to know what they picked. Would you go foraging up there, and see what’s growing? Drink a potion first. It’ll protect you if you touch something poisonous.',
    thanks:
      'So it was the little grey ones. Now I know what to give them, and they’ll all be well by tomorrow. You’d make a good doctor.',
  },
  cough4: {
    ask: 'I’ve got eleven farms to visit up the valley, and my horse is lame. When two of your familiars have come home from a trip, could I borrow them? They can carry the tonic, if you’ll bring me some.',
    thanks:
      'We visited eleven farms before lunch! Your familiars found a way through the reeds that I didn’t know about, and I’ve marked it on their maps.',
  },
  cough5: {
    ask: 'My hands have begun to shake, and I can’t measure out drops any more. Would you brew some tonic for me, and let me tell you how I do it? And bring me some of what grows next to the plants, the berries and mushrooms. I’ll show you which ones to use.',
    thanks:
      'You’ve learned it. I’ve taught four students, and none of them ever let the pot cool as slowly as you do. It makes all the difference.',
  },
  cough6: {
    ask: 'My horse is ill, and it takes a lot of medicine to cure a horse. I need metal tincture, as much as you can make. And do some mining on your way over, if you would. Horses need salt, and you’ll find it between the rocks.',
    thanks:
      'He’s eating again, and he’s already kicked down a fence. He turned these up with his hooves in the paddock, and I thought you could use them.',
  },
  cough7: {
    ask: 'There’s a fever at Upper Senn, and I’m going to stay there until it’s over. I need you to brew more tonic for me, and to catch some wisps, so that I can work at night. And whatever happens here while I’m away, please deal with it.',
    thanks:
      'The fever’s over, and everybody’s lived. I hear that you managed very well here without me. You’ve learned more this month than some doctors learn in a year.',
  },
  cough8: {
    ask: 'My medical bag was my mother’s, and it’s fallen apart in the rain. I need cloth for a new one, and metal bars for the instruments. Would you make a couple of things of your own first, and improve what you’ve got? Then I can tell you which kind of clasp I’d like.',
    thanks:
      'It’s a beautiful bag, and it’ll last me for the rest of my life. I’ve written down what I paid for everything in the last forty years. I think that you’re being charged too much.',
  },
  cough9: {
    ask: 'I’m too old to visit everybody at home, so I’m going to open a clinic. I need planks for it. Buy some more upgrades or buildings of your own, so that I can see which kind of room stays warm. Then brew me some tincture for the shelves, and read more about Cellaring, so that we can keep it for longer.',
    thanks:
      'I had nineteen patients on the first day, and all of them could sit down. By the way, you should shake your bottles once a week. They stay strong for longer.',
  },
  cough10: {
    ask: 'I want to write down everything I know, while I still can. Bring me some runes, because ink fades. Do some research, so that you can check my work. Perform the Third eye ritual, and tell me if I’ve left anything out. And please keep brewing tonic, because I still have patients.',
    thanks:
      'It’s forty pages long, and you found two mistakes in it. I’ve put your name on the first page, below mine. This copy is for you.',
  },
  wheel1: {
    ask: 'I’ve bought the old mill, and nobody told me that it was under water. Would you dig there a couple of times, and see if the wheel’s still in one piece? I need planks for a new floor as well.',
    thanks:
      'So there’s a wheel, and it isn’t even broken! The papers that I got with the mill show another old building nearby. I haven’t got time to look for it, but you might.',
  },
  wheel2: {
    ask: 'My mill’s so damp that a cup of water never dries. Would you chop some wood for the stove? And refine some of it, please. I’ve heard that wood essence can dry a whole room in an hour.',
    thanks:
      'It’s dry enough to sit down now, and I’m going to sleep here tonight. You’ve worked hard, and it shows. You handle an axe much better than you did.',
  },
  wheel3: {
    ask: 'There are eels in my mill, and they won’t leave. I’ve heard that they like greens, so I’m going to lay a trail to the pond. Could you bring me some? And if anything else happens in the meantime, please deal with it. I can’t leave the door.',
    thanks:
      'They followed it all the way to the pond. The plants that they didn’t eat have begun to glow, because the pond is full of mana. Try that with yours!',
  },
  wheel4: {
    ask: 'I’ve ordered the grain, but I haven’t got any sacks. I can sew them myself, but I can’t weave. Could you do some weaving, and make as much cloth as you can?',
    thanks:
      'Now I’ve got enough sacks for the whole harvest. I watched you for an hour, and I think that you could double the thread on the way back. It’ll make you more cloth in the same time.',
  },
  wheel5: {
    ask: 'I got a cat to catch the mice, but it’s frightened of them. Could two of your familiars come by after their next trip, and show it how it’s done? And I’d like some cloth to make it a bed, and a couple of wisps for it to chase.',
    thanks:
      'It caught its first mouse today! Then it let it go again, but it’s a start. I think that your familiars have learned something by teaching it.',
  },
  wheel6: {
    ask: 'The river’s turning my wheel, but the millstones aren’t moving. I need metal bars for new gears and big logs for the shaft. And would you improve some of your own things while I watch? I want to know how you get two edges to fit together.',
    thanks:
      'It turns! All of it turns! There’s more power than I need, and one of the shafts goes right past your buildings. You can use it whenever you like.',
  },
  wheel7: {
    ask: 'I found an old account book, and it says that this mill used to feed forty households. Now all forty have come to ask for flour. I need some of your crops to grind, and then I need you to go out foraging for more. Could you make one of your stores bigger as well, so that the sacks stay dry?',
    thanks:
      'All forty of them went home with bread. They didn’t have any money, so they paid me in mana, and half of it’s yours.',
  },
  wheel8: {
    ask: 'The mill wheel starts turning by itself at midnight, and it turns backwards. I don’t dare to go down there. Would you do some digs round the bottom of it, and find out why? Please catch a few wisps, so there’s light all night. And if you write a word on something of yours, I’ll feel safer.',
    thanks:
      'So it was only the eels, swimming in circles down there. I’m so relieved! They’d uncovered something old at the bottom, and I’ve drawn you a map of it.',
  },
  wheel9: {
    ask: 'A mill needs two millstones, and one of mine’s at the bottom of the pond. I need hard stone for a new one, and metal bars to go round it. Carry on with your mining until we find a piece without a crack. And please study Steady hands before you cut it, because we’ve only got one try.',
    thanks:
      'It’s perfect, and it runs so smoothly that you can hardly hear it. You’ve worked differently since you cut it, too. You’re calmer, and you’re a lot faster.',
  },
  wheel10: {
    ask: 'We’re opening on Monday, and I still need a counter, a sign and a front door. That takes a great many planks, so please bring me some and then keep sawing. Buy some more upgrades or buildings for yourself, too, and empower one of them. When the mill’s running, there’ll be a lot more people coming to you as well.',
    thanks:
      'We opened on time, and I’ve got orders for a whole month! I couldn’t have done any of it without you. I’m not the new miller any more. I’m the miller.',
  },
  wedding1: {
    ask: 'I’m going to ask somebody to marry me, and I’d like to have a present for them. Could you make something nice while I watch, so that I can learn how to do it? And would you pick me some flowers? I’m afraid I’d choose the wrong ones.',
    thanks:
      'They said yes! I was so nervous that I dropped the flowers in the soup, but they said yes. Thank you. I learned a lot by watching you, and I think you did as well.',
  },
  wedding2: {
    ask: 'I’ve got a gold ring, but it needs a stone, so I’d like some gems to choose from. And could you enchant a couple of your own things? I’d like to put some magic on the ring, and I want to see what it looks like first.',
    thanks:
      'It glows a little when we’re both in the same room. I showed your work to the jeweller, and she told me how she gets her magic to go in more easily. I’ve written it down for you.',
  },
  wedding3: {
    ask: 'I’ve got three aunts in three different valleys, and they’ll be offended if they don’t hear about the wedding at the same time. Could three of your familiars take the news with them on their trips? I need wooden runes as well, to put on the invitations.',
    thanks:
      'All three aunts are coming, and each of them thinks that she was the first to know. Your familiars have made friends along the way, too. They can stop for a meal at every inn.',
  },
  wedding4: {
    ask: 'I’ve only got my father’s old suit, and it’s much too small for me. I need some good cloth for a new one. And could you carry on weaving after that? I’m going to spill something on it, I know I will.',
    thanks:
      'I did spill something on it, so I’m wearing the second one. There was still some cloth left, and I’ve made you a gathering bag. It’s got a pocket for your knife.',
  },
  wedding5: {
    ask: 'I have to dance at my wedding, and I can’t. Everybody tells me that I think too much. You always look so relaxed when you’re working, so could I watch you? Drink a couple of potions, do some processing, and deal with whatever happens, and I’ll copy the way you move.',
    thanks:
      'I danced round the whole barn and I didn’t step on anybody! And you’ve got quicker at your work since I started counting out loud.',
  },
  wedding6: {
    ask: 'Our wedding cake’s going to have five layers. The baker needs berries to fill it, and something green to decorate it with. It has to stay cool until Saturday, so could you make one of your stores bigger and keep it in there?',
    thanks:
      'The geese ate the bottom layer, but the other four were delicious. The baker had ordered too much of everything, and he’d like you to have it.',
  },
  wedding7: {
    ask: 'The wedding’s on Saturday, and I haven’t finished anything. I need cloth for the tables, and somebody to fetch blossom from the whispering hills. Could one of your familiars go? And please catch a couple of wisps for us, because we’re going to dance until after dark.',
    thanks:
      'It was the best day of my life. Everybody cried, even my aunts. We’ve got a whole box of candles left over, and we’d like you to have them.',
  },
  wedding8: {
    ask: 'We’re married, and we’ve got nowhere to live! There’s an empty cottage that we can have, but it hasn’t got a floor. So I need planks, and could you chop some firewood as well? And improve your own tools first, please, because mine are too blunt to use.',
    thanks:
      'We’ve got a floor! We lit your wood in the old fireplace, and there was still mana in it from the people who lived there before. We don’t know what to do with it, so we’ve kept it for you.',
  },
  wedding9: {
    ask: 'We’ve got a table in our cottage and nothing else. We need cloth for the curtains, and a couple of your words to put over the door, for luck. Could we watch you buying upgrades or buildings, too? I’ve never set up a house before. Then we’ll leave you in peace to do some research, I promise.',
    thanks:
      'It looks like a real home now. There was a box of old books in the cottage, and some of them are about the things that you’re studying. You should have them.',
  },
  wedding10: {
    ask: 'We’re going to have a baby, and you’re the first person I’ve told! I need planks for a cradle, and Dr Imrie says that we should have some tonic in the house. There’s a custom in the family that I’ve married into. Would you perform the Moonwell ritual for us, and catch a few wisps to put in the window?',
    thanks:
      'It’s a girl, and we’ve named her after you. She’s asleep in the cradle. You’ve helped us with everything from the first day, and you’ve got better at all of it. Thank you.',
  },
  kiln1: {
    ask: 'I’ve inherited an old kiln, and the fire goes out all the time. There are much older ones out in the kiln field. Would you dig there, and find out what they were lined with? And could you bring me some oil? I want to get the fire going.',
    thanks:
      'So they used clay and horsehair. I’d never have thought of that! While I was digging out the clay, I came across an old wall, and I’ve marked the place for you.',
  },
  kiln2: {
    ask: 'My kiln’s either too hot or too cold, and I can’t keep it steady. Could you refine some wood, and let me watch how you look after your fire?',
    thanks:
      'You look at the top of the flame. I’d always looked at the bottom. I’ve brought you a brick from my own kiln. If you put it at the back of your fire, it’ll hold the heat.',
  },
  kiln3: {
    ask: 'My kiln burns a tree a day, and I’ve run out of firewood. I’ve already burned my own fence. Could you give me some logs, and then chop some more?',
    thanks:
      'That’ll last me for the whole month, and I can start to build a new fence. You’ve got a good eye for the right tree now.',
  },
  kiln4: {
    ask: 'I want to make a red glaze. There’s an old tile in the kiln field that has exactly the right colour, and nobody knows any more how it was done. I think that they used ground-up gems and plant essence. Would you bring me some of each, so that I can try it?',
    thanks:
      'It came out green. It’s a very good green, though, so I’ll keep the recipe. I had to look very closely at a lot of dust to find all the bits of gem. I can show you how to do that.',
  },
  kiln5: {
    ask: 'My kiln’s exploded. I need metal bars to mend the door, and I need you to chop some wood for a new shed. A lot of magic came out of it, so if anything odd happens near you in the next few days, would you deal with it?',
    thanks:
      'It’s mended, and it’s stronger than it was. I had to cut down the trees that were damaged. The wood’s still good, so I’d like you to have it.',
  },
  kiln6: {
    ask: 'Everybody asks me for bricks, and there’s good money in it. Would you do some mining for me, and refine some metal to mix into the clay? Then buy some upgrades or buildings, and tell me how good my bricks are.',
    thanks:
      'You couldn’t find anything wrong with them? Then I’m going to use them for my own house too. I’ve kept the strongest ones for you.',
  },
  kiln7: {
    ask: 'A fire can get so hot that it changes colour, and I’ve only seen it once. I’d like to see it again. Would you carry on with your refining for a while, and make it as hot as you can? And enchant a couple of your things in the light of it. I think that that’s what started it last time.',
    thanks:
      'There it was! It’s white, with a bit of blue at the edges. When the fire has that colour, nothing can go wrong. Wait for it, and then pour.',
  },
  kiln8: {
    ask: 'A cat walks over all my tiles while they’re wet, and she leaves her paw prints in them. I wonder if the old potters had the same trouble. Would you go back to the kiln field and do some digs? Bring me some cloth, so that I can cover my tiles. And when one of your familiars comes home from a trip, perhaps it could talk to her.',
    thanks:
      'There are paw prints on every single tile, and they’re four hundred years old! So it’s a tradition, and I’ve stopped covering mine. The cat dug these up in the kiln field this morning, and she put them in front of my door. They’re for you.',
  },
  kiln9: {
    ask: 'The inn has ordered a hundred cups by the end of the month. I need metal essence for the rims. Would you keep your fire going next to mine, and refine some plants while I work? Then make one of your stores bigger, because I’ve got nowhere to put them all. And drink a couple of potions. It’s hot in here.',
    thanks:
      'I made a hundred and one, and the last one’s for you. You were so fast by the end that I could hardly keep up.',
  },
  kiln10: {
    ask: 'I know now how to make the old red glaze. The tile has to go into the fire twice. I need gems and metal essence. You’ll have to refine some more metal in a second fire, right next to mine, so read more about Distillation first.',
    thanks:
      'Look at that red! Nobody’s been able to make it for four hundred years. I’ve written down exactly how it’s done, and the first copy’s yours.',
  },
  kettle1: {
    ask: 'Everybody in this valley’s got a pan with a loose handle, and they’ve all brought them to me today. I need some ore, because I’ve run out of rivets. And would you improve a few of your own things while I’m here? I’d like to see how you work.',
    thanks:
      'You’ve got good hands, but you use too much solder. I’ve scratched a line on your ladle. If you fill it up to there, it’s enough.',
  },
  kettle2: {
    ask: 'This pan has got a hole in it that’s nearly as big as the pan. I need metal bars to mend it. And then I’d like you to smelt some more, if you don’t mind me watching. I always learn something.',
    thanks:
      'It holds water again. You’ve learned something too, I think. I talk a lot while I’m working, and you were listening.',
  },
  kettle3: {
    ask: 'I dropped my best kettle in the tinker’s ditch, and I’m too embarrassed to go back for it. Could you send one of your familiars there? I need metal bars to mend it. And would you improve some of your own things while we wait?',
    thanks:
      'That’s the one! I’ve taught your familiar how to solder. It’s very good at it, and it can reach places that I can’t.',
  },
  kettle4: {
    ask: 'I’ve got sixty knives to sharpen, and my grindstone’s worn flat. I need some of the hard stone that you find beside the ore. And would you do some more mining, in case the first piece has a crack in it?',
    thanks:
      'They’re so sharp that you could shave with them. I did your tools as well, while I was at it. You’ll get through your work a lot faster.',
  },
  kettle5: {
    ask: 'One of my wheels has come off outside your gate, and I can’t go any further. I need planks to mend the axle. When one of your familiars comes home from a trip, ask it if it’s seen my wheel. And why don’t you buy some upgrades or buildings while I’m here? I’ll help you to put them up.',
    thanks:
      'Your familiar had seen it, and now I can go on. It was lying in a very old ditch with walls on both sides. I think there was once a house there, so I’ve marked it on your map.',
  },
  kettle6: {
    ask: 'I sold somebody a spoon that stirs by itself, and now everybody wants one. I can make the spoons, but I can’t do the magic. Bring me some metal bars. Then make something yourself and enchant something, slowly, so that I can see how you do it.',
    thanks:
      'Mine stirs in the wrong direction, but the new miller likes it. I had a lot of metal left over in the end, and it’s yours.',
  },
  kettle7: {
    ask: 'My old master could join two pieces of metal without a fire. She used metal essence, and she never told me how. Would you refine a lot of metal while I watch, and give me some of the essence to practise with?',
    thanks:
      'I’ve done it! It’s as cold as ice, and you can’t break it apart with a hammer. You have to stop refining a moment earlier than you’d think. Try it like that.',
  },
  kettle8: {
    ask: 'The great bell of Lower Senn has a crack in it as long as my arm. I’ll need a lot of metal bars to mend it. Would you refine some metal while I pour it, so that I’ve always got fresh essence? And please make one of your stores bigger, because the bell can’t stay in the tower while I work on it.',
    thanks:
      'They rang it at noon, and you could hear it in the next valley. I noticed something about your magic, too. If you enchant a thing while it’s still ringing, the magic goes right through it.',
  },
  kettle9: {
    ask: 'There’s another tinker coming to the village, and I want him to see how much work we’ve got here. So please improve everything that you own, make a couple of new things, and then carry on with your processing until he’s gone. I’ll walk up and down and look busy.',
    thanks:
      'He went on to the next village. He said that he couldn’t compete with the two of us! You’ve done more in one afternoon than most people do in a week, and you’ve learned a lot.',
  },
  kettle10: {
    ask: 'I’m getting old, and I’d like you to have my kettle one day. I want to mend it properly first, so I need metal bars, and gems for the lid. Please read more about Craftsmanship, so that you can look after it. And practise writing a word on something. I’d like to have one on the bottom.',
    thanks:
      'It says WARM, and it always is. When I’m gone, it’s yours. Until then I’m going to enjoy it. I’ve been through all your things too, and tightened every rivet.',
  },
  signpost1: {
    ask: 'Forty guests want supper tonight, and there’s nothing to put in the soup. Could you bring me something green? And then go out and pick some more, please, because they’re all staying until tomorrow.',
    thanks:
      'They all asked for more, and one of them wanted the recipe. He’s a farmer, and he’s left you a sack of what he grows.',
  },
  signpost2: {
    ask: 'I’ve kept the small room behind the bar shut since my husband died, and now I’d like to open it again. It’s cold and damp in there, so I need you to chop some wood for the fire. And I need some planks to mend the floor.',
    thanks:
      'It’s the warmest room in the house now, and it’s full every evening. One of my guests used to be a forester. He’s told me where the best things grow, and I’ve written it down for you.',
  },
  signpost3: {
    ask: 'I’ve got mice in the kitchen, a whole family of them. When one of your familiars is back from a trip, could I borrow it for the night? I need some cloth as well, to stop up the hole when they’re gone.',
    thanks:
      'They’ve all moved into the barn. Your familiar stayed in the bar until closing time and listened to the travellers. I think it’s learned a lot.',
  },
  signpost4: {
    ask: 'A guest has asked for a room with a view, and I haven’t got one. He could look at your land instead. So would you buy some upgrades or buildings, and improve the things that you wear? And I need some oil for his lamp, because he likes to read at night.',
    thanks:
      'He sat at the window for three hours, and he went home happy. He’s a wizard, it turns out, and he left you a book about enchantments to say thank you.',
  },
  signpost5: {
    ask: 'Travellers keep missing my inn, because nobody can read the old milestone at the crossroads. Would you do some digs there, and uncover the writing? And I need wooden runes for a big new sign that says THIS IS AN INN.',
    thanks:
      'All my rooms are full, and nobody’s got lost all week. Have some candles from the best room. You’ve earned them.',
  },
  signpost6: {
    ask: 'All my cider’s gone flat. I’ve heard that magic can put the bubbles back. Would you brew some tonic in my cellar, next to the barrels? And please bring me some berries. I’ll add them for the taste.',
    thanks:
      'It’s got so many bubbles now that one of the barrels lost its lid, and everybody loves it. I’ve told you what I put into mine. Try a drop of it in your own potions.',
  },
  signpost7: {
    ask: 'Somebody has paid for room four for a whole month, but nobody’s ever seen them. At night there’s a light under the door. Would you catch some wisps and see if that’s what it is? They all fly to a place outside, under the window, so do some digging there. And if anything else happens, please deal with it.',
    thanks:
      'So my guests are wisps! They’re very tidy, and they’ve even made the bed. They were going to the same old place every night, and I’ve marked it on your map.',
  },
  signpost8: {
    ask: 'It’s market day tomorrow, and I’ll have two hundred people here for lunch. I need cloth for the tables and metal bars for new knives, as much as you can carry. And could you make one of your stores bigger? They’ll need somewhere to leave their goods.',
    thanks:
      'That was the best market day we’ve ever had. They talked about their work the whole time, and I listened. I’ve told you all the useful things, so you’ll learn faster.',
  },
  signpost9: {
    ask: 'The big beam over the bar is sixty years old, and it’s cracked. I need heavy logs for a new one, and I’d like you to chop some more in case they don’t fit. And please empower one of your upgrades or buildings. Jory says that he can use the magic to lift the beam into place.',
    thanks:
      'It’s up, and it’ll hold for the next hundred years. Jory says that your buildings lifted most of the weight, and that they could do much more work than they’re doing now.',
  },
  signpost10: {
    ask: 'My grandmother opened this inn a hundred years ago today, and everybody’s invited. I need tonic for the toasts and greens for the table. Would you write a couple of words on your things and improve them, so that you look your best? You’re sitting next to me. And please catch a few wisps to light up the yard.',
    thanks:
      'They drank to my grandmother, and then they drank to you. I haven’t been to bed yet. Everybody told the best story they knew, and I’ve never learned so much in one night.',
  },
  harvest1: {
    ask: 'We’ve been ploughing all week, and now we’re so tired that nobody gets up in the morning. Would you go out foraging early, where we can see you from our windows? Then we’ll feel bad about it and get up.',
    thanks:
      'It worked! We were all out in the fields by seven. Old Maud’s been watching you, and she says that you leave the best part behind, down by the roots. She’ll show you how to get it out.',
  },
  harvest2: {
    ask: 'Our scarecrow blew away in the storm, and we need a new one. Could we have some cloth for his coat, and some logs to make the body? We’ll do the face ourselves.',
    thanks:
      'He looks so real that people say good morning to him. You built most of him yourself. You’re getting better at this sort of thing.',
  },
  harvest3: {
    ask: 'The goat’s eaten all the shoes in the village, and we need new ones by Sunday. We can sew, but we can’t weave. Would you do some weaving for us? And improve a few of your own things, so that we can see how you make them last.',
    thanks:
      'We’ve made ninety-one pairs, and we did it in two days! We all sat in a row, and everybody did just one part of the work. You should try it like that.',
  },
  harvest4: {
    ask: 'The barley hasn’t come up yet, and the whole village is worried. Could you perform the Harvest ritual for us? Bring some of your own crops too, so that we’ve got something to eat while we wait. And would you catch a couple of wisps for the children?',
    thanks:
      'The barley came up overnight, all of it! When we were ploughing the far field, we found the doorstep of a very old house. We’ve marked it on your map.',
  },
  harvest5: {
    ask: 'Our village pond is full of rubbish, and we’re going to drain it and clean it. Would you do some mining for us, to get rock for the bank? And then chop some wood, so that we can put a fence round it.',
    thanks:
      'It’s clean, and the ducks are back. There were four old carts at the bottom, full of good timber. We’ve dried it out, and we’d like you to have it.',
  },
  harvest6: {
    ask: 'We’ve opened a school! We’ve got nineteen children and a teacher, but no desks, so we need planks. And would you do some research where the children can watch? They’ve never seen a real scholar.',
    thanks:
      'They’ve got desks, and now all nineteen of them want to be scholars. They’ve checked your sums for practice, and you’ve been paying for two things twice.',
  },
  harvest7: {
    ask: 'The river’s flooding the village! We need planks for a wall and ore to weigh it down, and we need them now. Buy some more upgrades or buildings on your own land too, in case we have to come up to you. And call a couple of your familiars home from their trips. They can help us to find everybody.',
    thanks:
      'The wall held. We stood behind it all night, and nobody was hurt. When the water had gone down, we built a path up to your house. Next time, we can help each other faster.',
  },
  harvest8: {
    ask: 'We’ve got our yearly match against Upper Senn, in foraging and in woodcutting, and we’ve lost it every year since anybody can remember. We’d like you to be on our team. You’ll have to practise both. And drink a couple of potions before we start. It’s allowed. We’ve checked.',
    thanks:
      'WE WON! We carried you all the way round the village. All that practice has made you faster at everything, so you’ll have to come again next year.',
  },
  harvest9: {
    ask: 'We’d like to have one long table, right through the whole village, with everybody sitting at it. We need planks to build it, a lot of greens for the food, and enough tonic to go round.',
    thanks:
      'It went from the bell tower to the pond, and everybody had a seat. All of us wrote down the most useful thing that we know, and we’ve made a book of it for you.',
  },
  harvest10: {
    ask: 'It’s the best harvest we’ve ever had, and there aren’t enough of us to bring it in. We need you out there foraging with us, and some of your own crops for the first cart. Read more about Full baskets, so you can carry more at once. And could you make one of your stores bigger, for what won’t fit into ours?',
    thanks:
      'That’s all of it, and the barns are full. The last sheaf of the harvest is for you. Hang it over your door, and you’ll have good harvests too.',
  },
  clock1: {
    ask: 'I’m mending a watch, and I’ve lost one of its cogs. It’s very small. If you gave me some metal bars, I could cut another. Would you make something of your own at the same time? I’d like some company.',
    thanks:
      'I’ve found the first one. It was in the turn-up of my trousers, so now I have two. I noticed how you mark out your work. If you measure it once and trust it, you’ll save a surprising amount.',
  },
  clock2: {
    ask: 'There’s a clock down in the mine, and the miners say that it always shows the wrong day. I can’t go down there with my bad chest. Would you do some mining, and tell me what it says when you come up? Catch a wisp to take with you. It’s very dark.',
    thanks:
      'You were right, it was one day behind, and I’ve told them how to set it. You’ve become a very good miner, by the way. You were hardly out of breath.',
  },
  clock3: {
    ask: 'The clock on the bell tower is an hour slow, and I want to mend it in a single night. I need metal bars for the works. Would you perform the Hourglass ritual, to give me more time? And please send a familiar to the drowned quarry. The old weights of the clock are lying there.',
    thanks:
      'It’s right to the second, and everybody came to market on time. I’ve taught your familiar to read a clock while we were waiting.',
  },
  clock4: {
    ask: 'Ordinary oil gums up a watch within a year, and I need something better. Could you bring me the finest that you can brew? And would you refine some wood too? I want to try the pure essence on a very small wheel.',
    thanks:
      'It has run for a week and hasn’t lost a second. There was some oil left, so I’ve put it on your doors, your pump and all of your tools. Everything will go more smoothly now.',
  },
  clock5: {
    ask: 'Mrs Ketteridge would like a clock for her goose house, so that her geese get up on time. I need planks for the case and metal bars for the works. If anything happens at your place in the meantime, please deal with it. I can’t come and help until it’s finished.',
    thanks:
      'The geese attacked it when it struck six, but they do get up now. Mrs Ketteridge has paid me in firewood, and I have no fireplace, so it’s yours.',
  },
  clock6: {
    ask: 'I have forty watches to repair, and every one of them shows a different time. I need gems for the bearings. Would you improve a few of your things, and let me time how long it takes? And when two of your familiars come home from their trips, I’d like to compare my watches with theirs.',
    thanks:
      'All forty agree now, to the second. Your familiars were never late once. I’ve worked out how they do it, and I’ve explained it to you, so that you can learn as fast as they do.',
  },
  clock7: {
    ask: 'A customer of mine buried his watch as a boy, and now he can’t remember where. Would you do some digs for me, and look for it? Clear one of the sites completely, please, because it’s a very small watch.',
    thanks:
      'You found it, and it still works! He was so happy that he cried. These old shards were lying next to it, and I believe that you collect them.',
  },
  clock8: {
    ask: 'Every night at two o’clock I hear a train, and there’s no railway in this valley. I think it’s a ghost. If you made a great deal of mana, I might be able to see it. Catch some wisps for me, so that I’m not alone in the dark. And do a couple of digs, in case there are rails under the ground.',
    thanks:
      'There are rails, and I saw the train! It’s a ghost train, and it still stops at all its old stations. I’ve written down where they were, so that you can dig there.',
  },
  clock9: {
    ask: 'It’s a leap year, and there’s an extra day coming that none of my clocks can show. I need metal bars for a new hand. Please perform the Hourglass ritual, so that I can finish it in time. And get on with your own mining and research. I’ll tell you when it’s done.',
    thanks:
      'The extra day came, all my clocks showed it, and I spent it with my feet in the river. While I was timing things, I found out how to make candles faster. I’ve written it down for you.',
  },
  clock10: {
    ask: 'I’d like to build one great clock before I retire. It’ll show the hour, the phase of the moon and who’s in the inn. I need metal bars, planks and the best metal essence that you can make. Learn more about Steady hands, because you’ll be helping me. And please empower one of your upgrades or buildings, so that there’s enough magic to drive it.',
    thanks:
      'It says twenty to nine, a half moon, and that Ansel’s in the inn. All of it’s correct! I’ve watched you at work for a long time now, and I’ve found a few seconds in every hour that you don’t need.',
  },
  loom1: {
    ask: 'I made a mistake in this cloth on Monday, and I’ve been undoing it ever since. Would you do some weaving next to me, so that I can check my pattern against yours? And I need some fresh green plants for new thread, because I’ve worn this lot out.',
    thanks:
      'It was only one stitch, but it ran all the way down. It’s right now. I like the way you weave, but turn your wrist a little at the end. It’s quicker.',
  },
  loom2: {
    ask: 'I can dye cloth pink or brown, but I can’t get a real red. I think that the right plant is growing in one of the hedges. Would you go out foraging, and bring me berries or anything else that leaves a stain? Wear old clothes.',
    thanks:
      'It’s red! My hands are red as well, and so is the cat. I’ve written down every plant that you brought me, and what colour it gave. Now you know them all too.',
  },
  loom3: {
    ask: 'The old weavers made patterns that nobody can make any more, and I’d like to find out how. Would you dig in the weavers’ hall, and find everything in one of your digs? I’ll need some cloth, too, to practise on.',
    thanks:
      'They threw the shuttle with their left hand! That’s the whole secret, and you found it. I was up all night trying it out, and these are the candles that I’ve got left.',
  },
  loom4: {
    ask: 'I’m making a big blanket for the shepherds’ hut, for anybody who gets caught in the snow up there. I need a lot of cloth. When a couple of your familiars come home from their trips, would you ask them how cold it was? Then I’ll know how thick it has to be.',
    thanks:
      'It’s up there, and it’s been used already. I made two small ones from what was left over, for your familiars. They won’t mind the cold now, so they’ll travel faster.',
  },
  loom5: {
    ask: 'I want to make a cloth that weighs nothing at all. I’m going to spin it out of plant essence, so I need some of yours. Please catch a couple of wisps for me as well, to hold it up while I work. I can’t look away once I’ve started, so if anything happens, would you deal with it?',
    thanks:
      'It’s so light that it flew away over the bell tower. Everybody saw it, and now I’ve got eleven orders. Most of them have paid me in plants, and I’d like you to have some.',
  },
  loom6: {
    ask: 'The guild’s sending an inspector on Friday, and she looks at every single thread. I need the best cloth that you can make. Would you make something in my workshop too, and improve your own things until they’re perfect? She looks at everything.',
    thanks:
      'She gave me the best mark in the valley. She looked at your work as well. She thinks that you spend too much on materials, and she’s made you a list of what you don’t need.',
  },
  loom7: {
    ask: 'The old weavers made maps out of wool, with raised hills, so that people could read them in the dark. I’ve got half of one, and I need cloth to finish it. Would you do some digs and tell me how the ground lies? And a couple of your familiars could tell me about the edges, when they’re back from their trips.',
    thanks:
      'Run your thumb along here. This is our ridge, and that’s the river. And here’s a building that isn’t on any other map. You should go and see what’s left of it.',
  },
  loom8: {
    ask: 'A man wants to fly, and he’s ordered sails for a boat that goes up into the air. I need cloth for them. Please carry on weaving too, because I can’t make them all myself. And make some mana while you’re at it. That’s what is going to lift him.',
    thanks:
      'He went straight up, and he waved to us. I’ve kept the pattern. I’ve hung a piece of the same cloth on your tower, and it catches mana all day long.',
  },
  loom9: {
    ask: 'A customer has ordered a magic cloak, with fey dew on the hem and a metal thread in the cloth. So I need cloth, fey dew and metal essence. And would you enchant a few of your things? I’m going to hang them next to the cloak, so that it takes on some of the magic.',
    thanks:
      'It fits perfectly, and it’s the best thing that I’ve ever made. My customer didn’t want the old cloak any more. I’ve cut it up and lined all your things with it. It’s very powerful cloth.',
  },
  loom10: {
    ask: 'I’ve almost worked out the last and most difficult pattern of the old weavers’ hall. There’s one corner missing. Would you go back to the hall and do some digs? I’ll need a lot of cloth, and you’ll have to do some weaving with me, because it takes two people. Read more about Craftsmanship first. It’s a very hard one.',
    thanks:
      'It’s finished! It’s a picture of two people working at one loom, just like us. I’ve made you a copy of the pattern, so that you can weave the way they did.',
  },
  pedlar1: {
    ask: 'I’ve got a wardrobe to sell, and there’s a hole in the back of it. I need some planks to mend it. And would you improve a few of your own things while I’m here? People always come and look when somebody’s working.',
    thanks:
      'I’ve sold it, and I’ve told the buyer about the hole. You had a whole crowd round you! I heard what they were saying about the way you work, and I’ve written down the useful bits.',
  },
  pedlar2: {
    ask: 'Something’s been following me for days. I never see it, I only hear footsteps. Would you perform the Third eye ritual and find out what it is? And please send a familiar ahead of me to the pedlar’s crossroads, to see if it’s safe there. I’d like some metal tincture too, to protect myself.',
    thanks:
      'So it was a ghost, and it only wanted to give me back my hat. I must have lost it a year ago. Here’s a map for you. I was going to sell it, but you’ve earned it.',
  },
  pedlar3: {
    ask: 'I’ve promised a customer a real piece of old pottery, and I haven’t got one. Would you do some digs and see if you can find me something? And I need some cloth to wrap it in.',
    thanks:
      'She’s delighted with it, and for once everything that I told her was true. You found much more than I need, so you should keep the rest.',
  },
  pedlar4: {
    ask: 'My pack gets heavier every year, and I need cloth for a new one. When one of your familiars comes home from a trip, I’d like to see what it carries with it. It always travels so light. And drink a potion with me before I go. Here’s to a good journey!',
    thanks:
      'I’ve left half of my things behind, and I got to Upper Senn in an hour. I showed your familiar a gap in the wall on the way. It’s a short cut that I don’t tell everybody about.',
  },
  pedlar5: {
    ask: 'All my life I’ve sold bottles of miracle oil, and there was only water in them. I’d like to sell the real thing before I retire. Would you brew some oil while I watch, and then give me enough of it to fill my pack?',
    thanks:
      'It works! A man came all the way back just to thank me. That’s never happened to me before. I know how to make a little oil go a long way, so I’ll show you.',
  },
  pedlar6: {
    ask: 'You pay too much for everything, and I can’t watch it any more. Let’s go to the market together. Buy the upgrades or buildings that you need, make something, and make one of your stores bigger, and I’ll do the talking.',
    thanks:
      'You see? He came down by a third. You only have to look at the price and shake your head, very slowly. Practise it at home.',
  },
  pedlar7: {
    ask: 'I bought a box with runes round the lid, and I can’t get it open. I think it needs metal runes for a key, and some metal bars in case we have to force it. And would you write a word on something first? I’d like to see how these letters work.',
    thanks:
      'It’s open! There was only a piece of paper in it, but it’s an old map of a hill with a door in it. I know that hill, and I’ve marked it for you.',
  },
  pedlar8: {
    ask: 'Look at my shadow. It’s smoking a pipe, and I don’t smoke. I must have picked up somebody else’s at the night market. If you make plenty of mana and catch some wisps, they’ll give enough light to get it off me. And if anything odd happens while we do it, please deal with it.',
    thanks:
      'I’ve got my own shadow back. The other one didn’t want to leave, so it’s living under your tower now. It likes mana, and more of it will flow there from now on.',
  },
  pedlar9: {
    ask: 'I’ve sold a hundred maps of the long road, and I’ve never been to the end of it myself. I want to go before I’m too old. I need tonic for the journey and cloth for a tent. When three of your familiars come home from their trips, I’d like to ask them about the way. And have a few potions with me while we talk.',
    thanks:
      'It goes all the way to the sea, and I stood there with my boots in the water. Your familiars came to meet me on the way back. I told them everything, so now they know the whole road too.',
  },
  pedlar10: {
    ask: 'I’m going to retire, and I’d like to have one last stall with nothing but the best on it. I need rough gems, fey dew and amber. Please read up on Treasure sense, so that you can tell the good ones from the bad. I never could.',
    thanks:
      'I’d sold all of it by ten o’clock, and I’ve given my old pack to a girl who’s just starting out. This is my magnifying glass. If you use it, you’ll find a lot more of the rare things.',
  },
  moon1: {
    ask: 'I’ve got nine babies due before the end of the month, and I haven’t got enough towels. Could you bring me some cloth, please? As much as you can manage.',
    thanks:
      'All nine are here, and they’re all well. Your cloth was perfect. The edges were a bit rough for a baby’s skin, so let me show you a softer way to finish them.',
  },
  moon2: {
    ask: 'Raspberry leaves help in the last few weeks before a birth, and I’ve run out of them. Would you go out foraging for me? And bring me some berries as well, because mothers need to eat.',
    thanks:
      'That’ll last me for the whole winter. By the way, crush the leaves a little before you dry them. You’ll get more out of them. I always do.',
  },
  moon3: {
    ask: 'I’ve got three babies due, and in this valley they always come when the moon is full. Would you perform the Moonwell ritual, so that the mothers don’t have to wait? I need some tonic for them as well. And please catch a few wisps. The light’s softer than a lamp.',
    thanks:
      'There are two girls and a boy, and they’re all very loud. We had so much light from the moon and your wisps that I didn’t need my candles. You can have them.',
  },
  moon4: {
    ask: 'Fathers often faint when the baby comes, and then I’ve got two people to look after. Would you come with me and look after the father? Get him to chop some wood with you, deal with anything else that happens, and drink a potion yourself, so that you stay calm.',
    thanks:
      'It’s a boy, and he’s very healthy. The father did faint, but you caught him. You’ve learned a lot today, and I’d take you with me again.',
  },
  moon5: {
    ask: 'There’s an old cradle that goes from family to family in this valley, and it’s broken. I need planks to mend it and oil to rub into the wood. And please improve your tools first. It has to be so smooth that no baby ever gets a splinter.',
    thanks:
      'It’s as good as new, and it’s already got the next baby in it. The Orrins had been saving some wood to build another one. They don’t need it any more, so they’d like you to have it.',
  },
  moon6: {
    ask: 'I go out to people at all hours of the night, and I’ve walked into the same gatepost three times. I need oil for my lamp, and a few wisps for when it runs out. And when a couple of your familiars are back from their trips, could they show me how they find their way in the dark?',
    thanks:
      'I haven’t walked into anything all week! Your familiars came with me on my round, and I showed them all the back doors and short cuts in the valley. They’ll be quicker on their trips now.',
  },
  moon7: {
    ask: 'I think one of my patients is having twins, and I want to have everything ready. I need twice as much cloth and twice as much tonic. And would you brew some more tonic after that? It might be a long night.',
    thanks:
      'It was triplets! All three are well, and so is their mother. You didn’t stop brewing all night, and nobody had to ask you. You’ve learned a lot since we met.',
  },
  moon8: {
    ask: 'My grandmother used to say a magic word when she cut the cord, to protect the baby, and I never asked her what it was. I need wooden runes to try out all the words that it could be, and plant essence to write them down with. And please write a couple of words on your own things, so that I can hear how you say them.',
    thanks:
      'I’ve found it! It only works if you breathe in the middle, and nobody ever writes that down. Try saying your own words like that. They’ll be stronger.',
  },
  moon9: {
    ask: 'There’s a very hard winter coming, and I want to be ready for it. I need tonic for every house with children in it. Please brew some metal tincture too, for the old people. Make one of your stores bigger to keep everything in, and chop as much firewood as you can.',
    thanks:
      'Everybody in the valley lived through the winter, even the oldest. We opened the last bottle in March, and it was stronger than the first one. It’s the cold that does it, so keep yours outside from now on.',
  },
  moon10: {
    ask: 'I’ve helped two thousand babies into the world, and the next one will be my last. It’s my own great-grandchild. I need good cloth, and metal essence for the water. Would you perform the Moonwell ritual for us? I’d like you to be there, so bring your research with you. And call a couple of your familiars home from their trips, because the family’s so fond of them.',
    thanks:
      'She’s here, and she’s got my nose. While we were waiting, I told you everything that I’ve learned in sixty years. I’m glad that somebody knows it now.',
  },
  market1: {
    ask: 'I sell things at the night market that you won’t find anywhere else. Before we do business, I’d like to see how good you are. Bring me one wisp, and some ore.',
    thanks:
      'That’s good work, and I think we’ll get on well. This metal was left behind by another customer. I have no use for it, so it’s yours.',
  },
  market2: {
    ask: 'I sell darkness by the jar, and mine has gone stale. The best comes from deep under the ground. Would you do a couple of digs and then some mining, and leave this jar open next to you while you work? It fills up by itself.',
    thanks:
      'That’s very good, and very dark. Put a little on your eyelids. In real darkness, the rare things shine, so you’ll find more of them.',
  },
  market3: {
    ask: 'I sold a customer the wrong shadow, and she’s very upset. Send a familiar to the night market to say that I’m sorry, and bring me some plant runes to give to her. Then do a couple of digs, please. I need fresh darkness to make her a new one.',
    thanks:
      'Her new shadow fits, and she’s forgiven me. These candles are for you. They’re quite ordinary, I promise.',
  },
  market4: {
    ask: 'People lose their luck, and I collect it and sell it. Most of it falls into the ground. Would you do some digs for me? And clear one of the sites completely, because luck always gets into the corners.',
    thanks:
      'There was half a pound of it. I’ve kept most of it to sell, but some of it is for you. You’ll have more luck with your digs now.',
  },
  market5: {
    ask: 'A customer says that I sold him an hour that had been used before, and he’s coming back tonight. I need metal bars, to make my counter stronger. If anything odd gets out while we’re arguing, would you deal with it? And drink a potion first, because he can tell when people are nervous.',
    thanks:
      'He’s taken another hour, and we’re friends again. You were very calm, and you learned a lot tonight. That’s worth more than anything on my stall.',
  },
  market6: {
    ask: 'Somebody’s ordered a yard of moonlight. It has to be cut at full moon, so I need you to perform the Moonwell ritual. I need cloth to sew it on to, and please make a great deal of mana, so that it doesn’t fade before morning.',
    thanks:
      'It’s beautiful, and my customer’s very happy. There was a strip left over, and I’ve put it up on your tower. You’ll get more mana from it, day and night.',
  },
  market7: {
    ask: 'Once in a hundred years I have to count everything that I own, and I put a rune on each thing. So I need metal runes. And please carve some more from plants, because I always run out. Could you make one of your stores bigger, too? I need somewhere to put it all while I’m counting.',
    thanks:
      'There are nine thousand and four things. I watched you carving, and I think that you’re too careful. Hold the knife more firmly, and you’ll be much faster.',
  },
  market8: {
    ask: 'Three customers owe me money, and I can’t go out by day. Could three of your familiars call on them while they’re on their trips? Each customer gets a wooden rune, so that they know who’s asking. And each gets a metal tincture, to show that I’m not angry.',
    thanks:
      'Two of them have paid. The third has moved away, and there’s only the cellar left of the house. I’ve marked the place for you, in case there’s something in it.',
  },
  market9: {
    ask: 'I’m going to make you a very special candle, and it isn’t cheap. I need fey dew and wood essence. And I have to know you better, so do some research and enchant a few of your things while I’m watching. A candle like that has to fit its owner.',
    thanks:
      'It’s finished. It never burns down, and I’ve only ever made two of them. If you light your other candles from it, you’ll make them faster.',
  },
  market10: {
    ask: 'There’s an empty stall next to mine, and you can have it for one night. Make a couple of new things to sell and improve them all, with your words on at least two of them. Bring plenty of gems, too. And read more about Thrift first. My customers have been haggling for eight hundred years.',
    thanks:
      'You sold nearly everything, and for good prices. I’m proud of you. Everybody at the night market knows you now, so you’ll pay less from now on.',
  },
  cistern1: {
    ask: 'We’re from the water board, and we have to inspect the pipes under the valley. We need somebody who isn’t afraid of the dark. Would you do some mining to show us that you can work underground, and bring us some ore? Then we can fill in Form 9.',
    thanks:
      'Thank you. We’ve both signed Form 9, and it says that you’re qualified. You’ve learned a lot about mining, too, and that isn’t even on the form.',
  },
  cistern2: {
    ask: 'There’s a leak in our own office, and we’ve already filled two buckets. We need metal bars to mend the pipe. And would you smelt some more, please, in case there’s another leak behind it?',
    thanks:
      'It’s mended. We timed you while you were working, because we time everything. There are four seconds in the middle that you don’t need.',
  },
  cistern3: {
    ask: 'We look after the black cistern, and we’re both too frightened to go down there. Would you do some digs in it, and perform the Third eye ritual to see if anything is living there? We also need metal bars for a stronger grating.',
    thanks:
      'It’s empty, so we can sleep again. These are the old plans of the cistern. They show some buildings that aren’t on any other map, and we think that you should have them.',
  },
  cistern4: {
    ask: 'We have to hold a meeting every month, and the rules say that there must be three people. We’re only two. Would you come, and do some research while we talk? Bring us some wooden runes for the sign on the door. And if anything unexpected happens, that would be your job.',
    thanks:
      'It was our first real meeting for years, and we wrote down every word. We’ve made a copy for you, because some of what you said was very clever.',
  },
  cistern5: {
    ask: 'Everybody in the valley should be paying for their water, but we’ve never found out how to measure it. Could we practise on you? Buy some upgrades or buildings, make one of your stores bigger, and make some mana, and we’ll measure how much goes through.',
    thanks:
      'A great deal goes through! We’ve found out that some of it was running back into the river, so we’ve collected it and brought it back to you.',
  },
  cistern6: {
    ask: 'One of us has dropped a hat into the black cistern, and it was a present from his mother. Would you do some digs down there and look for it? Please bring us some oil for the hinges of the grating, and some cloth to dry the hat with.',
    thanks:
      'You’ve found it! He’s wearing it now, although it’s still wet. There were some old shards under it, and we think that you should have them.',
  },
  cistern7: {
    ask: 'The pressure in our pipes is much too high, and they could burst. The manual says that we should pour in some metal tincture. Would you refine some metal at the same time, to use up some of the steam? And please improve your equipment first. It could be dangerous.',
    thanks:
      'The pressure’s back to normal, and nothing burst. We were both very brave. All that steam has cleaned your furnace, so it’ll work better from now on.',
  },
  cistern8: {
    ask: 'There’s a river on our plans that nobody has ever seen, so it must be under the ground. Would you do some digs and look for it? Catch a couple of wisps to give you light. And when two of your familiars come home from a trip, please check if their feet are wet.',
    thanks:
      'You’ve found it, and it runs under the whole valley! We’ve named it the Brenda, after our manager. There used to be houses along it, and we’ve marked them on this map for you.',
  },
  cistern9: {
    ask: 'It hasn’t rained for weeks, and people are blaming the water board. Would you perform the Harvest ritual, and make as much mana as you can, so that it rains? We need some tonic to pour on the driest fields. And please make one of your stores bigger, because we want to save some of the water.',
    thanks:
      'Four and a quarter inches of rain! Everybody’s very pleased with us. It’s still raining round your tower, only there, and there’s a lot of mana in it.',
  },
  cistern10: {
    ask: 'We’d like to retire, but we have to leave everything in good order. We need metal bars to mend all the pipes. Would you do some more digs in the black cistern, and read up on Masonry, because one of the walls is loose? Then buy plenty of upgrades or buildings, and empower one of them, so that the new pumps have enough magic.',
    thanks:
      'We went down into the cistern ourselves for the first time, and it’s beautiful! So we’ve decided not to retire after all. We’ve connected your land to the main pipe, and your buildings will do better with it.',
  },
  cistern11: {
    ask: 'There are sixty steps in the black cistern. We’ve counted them again, and now there are more. It isn’t in the manual. Would you clear three floors down there, and tell us if we have to send somebody a bill? And we need metal bars for a handrail.',
    thanks:
      'Nobody down there can pay, you say, and one of them is a cheese. We’ve written “see over” on the plan, and left the other side blank. Thank you. We’ll put up the handrail as far as we dare.',
  },
  stars1: {
    ask: 'I want a rock from space, and my brother says that you can’t get one. Can you do some mining and look for one? Or do a dig, in case it fell down a long time ago? I think it’ll be black. I’ve got fourpence.',
    thanks:
      'It’s got a stripe!!! My teacher says that it’s from the quarry, but I think it’s from space. I drew you a picture of all the different kinds of rocks, so now you know them too.',
  },
  stars2: {
    ask: 'I’m building a den, and it keeps falling over. Please can I have some planks? And can you buy some upgrades or buildings too, so I can see how you make them stand up?',
    thanks:
      'It’s got a door, and my brother isn’t allowed in. I measured your buildings with a piece of string, and some of them weren’t straight. I told you which ones, so now they’re better.',
  },
  stars3: {
    ask: 'I’m doing an experiment for school. I want to know what’s brighter, a wisp or a lamp. I need three wisps and some oil, please.',
    thanks:
      'It’s wisps! I wrote it all down. I’ve got lots of leaves left over from my last experiment, and Mum says that they have to go. Do you want them?',
  },
  stars4: {
    ask: 'I’m going to be an astronomer. Mum says that I can’t go to the sunken observatory, because it’s dangerous. Can you do some digs there, and tell me what you find? And please can I have some metal runes for my star map, and two wisps to look at?',
    thanks:
      'Thank you!!! I taught your familiar all the planets. It knows them better than my brother does.',
  },
  stars5: {
    ask: 'I’m building a telescope. I need metal bars for the tube, and gems, because you can see through them. And please can you make something too? Then we can work next to each other.',
    thanks:
      'IT WORKS! I can see the whole valley. There are lots of funny bumps in the fields, and I think there are old houses under them. When I see a new one, I’ll run and tell you.',
  },
  stars6: {
    ask: 'I’ve got to do a project for school about somebody’s job, and I want to do yours. Can you do some research, and lots of runecrafting, and go slowly? I’m going to ask you a lot of questions.',
    thanks:
      'I got a star, and the teacher read all of it out! I asked you forty-one questions, and you didn’t know nine of the answers. So I looked them up for you.',
  },
  stars7: {
    ask: 'I’ve made up a game about the planets. You’re the sun, and I’m the moon. Your familiars are the planets, so two of them have got to come home from their trips. And you’ve got to keep busy, so pick some plants and improve some of your things.',
    thanks:
      'That was the BEST game! Your familiars knew all their places, and they never went the wrong way. They’re really clever. I bet you could learn from them.',
  },
  stars8: {
    ask: 'I want to write a letter to a star, and I think it has to be in runes. Can I have some wooden ones? And can you write a word on something of yours, so I can see how to spell? Then you’ve got to make lots of mana, so that the letter flies up.',
    thanks:
      'The star wrote back! It isn’t words, it’s lots of dots. I put it on top of the map from school, and one of the dots is right next to your house. You should dig there!',
  },
  stars9: {
    ask: 'There’s going to be a comet, and I’m allowed to stay up for it! Can you do the Moonwell ritual, so that it’s a clear night? And we need oil for everybody’s lamps, and wisps all the way up the hill, so nobody falls over. If anything goes wrong, can you deal with it? I’ll be looking up.',
    thanks:
      'It had TWO tails! I stayed awake the whole time. I collected all the candle ends from the hill afterwards, and I found out that you can make new candles from them.',
  },
  stars10: {
    ask: 'There’s a club for astronomers, but you’ve got to be eleven. They said that I can join if I build a really good telescope. So I need metal bars, and metal runes for the numbers. Can you do some more digs in the observatory, and find out how they made theirs? And do Deep study, because they’re going to ask me hard questions, and I’ll have to ask you.',
    thanks:
      'I’M IN! I’m the youngest one ever! I’m going to give a talk, and I’m going to say that you helped me. You can have all my notes.',
  },
  post1: {
    ask: 'My postbag leaks, and all the letters are wet. I need some cloth to line it. And could you chop some wood for my stove? I want to dry these before anybody notices.',
    thanks:
      'They’re dry, and you can still read all of them. One of them was a postcard about where to find the best plants. I know I shouldn’t have read it, but I’ve written it down for you.',
  },
  post2: {
    ask: 'There’s a big dog at number four, and he barks at me every day. I want you to come with me. Improve the things that you wear first, to be safe. And bring some tonic, in case one of us gets bitten. If anything goes wrong, you’ll have to deal with it.',
    thanks:
      'He only wanted somebody to scratch his ears! I’ve been climbing over that wall for four years because of him. We’ve both learned something about dogs today.',
  },
  post3: {
    ask: 'I’ve got a parcel for you, but nobody’s put a stamp on it. Could you give me some wooden runes, to pay for the postage? And do some mining, please. It’s so heavy that I need rocks to weigh it against.',
    thanks:
      'That’s paid for, so you can open it. It’s full of metal! There’s no letter with it, so I don’t know who sent it.',
  },
  post4: {
    ask: 'I walk eleven miles every day, and I’m sure that there’s a shorter way. When two of your familiars come home from their trips, would you ask them how they went? And do a couple of digs along the road. It sounds hollow there, and there may be an old tunnel.',
    thanks:
      'There was a tunnel, and now it’s only eight miles! I’ve shown it to your familiars too, so they’ll be home earlier from their trips.',
  },
  post5: {
    ask: 'There’s a drawer in the post office with letters that nobody could deliver, and I’d like to try again. I need some cloth to clean them. Please catch a couple of wisps, so I can read the old ink. And would you do some research, and find out where these people lived?',
    thanks:
      'We’ve delivered eleven of them, and some of those people had been waiting for years. The last one’s for a house that isn’t there any more. I’ve marked the place on your map.',
  },
  post6: {
    ask: 'People ask me how I get round the whole valley in one morning. I never do one thing at a time, that’s all. I’ll teach you, but you’ve got to do a bit of everything: saw some planks, refine some plants, and go out picking.',
    thanks:
      'You’ve got it! By the end you were already thinking about the next job while you did the first. You’ll be faster at everything now.',
  },
  post7: {
    ask: 'The longest night of the year is nearly here. Everybody sends presents for it, and I’ve got eleven hundred parcels to deliver. I need planks for a sledge and cloth to wrap the parcels. Please make one of your stores bigger, so that I can keep them there. And when your familiars come home from their trips, can three of them help me? I’ve made them little hats.',
    thanks:
      'We delivered every one of them before midnight, and your familiars wore their hats all day. You sorted four hundred parcels by hand. You must know everybody in the valley by now.',
  },
  post8: {
    ask: 'I’ve got a letter for the king, and there hasn’t been a king for three hundred years. But every letter gets delivered, so I want to send it by magic. I need gems for the seal, and oil for my lamp, because it’ll take all night. And please enchant a few of your things, so that I can see how it’s done.',
    thanks:
      'It disappeared in a flash of light at three in the morning, so I think he’s got it. I had my other hand on your things when it happened. The magic’s gone in very deep.',
  },
  post9: {
    ask: 'Peg taught me everything I know about the post, and this is her last round before she retires. I need metal bars to mend her old handcart, and tonic, so that everybody can drink to her. Have a couple of potions with us, too. And I’d like three of your familiars to walk with her, when they’re home from their trips.',
    thanks:
      'She did the whole round, and people stood at every gate to say goodbye. Your familiars walked next to her all the way. She told them everything about the roads in this valley.',
  },
  post10: {
    ask: 'I’ve got a letter for you, and it’s dated next year. You wrote it yourself. It says that you must send an answer today. For that you need plant runes and the Hourglass ritual, to send it through time. Write a couple of words on something first for practice, and read more about Rune lore, so that you get it right.',
    thanks:
      'It’s gone! I don’t know what you wrote to yourself, and I won’t ask. But you’re learning everything much faster since then.',
  },
  books1: {
    ask: 'You’ve still got a book of ours, and it was due back in the spring. You won’t have to pay a fine if you’re using it for your work. So please do some research with it, and I’ll write you down for another year.',
    thanks:
      'I can see that you’ve really used it, because there’s jam on page thirty. Here’s the second volume. It would have saved you a lot of money if you’d had it earlier.',
  },
  books2: {
    ask: 'There’s a bookworm in the library, and it’s eaten all our books about geography. I need some tonic to paint on the covers, because worms don’t like the taste. And could you catch a wisp for me? It only comes out in the dark, and I want to see where it lives.',
    thanks:
      'I’ve found it. It’s a magic one, and it can talk! It reads every book before it eats it. We’ve agreed that it only gets the old newspapers now, and it’s told me a few things that you should know.',
  },
  books3: {
    ask: 'We’ve got eleven thousand books and only enough shelves for eight thousand. Could you bring me some planks? Then make something, and buy some upgrades or buildings. I’ve found a very old price list, and I’d like to compare it with what you pay today.',
    thanks:
      'Everything costs the same as it did three hundred years ago! They’ve been charging you too much. I’ll lend you the price list. Show it to people when you buy something.',
  },
  books4: {
    ask: 'There are far too many candles in this library, and I’m afraid of a fire. I’d like some oil for lamps instead. I’ve got a lot of work to do before we open in the morning, so would you perform the Hourglass ritual for me? And do a couple of digs in the garden, please. I want to bury a barrel of water there, in case it does burn.',
    thanks:
      'We’ve got lamps in every room now, and it’s much safer. You can have all of the candles.',
  },
  books5: {
    ask: 'Somebody’s torn a page out of one of our oldest books, and it was the one with the map. It’s a map of a ruin. Would you do some digs and see if you can find the place? Clear one of them completely, so that you don’t miss anything. And do some research, too. Perhaps another book mentions it.',
    thanks:
      'I’ve found it out! If you hold the next page up to the light, you can still see the lines of the map. I’ve copied it for you.',
  },
  books6: {
    ask: 'The cellar of the library is damp, and the books down there are going mouldy. I need metal bars for a fireplace, and I need you to chop some firewood. I’ve read that mana dries the air as well. Could you make some, please?',
    thanks:
      'It’s dry down there now, and we’ve saved all the books. We had to move a big shelf, and it turned out that it was blocking the flow of mana to your tower. You’ll get more of it now.',
  },
  books7: {
    ask: 'We used to have twelve scribes who copied our books, and now there’s only me. If I had metal runes, I could print the books instead. And would you carve some wooden ones at the next desk? I’d like the company, and I need a lot of them.',
    thanks:
      'We’ve printed a whole book, and it only took us a week! I noticed that you always carve the difficult runes first. That’s clever, and I do it now too. I’ve sharpened all your knives for you.',
  },
  books8: {
    ask: 'There’s a shelf of dangerous books that has to be chained up, and once a year I have to dust it. Would you come with me? Perform the Third eye ritual, so that you can see what they’re doing. Bring some plant essence, because the smell calms them. And write a couple of words on the things you wear, to protect you.',
    thanks:
      'They were very quiet, and nobody was bitten. One of the books opened by itself, at a page about how to say magic words. I’ve copied it for you.',
  },
  books9: {
    ask: 'Nobody can find anything in this library, because the books are sorted by size. I’m going to sort them by subject. I need planks for a cabinet and plant runes for the labels. And would you do some research at the same time? Then I can ask you where a book belongs.',
    thanks:
      'It’s finished, and we’ve got four hundred and nine subjects. While I was moving the books, a lot of old notes fell out of them. Most of them are about magic, so they’re for you.',
  },
  books10: {
    ask: 'There’s one empty place left on our best shelf, and I’ve been saving it. I’d like it to be for your book, when you’ve written it. I need wooden runes for the title. Do some more research, read about Deep study, and practise writing words on a few of your things. I want it to be a very good book.',
    thanks:
      'I’ve put your name on the shelf. The space is still empty, but I can wait. You’ve learned more than any scholar I’ve ever met, and I can’t wait to read it.',
  },
};
