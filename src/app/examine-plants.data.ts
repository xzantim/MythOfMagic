import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each plant, and in everything that is made of it. */
export const PLANT_NOTES: PerTier<TierNotes> = [
  // Herbs
  notes(
    'Green, bitter, and mostly dandelion. It’s the first thing that ever dripped mana for you, and it still grows right up to the kitchen door, as if it had an appointment.',
    'Small brown caps that come up overnight. Shepherds used to say each one marks the spot where somebody nodded off.',
    'Rough stuff, and it sheds. It’s good for sacks, aprons and the elbows of better cloth.',
    'One green drop, smelling of cut grass. It took a whole armful, and the armful is now grey dust.',
    'It tastes of lawn. You feel better straight away, perhaps from relief that it’s over.',
    'One upright and two short strokes: a stem with leaves. A child could draw it, and in every valley children do.',
  ),
  // Moonpetals
  notes(
    'It opens by moonlight and sulks by day. The old people plant it along paths, so that anyone walking home late has something to follow.',
    'They only ripen where dew has lain all night. Eat one at dawn and you’ll remember your dream until noon.',
    'It’s pale by day and paler at night. Brides used to ask for it, and burglars were advised not to.',
    'It won’t sit in a dark bottle. By morning it has climbed up the glass towards the window.',
    'It settles the nerves. The label says to take it at moonrise, and it won’t come out of the bottle any sooner.',
    'A curve, open on the left. On nights with no moon the stone is so dark that you have to find it by touch.',
  ),
  // Emberroot
  notes(
    'You can tell where it grows because the snow doesn’t settle there. The root stays warm for a week after you’ve pulled it. People once put them in children’s beds.',
    'Orange caps that glow through fog. Whole villages have gone out to rescue what they took for a lost lantern and come home with supper.',
    'It never quite cools. A blanket of this has kept more people alive than any doctor in the valley.',
    'It hisses when it touches the glass. You keep it on a tile, well away from the curtains.',
    'It goes down like a lit match. Miners swear by it, and on one occasion, at it.',
    'It reads as “fire”, or as “stay in bed”, depending on who’s cold.',
  ),
  // Frostferns
  notes(
    'Each frond is folded as neatly as a letter. It unfolds in the hard frosts, when everything else has given up, and it creaks while it does it.',
    'White berries on a bare bush. The birds leave them until midwinter, and then they come in turns. Nobody has ever seen them argue.',
    'It’s cool against the skin all summer. Fold it away damp, and it’ll crack along the creases.',
    'It grows ferns on the inside of its own bottle. You’ve been told that’s only frost. The leaves have veins.',
    'It numbs the tongue and clears the head. Don’t kiss anyone for an hour.',
    'Seven strokes, all from one point. Breathe on it and there are fourteen.',
  ),
  // Starblooms
  notes(
    'It flowers in patches that match the sky, a season late. In the next valley there’s a meadow with a constellation nobody can find any more.',
    'It only grows on the north side of things that have been left alone. It’s silver when it’s happy.',
    'Hold it up to a lamp and there are pinholes all through it. They aren’t in the weave. You’ve checked.',
    'Specks of light drift about in it. They’ve arranged themselves into something, and they wait for you to look away before they move.',
    'It’s like swallowing a clear night. Your ears ring faintly afterwards, very high up.',
    'Five points, and a dot for the star that isn’t there now. Whoever designed this letter had been keeping count.',
  ),
  // Wraithvines
  notes(
    'It grows on walls that have fallen down, and holds the shape of the wall. You have walked through a doorway made of nothing else, and wiped your feet.',
    'They come up in the shape of whatever is buried beneath. These ones were a dog, curled round. You picked from the edge.',
    'There’s hardly any weight to it. Wear it in a crowd and people make room without knowing why.',
    'It’s cold, and it leans towards the door whenever somebody leaves.',
    'It takes the ache out of old injuries, and out of a few old quarrels. The quarrels come back.',
    'A long line that crosses itself and carries on. You’ll find it over the doors of houses where somebody is missed.',
  ),
  // Dragonthorns
  notes(
    'There hasn’t been a dragon here in a thousand years. The thorns still grow in a ring, all pointing outwards, round whatever it was that they were guarding.',
    'They burst if you squeeze them, and what’s inside burns. The wrens eat nothing else. They’re very confident wrens.',
    'It turns a blade. It also turns needles, scissors and tailors.',
    'Dark red, and thick. If you set it down near gold it rolls an inch closer.',
    'Courage in a bottle. The drinker is as brave as ever by morning, and a good deal more sorry.',
    'Three hooks on a bar. It means “mine”, and nobody has yet carved a polite version.',
  ),
  // Suncrowns
  notes(
    'It turns to follow the sun, like many flowers do. After sunset it goes on turning, all the way round under the world, and is facing east again by dawn.',
    'Sweet, golden and full of bees. A lump of it will keep a traveller going for three days. It’ll keep the bees following for four.',
    'It holds the light of the day it was woven on. Yours was a Thursday, bright, with some cloud after lunch.',
    'You can read by it. You did, until two in the morning, and it had burned down no lower.',
    'It warms you from the ribs outwards. Your shadow is a little sharper for the rest of the day.',
    'A ring with nine rays. The carver has to do it in one breath, and hold the last of it until the ninth.',
  ),
  // Gloamroses
  notes(
    'The bush flowers for the few minutes between sunset and dark. Lovers used to meet by them, and more than one couple has blamed the rose for being late.',
    'They’re the exact colour of the sky when you first notice it’s getting late. They taste like having stayed out anyway.',
    'It changes colour as the light goes: rose, then grey, then a blue that hasn’t a name. Tailors charge for each.',
    'It’s brightest just before you put the lamp out.',
    'It buys you one more hour in an evening. Where the hour comes from has never been looked into.',
    'Half a circle on a line. It could be setting or rising, and the carver doesn’t have to say which.',
  ),
  // Voidorchids
  notes(
    'You don’t see the flower, only an orchid-shaped piece of night with leaves. Bees fly in. You counted, and the same number come out, though they seem older.',
    'They’re black on top and blacker underneath. You drop one down the well and wait for the splash. You’re still waiting.',
    'It has no folds or shadows, so it’s hard to tell which side you’re on. You’ve sewn a red thread into the front.',
    'The bottle weighs less with this in it than it did empty.',
    'It empties the mind completely. You’ve written your name and address on the label, for afterwards.',
    'An empty square. The runes on either side of it get slowly closer together.',
  ),
  // Lullwort
  notes(
    'It hums, too low to hear, and you feel it in your teeth. It has spread a great deal since the lamps began to dim. You pick it standing up, in a cold wind, for safety.',
    'They hang in pairs, like closed eyes. In a village by the river they hold a feast for them, and nobody has ever stayed awake for the end.',
    'Every cradle in the valley is lined with it. So is one chair in the workshop, and you try not to sit there.',
    'Drop it in water and the ripples stop.',
    'It gives a whole night’s sleep in a mouthful. You sell very little of it these days, since people are managing without.',
    'Two lids, shut. You carved it small, on purpose, and put it face down.',
  ),
  // Dreamthistles
  notes(
    'It twitches in its sleep. You’ve stopped trying to wake it. There were no thistles in any telling before yours, and you did once wish for something that would grow without being asked.',
    'Eat one and you’ll dream of a place you’ve never been. Two people who shared a bowl met there, and were married the next spring.',
    'You wake with creases on your cheek in the pattern of somewhere’s coastline.',
    'It keeps rearranging itself into things that you were just about to think of.',
    'You’ll dream all day with your eyes open. Don’t operate a sawmill.',
    'It’s never the same letter twice when you look back at it. The word it spells stays the same, though, and still works.',
  ),
  // Fablefern
  notes(
    'Under every frond there’s a row of spores, and under a good lens each spore is a very short story. Most of them are about ferns.',
    'You mustn’t pick one until you’ve answered it. The easy ones ask what has roots that nobody sees. The hard ones ask what you’re going to do about it.',
    'There’s always a fox in the weave somewhere. It’s been in a different corner each time you’ve looked.',
    'Pour it out and it begins “There was once a”, and then soaks into the table.',
    'It’s for lost voices. Take a spoonful and you’ll talk until suppertime, mostly in the third person.',
    'A leaf turning into a tongue. Bards used to have it cut on the inside of a ring.',
  ),
  // Omenvines
  notes(
    'It puts out a shoot in the direction that trouble will come from. Yours used to point all over the place. Lately every one of them points straight down.',
    'Someone saw nine of these in a ring on the morning the mill stopped. They had them for lunch.',
    'The pattern shows tomorrow’s weather, along the hem, for whoever thinks to look at their own feet.',
    'It darkens a few minutes before bad news. You’ve grown quite fond of being warned.',
    'You’ll know who’s at the door before they knock. By the end of the evening this has stopped being fun.',
    'An arrow with no feathers, so it can’t be told which end is coming.',
  ),
  // Mythblooms
  notes(
    'They grow where the Myth has been told aloud. There’s a thick patch by the market well, and one lonely flower in the middle of a moor, where somebody must have told it to themselves.',
    'Dozens of them share one root. Pull one up, and a mile away another falls over in the middle of a sentence.',
    'It’s what the people in the stories are always wearing. It turns out to be quite scratchy.',
    'Gold, and slow, and faintly familiar. It moves like something that’s been waiting for its cue.',
    'For an hour everything you do sounds as if it’s being told. You catch yourself pausing at doors.',
    'The first letter of “Once”. Every carver’s hand does it a little differently, and it’s always right.',
  ),
  // Inkblossoms
  notes(
    'The petals are blank when they open. By evening they’re covered in writing, and by morning the rain has had it. You’ve taken to getting up early with a notebook.',
    'Your fingers are blue for a week. The Unwriter won’t touch them, and moves its chair.',
    'It’s good paper for a shirt. Mind what you lean on, or you’ll find you’re wearing somebody’s shopping list.',
    'You dip a pen in it, and it finishes your sentence. It’s usually kinder than you were going to be.',
    'It’s for when you know the word and can’t get at it. It brings the word, and a few of its cousins.',
    'A blot with a tail. An apprentice’s mistake, they say, that turned out to mean “I’m still here”.',
  ),
  // Loreroots
  notes(
    'It goes down and down. You dug for a day and a half and came to a layer of ash, and it went through that, and then through a kitchen floor.',
    'It covers old books and very old people, if they sit still. It does neither of them any harm.',
    'Each thread is a separate story, and the cloth is what they have in common. It’s mostly weather.',
    'It has a layer for every valley. If you hold it level and breathe quietly, you can count eight.',
    'You remember things you never did. You had a beautiful recipe for eels, briefly, and hives to see to.',
    'A line going down, with smaller lines going down from that. You ran out of stone before you ran out of letter.',
  ),
  // Hushbells
  notes(
    'It’s shaped like a bell, and rings in reverse: all the sound in the clearing goes in. When the wind gets up you can watch the birds singing, and hear nothing at all.',
    'It muffles footsteps. There’s a carpet of it round the barrow, for a long way out, as though somebody once had to be let sleep.',
    'A curtain of this will keep out the noise of a market. It’ll keep in the noise of a family, too.',
    'When you take the cork out, the clock stops ticking. It’s still going. It’s just being considerate.',
    'You can hear one person think, across a crowded room. Choose the person carefully.',
    'A finger laid across a mouth. The chisel makes no noise on the last stroke.',
  ),
  // Driftbells
  notes(
    'There’s no stem. It hangs at about the height of your knee, and goes where the mist goes. To pick one you walk beside it for a while, and then ask.',
    'They let go of the ground when they’re ripe. In a still autumn there’s a whole crop of them, up among the rooks.',
    'You’ve hemmed it with lead shot. Before that, you spent an afternoon getting it down from the elm.',
    'It floats in the middle of the bottle, touching nothing.',
    'You’re lighter by about a stone until teatime. Stay off bridges, and keep hold of somebody.',
    'It’s carved a hair’s breadth above the surface. You couldn’t explain to anyone how you did that.',
  ),
  // Veilferns
  notes(
    'You can see through each frond to the same hillside with different people on it. They’re picking something. One of them has just looked up.',
    'They leave no stain and no taste, and an hour later you find you’ve said goodbye to somebody.',
    'It’s so thin that it has only one side. Worn over the face, it shows you the room as it was before you came in.',
    'You keep it by the window. Some mornings there’s breath on the glass, on the inside.',
    'The dead don’t speak to you. You just stop being in the way of hearing them.',
    'Two uprights with nothing between them. Put your finger through it and the finger goes cold.',
  ),
  // Haloroots
  notes(
    'Under the soil the roots glow in rings, one inside another. You counted. After that you sat down on the bank for a minute.',
    'It’s said to be what the gods eat. The texture is of cold porridge. You understand the gods better now.',
    'Whoever wears it looks as if they’ve just had wonderful news.',
    'It lights the whole workshop from the top shelf, and there’s a circle of clear floor beneath it where nothing casts a shadow.',
    'You’re patient with everybody for a day. People are starting to ask for it by the crate, for their relatives.',
    'A ring, and no more than that. It’s the oldest letter there is, and you’ve been drawing it since the kitchen table.',
  ),
  // Crowncups
  notes(
    'It holds one mouthful of rain. The old kings had to drink from it, kneeling, before anybody would put a crown on them. It’s hard to be grand on wet knees.',
    'It grows over thrones first. In the great hall at the ridge there are nine seats, all of them green, and very comfortable.',
    'It hangs so well that you stand up straighter. You caught yourself waving.',
    'It sits in the exact centre of whatever you pour it into.',
    'People do as you ask. You’ve found it’s best to ask for very little, and to say please.',
    'Three points over a cup. Turn it upside down, and it’s a beggar’s bowl under rain. The first carver must have known that.',
  ),
  // Dawnpetals
  notes(
    'It opens a moment before sunrise. You’ve been to check with a clock. The sun isn’t what it’s waiting for. If anything, it’s the other way round.',
    'They come up pink along the ridge while the valley’s still dark. The baker sets her ovens by them.',
    'You put it on in the dark, and by the last button you can see what you’re doing.',
    'It’s the colour of the inside of your eyelids when somebody opens the curtains.',
    'It gives you back the morning. If you’ve wasted that one as well, there’s a second dose.',
    'A line, and something coming over it. You always seem to finish this one just as it gets light.',
  ),
  // Wakeflowers
  notes(
    'It’s open day and night, and turns to watch you pass. It was here before the first morning, keeping its eyes open, in a field you’d crossed a thousand times.',
    'Nothing had been eaten yet when this grew. It tastes of being asked your opinion.',
    'You can’t sleep under it, and nothing can creep up on you. It’s used for the cloaks of people who sit up with the sick.',
    'It’s wide awake. You put it on the shelf facing the wall, and later it was facing you.',
    'You won’t need to sleep for a week. You will need to be forgiven by everyone you talked to at four in the morning.',
    'An open eye. It was cut into the first floor ever swept, by somebody on their knees in the dark.',
  ),
  // Worldsprigs
  notes(
    'A twig with nine leaves, and there’s weather in each of them. In the fourth leaf it’s raining. You tilt it, very gently, until it stops.',
    'Every one has a tiny country on top, with hedges. You eat round the edges, and apologise as you go.',
    'It weighs as much as a landscape and folds up as small as a handkerchief. The rivers go along the creases.',
    'You hold it up to your ear. There’s a market on.',
    'Your feet are very sure of the ground afterwards, and the ground seems just as sure of you.',
    'It takes nine strokes, and they have to meet. You think about the forty households at the mill, all breathing in at different times.',
  ),
  // Nameblooms
  notes(
    'Each flower opens with a name on it, and somewhere a child is given that name, and everyone agrees it suits her. You’re careful which ones you pick. You take the ones that say “Margaret”, since there are plenty.',
    'Say your own name while you’re eating one and you’ll hear how it sounds to the people who love you.',
    'It’s softer where your name would be sewn. There’s no label. It knows whose it is.',
    'You asked what it was, and it answered. You have to look away for a bit.',
    'For a day, no one forgets to thank you. You find you’d rather have gone on not noticing.',
    'It’s different for everyone who carves it. Yours has a small slip at the end, where you were interrupted.',
  ),
  // Morrowroses
  notes(
    'Today it’s a bud. It has been a bud every day you’ve looked. But the gardener who’ll be here after you has left a note under it, in your own handwriting, to say how lovely it was.',
    'Bruise it and it smells of bread that hasn’t been baked yet.',
    'It’s already worn at the elbows, in the places where somebody’s going to lean.',
    'It gets a little fuller overnight. You haven’t been adding any.',
    'It cures something you haven’t caught. You’ll be very glad, one day, on somebody else’s behalf.',
    'You haven’t finished carving it. There’s a stroke still to come, and you’ve left the chisel where a smaller hand can reach it.',
  ),
];
