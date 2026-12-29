# Dungeon delving: design and build plan

All five steps are built as a draft on the branch `dungeon-delving`. Section 10 says where that differs from
this plan. **It gives story details away.**

## 1. The short version

- The player finds a map in the turf house and follows it to **the Long Stair**, an endless dungeon.
- Six **attributes** decide how well they do there. Five can be trained. Luck grows in secret.
- Fights are like the bad dreams, but with health, stamina, four prepared spells and weaknesses.
- Monsters leave **lampblack**, a new currency that improves systems the game already has.
- Every tenth floor gives a **trophy** with a permanent bonus that never stops growing, only slows down.
- All of it is optional. No seal, circle or chapter ever waits for it.

What each inspiration adds: _Arcanum_ gives the stamina and the training that runs beside other work,
_Your Chronicle_ the endless floors with a boss at each step, and _Orb of Creation_ the small set of
spells that you prepare and combine.

## 2. Story: the one who never started

The story is firm that eight makers tried the Waking, so a ninth would contradict it. This one fits
because **she never tried**. Working name: **Isaura Carrow**.

- She lived in the village below the weavers' hall and copied the ritual's two pages by hand.
- She read that whoever performs it must be strong enough, and decided to get strong _first_.
- She built the Stair and filled it with things to practise on. After every floor she wrote: "One more."
- She never drew a single circle. Her valley fell asleep while she was on the stairs.
- The Unwriter's list counts circles, so she isn't on it. Arden never knew that she existed.

This is the same mistake that the letter under the first workshop's bench warns about: you don't have
to be ready, and you can't do it alone. It also sets up "Practice" (chapter 29), where strength matters.

It explains a loose end too. In the **black cistern**, the cup's chain is "much longer than it needs to
be for a full tank". It was made to reach the Stair, which has a second door down there.

### How the player gets there

1. **The map.** Certain on the first dig after chapter 5, "A swept floor" (the first circle, with every
   skill at 15). It's drawn on the back of one of Nan Aldery's bee records. The bad dreams open just before
   this, between chapters 4 and 5, so the player meets one new kind of fight at a time.
2. **The Stair opens** on the Explore tab. Attributes and training appear on the Character tab.
3. **Her notes** turn up at floors 1, 5, 10, 20, 30, 50, 75 and 100.
4. **The cistern** gets an extra text for players who have been down the Stair.
5. **Floor 100.** Her last note is unfinished. The player writes the end of it and gets a title.

## 3. Attributes

| Attribute | What it is              | In the dungeon                          | Outside it (small)                      |
| --------- | ----------------------- | --------------------------------------- | --------------------------------------- |
| **Might** | Strength, presence      | Hits harder, weak monsters may back off | Materials gathered, building output     |
| **Grit**  | Toughness, stamina      | Health, stamina, less damage            | Goods processed, essence refined        |
| **Wits**  | Intelligence, quickness | Spell strength, shows weaknesses sooner | Skill XP, research costs                |
| **Will**  | Resolve, sense of self  | Resists fear and curses, stamina return | Mana from Magic, strength in bad dreams |
| **Grace** | Speed and agility       | Shorter waits between casts, dodging    | Task speed, trip speed                  |
| **Luck**  | Luck                    | Better drops, now and then a lucky hit  | A little of every kind of chance        |

**Outside the dungeon**, each point gives 0.1% to its two effects, with a soft cap at 10%. Task speed
and skill XP help with everything, so they get half, as they do in Mana shaping.

**Health** = 40 + 4 × Grit + 1 × Might. It comes back in about 10 minutes, also while away.
**Stamina** = 40 + 2 × Grit + 2 × Grace. Spells use it. Will decides how fast it returns in a fight.

### Training

- The player picks **one regimen**. It runs beside their tasks, takes no task slot, and continues while
  the game is closed at the usual 70%.
- The chosen attribute gets full XP and the other four get 30%, so nobody ends up with a useless one.
- **Push yourself** spends all stamina for 10 minutes' worth of training at once.
- Fighting trains too: blocking trains Grit, casting trains Wits, and so on.
- The limit is **20, plus 10 for each open seal**, which makes 90 in the last telling.
- **A rewrite keeps half** of each trained level. A new book starts at 10.

| Regimen          | Trains | Flavour                                    |
| ---------------- | ------ | ------------------------------------------ |
| Carrying water   | Might  | Two buckets, sixty steps                   |
| The cold pond    | Grit   | You stay in until the wisp gets worried    |
| Hester's riddles | Wits   | She never tells you when you're wrong      |
| Sitting still    | Will   | Harder than it sounds                      |
| Chasing the cat  | Grace  | The cat is enjoying this more than you are |

### Hidden luck: my suggestion

Luck should grow from **living a varied life**, not from repeating anything. The game already measures
that with momentum, which counts different kinds of activity and stands still while the player is away.

- Luck XP comes in slowly while five or more kinds of momentum are active.
- A few one-time gains: a first secret, a wonder, a lost fight, letting a frightened monster go.
- There's a limit per day, so it can't be farmed.
- The Character screen never shows a number, only words: "Things go wrong for you", "You find coins", "Cats
  follow you home". Some players will work it out, and that can be a secret of its own.
- It adds **at most 5%** to rare finds, digs, leads, item quality and wisps.

## 4. The Long Stair

### Structure

- Each floor has three monsters. **Floor 5 of every ten has a sub-boss, and floor 10 a boss.**
- Every tenth floor is a landing: full health and a trophy the first time. The player can start again after
  every fifth floor that they've cleared.
- The player can leave after any floor and keeps everything. Losing costs only the unfinished floor's
  drops. This matches the dreams, where losing costs nothing.
- **Cleared floors can be swept**: the character fights alone, for 60% of the lampblack.
- The fight stops when the page is hidden, and the delve is saved between floors.

### A fight

The player's basic attack runs by itself. On top of that they have:

- **Four prepared spells**, chosen at a landing, each with its own wait and stamina cost.
- **Signs of what's coming.** A monster shows its next move for 3 seconds. _Heavy_ wants a ward, _quick_ a
  snare, _fear_ needs Will, and _mending_ should be interrupted.
- **Weaknesses.** The right type does ×1.5 and leaves it off balance. The wrong one does ×0.6. The
  player finds out by trying, and a **bestiary** remembers it.
- **Three bottles per delve:** a tonic for health, an oil for damage, a tincture for stamina.
- **One familiar**, with one trick each. The hedgehog hurts attackers, and the owl shows weaknesses.

Settings for auto-cast and slower signs make it playable for people who can't or don't want to react
quickly.

### Combat spells

The existing spells are rows of three to five runes, found by guessing. Combat spells use the same
runes and the same spell book, but **24 rows are taken**, so new ones must avoid those.

| Type      | Quick spell     | Strong spell   | How the player learns the strong one |
| --------- | --------------- | -------------- | ------------------------------------ |
| **Light** | Spark           | Noon           | Second circle                        |
| **Ember** | Cinder          | Kiln breath    | Isaura's notes, floor 10             |
| **Rain**  | Cold drop       | Ask it to pour | Isaura's notes, floor 20             |
| **Thorn** | Bramble         | Old hedge      | Guessing runes                       |
| **Stone** | Pebble          | Lie down, hill | Guessing runes                       |
| **Name**  | Call it by name | Its whole name | Bestiary: five monsters fully known  |

And four that aren't attacks: **Ward** (blocks), **Snare** (delays), **Second wind** (heals) and **Steady**
(ends fear). The player starts with Spark, Pebble and Ward, and learns the rest over the first 20 floors.

### Monsters: 30, in five places

They're Isaura's practice pieces, made of whatever she had. Beaten ones go out like lamps, so nothing dies.

| Floors | Place             | Five monsters (weak to)                                                                                      | Boss (weak to)                |
| ------ | ----------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| 1–10   | The Wet Steps     | Bucket Crab (Stone), Drip (Ember), Rope Eel (Thorn), Moss Hound (Ember), Echo (Name)                         | The Long Chain (Rain)         |
| 11–20  | The Practice Yard | Straw Knight (Ember), Chalk Boar (Rain), Broom Swarm (Ember), Target With Legs (Thorn), Sandbag Ogre (Thorn) | The Drill Sergeant (Name)     |
| 21–30  | The Cold Larder   | Salt Ghost (Rain), Hook Bat (Light), Jar of Teeth (Stone), Cheese Golem (Ember), Moth Butler (Light)         | The Locked Cupboard (Stone)   |
| 31–40  | The Unlit Gallery | Frame Spider (Light), Portrait (Name), Candle Thief (Rain), Velvet Snake (Thorn), Marble Dog (Stone)         | The Lady With No Face (Light) |
| 41–50  | The Unfinished    | Half a Horse (Name), Scaffold Giant (Stone), Ink Hare (Rain), Loose Stitch (Thorn), Not Yet (Light)          | One More (Name)               |

Each type is the weakness of five of them, so every spell stays useful. After floor 50 the places come
round again with stronger variants, and new modifiers such as _armoured_, _hasty_ and _twinned_.

**Pictures.** The game draws its creatures as SVG in code, and each `Drawing` has a `tint`. One drawing per monster
is therefore enough:

| Variant    | From floor | Size  | Look                                 |
| ---------- | ---------- | ----- | ------------------------------------ |
| Usual      | 1          | ×1    | Its own colour                       |
| Old        | 51         | ×1.1  | Darker                               |
| Lamplit    | 101        | ×1.2  | Gold, with a glow                    |
| Moonstruck | 151        | ×1.3  | Silver blue. The colours then repeat |
| Sub-boss   | any        | ×1.35 | Its colour, with a ragged outline    |
| Boss       | any        | ×1.6  | Own drawing, crown of small flames   |

## 5. Rewards

**Ordinary drops** are small: materials of the player's current tier, a few shards, sometimes a lead or part of
a candle. About as much as a small dig, so gathering stays the way to get materials.

### Lampblack: new meta progression

What's left when a practice monster goes out, and the best ink there is. The player uses it to write **notes
in the margins** of systems they already have. It stays through rewrites and new books.

| Note             | What it improves           | Per rank     |
| ---------------- | -------------------------- | ------------ |
| Darker chalk     | Spells outside the dungeon | −2% rest     |
| Longer wicks     | Rituals                    | +15 seconds  |
| A tenth star     | Mana shaping               | +1% strength |
| Better labels    | Potions                    | +1% strength |
| Marked trail     | Trips and leads            | +1% speed    |
| Shored-up trench | Luck in digs               | +2%          |
| Tidy ledger      | Quest rewards              | +1%          |
| Straw targets    | Attribute training         | +3% speed    |
| Second skin      | Attributes from equipment  | +2%          |
| Night watch      | Strength in bad dreams     | +1%          |

Ranks get 22% dearer each time, counted over **all** notes together, so the choice between them matters.
Each note has a soft cap at ten ranks.

### Trophies

One for each tenth floor, in ten kinds. Floors 10, 110 and 210 improve the same trophy. Each adds 3%,
with a soft cap at 15% and no hard one, through the existing `softCapped()`.

| Floor | Trophy                   | Bonus              | Floor | Trophy                  | Bonus           |
| ----- | ------------------------ | ------------------ | ----- | ----------------------- | --------------- |
| 10    | A link of the long chain | Materials gathered | 60    | A drop that won't dry   | Potions brewed  |
| 20    | The sergeant's whistle   | Attribute training | 70    | A straw medal           | Goods processed |
| 30    | A key to no cupboard     | Enchantments       | 80    | A jar with one tooth    | Rare finds      |
| 40    | An empty frame           | Mana from Magic    | 90    | A marble collar         | Building output |
| 50    | Her stub of chalk        | Runes carved       | 100   | The last page, finished | All attributes  |

The **trophy room** is a painted scene with ten places, on the Explore tab beside the Stair. Trophies gain a brighter
finish with each tier. Tapping one shows its story, bonus and next floor.

## 6. How it fits with what's there

| System            | Suggestion                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| Equipment         | Each kind gives an attribute by tier and quality: boots Grace, robes Wits, aprons Grit, staffs Will |
| Outfits           | A "for the Stair" outfit, like the one for bad dreams                                               |
| Enchantments      | One new enchantment per trainable attribute, later                                                  |
| Words on items    | _Stead_ gives Grit and _ken_ gives Wits, on top of what they do                                     |
| Mana shaping      | A thirteenth shaping, "The Straight Back": all attributes for its duration                          |
| Rituals           | Hourglass speeds up training. Third eye shows weaknesses                                            |
| Waking circles    | Bones gives +5 Grit, Breath +5 Will, Doors +5 Grace. Small, but it fits their signs                 |
| Rewrites          | Each seal raises the limit by 10. Half of the training stays                                        |
| Paths             | Later: a ninth path, "Delver", with stronger attributes and slower tasks                            |
| Challenges        | Later: "Empty hands", the Stair without equipment                                                   |
| Bad dreams        | Will adds a little strength. **Not against the First Dream**, whose balance rests on the gods       |
| Familiars         | One comes along. A new one, found at floor 25: a lamp beetle                                        |
| Quests and guilds | "Clear three floors" as a new need. Always with an alternative, as guilds already allow             |
| Momentum          | A delve counts as a ninth kind of activity                                                          |
| Mastery, perks    | A perk for 6 wisdom: a fifth prepared spell                                                         |
| Garden            | One herb that heals between floors                                                                  |
| Valley            | A small lit doorway once the Stair is open                                                          |
| Apprentice        | Later: sweeps cleared floors                                                                        |
| Deeds, titles     | Floors 10, 50 and 100, a full bestiary, a landing without being hit                                 |
| Pantheon          | **No change to the score.** It adds up to exactly 100, and the tenth circle depends on that         |

## 7. Balance

**The rules that keep it safe**

1. Nothing in the main story needs the Stair.
2. Global mana and output don't work in there. Combat uses attributes, equipment tier and spells, so the
   huge multipliers of later books can't break it.
3. Everything that comes out is a small percentage with a soft cap.
4. By the end of the first book, no single effect should be more than about 20% better because of all this.

**A first simulation.** I ran the numbers below through a small model, with the hours per telling from
`PACES` in `guilds.data.ts`. Monster strength on floor _f_ is `(14 + 1.6f) × 1.002^f`.

| Deepest floor after | Mostly auto-cast | Average player | Skilled player |
| ------------------- | ---------------- | -------------- | -------------- |
| Telling 1           | 20               | 30             | 50             |
| Telling 2           | 30               | 50             | 70             |
| Telling 4           | 40               | 70             | 120            |
| Telling 8           | 70               | 120            | 190            |

- An average player ends the first book with attributes around 75, 25 ranks of notes, and +3% to +6% per trophy.
- The newest ten floors take 5 to 23 minutes, mostly 7 to 15. I'd like to bring the long ones down to about 12.
- Trophies give +3% at floor 100, +9% at 300 and +25% at 1,000.

The model leaves out bottles, familiars, healing and the variety of spells, so real players will get
somewhat further. The numbers need another look once the first ten floors can be played.

## 8. Building it

**Things in the code that shape the plan**

- The first download is 870 kB. The build warns at 880 and **fails at 950**. Fights, monsters, texts and pictures
  must load later with `@defer`, as the dreams do. Only the small services can be in the first part.
- 30 drawings at the size of the dream ones (about 2.2 kB each) come to roughly 66 kB, in a file of their own.
- `PrestigeService` collects bonuses from everywhere, so the new services may not depend on `GameService`. A
  separate `delve-fighter.service.ts` connects the two, as `dream-fighter.service.ts` does.
- Lampblack belongs in the dungeon's own data, like glyphs, and not in `ResourceId`. That avoids stores, caps
  and the reset at a rewrite.
- Saves get two new optional parts, `attributes` and `delve`. Older saves load without a conversion.
- `random-play.spec.ts` should learn to train and to delve.

**In five steps**, each one a version that can go live:

| Step                       | What's in it                                                                           | Done when                                              |
| -------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1. Attributes              | Six attributes, training, hidden luck, health and stamina, Character screen, equipment | A rewrite keeps half, and old saves load               |
| 2. The first ten floors    | Map, story, combat, six monsters, ten spells, sweeping                                 | Floors 1–10 are fun, and beatable in the first telling |
| 3. The whole Stair         | The other 24 monsters, all spells, variants, bestiary, endless floors                  | Floor 200 works, and every type is useful              |
| 4. Lampblack and trophies  | Notes in the margins, trophy room, soft caps                                           | The simulation stays within the 20% rule               |
| 5. Ties to everything else | Section 6, deeds, titles, quests, tips, Isaura's ending                                | Random play finds nothing impossible                   |

Step 1 should go live together with step 2, because training is dull without somewhere to use it.

**Files:** `attributes.data.ts`, `attribute.service.ts`, `training-panel.ts`, `delve.data.ts`,
`delve.service.ts`, `delve-fighter.service.ts`, `delve-watch.ts`, `monsters.data.ts`,
`monster-drawings.data.ts`, `combat-spells.data.ts`, `trophies.data.ts`, `trophy-room.ts`,
`margins.data.ts`, `delve-texts.data.ts`, and a `.spec.ts` for each service.

## 9. Decisions for you

1. **Isaura never drew a circle.** Is that the kind of failure you had in mind? A maker who did draw some would
   mean changing "eight makers" in many texts.
2. **A rewrite keeps half of the training.** Keeping all of it is friendlier, but the limit then does all the work.
3. **Real-time fights**, like the dreams. Turns would be calmer, and a much bigger change of feel.
4. **Lampblack stays for good**, also in a new book. The alternative is a fresh start in each book.

## 10. What was built differently

- The two strong spells that the player has to guess, _Hedge_ and _Hill_, are found on a wiped wall of the Stair
  from floor 12 on, not in the spell book. That way nobody comes across them before they know about the Stair.
- The garden got no new herb. A ripe nettle makes tea for the stairs, so an early plant stays useful.
- Trophies are much stronger than the 3% in section 5: 10% to 25% for the first one, half of that again for each
  hundred floors, and less and less from twice the first step on. A full shelf adds 5% task speed or 10% skill XP.
- A trophy that the player wins with empty hands (no equipment, words, bottles or familiar) gets a laurel, which
  is worth half a step. That is what became of the "Empty hands" challenge.
- With every trophy and every laurel, the Stair and the attributes together multiply nothing by more than about
  1.34 at the end of the first book, and 1.56 for somebody who has played for months. The limits in
  `delve.spec.ts` are 1.35 and 1.6. They were 1.2 and 1.4 before the trophies got stronger.
- Playing well pays: up to 110% more lampblack for a floor. When it fights by itself, spells have 70% of their
  strength. Average floor reached over eight random seeds, played well and by itself: level 20: 21 and 15, level 30:
  25 and 23, level 50: 43 and 37, level 75: 70 and 55, level 90: 76 and 62.
- Floors that the player has cleared before pay in full only within ten of their deepest one. Further up it's the
  square of the share of the way down, and no shards. Before that, fighting by itself through the first five floors
  paid about seven times as much lampblack as fighting near the deepest one, and 510 shards an hour.
- From floor 13 on, every fifth floor has a rule of its own and more lampblack.
- There is one enchantment for the attributes, Depth, instead of five, with 4% for each level. It strengthens what its own item gives.
  Nothing else can make it stronger, because the attributes strengthen the other enchantments.
- Familiars can go on trips to the Stair, for lampblack and news about what monsters can't stand.
- The first time that a monster shows each kind of move, the fight waits until the player has cast the answer.
- The tenth circle asks for as much as before. The deeds, the perk and the familiar from the Stair can take the
  place of others, but nobody needs them.
- "Later" in section 6 still stands for the Delver path and the apprentice sweeping floors. They aren't built.
- The files are `delve*.ts`, `attribute*.ts`, `training-panel.ts`, `monster-drawings*.data.ts` and
  `trophy-drawings.data.ts`. The tests are in `delve.spec.ts` and `attributes.spec.ts`.
