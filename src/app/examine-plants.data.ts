import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each plant, and in everything that is made of it. */
export const PLANT_NOTES: PerTier<TierNotes> = [
  // Herbs
  notes(
    'Green, bitter and mostly dandelion. These were the first plants that ever dripped mana for you, and they still grow right up to the kitchen door, as if they were waiting to be let in.',
    'Small brown mushrooms that come up overnight. Shepherds say that each one marks a spot where somebody once fell asleep.',
    'Rough cloth that sheds on everything. It does well enough for sacks and aprons, and for patching the elbows of better cloth.',
    'One green drop that smells of cut grass. It took a whole armful of herbs to make, and the rest of the armful is now grey dust.',
    'It tastes of lawn. You feel better straight away, though that may only be relief at having finished it.',
    'One upright and two short strokes, for a stem with leaves. It’s the first rune anyone learns, and children in every valley draw it without being taught.',
  ),
  // Moonpetals
  notes(
    'They open by moonlight and close up tight by day. People plant them along paths, so that anyone walking home late has a pale line of flowers to follow.',
    'They only ripen where dew has lain all night. Eat one at dawn and you’ll remember your dreams until noon.',
    'A pale cloth that seems to grow brighter as the room gets darker. Brides used to ask for it. Burglars were advised not to.',
    'This essence can’t bear the dark. Leave the bottle on a shelf, and by morning the light inside has crept up the glass on the side nearest the window.',
    'A tonic to settle the nerves. The label says to take it at moonrise, and it refuses to leave the bottle any sooner.',
    'A curve, open on the left, like a waxing moon. On moonless nights the rune goes so dark that you have to find it by touch.',
  ),
  // Emberroot
  notes(
    'Snow never settles where emberroot grows. A root stays warm for a week after you pull it, and people once tucked them into their children’s beds.',
    'Orange mushrooms that glow through fog. More than one village has set out to rescue a lost traveller’s lantern and come home with supper instead.',
    'This cloth never quite cools. A blanket of it has saved more people in winter than any doctor in the valley.',
    'It hisses against the glass as though it wanted to get out. You keep it on a tile, well away from the curtains.',
    'It goes down like a lit match and leaves you warm to the fingertips. Miners swear by it, and quite often at it.',
    'A small flame between two strokes. On a hearth it reads as “fire”. On a bed it reads as “stay here, it’s cold out”.',
  ),
  // Frostferns
  notes(
    'Each frond stays folded as neatly as a letter until the hardest frosts of the year. Then it opens, creaking, when everything else has given up.',
    'White berries on a bare bush. The birds leave them alone until midwinter, and then they come one at a time and take turns.',
    'Cool against the skin all summer. If you fold it away damp, it freezes and cracks along the creases.',
    'Ferns of frost grow on the inside of the bottle, even beside the fire. Look closely and the leaves have veins.',
    'It numbs the tongue and clears the head. Your breath will show for an hour afterwards, whatever the weather.',
    'Seven strokes from a single point, like a snowflake. If you breathe on the stone, seven more appear between them.',
  ),
  // Starblooms
  notes(
    'Starblooms flower in patches that match the stars above them. In the next valley there’s a meadow with a constellation that nobody can find in the sky any more.',
    'It grows on the north side of old stones, and turns silver if nobody disturbs it for a year.',
    'Hold this cloth up to a lamp and it’s full of pinpricks of light, like a clear night. There are no holes in the weave. You’ve checked.',
    'Specks of light drift about in it. Whenever you look away, they arrange themselves into a new constellation.',
    'Drinking it is like swallowing a clear night. For an hour afterwards you hear a faint, high ringing, which may be the stars.',
    'Five points, and a dot for a star that isn’t there now. Whoever first cut this rune had been keeping count.',
  ),
  // Wraithvines
  notes(
    'Wraithvine grows on ruined walls, and keeps their shape after the last stone has gone. You once walked through a doorway made of nothing else, and wiped your feet.',
    'They come up in the shape of whatever lies buried beneath them. This ring was a dog, curled up asleep, so you picked only from the edge.',
    'The cloth weighs almost nothing. If you wear it in a crowd, people step aside for you without knowing why.',
    'A cold grey essence. When somebody leaves the room, it leans towards the door after them.',
    'It takes the ache out of old wounds, and even out of old quarrels. The quarrels come back by morning.',
    'A long line that crosses itself and carries on. People cut this rune over the door of a house where somebody is missed.',
  ),
  // Dragonthorns
  notes(
    'No dragon has been seen here for a thousand years, but the thorns still grow in a ring with their points outwards, guarding something that is no longer there.',
    'Squeeze one and it bursts, and the juice burns. Only the wrens will eat them, and the wrens round here are afraid of nothing.',
    'A cloth that will turn a blade. It will also turn needles and scissors, so tailors charge double for it.',
    'Thick, and as dark as old blood. If you set the bottle down near gold, it rolls an inch closer.',
    'Courage in a bottle. It wears off by morning, which is when most people find out what they did with it.',
    'Three hooks on a bar. This rune means “mine”, and nobody has yet found a polite way to carve it.',
  ),
  // Suncrowns
  notes(
    'A suncrown follows the sun across the sky, as many flowers do. After sunset it goes on turning, all the way round, and is facing east again by dawn.',
    'Sweet, golden and full of bees. One lump will keep a traveller going for three days, though the bees will follow for four.',
    'The cloth keeps the light of the day it was woven on. Yours is a bright Thursday, with some cloud after lunch.',
    'You can read by it. You did, until two in the morning, and the glow hadn’t dimmed at all.',
    'It warms you from the ribs outwards. For the rest of the day your shadow is a little sharper than everyone else’s.',
    'A ring with nine rays. The carver has to cut it all in one breath, and save the last of that breath for the ninth ray.',
  ),
  // Gloamroses
  notes(
    'The bush flowers only in the few minutes between sunset and dark. Lovers used to meet beside them, and more than one has blamed the rose for being late.',
    'They’re the exact colour of the sky when you first notice how late it is. They taste like staying out anyway.',
    'As the light goes, the cloth turns from rose to grey, and then to a blue that has no name. Tailors charge for all three.',
    'A dim, dusky essence. It shines brightest in the moment before you put the lamp out.',
    'It adds an hour to your evening. Nobody has ever looked into where the hour comes from.',
    'Half a circle on a line. It could be a sunset or a sunrise, and the carver doesn’t have to say which.',
  ),
  // Voidorchids
  notes(
    'You can’t see the flower itself, only an orchid-shaped piece of night with leaves on it. You’ve watched the bees fly in. The same number come out, but they look older.',
    'Mushrooms so black that they seem to be holes in the ground. You dropped one down the well to hear the splash. There hasn’t been one yet.',
    'It shows no folds and no shadows, so it’s hard to tell the front from the back. You’ve sewn a red thread into the front.',
    'A drop of pure darkness. The bottle weighs less with the essence in it than it did when it was empty.',
    'It empties the mind completely. You’ve written your name and address on the label, for afterwards.',
    'An empty square. If you leave other runes beside it, you’ll find them a little closer to it in the morning.',
  ),
  // Lullwort
  notes(
    'Lullwort hums, too low to hear, though you can feel it in your teeth. It has spread a great deal since the lamps began to dim. You pick it standing up, in a cold wind, for safety.',
    'The berries hang in pairs, like closed eyes. One village by the river holds a feast for them every year, and nobody has ever stayed awake to the end of it.',
    'Every cradle in the valley is lined with it. So is one chair in the workshop, and you try not to sit there.',
    'Let one drop fall into water, and every ripple stops.',
    'A whole night’s sleep in one mouthful. People used to pay well for it. These days they fall asleep without any help.',
    'Two closed eyelids. You carve this rune small, and always store it face down.',
  ),
  // Dreamthistles
  notes(
    'A thistle that twitches in its sleep. There were none in any telling before yours. You did once wish for something that would grow without being asked.',
    'Eat one and you’ll dream of a place where you’ve never been. Two people who shared a bowl met there, and were married the next spring.',
    'Sleep under it, and you wake with creases on your cheek in the shape of a coastline that isn’t on any map.',
    'The light in this bottle keeps changing shape. It becomes whatever you were just about to think of.',
    'You’ll dream all day with your eyes open. Stay away from the saw.',
    'This rune looks different every time you glance back at it, but it always means the same thing, and it always works.',
  ),
  // Fablefern
  notes(
    'Under each frond is a row of spores, and through a good lens each spore turns out to be a very short story. Most of them are about ferns.',
    'Each of these mushrooms asks a riddle, and you mustn’t pick it until you’ve answered. The easy ones ask what has roots that nobody sees. The hard ones ask about you.',
    'There’s a fox hidden somewhere in the weave. Each time you look, it’s in a different corner.',
    'Pour some out and the drops run together into words. They say “There was once a”, and then they soak into the table.',
    'A cure for lost voices. One spoonful and you’ll talk until supper, mostly about yourself in the third person.',
    'A leaf that turns into a tongue. Bards used to have it cut inside a ring, for luck with a difficult crowd.',
  ),
  // Omenvines
  notes(
    'It puts out a shoot in the direction that trouble will come from. Yours used to point every way at once. Lately they’ve all been pointing straight down.',
    'Somebody at the mill once found nine of these growing in a ring, on the morning that the wheel stopped. They had them for lunch.',
    'Tomorrow’s weather shows in the pattern along the hem. Hardly anyone thinks to look down there.',
    'It turns dark a few minutes before bad news arrives. You’ve grown fond of having the warning.',
    'You’ll know who’s at the door before they knock, and what they’ve come to ask. It stops being fun by the evening.',
    'An arrow with a point at both ends. Something is coming, it says, but not from which side.',
  ),
  // Mythblooms
  notes(
    'They spring up wherever the Myth has been told aloud. There’s a thick patch by the market well, and a single flower in the middle of the moor, where somebody must have told it to themselves.',
    'Hundreds of these mushrooms share one root. Pull one up here, and another falls over a mile away.',
    'This is what heroes wear in all the old stories. The stories never mention how much it itches.',
    'Slow, golden and strangely familiar, like the voice of whoever first told you a story.',
    'For an hour, everything you do sounds as if somebody were telling it. You catch yourself pausing in doorways.',
    'The first letter of “Once”. Every carver’s hand cuts it a little differently, and it’s always right.',
  ),
  // Inkblossoms
  notes(
    'The petals are blank when they open and covered in writing by evening. The rain washes them clean overnight, so you’ve started going out at dusk with a notebook.',
    'They stain your fingers blue for a week. The Unwriter won’t touch them, and moves to the other end of the table when you bring them in.',
    'A cloth as smooth as good paper. Be careful what you lean on, or you’ll spend the day wearing somebody’s shopping list.',
    'Dip a pen in it and it will finish your sentence for you. It’s usually kinder than you were going to be.',
    'For when you know the word you want and can’t quite reach it. The word arrives, and brings all its cousins.',
    'A blot with a tail. It began as an apprentice’s mistake, they say, and has come to mean “I’m still here”.',
  ),
  // Loreroots
  notes(
    'The root goes down and down. You dug for a day and a half, through a layer of ash and then through somebody’s kitchen floor, and never came to the end of it.',
    'A soft grey moss that grows on old books, and on very old people if they sit still. It does neither of them any harm.',
    'Each thread holds a separate story, and the weaving makes them one. Most of it turns out to be about the weather.',
    'It settles into layers, one for each buried valley. If you hold the bottle level and breathe quietly, you can count all eight.',
    'You remember things that happened to other people. For one afternoon you had hives to see to, and a letter that you ought to have sent.',
    'A line going down, with smaller lines branching off it, and smaller ones off those. You always run out of stone before you run out of rune.',
  ),
  // Hushbells
  notes(
    'It’s shaped like a bell, but it takes sound in instead of giving it out. In a field of hushbells you can watch the birds singing and hear nothing at all.',
    'A moss that swallows footsteps. It lies thick around the long barrow, as though somebody in there had to be left to sleep.',
    'A curtain of it will keep out the noise of a market. It will also keep in the noise of a family.',
    'When you take out the cork, every clock in the house stops ticking. They still keep time. They’re only being quiet about it.',
    'For an hour you can hear one person’s thoughts across a crowded room. Choose the person with care.',
    'A finger laid across a mouth. However hard you strike it, the last stroke makes no sound.',
  ),
  // Driftbells
  notes(
    'Driftbells have no stem. They hang in the air at the height of your knee and go wherever the mist goes. To pick one, you walk beside it for a while, and then ask.',
    'When they’re ripe, these mushrooms let go of the ground. On a still autumn day you can see a whole crop of them floating among the rooks.',
    'Cloth so light that you’ve had to sew lead into the hem. Before you did, you spent an afternoon getting it down from an elm.',
    'The drop floats in the middle of its bottle and touches nothing.',
    'You’ll be a stone lighter until teatime. Stay off bridges, and keep hold of somebody.',
    'This rune sits a hair’s breadth above the stone. You couldn’t explain to anyone how you carved it there.',
  ),
  // Veilferns
  notes(
    'Look through a frond and you see the same hillside, with other people picking ferns on it. One of them has just looked up.',
    'They have no taste and leave no stain. An hour after eating one, you find that you’ve said goodbye to somebody, and that it was the right time.',
    'The cloth is so thin that it seems to have only one side. Hold it over your eyes, and you see the room as it was before you came in.',
    'You keep it by the window. On some mornings there’s breath on the inside of the glass.',
    'The dead don’t speak to you when you drink it. You only hear, for a while, how much they’ve been saying all along.',
    'Two posts with nothing between them. If you put your finger through the gap, the finger goes cold.',
  ),
  // Haloroots
  notes(
    'Pull up a haloroot and it’s glowing in rings, one inside another, exactly like the ritual in your book. You counted nine, and had to sit down for a minute.',
    'They say that this is what the gods eat. It has the texture of cold porridge, which may explain a good deal about the gods.',
    'Whoever wears it looks as if they’ve just had wonderful news.',
    'It lights the whole workshop from the top shelf. Directly beneath the bottle there’s a circle of floor where nothing casts a shadow.',
    'It makes you patient with everybody for a day. People have started asking for it by the crate, for their relatives.',
    'A plain ring. It’s the oldest rune there is, and you’ve been drawing it since that first night at the kitchen table.',
  ),
  // Crowncups
  notes(
    'Each flower holds one mouthful of rain. The old kings had to kneel and drink from one before they were crowned, because it’s hard to be proud with wet knees.',
    'This moss seeks out empty thrones. In the ruined hall on the ridge there are nine of them, all green, and all very comfortable.',
    'The cloth falls so well that you stand up straighter in it. This morning you caught yourself waving to the hens.',
    'However you tilt the bottle, the essence stays in the exact centre of it.',
    'People do whatever you ask. You’ve found that it’s best to ask for very little, and to say please.',
    'Three points above a cup, for a crown. Turn it upside down and it’s a beggar’s bowl. The first carver must have known that.',
  ),
  // Dawnpetals
  notes(
    'These open a moment before sunrise. You’ve checked with a clock, and the flowers don’t wait for the sun. The sun seems to wait for them.',
    'They come up pink along the ridge while the valley is still dark. The baker lights her ovens when she sees them.',
    'Put it on in the dark, and by the time you reach the last button there’s light enough to see by.',
    'It’s the warm red that you see through closed eyelids when somebody opens the curtains.',
    'It gives you back this morning, to spend again. If you waste that one as well, there’s a second dose in the bottle.',
    'A line with something rising over it. However late you begin, you always seem to finish this rune just as the sun comes up.',
  ),
  // Wakeflowers
  notes(
    'Wakeflowers are open day and night, and turn to watch you pass. They were here before the first morning, in a field that you’d crossed a thousand times without seeing them.',
    'When this fruit first grew, nobody had ever eaten anything. It still tastes of the first time.',
    'You can’t fall asleep under it, and nothing can creep up on you. It’s used for the cloaks of people who sit up with the sick.',
    'This essence is wide awake. You put the bottle on the shelf facing the wall, and when you came back it was facing you.',
    'You won’t need to sleep for a week. By the end of it you’ll owe an apology to everyone you talked to at four in the morning.',
    'An open eye. The same rune is cut into the oldest floor in the world, by somebody who knelt there in the dark.',
  ),
  // Worldsprigs
  notes(
    'A twig with nine leaves, and each leaf has weather of its own. It’s raining on the fourth one. You tilt it, very gently, until the rain stops.',
    'On top of each one is a tiny country, with hedges. You eat round the edges, and apologise as you go.',
    'It’s as heavy as a hillside, but it folds up as small as a handkerchief. The rivers run along the creases.',
    'Hold the bottle to your ear and you can hear a whole world going about its day. In one corner there’s a market on.',
    'Afterwards your feet are very sure of the ground, and the ground seems just as sure of you.',
    'Nine strokes that all have to meet in the middle. You think of the forty households at the mill, trying to breathe in at the same moment.',
  ),
  // Nameblooms
  notes(
    'Each flower opens with a name written inside it, and somewhere a newborn child is given that name. You’re careful which ones you pick.',
    'Say your own name while you eat one, and you’ll hear how it sounds to the people who love you.',
    'It’s softest at the collar, where a name would be sewn. This cloth doesn’t need one. It knows whose it is.',
    'You asked it what it was called, and it told you. You had to look away for a while.',
    'For a day, nobody forgets to thank you. You hadn’t noticed until then how often they do.',
    'This rune is different for everyone who carves it, because it’s their own name. Yours has a small slip at the end, where somebody interrupted you.',
  ),
  // Morrowroses
  notes(
    'It’s a bud today, and it has been a bud every day that you’ve looked. It will open for whoever tends this garden after you, and you find that you don’t mind.',
    'Crush a little and it smells of bread that nobody has baked yet.',
    'A new cloth, already worn thin at the elbows. Somebody is going to be very fond of it.',
    'There’s a little more in the bottle each morning, though you haven’t added any. It seems to be coming from tomorrow.',
    'It cures an illness that you haven’t caught yet. One day you’ll be very glad of it.',
    'One stroke of this rune is always left for later. You’ve put the chisel down where a smaller hand can reach it.',
  ),
];
