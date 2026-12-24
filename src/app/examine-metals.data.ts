import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each metal, and in everything that is made of it. */
export const METAL_NOTES: PerTier<TierNotes> = [
  // Copper, tin
  notes(
    'Green on the outside and pink within. There’s so much of it under the hill that the well water tastes of pennies.',
    'Tin cries out when you bend it. The old miners say that you get used to it, and then they change the subject.',
    'A soft metal that warms in your hand and dents at a touch. Every pan in the valley still shows the mark of every spoon.',
    'A thin red essence. It leaves a green ring on the shelf, and another one on your thumb.',
    'Dab it on a wall and the wall stands up a little straighter.',
    'Two crossed strokes and an upright. It’s the first rune that a smith learns, and it means “mind your fingers”.',
  ),
  // Iron, zinc
  notes(
    'Common, heavy and quick to rust. The fair folk can’t bear to be near it, so your wisp keeps to the far side of the room until you’ve put the bucket away.',
    'Zinc keeps other metals from rusting by rusting first. There’s a zinc statue in the market of nobody in particular, and people touch its hat for luck.',
    'You could make a sword from it, or a gate, or a horseshoe. In this valley, so far, it has always been the horseshoe.',
    'It swings round in the bottle to point north, like a dog that has heard its name.',
    'It puts some colour in your cheeks. Unfortunately, it’s the colour of an old hinge.',
    'A simple hammer. Hang it over the door with the head at the top, or all the luck will fall out.',
  ),
  // Silver, nickel
  notes(
    'Silver runs through the rock in thin bright threads, as if somebody had sewn the hill together. Pull one out, and you hear a stitch give way, a long way in.',
    'It looks like copper but isn’t, and the miners blamed a goblin called Nickel. They used to leave him a saucer of beer, and in the morning it was always empty.',
    'Polished silver shows you your own face, as it would be if you’d had enough sleep.',
    'It turns black when you’re angry. You’ve taken to checking the bottle before you answer letters.',
    'It clears the body of poison, fever and, if you aren’t careful, a very good dinner.',
    'A crescent moon with a line through it. Hunters cut it into their last arrow, and hope to bring that one home again.',
  ),
  // Gold, cobalt
  notes(
    'Soft, heavy and beautiful, and more people have died for it than ever died for bread. You found this lump in a stream, with a trout asleep on top of it.',
    'It stains everything it touches a deep blue. The potter at the kiln field bought it by the cartload, tried it two hundred ways and was never satisfied with one.',
    'Gold never dulls. You once dug up a ring that might have been dropped that morning. It had been made for a very small finger, eleven hundred years ago.',
    'It’s far too heavy for its size, and it settles on the side of the bottle that’s nearest your purse.',
    'It gives everything a warm glow, including your opinion of yourself.',
    'A circle with a dot in the middle. It could be the sun, or a coin, or the eye of somebody who has just seen one.',
  ),
  // Mithril, luminite
  notes(
    'As light as a leaf and almost impossible to break. The seams run straight down for miles. There are old ladders in them, going further than anybody has rope for.',
    'It glows as long as you aren’t afraid. That makes it a poor lamp for one person, and a very good one for two.',
    'You dropped a bar of it, and had time to fetch a cushion before it landed.',
    'It looks like water that has decided to be a jewel instead.',
    'For the rest of the day your armour forgets to be heavy, and so do you.',
    'A single line that never crosses itself. It has to be cut while you’re breathing out.',
  ),
  // Adamantite, titanium
  notes(
    'Only an adamantite pick can break it. Ask an old smith how anybody came by the first pick, and he’ll look into his beer.',
    'They say that it was the giants’ bones. The miller’s family always claimed to know a giant, and said that he was no trouble as long as you fed him.',
    'Nothing scratches it, bends it or moves it. You stubbed your toe on a bar this morning, and the bar didn’t notice.',
    'It has set hard in the bottle, with the stopper inside. It still works. You just can’t get it out.',
    'It makes your skin so hard that a blow won’t hurt you. You can’t feel a tickle, either, and you hadn’t expected to miss that.',
    'A solid block. You’ve blunted three chisels on this rune, and all it says is “no”.',
  ),
  // Runite, drakolith
  notes(
    'The runes are already there in the rock. Miners who can’t read a word of them will still stop, take off their hats and dig round the other side.',
    'People think that dragons sleep on gold, but this is what lies under the gold. It’s still warm on one side, a thousand years later.',
    'Heat a bar of it, and words rise to the surface. Yours said “Careful, hot”.',
    'The light in it gathers into short words, and most of them are orders.',
    'The label already says what it does. You didn’t write the label.',
    'This is the rune for “rune”. Hold two of them face to face, and you can see a long corridor between them.',
  ),
  // Orichalcum, phasmatite
  notes(
    'It comes from a city that sank. The people there covered their walls with it, and the walls still shine up through the water. Fishermen steer home by them.',
    'It’s only solid while somebody is looking at it. The trick is to swing the pick without blinking.',
    'A red-gold metal that sweats salt water when there’s a storm coming.',
    'Hold it to your ear and you can hear bells, very deep down. They sound quite cheerful.',
    'It lets you hold your breath for a very long time. Try to remember to stop.',
    'A tower and a wave. You can’t tell which of them is winning. The people who invented this rune found out.',
  ),
  // Duskite, obsidian
  notes(
    'Plain grey all day. Then, at about six in the evening, the whole mine turns violet for ten minutes, and everyone puts down their tools to watch.',
    'Black glass, made where the night came too close to a fire. It’s sharp enough to cut a thought in half, and you spent all afternoon looking for the rest of one.',
    'Bells made of it are only ever rung to call people home. It’s a kind sound. Lately they’ve been ringing it earlier every day.',
    'The dim blue of a room where nobody has got up to light the lamp.',
    'A few drops will put off bedtime by an hour. The children have found out where you keep it.',
    'A low sun, throwing a long shadow. The shadow always points at your feet.',
  ),
  // Necrite, starmetal
  notes(
    'It grows in old graveyards, on the iron of the fences. People expect it to be gloomy, but it’s a peaceful metal to work with, and very quiet.',
    'It fell from the sky one night, eleven hundred years ago, and went straight through the roof of a barn. The cow was never the same again. She’d begun to give advice.',
    'However long you hold it, it stays cold. After a while you have the feeling that it’s holding your hand as well.',
    'You’ve never seen anything keep so still.',
    'For one minute, your heart stops. You’ll be very well rested afterwards.',
    'A bone, a hinge and a gate. It should only be carved by somebody who has had their supper, and has people waiting for them at home.',
  ),
  // Umbrite, eclipsite
  notes(
    'It forms where a shadow has lain on the same spot for a thousand years. When you lift a piece away, there’s sunlight trapped underneath.',
    'Eight times the sun has gone dark without any almanac giving warning. After each of them, the miners found a new seam of this.',
    'A bar of it casts a shadow, but it has no shine at all. You put one down somewhere in this room, and you’re still looking for it.',
    'It slid out under the door while you weren’t looking. You’ve asked your own shadow to keep an eye on it.',
    'Nobody will notice you for an hour. Three people tried to sit on you.',
    'It has to be carved with the lamp behind you, so that your own shadow falls on the stone. You never quite see what you’ve written.',
  ),
  // Banite, dreamsilver
  notes(
    'Every curse has to land somewhere, and it lands on this. You wear gloves, you’re polite to it, and you never say anybody’s name while you’re down there.',
    'You dig it up in your sleep. In the morning it’s there on the pillow, with fresh earth on it.',
    'Weathercocks used to be made of it, so that they could take the blame for the weather.',
    'It mutters to itself all night long. You moved it next to the honey, and it has been a little sweeter since.',
    'Whatever anybody wishes on you, this sends it back to them. You were touched to find that most of it was good luck.',
    'A knot with no loose end. Bad luck climbs in to undo it, and never finds its way out again.',
  ),
  // Mnemite, echostone
  notes(
    'It remembers everyone who has held it. There’s one large, calm hand on this piece, dusty with flour, and then a very long gap before yours.',
    'Shout at it, and it answers in eleven hundred years. Today it called “Pip! Supper!”, in the voice of a shepherd. You put down your pick for a while.',
    'Press your thumb into it and the print stays for ever. The last few bars all have small, smudged marks on them, because the wisp wanted to help.',
    'It holds a memory of everyone who ever worked in the mine. They seem to be getting on very well.',
    'You remember where you left it, whatever it was. You also remember a red ball that you lost in a hedge when you were four.',
    'It looks like your own signature, from before you’d settled on how to write it.',
  ),
  // Omenite, moonsteel
  notes(
    'When you split a lump of it, there was a picture inside: a hill, a crowd and somebody kneeling. The face wasn’t finished. You’ve looked at it under several lamps.',
    'It can only be forged on a hilltop, under a full moon. A blade made of it cuts nothing in the world except lies and cheese.',
    'It rings a day before anyone strikes it.',
    'There are nine bubbles in the bottle. Last week there were eight.',
    'You’ll duck a moment before anything is thrown. It has saved you a black eye, and cost you a few friends.',
    'A bell with a crack in it. The crack is meant to be there, because that’s how the sound gets out.',
  ),
  // Animica, heartstone
  notes(
    'It runs like a vein beneath all nine valleys, and it has a pulse. You’ve timed it. It beats more slowly than it did when you first came down here.',
    'A stone with a heartbeat that you can hear from the top of the shaft. When a baby won’t sleep, the miners bring it here, and hold it close to the seam.',
    'Leave two bars in the dark, and by morning they’ll have moved together. If one of them is ever lost, the other knows.',
    'It beats softly in your hand. After a minute, you can’t tell its heart from your own.',
    'For the broken-hearted. It doesn’t mend anything. It only keeps time for you, until you can do it yourself again.',
    'Put your thumb on the stone and you can feel the rune pushing back, gently, again and again.',
  ),
  // Atramite, inkstone
  notes(
    'When the scribes at the archive saw what was being done to their books, they poured all their ink down the drain. It ran deep into the hill, and turned to metal there.',
    'Grind it with a little water, and it makes an ink that no knife can scrape off. The librarian at the archive wrote with nothing else, once it was too late.',
    'Printers cast their letters from it. Whatever is printed with it can never be unprinted.',
    'It leans over your shoulder while you write, and shudders whenever you leave out a comma.',
    'Whatever you sign today will be binding. You now own a goose.',
    'A full stop. The empty space after it is part of the rune.',
  ),
  // Lorium, lorestone
  notes(
    'Every nugget knows exactly one fact. This one knows that the third step is loose. You haven’t found out which stairs it means, so you’re careful on all of them.',
    'Long ago, a mason carved the whole Myth into one of these, and then found that it was too heavy to move. It became the doorstep, and everyone who lived there grew wiser on the way home.',
    'Each bar comes out of the mould already stamped with its weight, the date, and one piece of advice.',
    'It knew that you’d pick up this bottle next.',
    'You’ll be right about everything until sunset. It’s best not to go to any parties.',
    'A page with the corner turned down. Somebody meant to come back to this.',
  ),
  // Aetherium, skysteel
  notes(
    'You mine it by digging upwards, into the sky, from a ladder that leans on nothing. Birds stop to see how you’re getting on.',
    'There’s a storm shut up in the metal. On close days you can hear it grumbling, and then it’s best to leave it outside until it has finished.',
    'It’s lighter than air. You weighed the pile down with bricks, and later had to fetch the bricks off the ceiling.',
    'This is what lies between the stars and keeps them apart. Or perhaps it’s what holds them together.',
    'You’re only standing on a stool, but you can see the sea.',
    'This rune has a top, but no bottom. It’s usually cut into the tip of a staff.',
  ),
  // Nebulite, cloudsilver
  notes(
    'A small bright mist turns inside it. Through a lens you can see stars being born there, and beside one of them is a tiny valley where the lights are going out.',
    'Every cloud has a silver lining, the proverb says. It doesn’t say that you have to stand on a wet hill with a bucket to collect it.',
    'You can put your hand into the bar, right up to the wrist. There’s a breeze in there.',
    'You look into the bottle as you’d look out of a window at night. There’s far more room in there than there ought to be.',
    'You’ll think slowly, about enormous things, for several hours. By the time you come back, the kettle will have boiled dry.',
    'You start in the middle and carve outwards. There’s no last stroke. You simply have to decide to stop.',
  ),
  // Veilite, veilglass
  notes(
    'You were digging towards somebody, and somebody was digging towards you. With an inch of rock left between you, you both stopped. You laid your hand flat against the stone, and felt the warmth of another one.',
    'It’s a window from a house that isn’t there any more. Hold it up, and on the other side it’s evening, and they’ve laid a place for you.',
    'It chimes softly whenever something happens that would have made an absent friend laugh.',
    'You only ever made one bottle of this, but there are two on the shelf. One of them has no reflection.',
    'You can say one thing to one person, wherever they are now. Nearly everybody says the same thing.',
    'It’s written backwards, because it’s meant to be read from the other side.',
  ),
  // Empyrium, soulsilver
  notes(
    'It fell from the highest heaven, still burning, and it lights the tunnel like noon. The moles have complained.',
    'It weighs as much as the soul of whoever is holding it. A sleeping baby made it heavier. To everyone’s surprise, so did a tax collector.',
    'It’s white-hot, but it won’t burn you. It asked your name first.',
    'This is the fire that every other fire is a picture of.',
    'It burns away your doubts. You’ve kept one or two of them in a tin, because you make better soup with them.',
    'A flame with a door in it. Somebody has left the door ajar.',
  ),
  // Regalium, kingsgold
  notes(
    'Nine crowns were made from the first seam. Eight of them lie under eight valleys now, on nobody’s head. The ore keeps mentioning the ninth to you, and you keep changing the subject.',
    'It buys loyalty, but only from people who would have given it for nothing. The last queen spent all of hers on a bridge.',
    'Every time you turn round, the bars have rearranged themselves so that you’re standing in the middle.',
    'It catches all the light in the room, and then shares it out fairly.',
    'Your word will be law until midnight. You gave everybody the day off, and went to bed.',
    'An empty throne. Seen from behind, the same rune means “beggar”.',
  ),
  // Aurorite, dawnsteel
  notes(
    'It’s made where the first light of the year goes into the ground. You have to be standing there with a spade, and it’s over before you’ve caught your breath.',
    'A sword made of it can only be drawn at dawn. It has ended two wars, because by lunchtime everybody had talked it over.',
    'First it’s rose, then gold, then too bright to look at. You’ve been trying to cool this bar for a week.',
    'Somewhere in the bottle a cock is crowing. It sounds very small and very sure of itself.',
    'Whatever was troubling you looks better now. It’s still there, but at least you can see it.',
    'A door with light shining under it.',
  ),
  // Primordium, godstone
  notes(
    'This was here before there was anywhere for it to be. It had been hoping that you’d give it a name. You gave it a good one, and it has been whispering it to itself ever since.',
    'The gods are carved from this. You turned a piece over, and on it were two small dents, side by side, where somebody had once knelt.',
    'Wherever you put it down, that becomes the middle of the room.',
    'It isn’t very bright, or very big. But every other bottle on the shelf has turned to face it.',
    'Nothing happens when you drink it. Then you notice that whatever it does has been happening all your life.',
    'A blank stone. You carved it for an hour and it’s still blank, and it’s the best work that you’ve ever done.',
  ),
  // Terrium, worldstone
  notes(
    'This is the weight that keeps everything else in its place. When you lifted one lump, the whole hill sighed. You promised to bring it back when you’ve finished.',
    'There’s a map of the world on it. You found your own hill, and on the hill there was a dot. You waved, and you’re almost sure that the dot waved first.',
    'It takes nine people to lift one bar. You’ve been carrying them two at a time, and hadn’t noticed until somebody screamed.',
    'It pulls gently at everything near it. Moths fly round the bottle in circles, and so do the smaller spoons.',
    'You feel the full weight on your shoulders, and you know that you can bear it. It isn’t any lighter. You’ve only got stronger.',
    'Somebody standing with their arms raised, under a square. You always took it for a dancer. Now you see that they’re holding something up.',
  ),
  // Verithium, oathsilver
  notes(
    'You can only find it by admitting the truth. You stood in the dark and said that you’d have drawn the circles anyway, even if you’d known what they cost. The whole wall lit up.',
    'A promise made over it can’t be broken. The first maker asked you for a small piece and wouldn’t say why. You’ve since seen their sister wearing it.',
    'It rings true, and for a moment afterwards everything else in the room does too. You found a cracked cup that way.',
    'Perfectly clear, all the way through. There’s nothing hidden in it at all.',
    'It shows you what you really want. It turned out to be a cup of tea, and for everybody to be all right.',
    'A plain cross. It was the mark of people who couldn’t write their names, and who kept their word.',
  ),
  // Eternium, morrowgold
  notes(
    'Nothing that touches it can grow any older. There’s a pick stuck in the seam, with a glove still on the handle. The glove is warm.',
    'This is money that you haven’t earned yet. You’ve found it surprisingly easy to give away.',
    'You poured this bar only once, but it has been here ever since the world began. A long way on from now, somebody is leaning on it and looking out at the lamps.',
    'It’s the same drop of light that fell from your very first armful of herbs. You’d know it anywhere.',
    'It lasts for ever, and that’s all it does. You’ve given up trying to choose who should have it. You put a little on the doorstep instead, where everyone will walk on it.',
    'A line that you begin and never finish. Nobody has ever finished it. The next carver picks up the chisel where the last one put it down.',
  ),
];
