import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each metal, and in everything that is made of it. */
export const METAL_NOTES: PerTier<TierNotes> = [
  // Copper, tin
  notes(
    'It’s green on the outside and pink within, like a sunburnt lizard. There’s so much of it under the hill that the wells taste of pennies.',
    'It cries when you bend it. You’ll get used to that, the old miners say, and then they change the subject.',
    'It’s warm in the hand and it takes a dent from anything. Every pan in the valley remembers every spoon.',
    'It leaves a green ring on the shelf, and another on you.',
    'Dabbed on a wall, it makes the wall try harder.',
    'It’s two crossed strokes and an upright. It’s the first word most smiths learn, and it means “mind your fingers”.',
  ),
  // Iron, zinc
  notes(
    'It rusts, it’s heavy and it’s everywhere. The fair folk can’t stand it. Your wisp gives the bucket a wide berth and a dirty look.',
    'It keeps the rust off other metals by going first. There’s a statue of nobody in particular in the market, made of zinc, and people touch its hat.',
    'You could make a gate, a sword or a horseshoe. In this valley, so far, it’s always been the horseshoe.',
    'It swings round to the north, like a dog hearing its name.',
    'It puts a bit of colour in your cheeks. It’s the colour of an old hinge.',
    'A hammer, simply drawn. Hang it over the door with the head up, or the luck falls out.',
  ),
  // Silver, nickel
  notes(
    'It’s found in thin bright threads, as if the hill had been sewn up by somebody patient. Pull one carefully, and you hear a stitch go, a long way in.',
    'Miners named it after a goblin, because it looks like copper and isn’t. They left it out a saucer of beer. The saucer has always been empty by the morning.',
    'You see yourself in it, and it’s the you that you’d have been with a bit more sleep.',
    'It tarnishes when you’re cross. You’ve taken to checking it before you answer letters.',
    'It clears poison, fever and, regrettably, port.',
    'A crescent with a line through it. Hunters carve it on the last arrow, and hope to bring it home.',
  ),
  // Gold, cobalt
  notes(
    'It’s soft, useless and very beautiful, and more people have died for it than for bread. You found this lump in a stream, with a trout asleep on it.',
    'It stains everything it touches the same deep blue. The potter at the kiln field bought it by the cartload, tried it two hundred ways and wasn’t satisfied with one.',
    'It never dulls. You found a ring of it in the mud, and it might have been dropped that morning. The finger it was made for was very small.',
    'It’s heavy for its size, and it knows what you paid for it.',
    'It gives everything a warm glow, your opinion of yourself included.',
    'A circle with a dot in the middle: the sun, or a coin, or an eye that’s seen one.',
  ),
  // Mithril, luminite
  notes(
    'It’s as light as a leaf and it won’t break. The seams run straight down for miles, and there are old ladders in them, going further than anybody has got rope for.',
    'The glow goes out if you’re alone with it and frightened, which is a poor quality in a lamp. It’s very good with two.',
    'You dropped a bar of it and had time to fetch a cushion.',
    'It looks like water that has made up its mind.',
    'For the rest of the day your armour forgets to be heavy, and so do you.',
    'It’s cut in a single line that never crosses itself. Half of it is done on the out breath.',
  ),
  // Adamantite, titanium
  notes(
    'It can only be mined with adamantite. How anybody came by the first piece is a question that makes old smiths look into their beer.',
    'It belonged to the giants, who are supposed to have been its bones. The miller’s family always said they knew one, and that he was no trouble if you fed him.',
    'It’s the wrong thing to stub your toe on. There’s a mark on the wall of the forge where you threw your boot.',
    'You’ve given up trying to get the stopper back out.',
    'Your skin turns a blow. It also turns a tickle, which you hadn’t realised you’d miss.',
    'You’ve blunted three chisels on this. The letter says “no”.',
  ),
  // Runite, drakolith
  notes(
    'The runes are in the rock already. Miners who can’t read a word will still stop swinging, and take their hats off, and go round.',
    'Dragons sleep on gold, but it’s this that they sleep under. It’s still warm on one side. That was a thousand years ago, and you mine from the other side.',
    'Heat it, and words come up along the edge. Yours said “careful, hot”.',
    'It spells things. They’re short words, mostly verbs.',
    'It says what it does on the label. You didn’t write the label.',
    'It’s a rune for “rune”. Hold two of them face to face and there’s a sort of corridor.',
  ),
  // Orichalcum, phasmatite
  notes(
    'It’s from a city that sank. They’d sheathed their walls in it, and when the sea came in the walls went on shining. Fishermen still steer by them.',
    'It’s only solid when it’s being looked at. The trick is to swing without blinking. The other trick is to have nobody say “boo”.',
    'It’s red-gold, and it sweats salt water before a storm.',
    'If you hold it to your ear there are bells, quite deep down, and quite cheerful.',
    'You can hold your breath for a very long time. Remember to stop.',
    'A tower and a wave. It isn’t clear which is winning, and the people who invented it didn’t live to say.',
  ),
  // Duskite, obsidian
  notes(
    'It’s grey, until about six in the evening. Then for ten minutes the whole mine turns violet, and everyone puts down their tools without being told.',
    'It’s where the night got too close to a fire. It’s sharp enough to cut a thought in half. You had two halves of one all afternoon.',
    'A bell cast in this is only ever rung to call people in. It has a kind sound, and you wish it weren’t being rung so early lately.',
    'It’s the colour of a room where nobody’s got up to light the lamp.',
    'It’s for putting off bedtime. Children have found out where you keep it.',
    'A low sun, with a long shadow leading to your feet.',
  ),
  // Necrite, starmetal
  notes(
    'It grows in old graveyards, on the iron of the fences. It’s quite cheerful to work with. It says that it’s all much quieter than people expect.',
    'It fell, one night, in the time of the seven circles, and put a hole through a barn. The farmer said that the cow was never the same, and had begun to give advice.',
    'It’s cold, however long you hold it. After a while you notice it’s holding back.',
    'It isn’t moving. You’ve never seen anything not move so thoroughly.',
    'You’re all but dead for a minute, and very well rested after it.',
    'The bone, the hinge and the gate. It should be cut by somebody who’s had their supper and has people waiting for them.',
  ),
  // Umbrite, eclipsite
  notes(
    'It’s found where a shadow has lain on the same spot for a thousand years. When you lift it out, there’s sun underneath, a bit squashed.',
    'There have been eight eclipses that weren’t in anybody’s almanac. After each of them, the miners found another seam.',
    'It has a shadow, but no shine. You’ve put it down somewhere in this room.',
    'It slid under the door when you weren’t watching. You’ve asked your own shadow to keep an eye on it.',
    'You go unnoticed for an hour. Three people sat on you.',
    'It’s cut with the lamp behind you, so you can never quite see what you’ve written. It seems to like that.',
  ),
  // Banite, dreamsilver
  notes(
    'Every curse has to land on something. This is what it landed on. You wear gloves, and you’re civil to it, and you don’t say anybody’s name while you’re down there.',
    'You dug it up in your sleep, twice. Both times it was there in the morning, on the pillow, with good clean dirt on it.',
    'They used to cast it into weathercocks, to take the blame for the weather.',
    'It mutters. You put it next to the honey, and it’s come round a bit.',
    'It sends back whatever’s wished on you. You were fairly touched, in the end, to find it was mostly good luck.',
    'A knot. If you carve it well, bad luck gets in and spends the rest of its life looking for the end of the string.',
  ),
  // Mnemite, echostone
  notes(
    'It remembers who held it last. There’s a big calm hand on this piece, and some flour, and then a very long gap before yours.',
    'Shout at it and it’ll answer in eleven hundred years. Today it said “Pip! Supper!”, and you had to put down the pick for a while.',
    'Press your thumb on it, and that’s your thumb, for good. The bars from the last batch are all smudged with the wisp.',
    'It has a little of everyone in it who ever worked the seam. They’re getting on very well.',
    'You remember where you left it. All of it, right back to a red ball in a hedge when you were four.',
    'It’s the shape of your own signature, from before you’d settled on how to write it.',
  ),
  // Omenite, moonsteel
  notes(
    'You split a lump in half, and there was a picture inside: a hill, a crowd and somebody kneeling. The face hadn’t been finished. You’ve looked at it in several lights.',
    'It can only be forged at the full moon, at the top of a hill, by a smith who doesn’t mind being watched. It cuts through nothing at all, except lies and cheese.',
    'It rings a day before anyone hits it.',
    'There are nine bubbles in it. There were eight last week.',
    'You flinch, and then the plate falls. It’s saved you a black eye, and cost you some friends.',
    'It’s a bell with a crack in it. The crack is meant to be there. That’s how the sound gets out.',
  ),
  // Animica, heartstone
  notes(
    'It runs like a vein beneath all nine valleys, and it has a pulse. You’ve timed it. It’s slower than it was when you first came down here.',
    'You can hear it from the top of the shaft. Miners bring their babies and hold them near the seam, and they stop crying.',
    'Leave two bars in the dark and they’ll have moved together. You made the nine lamps out of it, and they always know when one’s gone out.',
    'You hold it, and it beats, and after a minute you can’t tell which of you is which.',
    'It’s for the broken-hearted. It doesn’t mend anything. It keeps time for you till you can do it yourself.',
    'It moves. You’ve put your thumb on it, and there’s the small push of it, again and again.',
  ),
  // Atramite, inkstone
  notes(
    'It’s ink that has been left to think for too long. When the scribes in the archive saw what was being done to their books, they poured every pot down the drain. This is where it went.',
    'You grind it with a little water and a sentence comes out. The librarian wrote with nothing else. It can’t be scraped off, as somebody must have found out late one night.',
    'You strike it like type. What’s printed with it stays printed.',
    'It leans over your shoulder. It would have put a comma there.',
    'You sign something, and it’s binding. You’ve bought a goose.',
    'It’s a full stop. The space after it is part of the letter.',
  ),
  // Lorium, lorestone
  notes(
    'Each nugget knows one fact. This one is “the third step is loose”. You haven’t found the stairs yet, but you’re walking more carefully.',
    'A mason in the oldest valley cut the whole Myth into one of these, and then couldn’t lift it. It’s been a doorstep since. People get wiser coming home.',
    'The bars are stamped with their weight, their date and a remark.',
    'It knew you’d look at the label.',
    'You’re right about everything until sunset. Don’t go to a party.',
    'It’s a page with its corner turned down. Someone meant to come back to this.',
  ),
  // Aetherium, skysteel
  notes(
    'You mine upwards for it. The ladder’s against nothing in particular. Birds stop to see how you’re getting on.',
    'There’s a storm in the grain. On muggy days it grumbles. You’ve found it best to put it outside and let it get it over with.',
    'You weighted the pile with bricks, and later went and got the bricks down.',
    'It’s what was in between the stars, holding them apart, or possibly together.',
    'The view improves. You’re only on a stool, but you can see the sea.',
    'It’s a letter with no bottom. It’s usually cut at the top of a staff, and pointed.',
  ),
  // Nebulite, cloudsilver
  notes(
    'There’s a small bright fog in it, turning. You looked through a lens and saw stars being born, and one of them had a tiny valley, going dark.',
    'Every cloud has one, the proverb says. It doesn’t say that you have to wait on a wet hill with a bucket.',
    'You can put your hand into it up to the wrist. There’s a breeze.',
    'It’s bigger than the bottle and further away.',
    'You think slowly, about huge things, for some hours. When you come round the kettle has boiled dry.',
    'You start in the middle and go outwards. There’s no last stroke. You just agree to stop.',
  ),
  // Veilite, veilglass
  notes(
    'You were digging, and someone was digging towards you. You both stopped, and there was only an inch left in it. You put your hand flat on the rock. It was warm, in the shape of a hand.',
    'It’s a window that has been taken out of its house. When you hold it up, it’s evening in there, and they’ve laid a place.',
    'It chimes when somebody you’ve lost would have laughed.',
    'You’ve got two of these. You only ever made one.',
    'You can say one thing, to one person, wherever they are. Everybody uses it to say the same thing, more or less.',
    'It’s written backwards. It’s meant to be read from the other side.',
  ),
  // Empyrium, soulsilver
  notes(
    'It burned its way down from the highest heaven and it’s still a bit put out about it. It lights the tunnel like noon. The moles have complained.',
    'It never weighs quite the same twice. You left some with a sleeping baby, and it weighed more. You left some with a tax collector, and to everyone’s surprise it did there too.',
    'It’s white-hot and it doesn’t burn you. It did ask your name first.',
    'It’s the fire that other fires are pictures of.',
    'All your doubts burn off. You keep one or two by, in a tin, as you’ve found you make better soup with them.',
    'It’s a flame with a door in it. It’s been left ajar.',
  ),
  // Regalium, kingsgold
  notes(
    'Nine crowns were made from the first seam. Eight are down there still, under eight valleys, on nobody’s head. You’ve been told about the ninth, rather pointedly, by the ore.',
    'It buys loyalty, but only from people who’d have given it to you anyway. The last queen spent hers on a bridge.',
    'You stack the bars, and every time you turn round they’ve put you in the middle.',
    'It catches the light, and hands it round.',
    'Your word is law until midnight. You decreed a day off and went to bed.',
    'It’s a chair seen from the front, and it’s empty. The rune for “beggar” is the same chair, seen from behind.',
  ),
  // Aurorite, dawnsteel
  notes(
    'It’s made where the first light of the year goes into the ground. You need to be there with a spade and no gloves, and it’s over before you’ve got your breath.',
    'A sword made of it can only be drawn in the morning. It’s ended two wars, since by lunch everybody had talked it over.',
    'It’s rose, then gold, then simply bright. You’ve been cooling it for a week and it’s still getting on with it.',
    'There’s a cock crowing somewhere in the bottle. It’s very small and very sure of itself.',
    'Whatever it was, it looks better now. It’s the same thing, mind you. It’s only that you can see it.',
    'It’s a door with light under it.',
  ),
  // Primordium, godstone
  notes(
    'It was here before there was anywhere to be. You asked for its name and it had been hoping you’d tell it one. You gave it a good one. It’s been saying it over to itself, down there, ever since.',
    'It’s what gods are carved from, and the chips are what they’re carved with. You turned a piece over and there were two dents on it, side by side, from somebody’s knees.',
    'You put it down, and that’s where the middle of the room is now.',
    'It’s not very bright, or very big. You have the feeling that everything else is politely not mentioning it.',
    'Nothing happens. Then you see that it’s been happening all along.',
    'It’s a blank stone. You carved for an hour, and it’s blank, and it’s the best one you’ve ever done.',
  ),
  // Terrium, worldstone
  notes(
    'It’s the weight that keeps things where they are. You lifted one lump out and the hill sighed and settled. You’ll bring it back, you told it, once you’ve finished holding everything up.',
    'There’s a map on it. You find your own hill, and a dot on the hill, and you wave. You’re almost sure the dot waved first.',
    'It takes nine people to carry a bar, or one, if somebody asleep in the next room needs it moved quietly.',
    'It has a bit of a pull. The moths go round it, and so do the spoons.',
    'You feel the load on your shoulders, and you feel that you’re equal to it. It’s no lighter. You’ve got a better grip.',
    'It’s a square with somebody standing under it with their arms up. You’d always thought that they were dancing.',
  ),
  // Verithium, oathsilver
  notes(
    'You can only find it by admitting something. You stood in the dark and said that you’d have done it anyway, all of it, even if you’d known. The whole wall lit up.',
    'A promise made over it can’t be broken. The first maker has asked you for a small piece. They haven’t said what it’s for. You saw their sister wearing it.',
    'It rings true, and so does everything else in the room for a moment afterwards. You found a cracked cup that way.',
    'You can see right through to the other side of it, and there’s nothing hiding there.',
    'You’ll know what you want. It turned out to be a cup of tea, and for everybody to be all right.',
    'It’s a plain cross-stroke: the mark of people who couldn’t write, and meant it.',
  ),
  // Eternium, morrowgold
  notes(
    'It doesn’t age, and nor does the bit of you that’s touching it. There’s a pick stuck in the seam, with a glove still on the handle. The glove’s warm.',
    'It’s money you haven’t earned yet. It’s oddly easy to give away.',
    'You poured it once. It’s been poured ever since. Somewhere a long way on, someone’s leaning on it, looking out at the lamps, and not wondering who made it.',
    'It’s the same drop you saw in your very first armful of herbs. You’d know it anywhere.',
    'It lasts. That’s all it does. You think about who to give it to, and then you put it on the lintel, where everyone will walk under it.',
    'It’s a line that you begin and don’t finish. You’ve understood by now that nobody does, and that it’s all right. The next one along picks up the chisel.',
  ),
];
