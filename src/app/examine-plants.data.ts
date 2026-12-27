import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each plant, and in everything that is made of it. */
export const PLANT_NOTES: PerTier<TierNotes> = [
  // Herbs
  notes(
    'A handful of common green herbs, mostly dandelion and nettle. They grow right up to the kitchen door, and every one of them has a little mana in it.',
    'Small brown mushrooms that come up overnight in rings. Shepherds say that the fair folk dance there.',
    'Rough cloth that’s good enough for sacks, aprons and patches.',
    'A bright green essence that smells of cut grass. It takes a whole armful of herbs to make one drop.',
    'A simple tonic. It tastes of grass, and it clears your head, so you learn more from your work.',
    'One upright and two short strokes, for a stem with leaves. It’s the first rune that most people learn.',
  ),
  // Moonpetals
  notes(
    'Pale flowers that open in the moonlight and close by day. People say that the first seeds came from Moonwell Pass, in the pocket of somebody who never found the way back there.',
    'Blue berries that only ripen where dew has lain on them all night. If you eat one before bed, you’ll remember your dreams.',
    'A soft white cloth that shines faintly in the dark. It’s often used for wedding dresses.',
    'A silvery essence that gets brighter when the moon is up.',
    'A pale tonic that makes your hands sensitive to magic, so you get more mana out of every herb.',
    'A curve like a new moon. The rune glows on clear nights, and fades when the sky is dark.',
  ),
  // Emberroot
  notes(
    'An orange root that stays warm for a week after you’ve pulled it up. Snow never settles where it grows.',
    'Green mushrooms that glow in the dark. From a distance they look like lanterns, and travellers sometimes follow them by mistake.',
    'Cloth that never gets quite cold. A blanket of it will keep a shepherd warm through a night in the snow.',
    'A deep orange essence that hisses when you shake it. You keep it on a tile, well away from the curtains.',
    'It warms you from your stomach to your fingertips. Miners drink it before a winter shift.',
    'A small flame between two strokes. It’s carved on hearths and on the beds of children.',
  ),
  // Frostferns
  notes(
    'The fronds stay curled up all year, and they only open in the hardest frost.',
    'Red berries that stay on the bush in the snow. They’re the only food that birds can find in the middle of winter.',
    'A thin blue cloth that stays cool all summer. Shirts of it are in great demand at harvest time.',
    'Frost forms on the inside of the bottle, in the shape of ferns. It doesn’t melt, even beside the fire.',
    'A tonic so cold that you can see your breath after you’ve drunk it. It keeps you wide awake, so you notice things that other people walk past.',
    'Six strokes from a single point, like a snowflake.',
  ),
  // Starblooms
  notes(
    'Small golden flowers that grow in the same patterns as the stars above them.',
    'A silver moss that grows on the north side of old stones. It takes a hundred years to cover one.',
    'Golden cloth with tiny points of light in it, like stars in the sky.',
    'Specks of light drift about in it, and now and then they form a constellation.',
    'It sharpens your eyes so much that you can see the stars by day.',
    'A star with five points. It’s carved on compasses, and on the staffs of travellers.',
  ),
  // Wraithvines
  notes(
    'A grey vine that climbs posts and ruined walls. When a wall falls down, the vine stays where it was and keeps the shape of the house.',
    'Grey mushrooms that grow above things that lie buried. Their rings have led you to more than one ruin.',
    'A cloth so thin and light that you hardly feel it. In fog, it makes the person who wears it difficult to see.',
    'A cold grey essence. It leans towards anyone who stands close to the bottle.',
    'It makes your hands a little see-through for as long as it works. Magic passes through them more easily, so your herbs give more mana.',
    'A long line that crosses itself once. People carve it over the door when somebody in the house has died.',
  ),
  // Dragonthorns
  notes(
    'A red thistle that grows in rings, with all its spines on the outside. There was once a dragon’s nest in the middle of each ring.',
    'Orange berries full of juice that burns like pepper. A single one is enough for a whole pot of stew.',
    'A cloth so tough that no knife can cut it. Tailors need special scissors.',
    'Thick and dark red, and always warm. It’s the closest thing to dragon’s blood that anyone has made.',
    'It gives you courage and plenty of energy, which is what you need for heavy work in the woods or down a trench.',
    'Three hooks on a bar. It’s the mark that dragons left on their caves, and it means “mine”.',
  ),
  // Suncrowns
  notes(
    'A golden flower that turns to follow the sun. After sunset it goes on turning, so it’s facing east again before dawn.',
    'A golden moss that tastes of honey. A traveller can live on one lump of it for three days.',
    'Yellow cloth that stores sunlight. In the evening it glows for an hour or two.',
    'A bright golden essence. One bottle gives enough light to read by.',
    'It tastes of honey, and it warms you like the sun. Familiars like to stay close to you while it works, so they learn more.',
    'A ring with nine rays. Carvers try to cut all nine without a pause, because it’s said to bring good weather.',
  ),
  // Gloamroses
  notes(
    'Roses that only open in the few minutes between sunset and dark. Lovers used to arrange to meet beside them.',
    'Dark purple berries, the colour of the evening sky. They’re at their sweetest just before the first frost.',
    'The colour of this cloth changes with the light, from rose to grey to deep blue.',
    'A dim, dusky essence that shines most brightly just after sunset.',
    'It makes the evening feel longer, so you can finish what you’re doing.',
    'Half a circle on a straight line. It can be a sunset or a sunrise, and carvers use it for both.',
  ),
  // Voidorchids
  notes(
    'An orchid of such a deep purple that it looks black after sunset. It has no scent, and no insect ever lands on it.',
    'Dark purple mushrooms that only come up at night. You have to feel for them with your hands.',
    'A cloth without any shine or shadow. It’s hard to tell the front from the back, so you mark one side with red thread.',
    'A deep purple essence. The bottle weighs less with the essence in it than without.',
    'It empties your mind of every distraction, so you can think about one thing at a time.',
    'An empty square. It stands for silence, and for the space between the stars.',
  ),
  // Lullwort
  notes(
    'A soft blue plant that makes you sleepy if you sit beside it. It has been spreading since the valley began to grow dark.',
    'Small purple berries that hang in bunches. One of them will help you to sleep, and three will make you sleep for a whole day.',
    'A very soft cloth that’s used for cradles and pillows.',
    'A cloudy blue essence. When you let a drop fall into water, all the ripples stop.',
    'One mouthful is worth a full night’s sleep, and you wake up from it with a clear head.',
    'Two closed eyelids. Store this rune face down, or people in the room will start to yawn.',
  ),
  // Dreamthistles
  notes(
    'A thistle that twitches in its sleep. It isn’t in any of the older tellings, and it began to grow here after you made a wish.',
    'If you eat one of these berries before bed, you’ll dream of a place that you’ve never been to. The place is always real.',
    'A pink cloth. People who sleep under it have the same dream, and can talk about it at breakfast.',
    'The light in the bottle changes its shape all the time. It shows whatever the person closest to it has been dreaming about.',
    'A tonic that gives you ideas. They come to you as daydreams, so don’t use a saw for the first few minutes.',
    'This rune comes out a little different every time you carve it, and it always works.',
  ),
  // Fablefern
  notes(
    'A fern with rows of spores under its leaves. Look at them through a lens, and each of them is a tiny picture from a story.',
    'Every one of these mushrooms has a riddle written on its cap. If you say the answer, it lets go of the ground by itself.',
    'If you watch this cloth for long enough, you see a small green fox run through the weave.',
    'When you pour it out, the drops run together and spell “There was once”.',
    'A tonic for storytellers. It gives you a clear voice, and your familiars listen to every word.',
    'A leaf in the shape of a tongue. Bards used to wear it on a ring.',
  ),
  // Omenvines
  notes(
    'A vine that grows towards trouble. For years its shoots pointed in every direction. Lately they’ve all been pointing down, at the ground.',
    'Mushrooms that come up the night before something happens. Nine of them grew in front of the mill on the day that the wheel stopped.',
    'The pattern on the hem changes every evening, and shows tomorrow’s weather.',
    'A clear blue essence that turns dark shortly before bad news arrives.',
    'After you’ve drunk it, you know what’s going to happen a few seconds before it does.',
    'An arrow with a point at both ends. It’s a warning that something is on its way.',
  ),
  // Mythblooms
  notes(
    'Pink flowers that spring up wherever somebody has told the Myth of Magic out loud. There’s a thick patch of them beside the market well.',
    'Hundreds of these mushrooms share a single root, and it runs under the whole valley. If you pick one, the others tremble.',
    'The cloth that heroes wear in the old stories. It’s much more comfortable than it looks.',
    'A slow pink essence. When you open the bottle, you think of the person who first told you a story.',
    'It makes you feel like the hero of a legend, and while it lasts you work like one.',
    'The first letter of “Once”, which is how the Myth begins.',
  ),
  // Inkblossoms
  notes(
    'Dark blue flowers that are covered with writing by evening. The rain washes them clean in the night.',
    'Dark blue berries that stain your fingers for a week. They make very good ink.',
    'A smooth blue cloth that you can write on with chalk. Mapmakers prefer it to paper.',
    'A blue-black essence. If you dip a pen in it, it writes down what you’re thinking.',
    'It helps you to find the word that you’re looking for, or the mistake in your sums.',
    'A round blot with a tail. It began as a slip of the chisel, and it turned out to have a power of its own.',
  ),
  // Loreroots
  notes(
    'A root that goes down for many yards, past the floors of houses that have been buried for hundreds of years. The deeper it reaches, the more it knows.',
    'A soft brown moss that grows on old books and doesn’t harm them. Librarians brush it off once a year.',
    'Each thread was spun from a different root and holds a different memory. You’ll dream of other people’s lives if you sleep in it.',
    'If you leave it to stand for a week, it settles into eight layers, one for every buried valley.',
    'While it lasts, you know things that somebody else learned long ago. It’s very useful in an exam.',
    'A line that divides again and again on its way down, like the roots of a tree.',
  ),
  // Hushbells
  notes(
    'A purple flower that swallows sound. If you stand in a field of them, you can’t even hear your own footsteps.',
    'A thick, soft moss that you can walk on without a sound. It grows round the long barrow.',
    'A cloth that keeps out noise. People hang curtains of it in houses beside the market.',
    'When you take out the cork, the whole room goes quiet.',
    'It shuts out every distraction, and lets you hear very small sounds a long way off.',
    'A finger across a pair of lips. The last stroke makes no noise, however hard you hit the chisel.',
  ),
  // Driftbells
  notes(
    'Pale bells that float at the height of your knee. They have no roots, and they drift across the fields with the morning mist.',
    'Light, round mushrooms that let go of the ground when they’re ripe. On still autumn days you can see them floating over the hedges.',
    'A cloth that’s lighter than air. You have to sew lead into the hem to keep it on the table.',
    'It’s lighter than air. If you leave the cork out, it floats up and collects under the ceiling.',
    'It makes you as light as a feather for a while, and you can reach the plants that nobody else gets to.',
    'This rune floats a little way above the stone. If you put your hand between the two, you can feel a draught.',
  ),
  // Veilferns
  notes(
    'A pale fern that grows in both worlds. When you look through one of its fronds, you see the same hill as the dead see it.',
    'Pale purple berries without any taste. People eat one at a funeral, and it helps them to say goodbye.',
    'A cloth so thin that you can see through it. It’s worn by people who speak to the dead.',
    'On cold mornings, there’s mist on the inside of the bottle, as if somebody had breathed on it.',
    'After you’ve drunk it, you can hear people who died long ago. They’re glad to tell you where the good plants grow.',
    'Two posts with nothing between them. The gap is always cold when you put your finger into it.',
  ),
  // Haloroots
  notes(
    'When you cut through this root, you see nine glowing rings, one inside another. They look exactly like the drawing in your book.',
    'Golden berries that are sweeter than any other fruit. The old books call it the food of the gods.',
    'A cream-coloured cloth with a soft light round the edges. Priests used to wear it on feast days.',
    'It lights up the whole workshop, and nothing in the room casts a shadow.',
    'It makes you calm and patient, however difficult the work is.',
    'A plain ring. It’s one of the oldest runes, and it’s the same shape as the circles of the Waking.',
  ),
  // Crowncups
  notes(
    'A golden flower that holds one mouthful of rainwater. Kings had to kneel and drink from it before they were crowned.',
    'A golden moss that grows on empty thrones. There’s a ruined hall on the ridge where it covers nine of them.',
    'A heavy cloth with a golden thread in it. It’s hard to slouch while you’re wearing it.',
    'A golden essence that always stays perfectly level, however you tilt the bottle.',
    'People listen to you after you’ve drunk it, and so do animals and plants.',
    'Three points above a cup, like a crown. Upside down it looks like a beggar’s bowl, to remind kings that luck can change.',
  ),
  // Dawnpetals
  notes(
    'Pink flowers that open a moment before sunrise. Farmers use them as a clock.',
    'Orange mushrooms that come up at first light. The baker starts to light her ovens when she sees them.',
    'A pink cloth that gets brighter as you put it on.',
    'A warm pink essence, like sunlight through closed eyelids.',
    'It makes you feel as fresh as you did when you got up, and you can start the day again.',
    'A line with something rising over it. It stands for the first hour of the day.',
  ),
  // Wakeflowers
  notes(
    'Pale orange flowers that never close, by day or by night. They were here before the first morning, and most people walk past without seeing them.',
    'The first fruit that ever grew. It’s sweet and sharp, and nothing else tastes quite like it.',
    'A cloth that keeps you awake. It’s used for the cloaks of people who sit up with the sick.',
    'A bright, pale orange essence. The light in it never flickers and never goes out.',
    'It takes away all your tiredness at once. Midwives always carry a bottle for the long nights.',
    'An open eye. The same rune is carved into the floor of the first workshop.',
  ),
  // Worldsprigs
  notes(
    'A small green twig. Each of its leaves has the weather of a different valley, so when it rains on one of them, you know where to take a coat.',
    'A mushroom with a tiny landscape on its cap, complete with hills and hedges.',
    'A green cloth that folds up as small as a handkerchief. When you spread it out, it’s a map of the nine valleys.',
    'Hold the bottle to your ear, and you can hear a market, a river and a great many voices.',
    'It lets you feel the ground for miles around you, and you know where everything grows.',
    'Nine strokes that meet in the middle. You have to cut all of them to exactly the same depth.',
  ),
  // Nameblooms
  notes(
    'Each flower opens with a name written inside it. It’s the name of a child who has been born that day.',
    'If you say your own name while you eat one, you hear it in the voice of somebody who loves you.',
    'A cloth that belongs to one person only. It fits its owner perfectly, and it doesn’t fit anybody else.',
    'When you ask this essence what it’s called, it answers with the name of the person you miss most.',
    'While it lasts, everything that you call by its name comes to you, even plants and lost tools.',
    'It’s different for every carver, because each of them has to carve their own name.',
  ),
  // Morrowroses
  notes(
    'A rose that takes a hundred years to open fully. You plant them for the people who will have this garden after you.',
    'A pink moss that smells of whatever you’re going to have for breakfast tomorrow.',
    'A brand-new cloth that’s already soft from years of wear. Somebody is going to be very fond of it.',
    'There’s a little more in the bottle every morning. It comes from the day that hasn’t happened yet.',
    'It gives you some of tomorrow’s energy today. You won’t miss it when tomorrow comes.',
    'One stroke is always left out, for the next carver to add. The rune works without it all the same.',
  ),
];
