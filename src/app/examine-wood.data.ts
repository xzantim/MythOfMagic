import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each kind of wood, and in everything that is made of it. */
export const WOOD_NOTES: PerTier<TierNotes> = [
  // Pine, birch
  notes(
    'It’s straight, sticky and glad to be of use. Half the valley is built of pine and the other half is leaning on it.',
    'The bark peels off in sheets, and people have always written on it. You check every log now. Yesterday’s said “gone to Mother’s, soup on the hob”.',
    'It’s knotty and cheap. It’ll creak for the rest of its life, to let you know it’s there.',
    'It’s amber-coloured and it smells of winter. One drop on the stove and you’re six years old.',
    'It makes a saw run as if the wood didn’t mind. Your hands stick to everything until Friday.',
    'A trunk and two branches. It’s the letter that pine calls itself by, and it’s a very plain name.',
  ),
  // Oak, hazel
  notes(
    'An oak takes three hundred years to grow, three hundred to live and three hundred to die. You’ve asked this one where it’s got to. It’s still thinking about the question.',
    'Cut a forked twig and it dips towards water. Lately it dips everywhere, as though something down there were calling it.',
    'A door of this will outlast the house. In some of the old valleys the doors are all that’s left, standing in the grass.',
    'It took half a day to drip and it won’t be hurried out of the bottle, either.',
    'You feel solid. Somebody walked into you in the lane and had to sit down.',
    'Cut it deep, for it’ll be there a while. The first makers signed their thresholds with it.',
  ),
  // Willow, ash
  notes(
    'Willows grow where someone has had a good cry, or so your gran said. It’s true that they’re thickest along the path away from the crossroads.',
    'You’d want it for a handle: hammer, spade or oar. It has a way of giving slightly at the moment you’d otherwise have broken your wrist.',
    'It bends and doesn’t mind. Boats are made of it, and so are the better sort of excuses.',
    'It runs down the outside of whatever you keep it in.',
    'Rub it on a stiff joint, a hinge or a grudge.',
    'All the strokes lean. If you set it straight it’ll have leaned again by the morning.',
  ),
  // Teak, cedar
  notes(
    'It came up the river as ships’ timbers, a very long time ago, and took root. After a storm the whole stand smells of salt, two hundred miles from the sea.',
    'Moths can’t abide it. There’s a cedar chest in the turf house, with a wedding dress inside that nobody has worn.',
    'Water runs off it. So does soup, as you found out when you made the bowl.',
    'It rocks very slightly, whether or not you’ve touched it.',
    'It keeps the rain out of anything. You oiled your boots, and now the puddles go round you.',
    'A hull and a mast. Sailors have it tattooed on them, and are often surprised to hear what it says, which is “tree”.',
  ),
  // Maple, walnut
  notes(
    'When it turns red in autumn it goes one leaf at a time, from the top, and it always finishes on the same evening. The village has a party.',
    'It’s dark and handsome and it knows it. The nuts have wrinkled little brains in them, and you’ve never liked to ask.',
    'There’s a ripple in the grain that moves when you walk past. You sanded it for a week and it’s still going.',
    'It’s sweet, and stickier than it ought to be. The wisp got a foot stuck.',
    'It’s good on wood and better on pancakes. You’ve stopped being ashamed of that.',
    'It’s a hand with the fingers spread. You’d swear it’s a slightly different size from yours, each time.',
  ),
  // Mahogany, ebony
  notes(
    'Every judge, mayor and undertaker in the valley sits behind a slab of this. You’ve noticed that people lower their voices near the tree as well.',
    'It sinks. A lad threw a stick of it for his dog, and the dog came back with a very long face.',
    'You polished it once, and now it polishes itself, in the small hours. You can hear it.',
    'It’s so dark that it looks like a hole until you tip it.',
    'Rub it in and any old table looks as though someone important had died and left it to you.',
    'It’s a heavy letter with a broad foot. Contracts used to open with it, and thieves used to stop at it.',
  ),
  // Yew, ironwood
  notes(
    'Nobody plants a yew. They’re just there, by the graves, and always older than the graves. This one has grown round a stone with a name on it, and holds it the way you’d hold a cup.',
    'You broke two axes on it, and it hasn’t mentioned it. The third got through on a day when you asked first.',
    'It makes the best bows. It remembers being bent, and it’ll go back there for you as often as you like.',
    'It’s poison to look at and worse to sniff. You keep it on the high shelf with a skull drawn on it, and the skull is smiling.',
    'One drop on an edge and it stays keen for a year. Wash your hands. Then wash them again.',
    'It means “end” if it’s cut going down, and “still here” if it’s cut going up.',
  ),
  // Magic, spiritwood
  notes(
    'There was some argument about what to call a tree that gives off sparks, and hums, and is sometimes on the other side of the path. In the end everybody was tired.',
    'There’s somebody in there. You knock before you start, and you wait, and there’s generally a sort of shuffling over.',
    'You leave the boards stacked flat overnight and find them in the morning leaning up against the window, looking out.',
    'It’s blue one minute and round the back of the jar the next.',
    'Your tools begin a moment before you’ve picked them up. It’s wonderful for sawing, and terrible for hammers.',
    'It rewrites itself if you misspell it. You’ve learned a lot that way.',
  ),
  // Ironbark, alder
  notes(
    'A company of soldiers camped in this wood and leaned their shields on the trees. Nobody came back for the shields. The bark has had a boss and a rim to it ever since.',
    'It’s white until you cut it, and then it goes red as you watch. People used to believe it bled. You’ve started saying sorry, just in case.',
    'Two saws and a chisel, for one plank. Hang it up as a door and the wind goes to another house.',
    'It clinks.',
    'It gives anything a skin like a boiled nut. You did the cart, the bucket and, by accident, your left thumb.',
    'A shield with a face behind it. It’s cut on the inside of gates, where only the people being kept safe will see it.',
  ),
  // Redwood, bloodwood
  notes(
    'You can’t see the top. A family of crows lives halfway up, and believes that’s where trees end. You’ve never had the heart.',
    'It’s said to grow on battlefields. You asked the wood itself, and it says no, there was a dyer’s shop here, and she was a lovely woman.',
    'One tree, one barn. You’ve got the offcuts under your bed and in your neighbour’s bed.',
    'It’s taller than the bottle. You don’t know how else to put it.',
    'Take a good breath of this before climbing anything. You won’t be any safer, but the view will seem worth it.',
    'One tall stroke, right up off the edge of the stone. The top of it is on the next one.',
  ),
  // Blackthorn, moonwood
  notes(
    'It flowers in the coldest week of spring, on bare black wood, to spite everybody. Hedge-witches carried a stick of it, and nobody ever stole a hedge-witch’s stick.',
    'It grows a ring a month. The rings get wider and narrower as the moon does, except for one long dark gap about eleven hundred years down.',
    'It draws blood from every carpenter who works it, just the once. After that you’re friends.',
    'It’s so dark a purple that it looks black, until it catches the lamp and looks angry.',
    'It keeps off curses, cattle and salesmen.',
    'Five thorns on a stick. Read from left to right it’s a warning, and from the other side it’s an apology.',
  ),
  // Elder, ghostwood
  notes(
    'You have to ask the Old Lady before you cut one. You always ask. The first time, you asked a tree, and an old lady behind it said “Go on, then”, and you both jumped.',
    'By day it’s an empty clearing. You go at night with a lamp and a very quiet axe, and in the morning you’ve a stack of something that casts a shadow and isn’t otherwise there.',
    'Put your ear to a board and there’s breathing. A house built of this has never once been burgled, or lonely.',
    'It gets up when you come in. Not far. It’s only being polite.',
    'It’s for burns, bruises and bad manners. It was your gran’s recipe, although now that you think of it, she said it was hers from the tree.',
    'A bent back and a stick. It’s the only rune that you’re meant to carve sitting down.',
  ),
  // Rowan, whitebeam
  notes(
    'Plant a rowan by the door and nothing wicked will cross the step. The Unwriter used to stop just short of yours. The other day it ducked under without noticing.',
    'The leaves turn over before rain and the whole hillside goes white. The weavers’ hall stands in a wood of it, and there are long years when it never turned at all.',
    'A cradle, a door and a spoon are the three things to make from it. You’ve done a spoon.',
    'It has a red spark in it that swings about to face whoever comes in, and then settles.',
    'A dab on the lintel keeps bad dreams out. The good ones have to wipe their feet.',
    'A branch with a cross-stroke. Grandmothers draw it in flour on the backs of children’s coats.',
  ),
  // Hawthorn, juniper
  notes(
    'A lone hawthorn in a field is a door, and farmers plough round it. You looked behind yours. There’s a second field there, with somebody ploughing round the other side.',
    'They burn it to clear the air after a death or a long winter. You’ve been keeping a bundle by. It’s been a very long winter.',
    'It won’t warp or split, and it won’t be made into a coffin. The nails come out again overnight.',
    'White at the top, red at the bottom, and prickly when shaken.',
    'It opens stuck things: jars, drawers, a conversation with your brother.',
    'Two posts and a gap. You held it up to one eye and there was a different ceiling.',
  ),
  // Mythwood, runewood
  notes(
    'There’s a ring for every time anyone began a story with “Once”. You found a very wide one, and counted back. It was a wet winter with nothing to do, and one grandfather who wouldn’t be stopped.',
    'The grain comes ready-lettered. Joiners used to hunt for logs that spelled something useful. There’s one over the inn that just says “MIND”.',
    'It’s warm, and it’s listening. Tell it something while you plane and it comes up smoother.',
    'You held it up to the lamp and saw a small gold forest, with a small gold person in it, holding something up to a lamp.',
    'Everything you make that day comes out the way it goes in the telling: well worn, and a bit too good to be true.',
    'A tree with its roots drawn as carefully as its branches. You could turn it either way up and it would still be growing.',
  ),
  // Inkwood, quillwood
  notes(
    'It bleeds black, and the drips make letters. This one was halfway through a will. You waited until it had got to the signature.',
    'Each twig ends in a nib. In a high wind the whole wood is writing, on nothing, as fast as it can, and you can hear all the full stops.',
    'You use it for the covers of books. If you leave two of them face to face they start to agree with each other.',
    'It runs uphill, if there’s a page there.',
    'Oil a pen with it and it won’t blot. It will tell you, by dragging a little, when you’re about to write something that isn’t so.',
    'It’s a pen, drawn by itself. You were holding the chisel, but you wouldn’t say you were in charge.',
  ),
  // Bristlecone, lorewood
  notes(
    'It’s mostly dead, and has been for four thousand years. One strip of bark goes up the side with one green branch at the end of it. It saw all eight of them go by, and it says they were all in a hurry.',
    'Tap it and it answers a question. It’s never the one you asked, but you write it down, and within the month you’ve needed it.',
    'It’s so hard and twisted that you followed the grain with your finger and ended up behind yourself.',
    'There’s a very small amount, and it took all day. You feel you ought to stand up when you pour it.',
    'It makes things last. You put some on a candle, and now you’re not sure how to put it out.',
    'It’s worn nearly smooth, even though you only cut it this morning.',
  ),
  // Wychelm, mistwood
  notes(
    'All the elms died in the fifth valley, in one summer. The seed blew over, or under. You’re told you should stand up straight beneath them, because they’ve been through a lot.',
    'You can only find it in fog. It helps to have got lost on purpose.',
    'It holds water for ever and never rots. They made the pipes of it, for the cistern. The pipes were perfect. It was the rain that failed.',
    'You’d think it had gone off, but it’s only grieving. Leave it near a window.',
    'It’s for mending what has already been mended. The join comes out stronger than either side.',
    'It’s two strokes that nearly touch. An elm would tell you that the gap is the point.',
  ),
  // Driftwood, fogwood
  notes(
    'It washes up at the foot of the hill, on grass, with the tide marks still wet. You’ve looked for the sea from every side. The wood is quite certain about it.',
    'It’s grey, soft at the edges and never quite where you stacked it. You’ve chalked the floor around the pile, so you know it’s not you.',
    'It has been a ship, a shelf, a gate, a ship again and now it’s this. It’s in no hurry to hear what’s next.',
    'It has a tide. It’s high at about ten past four.',
    'You find you don’t mind where you end up. Tell somebody where you’re supposed to be before you try it.',
    'A line that wanders in at one side and out at the other. Perrin Holloway cut it into the back of every signpost she made.',
  ),
  // Veilwood, shroudwood
  notes(
    'You walk round it and there’s no far side. There’s the front, and then the front again, with a different bird on it.',
    'Every village by the barrow kept a stand of it, and hoped not to need it. The trees lean in when there’s a child ill, and they’re always trimmed back by the parents.',
    'Build a wall of it and you can hear the next room’s conversation, from a few years ago.',
    'It’s in the bottle, and it’s also slightly behind the bottle.',
    'Wipe it on a window and look out. That’s your street. Those are your neighbours, only young.',
    'Cut it on both sides of the stone or it won’t work. The two halves never do quite line up.',
  ),
  // Everwood, sunwood
  notes(
    'You cut it down, and it’s there. You’ve a whole barn full of the same tree. It says it doesn’t mind, and that it was never really about the trunk.',
    'It gives back a summer’s warmth when you burn it. This lot was laid down in a good year, before the river slowed. You can hear haymaking in the grate.',
    'It hasn’t any end grain. You sawed and sawed.',
    'You poured half of it out. It’s still full. You’ve moved it off the good tablecloth.',
    'Things you’ve oiled stay the way they are now, so do your tidying first.',
    'A loop that goes back into itself. You carved round it four times before you noticed that you could stop.',
  ),
  // Crownoak, goldbough
  notes(
    'Kings were made under it, and it’s seen what they were like afterwards. It drops an acorn on each one’s head. The good ones laughed.',
    'It’s your ticket to the land of the dead and back, according to the poems. You hold on to it very tightly and think about the word “back”.',
    'A table of this has no head, whichever shape you cut it. Everybody ends up level.',
    'It stands up in the glass. You’ve caught yourself saying “good morning” to it before anyone else.',
    'You speak, and the room goes quiet. You’d only wanted somebody to pass the salt.',
    'An acorn with a crown on. Drawn quickly, it’s somebody small in a big hat.',
  ),
  // Dawnwood, flamewood
  notes(
    'It’s cold and grey all night, and then the light gets to it and goes on going in. By breakfast you can’t look at it. The sap is rising at the same speed as the sun.',
    'It’s been on fire since before you were born. It’s very good about it. You carry the logs by the end that’s only thinking about it.',
    'You floored the workshop with it. At six every morning the whole room blushes.',
    'It’s pink, and brighter than it was when you began this sentence.',
    'It gives you a second wind, and then the wind has some left over and does the washing.',
    'A stump with one new shoot. It’s carved for people who are starting again, and you’ve had to do a good many for yourself.',
  ),
  // Firstwood, namewood
  notes(
    'It has one ring. There was nothing for it to grow away from yet. When you put your hand on it, you can feel it being surprised by its own bark.',
    'Everyone’s initials are carved in it already, inside a heart, with someone else’s. You found yours. You’re not going to tell anyone who the other one was.',
    'It’s the plank that all the other planks are like.',
    'It’s the clearest thing you’ve ever seen, and it hasn’t decided on a colour. It looked at your shirt for a while and tried that.',
    'You do everything as if for the first time. The delight is worth it. The joinery is dreadful.',
    'One mark, straight down. Someone was in the dark with a burnt stick, and wanted to see whether it would stay.',
  ),
  // Worldwood, rootwood
  notes(
    'You were walking through the forest, and then along a branch, and then you understood that you hadn’t yet got to the trunk.',
    'It goes to the bottom of the eight valleys and has got its toes in each. You can feel sleepers’ heartbeats through it. You sawed very, very softly.',
    'It’s one plank. You could put a village on it, and there’s a knot at one end that already has.',
    'You can see the bottle’s curve from inside it, like a horizon.',
    'Rub it on a beam and the beam holds. Rub it on your shoulders and you see what’s been resting on somebody else’s.',
    'Roots, trunk, branches and a small bird. The bird isn’t part of the letter, but it’s in every copy that anyone has ever found.',
  ),
  // Truewood, oathwood
  notes(
    'You can’t tell a lie with your back against it. The village comes up here for weddings, and to settle who broke the window.',
    'They swore on it at the mill, all forty households, with their hands flat on the log. It’s kept the forty handprints. It isn’t angry. It’s just kept them.',
    'It’s flat and it’s square. Everything else in the workshop has turned out to be crooked.',
    'You look at it, and see yourself looking at it, exactly as tired as you are.',
    'It’s for anything that has worked loose: chair legs, ladders, promises.',
    'A line as straight as you can make it. How straight that is, is what the letter says.',
  ),
  // Morrowelm, starwood
  notes(
    'You’re cutting next year’s wood. The stump is only an acorn’s worth of ground with a feather on it. You’ve left a coin there for whoever it was going to belong to.',
    'It fell, a long time ago, and it’s still a little bit falling. The logs settle in the shed at night with a noise like far-off applause.',
    'There’s a pencil line on it already, and a cross where the nail goes. It’s a cradle, or a boat. You’ll see.',
    'It isn’t quite here yet. The bottle’s warm, though, as a chair is when somebody’s just about to sit in it.',
    'Whatever you mend with it stays mended, and one day someone will turn it over and wonder who you were.',
    'It’s an open hand at the end of a long arm. You always took it for somebody reaching for something. You see now that they’re passing it on.',
  ),
];
