/** What the player sees in the resources that have no tier. */
export const OTHER_NOTES: Record<'mana' | 'shards' | 'feyDew' | 'amber' | 'roughGems', string> = {
  mana: 'Magic in the form of light. You can pour it like water, and it’s always a little warm. It’s in herbs, wisps and old stones, and there seems to be less of it every year. Nobody knows where it comes from.',
  shards:
    'Broken pieces of cups, tiles and tools from the buried valleys. Some of the old makers’ magic is still in them, and you can use it to repair the things they invented.',
  feyDew:
    'Bright drops you sometimes find on plants at dawn. People say they’re the tears of the fair folk. They’re full of magic, and they never dry up.',
  amber:
    'Golden resin that turned to stone long ago. There’s something caught in almost every piece: a seed, a gnat or a spark of old magic.',
  roughGems:
    'They look like ordinary gravel until you wash them. Cut and polished, they hold an enchantment better than anything else.',
};

/** What a closer look at each artefact shows, on top of what the player saw when they dug it up. */
export const ARTEFACT_NOTES: Record<string, string> = {
  // The turf house
  spoon:
    'The bowl is worn down on the left, so its owner was left-handed. It’s much older than the house you found it in. The woman who lived there must have dug it up herself, and kept it.',
  lamp: 'There are marks scratched into the bottom, one for every night that the lamp burned until morning. At first there’s about one a week. By the end she was working every night.',
  comb: 'A few long red hairs are still caught in it. Three of the teeth have broken off, and somebody has filed the edge smooth so they could go on using it.',
  hearthstone:
    'You run your finger along the lines. She practised every circle here before she drew it properly. The last one is cut deepest, because she went over it again and again.',

  // The drowned mill
  sack: 'There are forty thumbprints on the back, one for each household at the mill. In the middle of them there’s another one, as wide as a saucer. It can’t belong to a human being.',
  eel: 'It’s hollow, and there’s a scrap of paper inside. It says “We owe you two sacks”. Under that, somebody has written “THANK YOU” in enormous letters.',
  ledger:
    'Two sacks of grain a week, for nine years. No mouse could eat that much. The miller must have been feeding somebody very large in secret, and he told the others it was mice.',
  pin: 'It’s stamped with a picture of a hand holding up a mill wheel, with measurements beside it. If they’re right, the hand was as big as a cart.',

  // The kiln field
  tile: 'There’s a number on the back, 188, and the word “No”. The potter numbered every tile, and wrote down what they thought of it.',
  thumb:
    'On the bottom it says “second”, which is what potters call a pot with a fault. Somebody has crossed that out and written “not even a second”. You can’t find anything wrong with it.',
  cat: 'When you tap the tile, it rings like a bell, and the dust on the floor moves into the shape of a circle. This was part of a finished sixth circle. The potter threw it away because of the paw prints.',
  crucible:
    'You look for a fault for an hour, and there isn’t one. But on the bottom, where nobody else would ever have looked, the potter has written: “Still not right.”',

  // The buried crossroads
  nail: 'You’ve found about thirty that came from the same pair of boots, on all four roads at the same time. The surveyor who wore them must have been in many places at once.',
  toll: 'Somebody has added a line at the bottom: “P. Holloway pays once a day, however many of her there are.”',
  stone:
    'There’s a second distance on the side that was under the ground. It says “nine”, without a name or a unit. Perrin Holloway must have been counting circles.',
  compass:
    'Inside the lid it says: “To P.H., so that all of you come home to the same place.” The needle always points at the spot where her front door used to be. Eight hundred years later, your house stands there.',

  // The weavers’ hall
  weight:
    'The name Wyn is scratched into it, and a drawing of a woman with a big nose. Wyn was an apprentice here, and this is probably what Wyn thought of Mistress Teasel.',
  shears:
    'There are two worn places in the handle, a small one and a bigger one. The same person must have used these shears as a child and as an adult.',
  dye: 'It has dried and cracked like the bed of a river. When the rain stopped, the dyers had no water left to mix it with.',
  cloth:
    'You look at the last row through a lens. There’s one window left with a light in it, in the weavers’ hall itself, and a girl is sitting at it with a needle in her hand.',

  // The black cistern
  cup: 'The weavers kept adding to the chain as the water sank, so that the cup would still reach it. They had run out of proper links by the end, and the last yard is made of bent hairpins.',
  coin: 'One side has been rubbed smooth. Somebody held this coin for a very long time before they threw it in and wished for rain.',
  float:
    'It showed the villagers how deep the water was. There’s a line for full and a line for low. A long way below both of them, somebody has scratched a third line with a nail, and the word “empty”.',
  drop: 'If you look closely, you can see faces reflected in it, looking down. They’re the people of the village. This was their last cup of water, and none of them wanted to be the one who drank it.',

  // The long barrow
  bead: 'There are tiny toothmarks in the amber. It hung round a baby’s neck, and the baby has chewed on it.',
  jug: 'There are three marks in the honey: one from a spoon, one from a smaller spoon, and one from a finger. It was a shepherd’s house, and he and his son shared it.',
  horse:
    'The name “Gallop” is scratched under its belly. One leg was broken long ago, and somebody mended it with pine resin. It’s the horse from the bedtime story, and it belonged to the shepherd’s son.',
  mask: 'It wasn’t made for the dead. It’s padded on the inside, and it keeps the light out of your eyes. The people in the barrow wore masks like this because they were only sleeping.',

  // The sunken observatory
  chart:
    'There’s a note beside the extra star, in green pencil: “This one’s me. I.” Ilse, the astronomer’s wife, has added herself to his chart. He liked it, because he never rubbed it out.',
  lens: 'You look at the apple tree in the yard through this lens. It’s in flower, but through the glass the apples are already ripe. There’s a brown stain at the edge. The astronomer must have used it at dinner.',
  stool:
    'There are thousands of small green marks on the underside. His wife made one every time she carried his supper down here and he let it go cold.',
  orrery:
    'Eight of the worlds have stopped, and the ninth is still turning. There’s a tiny lamp painted on it. You think the model shows the nine valleys, and that yours is the one that’s still awake.',

  // The scraped archive
  stylus:
    'When you try it out in the dust, your hand moves by itself and writes “Is anybody there?” in a neat handwriting that isn’t yours. It’s the librarian’s. They must have written it on the last day, when everyone else was asleep.',
  ticket:
    'The same reader borrowed the same book again and again. Beside each date the librarian has written “returned”, and later on, “returned, but there are words missing”.',
  blade:
    'The tip of the Unwriter’s knife. It broke off in the cover of a book that was protected by magic, so that one at least has survived.',
  page: 'The librarian has made a list on the back of everything they managed to hide from the reader with the knife. There’s only one thing on it, and you’re holding it.',

  // The first workshop
  apron:
    'There’s a pocket on the front, with a stub of chalk and a piece of string in it. You have a pocket in exactly the same place in your own apron.',
  broom:
    'The handle is worn thin in two places where somebody held it. They’re low down and close together. Whoever woke the world was quite small.',
  stick:
    'You recognise the knot in the wood. This is the stick you burned on your own stove to draw your first circle. But that one is with you, and this one has been buried here since before the hill was made.',
  book: 'There’s a space for the owner’s name on the inside. Many names have been written there, one on top of another, and the last one is still wet. It’s yours.',
};
