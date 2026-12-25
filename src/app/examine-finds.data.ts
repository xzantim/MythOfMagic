/** What the player sees in the resources that have no tier. */
export const OTHER_NOTES: Record<'mana' | 'shards' | 'feyDew' | 'amber' | 'roughGems', string> = {
  mana: 'Light you can pour. It drips from herbs and wisps and old stones, and it’s always faintly warm, like a bed somebody has just got out of. Everyone has a theory about where it comes from, and most of them involve the well. It seems to run a little slower every year.',
  shards:
    'Broken pieces from the buried valleys: rims, handles, the corner of a tile. None of them fit together, because they come from eight different kitchens. If you leave the box alone overnight, though, they all turn to face the same way.',
  feyDew:
    'Three bright drops, and none of them is wet. They say the fair folk weep it when they hear the end of a good story. You once told a story to an empty field, to find out, and went home with a thimbleful.',
  amber:
    'There’s something caught in every piece: a gnat, a seed or a spark. In this one a wisp is curled up, fast asleep. Most evenings you put it near the fire, in case it’s cold.',
  roughGems:
    'They look like gravel until they’re wet. An old miner told you they’re the eyes of the hill, and it can spare a few. You put the first one back, because it was looking at you.',
};

/** What a closer look at each artefact shows, on top of what the player saw when they dug it up. */
export const ARTEFACT_NOTES: Record<string, string> = {
  // The turf house
  spoon:
    'There’s garden soil deep in the grain of the handle, and it’s much older than the house. So the woman who lived here didn’t make the spoon. She dug it up too, and thought it was too good to waste.',
  lamp: 'There’s a tally scratched underneath, with one mark for each night the lamp burned until morning. The first few are a week apart. By the end there isn’t room for a fingernail between them.',
  comb: 'Three of the teeth are missing at one end, and the gap has been filed smooth so it won’t pull. The hair is long, and it was cut with a knife. She had nobody to plait it for her.',
  hearthstone:
    'You follow the grooves with your finger. The first four tries at the second circle all stop in the same place. That must be where her nerve ran out. The fifth goes all the way round.',

  // The drowned mill
  sack: 'Turn it over and there are forty thumbprints round the edge, one for each household. In the middle there’s one more. It’s the size of a saucer, and it bent the whole seal.',
  eel: 'It’s hollow. There’s a scrap of paper rolled up inside that says “We owe you two sacks”. Under that, in enormous, careful letters, it says “THANK YOU”.',
  ledger:
    'You work out how much grain two sacks a week comes to, over nine years. You look at the size of the wheel pit, and at the size of the hollow in the straw. It would have to be a very big mouse.',
  pin: 'It’s stamped with a crest: a hand holding up a mill wheel. You’d taken it for a decoration, but under it there are measurements. The hand is drawn to scale.',

  // The kiln field
  tile: 'There’s a number on the back, 188, and the word “No”.',
  thumb:
    'On the base it says “second”, for a pot that isn’t good enough to sell. That’s been crossed out, and under it is written “not even a second”. You think it’s the nicest pot you’ve ever held.',
  cat: 'You tap the tile, and it rings, and goes on ringing. All the dust on the floor draws itself into a circle. Then it stops, and you’re holding a tile somebody threw away.',
  crucible:
    'You turn it round for an hour, looking for a flaw, and there isn’t one. On the bottom, where only the potter would ever have looked, it says “Still not right.”',

  // The buried crossroads
  nail: 'About thirty of these came from a single pair of boots. You can tell by the wear. They were lying on all four roads at once, and every trail leads back to the middle.',
  toll: 'Under the line about the geese there’s another one, cut in later: “P. Holloway pays once a day, however many of her there are.”',
  stone:
    'On the side that was underground there’s a second distance, with no name beside it. It doesn’t say miles. It only says “nine”.',
  compass:
    'Inside the lid it says “To P.H., so that all of you come home to the same place.” The needle was set by hand to point at her front door. Eleven hundred years later, yours stands on the same spot.',

  // The weavers’ hall
  weight:
    'There’s a name scratched on it, Wyn, and a drawing of somebody with a very large nose and a very straight back. It’s cracked. Wyn must have dropped it, hiding it in a hurry.',
  shears:
    'You can see from the blades that they’ve cut wool, silk, hair, and once a slice of cheese. There’s a small dip worn in the handle, and a bigger one worn over it, where the same hand grew up.',
  dye: 'It has dried into cracks, like the bed of a river. When you breathe on it, the smell comes back: wet stone, wet wool, and rain on a hot road.',
  cloth:
    'You look at the last row through a lens. One window is still lit, in the weavers’ hall itself. There’s a girl in it, four stitches high, with a needle in her hand.',

  // The black cistern
  cup: 'No two links of the chain are the same. Whenever the water dropped, the weavers added a few more so the cup could still reach. The last yard is made of bent hairpins.',
  coin: 'One side has been rubbed smooth by a thumb. Somebody stood here holding it for a very long time before they let it go.',
  float:
    'It used to show how deep the water was. There’s a line for full and a line for low. Far below them both is a third, scratched with a nail, and next to it “hello, floor”.',
  drop: 'When you look closely, there’s a ring of faces reflected in it, looking down. None of them is yours. It’s the last of the water, and every one of them is waiting for somebody else to drink it.',

  // The long barrow
  bead: 'It hung on a string round a child’s neck. There are toothmarks in the amber. They’re very small, and there are only four of them.',
  jug: 'The honey still has the mark of a spoon in it. Beside that is the mark of a smaller spoon, and beside that, of a finger.',
  horse:
    'There’s a name scratched under its belly: “Gallop”. The leg had been broken before, in the same place, and mended with pine gum. He’d made a neater job of it than you did.',
  mask: 'You hold it to your cheek, and feel warm breath coming out through the mouth. It was never meant for the dead. It’s for keeping the light out of somebody’s eyes until they’ve slept enough.',

  // The sunken observatory
  chart:
    'You find the extra star. There’s a note beside it in green pencil: “This one’s me. I.” It’s the only star on the whole chart he’s given a face.',
  lens: 'You hold it up to your eye, and the far end of the valley jumps close enough to touch. It’s slightly brown. There’s gravy on it.',
  stool:
    'Underneath there’s a tally, in green, of every supper that was carried down here and went cold. She gave up counting at nine thousand, and drew a small pie.',
  orrery:
    'Eight of the worlds have stopped, and the same side of each is in shadow. You blow the dust off the ninth, and it speeds up a little. There’s a lamp painted on it, no bigger than a pinhead.',

  // The scraped archive
  stylus:
    'You try it out in the dust, and your hand writes “Is somebody there?” It’s in a neat, sloping script that isn’t yours.',
  ticket:
    'There’s a list of loans on the back. It’s the same book again and again, and beside each date the librarian has written “returned (lighter)”.',
  blade:
    'It broke off in the binding of a book that didn’t want to be opened. The edge has been sharpened night after night, for longer than any knife could need. Somebody was putting off using it.',
  page: 'On the back is a list of everything the librarian managed to hide: one page, one pencil and a biscuit. The biscuit has been crossed out.',

  // The first workshop
  apron:
    'It has a pocket on the inside, exactly where you’ve always wanted one. In the pocket are a stub of chalk, a bit of string and a crust of bread. The crust is still soft.',
  broom:
    'The handle has worn thin in two places, where somebody’s hands went. They’re close together and low down. Whoever swept this floor first was quite small, and swept towards the door, as you do.',
  stick:
    'You burned the end of this yourself, on your own stove, for the first circle. You remember the knot in the wood. But it was buried here before there was a hill.',
  book: 'Inside the cover there’s a space for a name. A great many have been written there, one on top of another, and the ink of the last one is still wet.',
};
