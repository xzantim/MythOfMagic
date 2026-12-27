import { TierNotes, notes } from './examine-notes';
import { PerTier } from './game.data';

/** What the player sees in each metal, and in everything that is made of it. */
export const METAL_NOTES: PerTier<TierNotes> = [
  // Copper, tin
  notes(
    'A soft reddish metal, green on the outside where the rain has got to it. There’s so much of it in the hill that the well water tastes of pennies.',
    'A pale, light metal that you find beside the copper. It makes a creaking sound when you bend it, and the miners call that the cry of tin.',
    'Copper bars are easy to work, even with simple tools. Nearly every pan and kettle in the valley began as one.',
    'A thin orange essence that leaves a green ring wherever you put the bottle down.',
    'Brush it on a workbench. It sinks in and leaves the surface hard and smooth, so it’s easier to work on.',
    'Two crossed strokes and an upright. It’s the first metal rune that a smith learns.',
  ),
  // Iron, zinc
  notes(
    'Common, heavy and quick to rust. Magic doesn’t stick to it easily, so your wisps keep away from the bucket.',
    'A bluish metal. Coat iron with a thin layer of it, and the iron won’t rust.',
    'Strong, plain bars for gates, horseshoes and tools. Every smith in the valley starts the week with a stack of them.',
    'A grey essence that always settles on the north side of the bottle.',
    'A grey tincture that makes old timber as strong as new.',
    'A simple hammer. Smiths carve it over the door of the forge for luck.',
  ),
  // Silver, nickel
  notes(
    'It runs through the rock in thin bright threads. The old miners thought that it was moonlight that had soaked into the hill.',
    'It looks like silver ore, but there’s no silver in it. Miners used to say that a goblin had swapped it to tease them.',
    'Polished silver makes the best mirrors, and people hang it over the door to keep curses out.',
    'A bright essence that turns black when there’s dark magic nearby.',
    'Silver keeps things pure. A crucible that’s been treated with this spoils less of what you refine in it.',
    'A crescent moon with a line through it. Hunters carve it into their arrows when they go out at night.',
  ),
  // Gold, cobalt
  notes(
    'Soft, heavy and beautiful. You mostly find it as small grains in the gravel of old streams under the hill.',
    'A deep blue ore that gives glass and glaze their colour. Potters pay well for it.',
    'Gold never tarnishes. A bar that was poured a thousand years ago looks the same as the one that you poured today.',
    'A rich yellow essence, much heavier than it looks.',
    'A golden tincture. Brush it on a workbench, and everything that you make there comes out right the first time, so you waste less.',
    'A circle with a dot in the middle, for the sun. It’s used in words for wealth and good fortune.',
  ),
  // Mithril, luminite
  notes(
    'As light as wood and stronger than steel. It lies so deep that the oldest mines in the valley were dug only for this.',
    'A stone that gives off a soft green light. Miners carry a piece of it in case their lamps go out.',
    'You can lift a whole stack of these bars with one hand. Armour made of mithril is said to weigh no more than a shirt.',
    'A clear blue essence that catches the light like water in the sun.',
    'Brush it on a heavy beam, and the beam becomes light without losing any strength.',
    'A single line that never crosses itself. You have to carve it in one stroke, without lifting the chisel.',
  ),
  // Adamantite, titanium
  notes(
    'The hardest ore in the hills. An ordinary pick bounces off it, so you have to break the rock around it and lift it out whole.',
    'A light grey metal that never rusts. The old stories say that it’s made of the bones of giants.',
    'Nothing scratches these bars and nothing bends them. It takes the hottest fire you can make to work one at all.',
    'It has set as hard as glass in the bottle, and you have to warm it before it will pour.',
    'A tincture for walls that have to last. Once it’s dry, even a hammer won’t leave a mark.',
    'A solid square block. It’s one of the hardest runes to carve, and it stands for strength.',
  ),
  // Runite, drakolith
  notes(
    'There are runes in this ore already, running through the rock like veins. Nobody knows who wrote them, or how they got there.',
    'A dark red stone that’s always warm on one side. It’s found where dragons once slept, and it still holds some of their fire.',
    'When you heat a bar of it, runes glow on the surface, and they fade again as the metal cools.',
    'Small bright signs drift about in it, and now and then a few of them join up into a word.',
    'When you paint this on a wall, faint runes appear for a moment and then sink into the stone.',
    'This rune stands for writing itself. Carvers put it at the start of a text, to wake up all the runes that follow.',
  ),
  // Orichalcum, phasmatite
  notes(
    'A red-gold metal that people once brought up from a city under the sea. The walls of that city were covered with it, and sailors say you can still see them shining on a clear day.',
    'A pale stone that fades when you look away from it. You have to keep your eyes on it until it’s safely in the bag.',
    'Red-gold bars that never corrode, even in salt water. Shipwrights used to dream of owning one.',
    'An essence the colour of sunset on the sea. If you hold the bottle to your ear, you can hear waves.',
    'It keeps water out of anything that you brush it on, and strengthens the stone underneath.',
    'A tower with a wave beside it. It’s the sign of the drowned city, and a warning to anyone who builds too close to the water.',
  ),
  // Duskite, obsidian
  notes(
    'Plain grey rock for most of the day. When the sun goes down outside, the ore glows violet, even in the deepest part of the mine.',
    'Black volcanic glass with an edge sharper than any steel. It breaks easily, so you wrap each piece in cloth.',
    'A soft violet metal. Bells that are made of it have a deep, quiet sound, and they’re rung to call people home in the evening.',
    'A dim violet essence that only shines in the half-light, just before dark.',
    'A violet tincture for the kettles that you brew in. At dusk, a kettle that’s been treated with it glows.',
    'A low sun with a long shadow. It stands for the end of the day, and for work that’s been finished.',
  ),
  // Necrite, starmetal
  notes(
    'A dark purple ore that forms under old graveyards. It isn’t evil, whatever people say, but it’s always cold, and miners don’t like to work with it alone.',
    'Metal from a star that fell on the valley eleven hundred years ago. It’s full of tiny crystals that grew in the cold between the worlds.',
    'Dark bars that never get warm, even if you hold them for an hour. They’re used for the gates of tombs.',
    'A very dark purple essence. It doesn’t reflect anything, not even the lamp beside it.',
    'It stops decay. Materials don’t spoil on a bench that’s been treated with it, so you can use more of them.',
    'A gate with a bone laid across it. It marks the border between the living and the dead, and it has to be carved with care.',
  ),
  // Umbrite, eclipsite
  notes(
    'A dull, dark ore that forms in places where no light has ever reached. Even your brightest lamp only lights up half of the tunnel here.',
    'Orange stones that form during an eclipse. Miners find them the day after, in rock that was empty before.',
    'However long you polish a bar of it, it stays dark. From the door it looks more like a hole in the bench than a piece of metal.',
    'An essence like liquid shadow. It’s clearest in the dark, and hard to see by daylight.',
    'It darkens whatever you paint it on, and hides it from anyone who doesn’t know it’s there.',
    'It has to be carved with the lamp behind you, so that your own shadow falls on the stone.',
  ),
  // Banite, dreamsilver
  notes(
    'A bitter red ore that soaks up curses. Miners wear gloves for it, and never speak anybody’s name while they’re digging.',
    'A pale violet silver that you can only see just before you fall asleep. The miners take turns to doze beside the seam and point.',
    'Bars that swallow bad luck. People used to bury one under the doorstep of a new house.',
    'A murky essence that whispers in the night. It’s best to keep it on a shelf of its own.',
    'Brush it round a door or a window, and no curse can get past it.',
    'A knot without any loose ends. Bad luck gets caught in it and can’t find the way out.',
  ),
  // Mnemite, echostone
  notes(
    'A pale green ore that remembers everyone who has touched it. When you pick up a piece, you see for a moment the last person who held it.',
    'A stone that stores sounds and gives them back much later. You’ve heard voices in it from a valley that fell asleep eleven hundred years ago.',
    'If you press your thumb into a bar while it’s warm, the print stays there and can’t be polished away.',
    'Faces appear in it and fade again. They all belong to people who once worked in this mine.',
    'A bench that’s been treated with this remembers how a thing was made, and helps you to make it again.',
    'It looks a little like a signature. No two carvers write it in the same way, and nobody can copy another’s.',
  ),
  // Omenite, moonsteel
  notes(
    'A cloudy ore. When you split a piece, there’s often a picture inside, of something that hasn’t happened yet.',
    'A pale blue steel that can only be forged under a full moon. The old kings wore blades of it when they had to judge a case.',
    'A bar of it rings a day before something important happens. Smiths keep one on the wall as a warning.',
    'An essence with bubbles that rise in patterns. Fortune-tellers used to read the future in them.',
    'Paint it on a wall, and the wall is ready for the next storm before the clouds appear.',
    'A bell. It means that something is coming, and it’s carved on watchtowers and city gates.',
  ),
  // Animica, heartstone
  notes(
    'A living metal that runs beneath all nine valleys. You can feel a slow pulse in it, and the pulse has been getting weaker.',
    'A red stone that beats like a heart. Miners used to carry a piece of it home to a sick child, to keep them company.',
    'Two bars of it that were poured together always stay connected. If you warm one of them, the other gets warm as well.',
    'It beats gently in the bottle. After a while your own heart falls into the same rhythm.',
    'It gives a little life to wood and stone. Walls that have been treated with it can close their own small cracks.',
    'A heart inside a circle. If you put your thumb on the finished rune, you can feel it beating.',
  ),
  // Atramite, inkstone
  notes(
    'A blue-black metal. When the archive was destroyed, the scribes poured their ink into the ground to save it, and it has turned to ore down there.',
    'Ground up with water, it makes an ink that no knife can scrape off. The librarian at the archive discovered it too late.',
    'Printers cast their letters from this metal. Words that have been printed with it never fade.',
    'A blue-black essence that runs into the shape of letters when you tip the bottle.',
    'A blue-black tincture for crucibles. Nothing sticks to it, so you get every drop of essence out.',
    'A full stop. It ends a line of runes, and makes sure that nothing can be added to it.',
  ),
  // Lorium, lorestone
  notes(
    'A golden-brown ore that holds knowledge. When you touch a new piece, you suddenly know one thing that you didn’t know before.',
    'A smooth stone covered in tiny writing. Long ago, masons carved the whole of the Myth of Magic into stones like these, so that it wouldn’t be lost.',
    'Bars that come out of the mould with writing on them. It’s usually good advice about metalwork.',
    'The wise used to keep a bottle of this on their desk. It glows when you’re close to the right answer.',
    'A bench that’s been treated with this helps you to see your mistakes before you make them.',
    'A page with one corner turned down. It marks a place that somebody meant to come back to.',
  ),
  // Aetherium, skysteel
  notes(
    'An ore that’s lighter than air. The seams float above the hilltops, and the miners reach them with ropes and very long ladders.',
    'A pale steel with a storm inside it. When the weather is close you can hear thunder in the metal.',
    'You have to tie these bars down, or they rise and gather under the ceiling.',
    'The clear blue essence of the upper sky. The bottle has to be kept on a string.',
    'It takes the weight off a building, so the walls can be higher than any wall of plain stone.',
    'A line that rises and never comes down again. It’s often carved into the tip of a staff.',
  ),
  // Nebulite, cloudsilver
  notes(
    'A dark stone with a bright mist turning inside it. Through a strong lens you can see that the mist is made of stars.',
    'Silver that gathers on the undersides of clouds. You have to wait on a high hill, and catch it as they pass over.',
    'These bars look solid, but you can put your hand into them up to the wrist, and it comes out cold and damp.',
    'Looking into the bottle is like looking at the night sky from the top of a mountain.',
    'It makes a room bigger on the inside than it is from the outside. Use it sparingly.',
    'A spiral. You start in the middle and carve outwards, and you can go on for as long as there’s stone.',
  ),
  // Veilite, veilglass
  notes(
    'A pale purple ore from the border between this world and the next. Miners say that on some days they can hear other people digging on the far side.',
    'Glass that shows you places from the past. Through this piece you can see a room with a table laid for supper, in a house that fell down long ago.',
    'A pale purple bar with a soft ring to it. People hang small pieces over the door to remember friends who have died.',
    'A pale purple essence that has a shadow, but no reflection.',
    'On a wall it works like a window. For as long as it’s wet, you can see what used to be there.',
    'It’s carved in mirror writing, because it’s meant to be read from the other side.',
  ),
  // Empyrium, soulsilver
  notes(
    'A golden metal that fell from the highest heaven. It’s still burning, and it lights up the whole tunnel.',
    'Silver that weighs as much as the soul of the person who holds it. It’s different for everyone, and it changes as you get older.',
    'A golden bar that never cools down. It doesn’t burn anybody who means well.',
    'A small golden flame that burns in the bottle without any air.',
    'It burns away dirt, rust and rot, and leaves everything under it as clean as new.',
    'A flame with an open door inside it. It’s the rune for a fresh start after a fire.',
  ),
  // Regalium, kingsgold
  notes(
    'The metal of crowns. Nine were made from the first seam, one for each valley, and eight of those lie buried with the valleys they belonged to.',
    'A deep yellow gold that can’t be stolen. It always finds its way back to its rightful owner.',
    'Bars of a warm, deep gold. When you put them on a table, the whole room looks grander.',
    'It gathers all the light in the room and gives it back brighter.',
    'A workshop that’s been treated with this seems to bring out the best in everyone who works there.',
    'An empty throne. It was carved into the seat of every new king, as a reminder that he wouldn’t always sit there.',
  ),
  // Aurorite, dawnsteel
  notes(
    'A rose-gold ore that forms where the first sunlight of the year touches the ground. There are only a few minutes to dig it up.',
    'Steel that’s forged at sunrise. A sword of it can only be drawn in the early morning, so it has never been used for an ambush.',
    'It’s white-hot when you pour it. While it cools it turns gold and then rose, the colours of the sky at dawn.',
    'A warm pink essence that gets brighter every morning at sunrise.',
    'It makes a room feel like morning. People who work there don’t get tired so quickly.',
    'A door with light coming in under it. It stands for hope, and it’s carved at the end of a hard year.',
  ),
  // Primordium, godstone
  notes(
    'The first matter, which everything else was made from. It was here before the hills, and it had no name until you gave it one.',
    'The stone that the oldest statues of the gods were carved from. Touch it, and you feel very small and quite safe.',
    'A bar of it can become anything. It’s heavier or lighter, warmer or colder, depending on what you’re planning to make.',
    'A plain orange essence. All the other bottles on the shelf glow a little when you put it down beside them.',
    'It makes things more completely what they are. A strong wall becomes stronger, and a sharp blade becomes sharper.',
    'This rune looks like a blank stone, because it stands for the time before anything had been written.',
  ),
  // Terrium, worldstone
  notes(
    'The deepest metal of all. Its weight holds the hills in their places, so you only ever take a little from each seam.',
    'A green stone with a map of the whole world on it, down to the smallest stream. You can find your own hill, if you have a good lens.',
    'It takes nine people to lift one of these bars. You can carry one by yourself now, but you try not to do it when people are watching.',
    'It’s so heavy that small things roll towards the bottle across the shelf.',
    'It makes the ground under a building as solid as rock, so the building stands as firmly as a mountain.',
    'A figure with both arms raised, holding up a square. It stands for the one who carries the world.',
  ),
  // Verithium, oathsilver
  notes(
    'A clear, bright ore that only shows itself to honest people. You find the seam by standing in the dark and saying something true.',
    'Silver for promises. A vow that’s made over it can’t be broken, so it’s used for wedding rings and treaties.',
    'It rings with a perfectly pure note. Hold it next to a false coin, and the coin cracks.',
    'Completely clear, like very clean water. Nothing can be hidden in it.',
    'Paint it on a thing, and every weak spot shows up at once, so you can put it right.',
    'A plain cross. People who couldn’t write used it to sign their names, and it means that they kept their word.',
  ),
  // Eternium, morrowgold
  notes(
    'A metal that never grows older. There’s a pick stuck in the seam that somebody left there a thousand years ago, and it still looks new.',
    'Gold from the future. The coins that are made of it carry dates that haven’t come yet.',
    'Bars that will still be here when the hills have worn away. You’ve put a small mark on yours, for whoever finds them.',
    'A steady pink light. It’s exactly as bright now as it was on the day you made it.',
    'The strongest tincture there is. Walls and benches that have been treated with it feel as if they were made this morning.',
    'A line that runs off the edge of the stone. Nobody has ever finished it. Each carver leaves the end open for the next one.',
  ),
];
