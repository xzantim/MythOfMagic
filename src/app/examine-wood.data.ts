import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each kind of wood, and in everything that is made of it. */
export const WOOD_NOTES: PerTier<TierNotes> = [
  // Pine, birch
  notes(
    'Straight, sticky and easy to work. Half the valley is built of pine, and the other half is leaning on it.',
    'The bark peels off in sheets, and people have always written on it. You check every log now. Yesterday’s said “Gone to Mother’s, soup on the hob”.',
    'Cheap and knotty. A floor of it will creak for the rest of its life, usually when you’re trying to be quiet.',
    'Amber-coloured, with a smell of winter evenings. Let one drop fall on the stove, and you’re six years old again.',
    'It makes a saw run as if the wood didn’t mind. Your hands will stick to everything until Friday.',
    'A trunk and two branches. This is what the pines call themselves, and it’s as plain as they are.',
  ),
  // Oak, hazel
  notes(
    'An oak grows for three hundred years, lives for three hundred and takes three hundred to die. You asked this one how far along it was. It’s still thinking about the question.',
    'A forked hazel twig dips towards water. Lately it dips wherever you hold it, as though something under the ground were calling.',
    'A door made of this will outlast its house. In some of the buried valleys the doors are all that’s left, standing upright in the earth.',
    'Brown and very slow. It took half a day to drip into the bottle, and it takes nearly as long to drip out.',
    'It makes you feel as solid as the tree. A bullock walked into you in the lane, and it was the bullock that had to sit down.',
    'A broad trunk on a deep root. The first makers cut it into their doorsteps, and you can still find it there when the house has gone.',
  ),
  // Willow, ash
  notes(
    'Willows grow wherever somebody has had a good cry, or so your gran said. They do grow thickest along the road out of the buried crossroads.',
    'The best wood for the handle of a hammer, a spade or an oar. It gives slightly, just when your wrist would otherwise have broken.',
    'It bends as far as you like without complaining. Boats are made of it, and so are cradles.',
    'A thin green essence that weeps through the glass. However well you cork it, the shelf is wet by morning.',
    'Rub it on a stiff joint, a rusty hinge or an old grudge, and leave it overnight.',
    'All of its strokes lean to one side. If you set the stone up straight, it will be leaning again by morning.',
  ),
  // Teak, cedar
  notes(
    'Teak came up the river as the timbers of a ship, a very long time ago, and took root where it landed. After a storm these trees still smell of salt.',
    'Moths can’t abide the smell. In the turf house you found a cedar chest with a wedding dress in it. It was as good as new, and nobody had ever worn it.',
    'Water runs straight off it. So does soup, as you found out when you made a bowl.',
    'The essence rocks gently from side to side, as if the bottle were at sea.',
    'It keeps the rain out of anything. You oiled your boots with it, and now the puddles go round you.',
    'A hull and a mast. Sailors have it tattooed on their arms for luck, and are often surprised to hear it only means “tree”.',
  ),
  // Maple, walnut
  notes(
    'In autumn a maple turns red one leaf at a time, from the top down, and it always finishes on the same evening. The village holds a feast that night.',
    'A dark, handsome wood that takes a fine polish. The nuts look like little wrinkled brains, and the squirrels won’t say what they do with them.',
    'There’s a ripple in the grain that moves when you walk past. You sanded it for a week, and it’s still moving.',
    'Sweet, golden, and stickier than any essence ought to be. Your wisp got one foot stuck in it.',
    'Good for polishing wood, and even better on pancakes.',
    'A hand with the fingers spread, like a maple leaf. If you lay your own hand over it, it always fits.',
  ),
  // Mahogany, ebony
  notes(
    'Every judge, mayor and undertaker in the valley sits behind a slab of this. People lower their voices near the living tree as well.',
    'This wood is so heavy that it sinks. A boy threw a stick of it into the river for his dog, and the dog has never forgiven him.',
    'You only polished it once. Now it polishes itself, in the small hours, and you can hear it from your bed.',
    'It’s so dark that it looks like a hole in the shelf, until you tip the bottle and it moves.',
    'Rub it into any old table, and people will ask you which great house it came from.',
    'A heavy rune on a broad foot. Contracts used to begin with it, and nobody dared to break them.',
  ),
  // Yew, ironwood
  notes(
    'Nobody plants a yew. They stand among the graves, and they’re always older than the graves are. This one has grown round a stone with a name on it, and holds it the way you’d hold a cup.',
    'You broke two axes on this tree. The third went through, on the day you thought to ask first.',
    'It makes the best bows. It remembers being bent, and will go back to that shape for you as often as you like.',
    'A poison, and a strong one. You keep it on the high shelf and drew a skull on the bottle. The skull has started to smile.',
    'One drop will keep an edge keen for a year. Wash your hands afterwards. Then wash them again.',
    'Cut from the top down, this rune means “the end”. Cut from the bottom up, it means “still here”.',
  ),
  // Magic, spiritwood
  notes(
    'A tree that hums, throws sparks and is sometimes on the other side of the path. The scholars argued for years about what to call it, and in the end they were too tired to be clever.',
    'Somebody lives in this tree. You knock before you start and wait a while, until you hear them shuffle over to the other side.',
    'You stack the boards flat at night, and in the morning they’re leaning against the window, looking out.',
    'Blue sparks in a jar. They’re always on the side you aren’t looking at.',
    'Your tools begin to move a moment before you pick them up. That’s wonderful in a saw, and terrifying in an axe.',
    'If you carve this rune wrongly, it corrects itself. You’ve learned a lot from it.',
  ),
  // Ironbark, alder
  notes(
    'A company of soldiers camped in this wood and leaned their shields against the trees. They never came back for them. The bark has grown in the shape of shields ever since.',
    'The wood is white until you cut it. Then it turns red while you watch, and people used to believe it was bleeding. You say sorry to it now, just in case.',
    'It took two saws and a chisel to cut one plank. A door made of it will stop a battering ram, or a visiting aunt.',
    'It’s as thick as molten lead, and it clinks when you pour it.',
    'It gives anything a skin as hard as armour. You’ve done the cart, the bucket and, by accident, your left thumb.',
    'A shield with a face behind it. It’s cut on the inside of a gate, where only the people it protects will ever see it.',
  ),
  // Redwood, bloodwood
  notes(
    'You can’t see the top. A family of crows lives halfway up and believes this is where the tree ends.',
    'It’s said to grow only on old battlefields. You asked the tree, and it told you a dyer lived here once, and she was a lovely woman.',
    'One tree was enough for a whole barn. You’re still using the offcuts as beds.',
    'The drop is taller than the bottle it’s in. You can’t explain it, and measuring didn’t help.',
    'Rub some on your boots before you climb anything. You won’t be any safer, but you’ll stop minding the drop.',
    'One tall stroke that runs straight off the top of the stone. It carries on at the bottom of the next one.',
  ),
  // Blackthorn, moonwood
  notes(
    'It flowers in the coldest week of spring, white on bare black wood. Hedge-witches made their sticks from it, and nobody ever stole a hedge-witch’s stick.',
    'It grows a ring for every month, wide or narrow, like the moon. There’s one long dark gap, about eleven hundred years in.',
    'It draws blood from every carpenter who works with it, but only once. After that you’re friends.',
    'A purple so dark that it looks black, until the lamplight catches it and it looks angry.',
    'It keeps off curses, cattle and people with something to sell.',
    'Five thorns on a stick. From left to right it reads as a warning, and from right to left as an apology.',
  ),
  // Elder, ghostwood
  notes(
    'You must ask the Old Lady of the tree before you cut one down. The first time you did, an old lady stepped out from behind it and said “Go on, then”, and you both jumped.',
    'By day there’s nothing here but an empty clearing. At night, by lamplight, there are trees, and you have to fell them before the sun comes up.',
    'Put your ear to a board and you can hear it breathing. Nobody who lives in a house of elder has ever felt alone in it.',
    'It rises a little in the bottle whenever you come into the room, as people used to stand up for their elders.',
    'For burns, bruises and bad manners. It was your gran’s recipe. She always said the tree had given it to her.',
    'A bent back and a stick. It’s the only rune you’re meant to carve sitting down.',
  ),
  // Rowan, whitebeam
  notes(
    'Plant a rowan by the door, and nothing wicked can cross the step. The Unwriter used to stop just short of yours. The other day it walked straight in, and neither of you said a word about it.',
    'The leaves turn over before rain, and the whole hillside goes white. In the wood around the weavers’ hall there was one summer when they never turned at all.',
    'By custom, the first three things you make from it are a cradle, a door and a spoon. So far you’ve made the spoon.',
    'A red spark hangs in it, and swings round to face whoever comes in. Once it knows them, it settles.',
    'Rub some on the door frame to keep bad dreams out. The good ones know to knock.',
    'A branch with a line across it. Grandmothers draw it in flour on the backs of children’s coats, to bring them safely home.',
  ),
  // Hawthorn, juniper
  notes(
    'A hawthorn that stands alone in a field is a door, and farmers plough round it. You looked behind yours, and saw a second field, with another farmer ploughing round the other side.',
    'People burn it to clear the air after a death, or a long winter. You’ve put a bundle aside. It has been a very long winter.',
    'It makes good, straight planks for almost anything, but never for a coffin. By morning, the nails have always come out again.',
    'White at the top and red at the bottom, like the tree in flower and in fruit. Don’t shake it. It has thorns.',
    'It opens whatever is stuck: jars, drawers, and once a conversation with your brother.',
    'Two posts with a gap between them. When you held it up to your eye, there was a different sky on the other side.',
  ),
  // Mythwood, runewood
  notes(
    'It has a ring for every time anyone began a story with “Once”. The widest of them comes from one wet winter, and one grandfather who couldn’t be stopped.',
    'The grain grows in the shape of letters. Joiners used to hunt for logs that spelled something useful, and the beam over the inn door still says “MIND YOUR HEAD”.',
    'It’s warm to the touch, and it listens. If you tell it a story while you plane it, it comes out smoother.',
    'You held it up to the lamp and saw a small golden forest. In the forest was a small golden person, holding a bottle up to a lamp.',
    'For a day, everything you make looks as if it came out of a legend: a little worn, and slightly too good to be true.',
    'A tree with its roots drawn as carefully as its branches. You can turn it upside down, and it’s still a tree.',
  ),
  // Inkwood, quillwood
  notes(
    'It bleeds black, and the drips fall into words. This one was halfway through a will, so you waited until it had signed.',
    'Every twig ends in a nib. In a high wind the whole wood writes on the air as fast as it can, and you can hear the scratching from the valley.',
    'It’s used for the covers of books. If you leave two of them face to face overnight, they borrow each other’s best lines.',
    'A black essence that runs uphill, if there’s a blank page at the top.',
    'Oil a pen with it and it will never blot. It will drag, though, whenever you’re about to write something that isn’t true.',
    'A pen. You were holding the chisel when it appeared, but you wouldn’t swear that you carved it.',
  ),
  // Bristlecone, lorewood
  notes(
    'This tree is four thousand years old, and nearly all of it is dead. One strip of bark still climbs to one green branch. It watched all eight makers go by, and says every one of them was in a hurry.',
    'Knock on it and it answers a question. It’s never the one you asked, but within a month you’ll be glad you wrote it down.',
    'The grain twists so tightly that you followed it with one finger and lost your place for an hour.',
    'There’s very little of it, and it took all day. It’s older than the valley, and you feel you ought to stand up when you pour it.',
    'It makes things last. You put some on a candle, and now you can’t put it out.',
    'It looks nearly worn away, as though thousands of hands had touched it. You carved it this morning.',
  ),
  // Wychelm, mistwood
  notes(
    'In the fifth valley, all the elms died in a single summer. These grew from their seed. It’s polite to stand up straight beneath them.',
    'You can only find it in fog, and you have to be lost.',
    'It never rots, even under water, so the weavers used it for the pipes of their cistern. The pipes never failed. The rain did.',
    'A dull, brownish essence that everyone takes for spoiled. It’s only grieving. Stand it by a window and it slowly clears.',
    'For mending what has already been mended once. The join comes out stronger than the wood on either side.',
    'Two strokes that nearly touch. An elm would tell you that the gap is the important part.',
  ),
  // Driftwood, fogwood
  notes(
    'It washes up at the foot of the hill, on dry grass, with the salt still wet on it. You’ve looked for the sea from every side and never found it.',
    'Grey, soft at the edges, and never quite where you stacked it. You’ve chalked a line round the pile to prove it isn’t you.',
    'This wood has been a ship, a shelf, a gate and then a ship again. It doesn’t much mind what you make of it next.',
    'There’s a tide in the bottle. It’s high at about ten past four.',
    'For a day you won’t mind where you end up. Tell somebody where you’re supposed to be before you try it.',
    'A line that wanders in at one side and out at the other. Perrin Holloway cut it into the back of every signpost she made.',
  ),
  // Veilwood, shroudwood
  notes(
    'You walk round the tree to see the back, and there isn’t one. There’s only the front again, with a different bird on it.',
    'Every village near the barrow grew a few of these, for coffins, and hoped not to need them. When a child was ill the branches reached towards the house, and the parents cut them back.',
    'Build a wall of it, and you can hear a conversation from the room behind, as it was years ago.',
    'It’s in the bottle. It’s also slightly behind the bottle, where your fingers can’t reach it.',
    'Wipe it on a window and look out. It’s your own street, on some day long ago, and all your neighbours are young.',
    'It has to be cut on both sides of the stone at once, or it won’t work. The two halves never quite line up.',
  ),
  // Everwood, sunwood
  notes(
    'You cut it down, and it’s still standing there. By now you have a barn full of the same tree. It says it doesn’t mind.',
    'Burn it, and it gives back the warmth of the summer it grew in. This log remembers a good year, before the river slowed. You can hear haymaking in the grate.',
    'However much you saw off, the plank stays the same length. You’ve stopped trying to make it fit.',
    'You poured half of it out, and the bottle is still full. You’ve moved it away from the good tablecloth.',
    'Whatever you oil with it stays exactly as it is now, permanently. Do your cleaning first.',
    'A loop with no beginning. You carved your way round it four times before you noticed you could stop.',
  ),
  // Crownoak, goldbough
  notes(
    'Kings were crowned beneath it. Each time, the tree dropped an acorn on the new king’s head, and you could tell the good ones, because they laughed.',
    'The poems say a branch of it will take you to the land of the dead and back. You hold on to it tightly, and think about the word “back”.',
    'Whatever shape of table you make from it, there’s no place at the head. Everyone who sits down is equal.',
    'It stands up tall in the glass, like an uncle about to make a speech. You’ve started saying good morning to it.',
    'When you speak, the whole room goes quiet. You’d only wanted the salt.',
    'An acorn wearing a crown. Drawn in a hurry, it looks more like a small child in a big hat.',
  ),
  // Dawnwood, flamewood
  notes(
    'The tree stands cold and grey all night. Then the first light touches it and goes on going in, and by breakfast it’s too bright to look at.',
    'It has been burning since before you were born, and it has never burned down. You carry the logs by the end that isn’t alight.',
    'You laid a new floor with it. At six every morning, the whole workshop blushes.',
    'Pink, like the first light on the ridge, and a little brighter every time you look.',
    'It gives you a second wind, just when the first has run out. The woodcutters save theirs for the walk home.',
    'A tree stump with one new shoot. It’s carved for people who are starting again, and you’ve cut a good many for yourself.',
  ),
  // Firstwood, namewood
  notes(
    'It has a single ring, because there was only ever one year before it. When you lay your hand on the bark, you can feel how surprised it is to be a tree.',
    'The initials of every couple who ever lived are carved into it already. You found your own. You aren’t telling anyone whose were next to them.',
    'Every other plank in the workshop looks like a sketch of this one. You’ve measured it four times and still can’t bring yourself to cut it.',
    'The clearest thing you’ve ever seen. Colours hadn’t been settled when this tree grew, so it borrows the colour of your shirt.',
    'You do everything as if it were the first time. The delight is worth it, but the carpentry is dreadful.',
    'One mark, straight down. Somebody made it in the dark with a burnt stick, to see whether it would stay.',
  ),
  // Worldwood, rootwood
  notes(
    'You walked through the forest for an hour before you saw it was all one branch, and you hadn’t reached the trunk yet.',
    'Its roots go down through all eight buried valleys. If you lay your hand on them, you can feel the sleepers’ hearts. You sawed very, very gently.',
    'A single plank, big enough to build a village on. There’s smoke coming from a knot at the far end, so you’ve sawn round it.',
    'When you look into the bottle, the glass seems very far away, and curved, like a horizon.',
    'Rub it on a beam and the beam will never break. Rub it on your shoulders, and you find out how much other people are carrying.',
    'Roots, a trunk, branches and a small bird. The bird isn’t part of the rune, but every carver who ever lived has put it in.',
  ),
  // Truewood, oathwood
  notes(
    'Nobody can tell a lie with their back against it. The village comes up here for weddings, and to settle who broke the window.',
    'All forty households of the mill laid their hands on this log and swore to finish what they’d begun. The forty handprints are still there.',
    'Perfectly flat and perfectly square. Now you can see that everything else in the workshop is crooked.',
    'It reflects your face exactly as it is. There’s a light behind it these days, and you weren’t holding a lamp.',
    'It tightens whatever has worked loose: chair legs, ladders, promises.',
    'A line, as straight as you can make it. How straight that turns out to be is what the rune says about you.',
  ),
  // Morrowelm, starwood
  notes(
    'You’re cutting down next year’s tree. There’s hardly a stump yet, only a patch of earth and an acorn, and you leave a coin there to say sorry.',
    'It fell from the sky a long time ago, and part of it is still falling. At night the logs settle in the shed with a sound like distant applause.',
    'Somebody has already marked it in pencil, with a cross where the nail should go. You haven’t decided what to make of it yet, but they seem to know.',
    'The bottle looks empty, but it’s warm, like a chair somebody is just about to sit in.',
    'Whatever you mend with it stays mended. One day somebody will turn it over, and wonder who you were.',
    'An open hand at the end of a long arm. You used to think it was reaching for something. Now you see it’s passing something on.',
  ),
];
