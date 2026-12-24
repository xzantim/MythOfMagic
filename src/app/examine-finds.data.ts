/** What the player sees in the resources that have no tier. */
export const OTHER_NOTES: Record<'mana' | 'shards' | 'feyDew' | 'amber' | 'roughGems', string> = {
  mana: 'It’s light that you can pour. It drips from herbs, wisps and old stones, and it’s always faintly warm, like a bed somebody has just got out of. You’ve never found out where it comes from. It seems to be running a little slower every year.',
  shards:
    'Broken bits from the old valleys: rims, handles, the corner of a tile. None of it fits together, because it comes from eight different kitchens. All the same, if you leave the box alone overnight, the pieces will have turned to face the same way.',
  feyDew:
    'Three drops of it, and none of them is wet. The fair folk are said to weep it when they hear a good story end. You told one to an empty field once, to see, and went home with a thimbleful.',
  amber:
    'There’s something in each piece: a gnat, a seed or a spark. This one has a wisp in it, curled up and fast asleep. You hold it near the fire most evenings, in case.',
  roughGems:
    'They look like gravel until you lick one. An old miner told you that they’re the hill’s spare eyes. You put the first one back, and it was looking at you. The rest have been very good about it.',
};

/** What a closer look at each artefact shows, on top of what the player saw when they dug it up. */
export const ARTEFACT_NOTES: Record<string, string> = {
  // The turf house
  spoon:
    'There’s bean-row soil in the grain of the handle, much older than the house. So whoever lived here didn’t make it. She dug it up, thought it was a good spoon, and gave it a second life.',
  lamp: 'Someone has scratched a tally under the base, one mark for every night it burned until morning. They start out a week apart. By the end there isn’t room to put a fingernail between them.',
  comb: 'There are three teeth gone from one end, and the gap’s been filed smooth, so as not to pull. The hair is long. She must have had nobody to plait it for her, because it’s been cut with a knife.',
  hearthstone:
    'You put your finger in the grooves and follow them round. The first four tries at the second circle stop at the same place. That’s about where the sun would have gone behind the hill.',

  // The drowned mill
  sack: 'Turn it over, and there are forty thumbprints round the edge, one for each household. There’s a forty-first in the middle. It’s the size of a saucer, and it has bent the whole seal.',
  eel: 'It’s hollow. There’s a rolled scrap inside with “IOU two sacks” on it, and under that, in enormous careful letters, “THANK YOU”.',
  ledger:
    'You work out what two sacks a week for nine years comes to. You look at the size of the wheel pit, and at the size of the dent in the straw. It would have to be a very big mouse.',
  pin: 'It’s stamped with a crest: a hand holding up a wheel. The hand is drawn to the same scale as the hill.',

  // The kiln field
  tile: 'On the back there’s a number, 188, and the word “No”.',
  thumb:
    'It’s been scratched out on the base, and written in again: “second”, then “not even a second”. You think it’s the nicest pot you’ve ever held.',
  cat: 'You tap it, and it rings, and goes on ringing. The dust on the floor has moved into a ring. Then it stops, and there’s only you, holding a tile that somebody threw out.',
  crucible:
    'It’s perfect. You turn it for an hour looking for a flaw. On the bottom, very small, where only the potter would ever have looked, it says “Still not right.”',

  // The buried crossroads
  nail: 'You’ve got thirty or so from one pair of boots. You can tell by the wear on them. They were lying on all four roads, and every one is pointing towards the middle.',
  toll: 'There’s a second line under the geese, cut in later: “P. Holloway pays once a day, however many of her there are.”',
  stone:
    'On the side that was in the ground, somebody has carved another distance, with no name beside it. It isn’t in miles. It says “nine”.',
  compass:
    'Inside the lid it says “to P.H., so that you all come back to the same place”. The needle was set by hand. It must have pointed at her door, before there was one of yours on top of it.',

  // The weavers’ hall
  weight:
    'It’s got a name scratched on it, Wyn, and a drawing of somebody with a very large nose and a very straight back. There’s a crack in it, from having been hidden in a hurry.',
  shears:
    'They’ve cut wool, silk and hair, and once, by the look of the blade, a slice of cheese. There’s a dip in the handle, where a small hand grew into a big one.',
  dye: 'It’s dried into cracks, like a riverbed. You breathe on it, and the smell comes up: wet stone, wet wool, rain on a hot road.',
  cloth:
    'You take a lens to the last row. There’s one window still lit, in the hall itself, and someone’s in it, about four stitches high. She’s got a needle in her hand.',

  // The black cistern
  cup: 'The links are all different. When the water dropped, somebody added a few more, and then somebody else did. The last yard of it is made of bent hairpins.',
  coin: 'It’s been polished on one side by a thumb. Whoever it was held it for a very long time before they let go of it.',
  float:
    'It’s for showing how deep the water was. There’s a line for full, and a line for low, and under those a third that’s been added with a nail. It says “hello, floor”.',
  drop: 'You look at it closely, and there’s a ring of faces reflected in it, looking down. None of them is yours. They’ve all agreed that somebody else should have it.',

  // The long barrow
  bead: 'It’s been on a string round somebody’s neck, and it’s got toothmarks in it. They’re small, and there are only four.',
  jug: 'There’s a spoon-shaped hollow in the honey, and next to it a smaller one, and next to that one from a finger.',
  horse:
    'It’s got a name scratched under its belly: “Gallop”. The leg has been broken before, in the same place, and mended with pine gum. You didn’t do as neat a job as he did.',
  mask: 'You hold it close to your cheek. There’s warm air coming through the mouth. It isn’t a face for the dead at all. It’s for keeping the light out of somebody’s eyes until they’ve had enough sleep.',

  // The sunken observatory
  chart:
    'You find the extra star. There’s a pencil note beside it, in different writing: “This one’s me. I.” It’s the only one that he’s drawn with a face.',
  lens: 'There’s gravy on it.',
  stool:
    'Turn it over and there’s a tally of suppers brought down and gone cold. She gave up counting at nine thousand, and drew a small pie.',
  orrery:
    'Eight of the worlds have stopped, each with the same side in shadow. You blow the dust off the ninth, and it speeds up a little. There’s a lamp painted on it, the size of a pinhead.',

  // The scraped archive
  stylus:
    'You try it out in the dust, and your hand writes “Is somebody there?”, in a neat slope that you’ve never used in your life.',
  ticket:
    'On the back is the record of loans. It’s all one book, again and again, and in the last column the librarian has put “returned (lighter)”.',
  blade:
    'It broke off in the binding of something that didn’t want to be opened. The edge isn’t worn from cutting. It has been sharpened, night after night, for much longer than any knife needs.',
  page: 'You turn it over, and there’s a list of what the librarian managed to hide: one page, one pencil, a biscuit. The biscuit’s been crossed out.',

  // The first workshop
  apron:
    'There’s a pocket inside, where you always wished yours had one. You put your hand in it and find a stub of chalk, a bit of string and a crust, still soft.',
  broom:
    'The handle has worn thin in two places. You take hold of it there. They were a small person, and they swept towards the door, as you do, and then looked out for a bit, as you do.',
  stick:
    'You burned the end of this yourself, on the day of the first circle, on your own stove. You remember the knot in the wood. It’s older than the hill.',
  book: 'You open the cover. There’s a place for a name inside, and the marks of a great many that have been written there, one over another. The top one is still wet.',
};
