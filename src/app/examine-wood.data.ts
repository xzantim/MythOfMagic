import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each kind of wood, and in everything that is made of it. */
export const WOOD_NOTES: PerTier<TierNotes> = [
  // Pine, birch
  notes(
    'A straight, sticky tree that grows quickly. Most of the houses in the valley are built of pine.',
    'The white bark peels off in sheets, and people used to write letters on it. You still find one now and then.',
    'Cheap, light planks with plenty of knots. They’re good enough for shelves, crates and your first floor.',
    'An amber-coloured essence that smells of a wood fire on a winter evening.',
    'Rub it on a saw, and the blade glides through the wood. It’s sticky, so wash your hands afterwards.',
    'A trunk with two branches. It’s the simplest of the wood runes, and it means “tree”.',
  ),
  // Oak, hazel
  notes(
    'An oak grows for three hundred years, lives for another three hundred, and takes three hundred more to die. This one is still young.',
    'A thin, springy wood. If you hold a forked twig of it, the end dips when there’s water under your feet.',
    'Hard, heavy planks. An oak door will often outlast the house that it was made for.',
    'A thick brown essence that takes most of the morning to drip into the bottle.',
    'An oil for lamps. It burns slowly and gives a clear white light, so one lamp is enough for a whole evening.',
    'A broad trunk with a deep root. The first makers carved it into their doorsteps to protect the house.',
  ),
  // Willow, ash
  notes(
    'It grows beside slow water, with its branches hanging down into the river. People plant it where somebody has been buried.',
    'The best wood for the handle of a hammer or a spade. It’s strong, but it gives a little, so it doesn’t hurt your hands.',
    'Willow bends without breaking. It’s used for baskets, cradles and small boats.',
    'A thin green essence. However tightly you close the bottle, there are drops on the outside by morning.',
    'A soft oil that loosens stiff joints and buckles, so whatever you wear or carry works as it should.',
    'Three strokes that all lean to the same side, like branches in the wind. It means “to bend and not to break”.',
  ),
  // Teak, cedar
  notes(
    'A heavy golden-brown wood. The first teak trees here grew from the timbers of a ship that was wrecked up the river long ago.',
    'Its smell keeps moths away. You found a cedar chest in a buried house, and the wedding dress inside it was still perfect.',
    'Water runs straight off these planks, so shipbuilders use them for decks and hulls.',
    'A golden-brown essence that moves gently from side to side, as if the bottle were on a ship.',
    'Lamps that are filled with it burn even in the rain, so you can go out and follow a clue in any weather.',
    'A hull with a mast. Sailors have it tattooed on their arms to bring them home safely.',
  ),
  // Maple, walnut
  notes(
    'In autumn the leaves turn red from the top of the tree to the bottom. When the last one has changed, the village holds a feast.',
    'A dark, handsome wood that you can polish until it shines. The nuts are good as well, if the squirrels leave you any.',
    'There’s a wavy pattern in the grain that seems to move when you walk past it.',
    'Sweet, golden and very sticky. The wisps love it.',
    'It gives tools a smooth finish. It’s made from the same sap as maple syrup, and it smells of breakfast.',
    'A hand with the fingers spread, like a maple leaf. It’s used in words for making and crafting.',
  ),
  // Mahogany, ebony
  notes(
    'A tall tree with deep red wood. The desks of judges and mayors are made of it, because it makes people look important.',
    'A black wood that’s so heavy that it sinks in water. The keys and handles of fine furniture are carved from it.',
    'These planks take a polish better than any other wood. You can see your face in them.',
    'So dark a red that it looks black, until you hold it up to the light.',
    'An oil for the finest tools. It leaves a deep red shine on the handles.',
    'A heavy rune on a broad base. In the old days every important contract began with it.',
  ),
  // Yew, ironwood
  notes(
    'Yews live for thousands of years. They usually stand in graveyards, and many of them are older than the graves.',
    'The hardest living wood in the valley. You broke two axes on this tree before you got through it.',
    'The best wood there is for bows. You can bend it as far as you like, and it always springs back.',
    'A strong poison, though a very small drop of it can heal. You keep it on the top shelf, where nobody can take it by mistake.',
    'An oil for carving knives. It keeps the blade sharp, so every stroke of a rune comes out clean. Yew is poisonous, so wear gloves.',
    'When it’s carved from the top down, this rune means “the end”. From the bottom up, it means “still here”.',
  ),
  // Magic, spiritwood
  notes(
    'A tree that hums and throws off blue sparks. Scholars argued for years about a better name, and in the end they called it the magic tree.',
    'A spirit lives in every one of these trees. It’s polite to knock before you start, and to wait until it has moved to another.',
    'Faintly glowing planks. They’re warm to the touch, and they never warp or split.',
    'A blue-green essence that gives off sparks. They follow your finger when you move it along the glass.',
    'Tools that have been treated with it are quicker than your hands. It takes some practice to keep up with them.',
    'If you carve this rune wrongly, it corrects itself. Beginners learn a lot from it.',
  ),
  // Ironbark, alder
  notes(
    'The bark is as hard as iron, and it grows in plates like armour. Soldiers used to cut their shields from it.',
    'A tree that grows with its roots in the river. The wood doesn’t rot under water, so old bridges stand on posts of it.',
    'One of these planks will blunt a new saw. A door made of them can hold out against a battering ram.',
    'A grey essence, as thick as melted lead.',
    'It gives a tool a hard skin, so it doesn’t chip or dent.',
    'A shield. It’s carved on the inside of a city gate, to protect the people who live there.',
  ),
  // Redwood, bloodwood
  notes(
    'The tallest trees in the valleys. Some of them are so high that you can’t see the top from the ground.',
    'A deep red timber. People used to say that it only grew on battlefields, but in fact dyers planted it for the colour.',
    'A single tree gives enough planks for a whole barn.',
    'A bright red essence. It rises in the bottle by itself, as sap rises in a tree.',
    'A lamp oil for long evenings with a book. The light is so steady that you can read the smallest print.',
    'One tall stroke, from the bottom of the stone to the very top. It’s used in words for growth.',
  ),
  // Blackthorn, moonwood
  notes(
    'It flowers in the coldest week of spring, with white blossom on bare black branches. Witches used to make their sticks from it.',
    'It adds a ring for every full moon. In the oldest trees there’s one dark gap, from eleven hundred years ago, when the first valley fell asleep.',
    'Hard, dark wood. The branches are covered in long thorns, so every carpenter who works with it has a scar or two.',
    'A purple so dark that it looks black until you hold it up to the lamp.',
    'An oil against bad luck. It keeps your tools from slipping, and your lamps from going out at the wrong moment.',
    'Five thorns on a stick. People carve it on gates and fences to keep strangers out.',
  ),
  // Elder, ghostwood
  notes(
    'An old woman is said to live in every elder, and you have to ask her before you cut it down. You always ask, to be on the safe side.',
    'These trees only appear at night. By day there’s nothing here except an empty clearing, so you have to fell them by lamplight.',
    'Hold a board to your ear and you can hear it breathing slowly. It’s a calm sound, and people like to have it in the house.',
    'A pale essence that has been used for longer than anyone can remember.',
    'An old household recipe for tools and lamps. Your grandmother used to make it.',
    'A bent figure with a walking stick. It stands for age, and for respect.',
  ),
  // Rowan, whitebeam
  notes(
    'A small tree with bright red berries. If you plant one beside your door, nothing evil can cross the doorstep.',
    'The undersides of its leaves are white. They turn over just before it rains, and then the whole hillside changes colour.',
    'A tough, reddish wood that’s used for cradles and front doors, because it protects the people inside.',
    'There’s a red spark in the middle of it. It moves towards anybody who comes into the room.',
    'Burn it in your lamps, and the words on your equipment start to shine in the light.',
    'A branch with a line across it. Mothers draw it in flour on their children’s coats, to bring them home safely.',
  ),
  // Hawthorn, juniper
  notes(
    'A hawthorn that stands alone in a field is a door to the land of the fair folk. Farmers always plough round it.',
    'A low, prickly tree with a clean, bitter smell. People burn the wood in a house after a death, to clear the air.',
    'Good, straight planks. By an old custom they’re never used for a coffin.',
    'A deep pink essence. In spring it smells of the blossom, and in autumn of the berries.',
    'It opens anything that’s stuck, from jam jars to rusty locks.',
    'Two posts with a gap between them. It’s the rune for a doorway, and it’s used in spells for travelling.',
  ),
  // Mythwood, runewood
  notes(
    'It has a ring for every time that somebody has told the Myth of Magic from the beginning. Some of these trees have thousands.',
    'The grain grows in the shape of letters. Joiners search through the logs for pieces with a word on them.',
    'It’s warm to the touch, and it’s easier to work if you tell it a story while you’re planing it.',
    'A purple essence. When you hold it up to a lamp, you can see a tiny forest inside it.',
    'Everything that you make with these tools looks as if it came out of an old legend.',
    'A tree with its roots drawn as carefully as its branches. You can turn it upside down, and it’s still the same tree.',
  ),
  // Inkwood, quillwood
  notes(
    'Black sap runs from the cut and drips onto the ground, where it dries in the shape of words.',
    'Every twig ends in a point like the nib of a pen. When the wind blows, they scratch faint lines on the air.',
    'Dark, smooth boards that bookbinders use for covers.',
    'A blue-black essence that always flows towards the nearest sheet of blank paper.',
    'Oil a pen with it, and the pen never blots. It works just as well on saws.',
    'A pen. It’s used in words for writing and remembering.',
  ),
  // Bristlecone, lorewood
  notes(
    'This tree is four thousand years old, and only one of its branches is still green. It was already here when the first of the eight makers drew their circles.',
    'People used to bring their questions to this tree. If you knock on the trunk and wait, the leaves move once for yes and twice for no.',
    'The rings are so close together that you need a lens to count them.',
    'There’s only a little of it, and it took all day to collect. It’s older than the valley.',
    'A thick, golden lamp oil from a very old tree. A single lamp of it lights up the whole workshop.',
    'The lines are thin and worn, as if thousands of people had touched them. It looks like that even when you’ve only just carved it.',
  ),
  // Wychelm, mistwood
  notes(
    'In the fifth valley all the elms died in a single summer. These trees grew from their seeds.',
    'A pale tree that you can only find in thick fog. When the weather clears, the whole wood is gone.',
    'Elm doesn’t rot under water. The weavers used it for the pipes of their cistern, and the pipes are still sound today.',
    'A dull green essence that looks as if it had gone bad. After a day in the sun it’s perfectly clear.',
    'It’s good for mending things. The join is stronger afterwards than the wood on either side.',
    'Two strokes that nearly touch. It’s carved in memory of somebody who has died.',
  ),
  // Driftwood, fogwood
  notes(
    'Smooth grey logs that wash up at the foot of the hill after a storm, still wet with salt. The nearest sea is two hundred miles away, and nobody knows how they get here.',
    'A soft grey wood that’s hard to keep hold of. If you leave a pile of it out on a foggy night, it will have moved by morning.',
    'Planks that have been worn smooth by the sea. Many of them were part of a ship once, and you can still find the nail holes.',
    'A pale essence that rises and falls twice a day, with the tide.',
    'It makes a tool feel light in the water and on land. Fishermen oil their oars with it.',
    'A line that wanders from one side of the stone to the other. Perrin Holloway, the surveyor, carved it on the back of her signposts.',
  ),
  // Veilwood, shroudwood
  notes(
    'A pale tree that stands with its roots in this world and its branches in the next. The leaves move even when there’s no wind.',
    'A quiet, heavy wood that was grown near the old barrows to make coffins.',
    'Thin, pale purple boards. If you put your ear to a wall of them, you can hear voices from long ago.',
    'A pale purple essence. The mist above it never quite settles.',
    'Rub it on a window pane, and for a moment you can see the street as it was a hundred years ago.',
    'It has to be carved on both sides of the stone, and the two halves have to match exactly.',
  ),
  // Everwood, sunwood
  notes(
    'When you cut this tree down, a new one stands in its place the next morning. It’s the same tree, down to the last twig.',
    'A golden wood that stores the warmth of the summer. A single log will heat a room all night.',
    'Planks that always grow back to their old length, however much you saw off. You have to plan around it.',
    'However much of it you pour out, the bottle is full again by evening.',
    'It seals the surface of whatever you treat with it, dirt and all, so clean your tools before you use it.',
    'A loop without a beginning or an end. It stands for things that never stop.',
  ),
  // Crownoak, goldbough
  notes(
    'The king of the forest. Rulers used to be crowned under trees like this one, and they had to promise to look after the woods.',
    'A golden wood that’s in all the old poems. A branch of it allows a living person to visit the land of the dead and come home again.',
    'Broad, golden planks. The council table in every one of the nine valleys was made of this wood.',
    'A clear gold essence that stands a little higher in the middle than at the edges, like a crown.',
    'It gives an old tool back its dignity. The handle shines, and the blade cuts as it did on its first day.',
    'An acorn with a crown on it. It stands for something small that’s going to be great.',
  ),
  // Dawnwood, flamewood
  notes(
    'The trunk is grey and cold at night. When the first sunlight touches it, the whole tree starts to glow from the inside.',
    'A wood that burns all the time and never burns down. Pick it up by the end that isn’t on fire.',
    'Light, warm planks. A floor that’s made of them turns pink for a few minutes at sunrise.',
    'An orange essence that’s brightest early in the morning.',
    'It gives you new strength when you’re tired. Woodcutters put it on their axes for the last hour of the day.',
    'A tree stump with a new shoot growing out of it. It stands for a second beginning.',
  ),
  // Firstwood, namewood
  notes(
    'The very first tree, or a cutting from it. It has a single ring, because it grew in the first year that there ever was.',
    'There are names in the bark. If you search for long enough, you can find the name of everyone you know, and your own.',
    'Every other kind of plank looks like a poor copy of this one.',
    'A golden essence that’s perfectly clear. You can read small print through the bottle.',
    'It makes an old tool work as well as it did on the day it was made.',
    'One short straight stroke. It’s the first mark that anybody ever carved.',
  ),
  // Worldwood, rootwood
  notes(
    'A tree as wide as a village. What you took for a forest turns out to be its lower branches.',
    'The roots of the World Tree reach down through all eight of the buried valleys. You only cut the ones that are dead already.',
    'A plank of it is so big that you have to saw it where it lies.',
    'A deep green essence. Look at it for a while, and you can see hills and rivers in it.',
    'Rub it on a beam, and that beam will hold up any weight you put on it.',
    'A whole tree, with roots, trunk and branches. By an old custom, carvers always add a small bird at the top.',
  ),
  // Truewood, oathwood
  notes(
    'Nobody can tell a lie while they’re touching this tree. People come up here to be married, and to settle arguments.',
    'A pale wood that people swear oaths on. The forty households of the mill swore on it that they would finish the ritual together.',
    'These planks are perfectly straight and perfectly flat. Joiners use them to measure all the others.',
    'A clear essence like a mirror. It shows your face exactly as it is.',
    'It tightens whatever has worked loose, from chair legs to axe heads.',
    'A single straight line. It’s much harder to carve than it looks, and masters use it to test their pupils.',
  ),
  // Morrowelm, starwood
  notes(
    'A tree from next year. There’s only a seedling here today, but at night you can see and fell the tree that it’s going to be.',
    'Wood that fell from the night sky. It’s pale pink, and it’s so light that you can carry a whole tree by yourself.',
    'Fresh planks that already have the marks of nails in them, from things that nobody has built yet.',
    'The bottle looks empty until you hold it. Then it gets warm, and a faint light appears.',
    'A pale oil that smells of early morning. It makes your tools feel quick and light, and your lamps burn very brightly.',
    'An open hand at the end of a long arm. It stands for giving something to the people who come after you.',
  ),
];
