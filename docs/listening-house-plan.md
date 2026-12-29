# The Listening Temple: design and build plan

All six steps of section 8 are built. Branch: `listening-house`. The code still says "house" in its own names. **It gives the whole story away**, and so does
its companion, [listening-house-story.md](listening-house-story.md), which has the lore and drafted text.

## 1. The short version

- A ruin stands on the hill from the first day. The player rebuilds it in **100 small stages, 1% each**, into **a wonder
  of the world** that all nine valleys can see.
- Each stage takes two or three small jobs and gives a **small permanent bonus**.
- It **never resets**, neither at a rewrite nor in a new book. The story has a reason for that.
- It has nine rooms, one for each book on the way to a full pantheon. Stage 100 opens after the ninth Waking,
  just before the last gate.
- It belonged to **the Society of the Open Question**, who studied the makers and the end of the world in secret.
- The guide is **El**, a living shadow. She’s the last of **a world that has already fallen**, and she lets slip, bit by
  bit, that it’s happening to other worlds too.
- Room by room, the Society's papers hint at something very old outside reality: **the Onlooker**.
- **It’s half of the salvation.** The keepsake’s tree holds up this world. The Temple takes the weight off it, and its lamp
  reaches all the other worlds. With the Temple at 100%, the utopian ending gets six more scenes.
- No ending is ever locked behind it.

## 2. Why it fits this story

| Already in the game                                                                | What the Temple makes of it                                            |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| The book was in "a crate of unsold almanacs". Nobody ever looks at the almanacs    | They're the Society's records in disguise. One of them brings you here |
| Each valley was buried "in a single season", and nobody knows why (chapter 14)     | Something tucked them in. The sixth room answers it                    |
| The first workshop sounds hollow underneath (chapter 30), and this is left open    | It's the oldest cellar of the Temple                                   |
| Every world before this one fell asleep (the lodge)                                | El comes from one of them, and others are falling now                  |
| The First Dream is the maker's dream that nobody would ever come                   | Why they dreamed _that_: something just as lonely was leaning close    |
| Each valley had people who saw what was happening and didn’t step in               | One in each valley was a member. "We don’t knock" was their rule       |
| After the first Waking, the chapters are finished and later books have little plot | One room, one member and one scene with El in each later book          |

The last row matters most. `passOn()` keeps the finished chapters, so today books 2 to 9 only bring a page by the
new god and a short text in the lodge. **That's about three quarters of the playing time**, and the Temple fills it.

**The one rule for the lore:** the First Dream stays exactly what it is, lonely and forgiven. The Onlooker is the layer
behind it, not a replacement. It isn't evil, and nobody fights it.

### How big it is

The heap of stones where the sheep sit is the top of a buried gate, and **the hill is the Temple**. The stages stay small,
because each is the player’s own part in it. The crews from the valleys do the rest: forty people after the first room,
thousands by the last.

| Room          | What stands there when it’s finished                                                  |
| ------------- | ------------------------------------------------------------------------------------- |
| Threshold     | A gate that forty people can walk through side by side, with lamps as big as carts    |
| Sundial Court | A court as wide as a village. The hand of the sundial is a tower                      |
| Almanac Room  | Nine floors of shelves round a shaft of light, with an almanac for every world        |
| Kitchen       | A hearth for each valley, and tables for all of them at once                          |
| Rain Loft     | A roof so high that it has weather of its own, and a waterfall instead of a gutter    |
| Undercroft    | A forest of pillars, down to the first workshop                                       |
| Crossing      | Bridges between the towers, and roads from all nine valleys that meet indoors         |
| Night Ward    | A thousand beds under a dome of glass                                                 |
| Round Room    | A thousand steps up. A lamp as tall as a mill, and a window that other worlds can see |

It’s called a temple, although nobody ever prayed there. They only listened.

## 3. Pacing

The hours come from `PACES` in `guilds.data.ts` (51 hours for a first book), and each god makes a book about
1.3 times as fast (`divinity.data.ts`). Those are the numbers for a perfect player without breaks, so real
players take longer, but the shares stay the same.

| Book | Hours | Room              | Stages | Temple at the end | Minutes per stage |
| ---- | ----- | ----------------- | ------ | ----------------- | ----------------- |
| 1    | 51.1  | The Threshold     | 20     | 20%               | 153               |
| 2    | 39.3  | The Sundial Court | 14     | 34%               | 168               |
| 3    | 30.2  | The Almanac Room  | 12     | 46%               | 151               |
| 4    | 23.3  | The Kitchen       | 11     | 57%               | 127               |
| 5    | 17.9  | The Rain Loft     | 10     | 67%               | 107               |
| 6    | 13.8  | The Undercroft    | 9      | 76%               | 92                |
| 7    | 10.6  | The Crossing      | 8      | 84%               | 79                |
| 8    | 8.1   | The Night Ward    | 8      | 92%               | 61                |
| 9    | 6.3   | The Round Room    | 8      | 100%              | 47                |
|      | 201   |                   | 100    |                   |                   |

**When a stage opens.** Room _b_ opens once _b_ − 1 books are passed on. Stage _i_ of the _k_ in a room, counted
from 0, opens at `floor(8 × i / k)` open seals. One formula spreads every room over the eight tellings of a book.
Stage 100 also needs the Waking of that book.

**Why this matches the ending.** The utopian ending needs 95% readiness. With everything else complete, that is
still 810 of 900 strength, so it takes nine people: eight gods in the lodge and the player in their ninth book.
Room nine opens in that same book.

- **Somebody who ends the game with six gods** has at most 76%. Their ending works as it does now. They can pass
  the book on, finish the Temple, and read the new scenes with "Read … again".
- **Somebody who already has many books** finds several rooms open at once. Stages from earlier books ask for 40%
  as much, so they catch up in hours, not weeks.

**When it starts.** The ruin is in the valley picture from the beginning, without a word about it. It opens after
chapter 6, "What the fire leaves". That's the chapter in which essence brings writing back on a blank page, so a
second drop can fall on an almanac. Any earlier and it would crowd the bad dreams, the guilds and the Stair.

## 4. How a stage works

One stage is open at a time, with two or three jobs in any order. What's delivered stays delivered. When all are
done, the player taps **Finish it**, the drawing changes, the bonus starts, and there's a line or two to read.

| Job        | What the player does                                                                          | New? |
| ---------- | --------------------------------------------------------------------------------------------- | ---- |
| **Bring**  | Hands over goods, also in parts. Asks for the best tiers that they can make                   | No   |
| **Make**   | Gathers, makes, buys, enchants or performs something, wherever they are                       | No   |
| **Clear**  | A shift on the site. It runs beside any task, for 5 to 15 minutes, also while away            | Yes  |
| **Find**   | Digs in a certain ruin until a certain thing turns up. Always within three digs               | Yes  |
| **Send**   | A familiar carries something there and back                                                   | No   |
| **Listen** | Holds a stone at a wall while rings widen. 20 seconds, or "Let El listen", which takes longer | Yes  |
| **Decode** | Puts three to five known runes in the gaps of an almanac page. A wrong rune costs nothing     | Yes  |
| **Place**  | Chooses where something goes. There's no wrong answer, and the picture shows it for good      | Yes  |

"No" means that `Need` in `quests.data.ts` and `QuestPlanner.questGoals()` can do it already. The goals grow with the
player there, and only softly. A stage takes 8 to 15 minutes of work, mostly beside other work: **about 10%
of the whole playing time**.

- Every job that a telling can make impossible (resting familiars, events switched off) has another one instead,
  as guilds do.
- After a rewrite the goals are worked out again and the finished share stays, as `regrade()` does for quests.
- The Temple doesn't use up one of the three places for quests.

## 5. The hundred stages

`+1%` counts once for each stage, and the ones for the same thing add up. Task speed and XP get half, because they
help with everything.

### 1. The Threshold: book 1. Mrs Merrow, who sells almanacs

| #   | Stage                      | Jobs                                             | Bonus            |
| --- | -------------------------- | ------------------------------------------------ | ---------------- |
| 1   | A path through the nettles | Clear, forage                                    | +1% materials    |
| 2   | One dry corner             | Bring planks, bring cloth                        | +1% goods        |
| 3   | The first lamp             | Bring oil, listen                                | +1% magic        |
| 4   | The fallen lintel          | Clear, bring bars                                | +1% goods        |
| 5   | A door that shuts          | Bring planks, make a tool or an item             | +1% buildings    |
| 6   | Nettles again              | Forage, brew from plants                         | +1% potions      |
| 7   | The boot scraper           | Bring bars, dig twice                            | +1% dig luck     |
| 8   | Forty hooks for coats      | Bring metal, place the first coat                | +0.5% XP         |
| 9   | The visitors’ book         | Bring essence, decode                            | +1% essence      |
| 10  | A letter in the box        | Send a familiar, bring runes                     | +1% trips        |
| 11  | Sweeping, properly         | Clear, clear one dig completely                  | +1% leads        |
| 12  | The second lamp            | Bring oil, catch wisps                           | +1% magic        |
| 13  | Somebody’s umbrella        | Find it in the turf house, place it              | +1% rare finds   |
| 14  | A roof over the porch      | Bring timber, bring planks                       | +1% buildings    |
| 15  | The bell without a tongue  | Find the tongue in the drowned mill, bring bars  | +1% runes        |
| 16  | Moss, but only outside     | Clear, forage                                    | +1% herb mana    |
| 17  | The question over the door | Carve runes, decode                              | +1% runes        |
| 18  | A bench for waiting        | Bring planks, let mana gather                    | +0.5% task speed |
| 19  | The nine pegs              | Bring wood, listen                               | +1% candles      |
| 20  | The Threshold stands       | Bring cloth, oil and bars, light all three lamps | +1% familiars    |

### 2. The Sundial Court: book 2. Hob Tansley, thatcher

| #   | Stage                    | Jobs                                        | Bonus            |
| --- | ------------------------ | ------------------------------------------- | ---------------- |
| 21  | Paving, stone by stone   | Mine, clear                                 | +1% materials    |
| 22  | A dial with no numbers   | Bring bars, bring runes                     | +1% runes        |
| 23  | Whose shadow is that?    | Listen, place a lamp                        | +1% magic        |
| 24  | Hob’s ladder             | Bring wood, find his hook in the turf house | +1% goods        |
| 25  | Straw for the north side | Forage, bring cloth                         | +1% herb mana    |
| 26  | The wrong end of noon    | Decode, let mana gather                     | +0.5% XP         |
| 27  | A cover for the well     | Bring planks, bring bars                    | +1% buildings    |
| 28  | Bees in the wall         | Brew from plants, send a familiar           | +1% potions      |
| 29  | Second paving            | Mine, refine metal                          | +1% essence      |
| 30  | The book in the thatch   | Find Hob’s note, decode                     | +1% leads        |
| 31  | A lamp at each corner    | Bring oil, catch wisps                      | +1% candles      |
| 32  | A seat in the sun        | Bring stone, place it                       | +0.5% task speed |
| 33  | Where the hand points    | Listen, dig three times                     | +1% dig luck     |
| 34  | The Court stands         | Bring stone, runes and oil                  | +1% trips        |

### 3. The Almanac Room: book 3. Ada Fennimore, clerk to the Mill Company

| #   | Stage                      | Jobs                                            | Bonus            |
| --- | -------------------------- | ----------------------------------------------- | ---------------- |
| 35  | Shelves, and more shelves  | Bring planks twice                              | +1% goods        |
| 36  | Drying four hundred pages  | Bring cloth, keep a ritual burning              | +1% candles      |
| 37  | Years from other worlds    | Decode, research                                | +0.5% XP         |
| 38  | Ink that comes when called | Refine from plants, brew from metal             | +1% essence      |
| 39  | A ladder on rails          | Bring bars, bring wood                          | +1% buildings    |
| 40  | The minutes, unabridged    | Find them in the drowned mill, decode           | +1% leads        |
| 41  | A cat for the mice         | Send a familiar, place a cushion                | +1% familiars    |
| 42  | The index of last evenings | Decode, listen                                  | +1% rare finds   |
| 43  | Reading lamps              | Bring oil, bring bars                           | +1% magic        |
| 44  | A page torn on purpose     | Find the other half in the archive, carve runes | +1% runes        |
| 45  | One long table             | Bring planks, chop                              | +1% materials    |
| 46  | The Almanac Room stands    | Bring planks, essence and runes                 | +0.5% task speed |

### 4. The Kitchen: book 4. Rosa Oake, baker

| #   | Stage                      | Jobs                                | Bonus            |
| --- | -------------------------- | ----------------------------------- | ---------------- |
| 47  | The chimney draws          | Clear, bring stone                  | +1% buildings    |
| 48  | Rosa’s oven                | Mine, find its door at the kilns    | +1% essence      |
| 49  | A pan for every hook       | Bring bars, process metal           | +1% goods        |
| 50  | Halfway                    | Bring berries, place a chair for El | +0.5% XP         |
| 51  | The larder shelf           | Brew from plants, bring berries     | +1% potions      |
| 52  | Frost on the inside        | Listen, bring oil                   | +1% magic        |
| 53  | Herbs from the ceiling     | Forage, bring plants                | +1% herb mana    |
| 54  | Bread for nobody yet       | Bring berries, let mana gather      | +1% materials    |
| 55  | The unlucky thirteenth cup | Find it at the kilns, place it      | +1% rare finds   |
| 56  | A stove that stays in      | Chop, bring oil                     | +0.5% task speed |
| 57  | The Kitchen stands         | Bring berries, bars and potions     | +1% candles      |

### 5. The Rain Loft: book 5. Gwenna, Wyn’s mother

| #   | Stage                     | Jobs                                              | Bonus         |
| --- | ------------------------- | ------------------------------------------------- | ------------- |
| 58  | Rafters                   | Chop, bring planks                                | +1% buildings |
| 59  | Slates in the wind        | Mine, clear                                       | +1% materials |
| 60  | Forty jars of weather     | Brew from wood, place the jars                    | +1% potions   |
| 61  | A gutter that sings       | Bring bars, listen                                | +1% runes     |
| 62  | Socks                     | Bring cloth, send a familiar to the weavers’ hall | +1% trips     |
| 63  | Letters that weren’t sent | Find them in the hall, decode                     | +1% leads     |
| 64  | The rain that bends       | Listen, let mana gather                           | +1% herb mana |
| 65  | Shutters, or no shutters  | Place: the Society’s last vote                    | +0.5% XP      |
| 66  | A window to the north     | Bring essence, bring bars                         | +1% essence   |
| 67  | The Rain Loft stands      | Bring cloth, planks and potions                   | +1% magic     |

### 6. The Undercroft: book 6. Una Reed, a neighbour

| #   | Stage                      | Jobs                                       | Bonus            |
| --- | -------------------------- | ------------------------------------------ | ---------------- |
| 68  | Steps going down           | Clear, bring stone                         | +1% dig luck     |
| 69  | Props                      | Chop, bring planks                         | +1% goods        |
| 70  | Broth on the doorstep      | Bring potions, find the bowl in the barrow | +1% potions      |
| 71  | Earth from nowhere         | Dig twice, decode                          | +1% leads        |
| 72  | The folded edge            | Listen, dig in any ruin                    | +1% rare finds   |
| 73  | A lamp for the deep end    | Bring oil, bring runes                     | +1% runes        |
| 74  | The underside of the floor | Clear, place your second-best trowel       | +0.5% task speed |
| 75  | Pillars                    | Mine, refine metal                         | +1% essence      |
| 76  | The Undercroft stands      | Bring stone, bars and oil                  | +1% buildings    |

### 7. The Crossing: book 7. Tobit Lane, toll keeper

| #   | Stage                       | Jobs                                   | Bonus         |
| --- | --------------------------- | -------------------------------------- | ------------- |
| 77  | Four doors in one wall      | Bring planks, bring bars               | +1% goods     |
| 78  | A fifth door, not opened    | Listen, carve runes                    | +1% runes     |
| 79  | Thirty hats                 | Find one at the milestone, bring cloth | +1% trips     |
| 80  | The road that measures zero | Decode, send a familiar                | +0.5% XP      |
| 81  | Signposts indoors           | Bring wood, place them                 | +1% leads     |
| 82  | Tobit’s chair               | Bring planks, bring cloth              | +1% familiars |
| 83  | Lamps on all the roads      | Bring oil, catch wisps                 | +1% magic     |
| 84  | The Crossing stands         | Bring wood, cloth and runes            | +1% trips     |

### 8. The Night Ward: book 8. Ilse Finch

| #   | Stage                      | Jobs                                        | Bonus            |
| --- | -------------------------- | ------------------------------------------- | ---------------- |
| 85  | Nine beds, made            | Bring cloth, bring planks                   | +1% goods        |
| 86  | Something for the nerves   | Brew from plants, forage                    | +1% potions      |
| 87  | Green ink                  | Refine from plants, decode                  | +1% essence      |
| 88  | The star that isn’t one    | Listen, find Ilse’s lens in the observatory | +1% rare finds   |
| 89  | Blankets                   | Bring cloth, let mana gather                | +1% herb mana    |
| 90  | Sitting up with El         | Listen, keep a ritual burning               | +0.5% task speed |
| 91  | What it does when it looks | Decode, research                            | +0.5% XP         |
| 92  | The Night Ward stands      | Bring cloth, potions and essence            | +1% candles      |

### 9. The Round Room: book 9. El

| #   | Stage                       | Jobs                                                 | Bonus            |
| --- | --------------------------- | ---------------------------------------------------- | ---------------- |
| 93  | The last of the rubble      | Clear, mine                                          | +1% materials    |
| 94  | A wall without corners      | Bring stone, bring bars                              | +1% buildings    |
| 95  | Nine names in the floor     | Carve runes, place them                              | +1% runes        |
| 96  | The other Temple            | Listen, decode                                       | +0.5% XP         |
| 97  | The hole in the roof        | Bring essence, bring planks                          | +1% magic        |
| 98  | A wick as thick as a tree   | Bring cloth, bring oil                               | +1% herb mana    |
| 99  | Crossing out the rule       | Place: what stands over the door instead             | +0.5% task speed |
| 100 | Somebody to answer the door | After the ninth Waking: light the great lamp with El | +1% materials    |

Stage 50 and the last stage of each room get a painting and a scene. The other stages get one or two lines.

## 6. Rewards and balance

**A finished room also gives one convenience.** These are suggestions, and none of them multiplies anything big.

| Room          | Gift                                                                |
| ------------- | ------------------------------------------------------------------- |
| Threshold     | One more quest on the board to choose from                          |
| Sundial Court | Mana shaping needs 10% less rest                                    |
| Almanac Room  | Events show what kind of reward each choice gives                   |
| Kitchen       | Potions last 5% longer                                              |
| Rain Loft     | The garden grows 10% faster                                         |
| Undercroft    | Stores hold 5% more                                                 |
| Crossing      | A familiar can set off on the same trip again by itself             |
| Night Ward    | 3% more strength in bad dreams, but **not against the First Dream** |
| Round Room    | No power, only a view: the valley picture from above                |

**Rules**

1. No seal, circle, chapter or ending ever waits for the Temple.
2. One effect never gets more than 8% from it in all, and nothing more than 2% in the first book.
3. A test like the one in `delve.spec.ts` guards both. It should also multiply the Temple with the Stair and the
   attributes, because players will have all three.
4. The pantheon score doesn't change. It adds up to exactly 100, and the tenth circle depends on that.
5. **Readiness doesn't change either.** New deeds and titles have to be left out of it, as `FROM_THE_STAIR` does in
   `readiness.service.ts`. Otherwise a player who is ready today suddenly isn't.

## 7. How the story mentions it

| Where                          | What happens                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Six chapters of the first book | An extra paragraph once the Temple is far enough, added as `withLegend()` does                                      |
| The start of each later book   | A page "From the Temple", beside the page by the new god                                                            |
| The lodge                      | One more sentence in each of the `TIMES` texts                                                                      |
| Quest board                    | "Heard in the valley" about the Temple, in five versions from 0% to 100%                                            |
| Events                         | Eight small events that only happen with certain rooms                                                              |
| Guild leaders                  | One new topic for each guild, about "the temple on the hill"                                                        |
| Lost texts                     | Eight members’ papers, one for each room from the second on                                                         |
| Valley picture                 | The Temple grows in ten steps, from a heap of stones until it fills the skyline and goes off the top of the picture |
| Endings                        | One paragraph in the moderate one, two scenes in the good one, six in the utopian one                               |
| Epilogue                       | One paragraph in "What everybody knows"                                                                             |

**As built.** All of the words are in `listening-world.data.ts`, `listening-moments.data.ts` and
`listening-ending.data.ts`. Section 7 is there in full, with these details:

- A page "From the Temple" needs the rooms of all the earlier books. It stands below the page by the newest god.
- The lodge line for each time needs one more room, and the one after the ending needs the whole Temple.
- The papers are with the lost texts, but the collection book doesn't count them. Otherwise they'd change how ready the
  player is for the end.
- Two titles, for half of the Temple and for all of it, are among those that nobody needs.
- The utopian ending has six scenes in seven paragraphs, because El's name and the coats on the hooks each got a picture.

Percentages never appear in story text. People say "the roof’s on" or "there’s smoke from the chimney", and the screen
shows the number.

## 8. Building it

**Where it goes on the screen.** I suggest the **Buildings** tab, as an area after Stores. It's a building, the
valley picture is already there, and Explore has seven areas. Room pictures, jobs, papers and El share one screen.

**Things in the code that shape the plan**

- The first download is close to its limit: the main file of the last local build is 858 kB, the build warns at 880 kB
  and fails at 950. Texts, stage lists and drawings must load late with `@defer`. Only the small service may load first.
- `PrestigeService` collects all bonuses, so the new service may not depend on `GameService`. A planner connects the
  two, as `guild-planner.service.ts` does.
- `passOn()` and `startTelling()` in `game.service.ts` list what starts again. The Temple isn't cleared in either. It
  only marks its goals as stale.
- The save gets one new optional part. Older saves load without a conversion.
- The id `house` is taken by Nan’s turf house (`RuinId`), so everything here is called `listening`.
- `LastNight` in `last-ending.data.ts` gets one more field, `isTempleWhole`. Without it, the endings stay word for word
  as they are.

- A wonder of the world needs pictures to match. Each finished room gets a painting with tiny people in it for scale, and
  the screen of the Temple scrolls upwards from the gate to the lamp.

**In six steps**, each one something that could go live:

| Step                     | What's in it                                                                              | Done when                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1. The bones of it       | Service, save, stage gates, bonuses, 100 stages as data, tests                            | It survives a rewrite and a new book. The balance test holds |
| 2. The Threshold         | Screen, Bring, Make and Clear, discovery scene, first drawings, stages 1–20               | The first room is fun and never in the way                   |
| 3. The site’s own jobs   | Listen, Decode, Find, Place, each with an easy way                                        | All of it works by keyboard and without quick reactions      |
| 4. Rooms two to five     | Stages 21–67, four members, El up to the vote, hints 2 to 5, her slips about other worlds | A save in book 5 catches up smoothly                         |
| 5. Rooms six to nine     | Stages 68–100, four more members, the other Temple                                        | Stage 100 can't come before the ninth Waking                 |
| 6. The rest of the world | Section 7, endings, epilogue, tips, titles, release notes                                 | Random play finds nothing impossible, readiness is the same  |

The ending is in step 6, but nobody can reach 100% before step 5. If steps go live one by one, a room that isn’t
there yet says "El is still looking for the way in".

**Files:** `listening.data.ts` (stages and numbers), `listening.service.ts`, `listening-planner.service.ts`,
`listening-house.ts` (screen), `listening-jobs.ts` (listen, decode, place), `listening-texts.data.ts`,
`listening-papers.ts`, `listening-drawings.data.ts`, `listening-props.ts`, `listening-world.spec.ts`, `listening.spec.ts`.
Changes in `game.service.ts`, `prestige.service.ts`, `last-ending.data.ts`, `last-ending.ts`, `story.ts`, `lodge.ts`,
`buildings.ts`, `valley-view.ts`, `area.service.ts`, `waiting.service.ts` and `random-play.spec.ts`.

**Tests worth having:** the stages add up to 100 and each has a bonus. Every job is possible at every level at which
its stage can open. Nothing is lost at a rewrite, in a new book or in a backup. No text names Arden, the First
Dream, the Onlooker or the lodge before the player can know about them.

## 9. Other suggestions for the story

In the order in which I'd do them. The first three are part of the plan above, and the others are separate.

1. **The Society has the same flaw as the makers.** They knew everything and helped nobody. Rebuilding the Temple means
   changing its rule from "We don’t knock" to an open door.
2. **A real disagreement.** The Shutters wanted to put out every lamp, so that there’d be nothing to look at. The
   Lamps wanted a window. The player casts the last vote, 800 years late.
3. **Arden distrusts El.** They saw a shadow without an owner in their own valley, on the last evening. For three books
   the player can’t be sure about her either.
4. **El and your own shadow.** Since the second circle, it walks about by itself. It could turn out that they’ve been
   friends the whole time.
5. **Isaura and Una Reed.** One hid from the evening down a staircase, and one stood outside a door with broth. A
   letter between them would tie the Stair to the Temple.
6. **Wilf’s dream.** He slept through the whole first book. He could be the only person who saw the Onlooker, and
   thought that it was rather polite.
7. **A letter from another world.** After stage 100, the fifth door in the Crossing could bring short notes from
   other makers, who are where you were in your first book.
8. **An almanac for the tenth valley.** After the ending, Mrs Merrow prints one for a year that hasn’t happened yet.
   This time somebody buys it.

## 10. Decisions

**Settled**

1. **El comes from a fallen world**, and the same thing is happening to other worlds.
2. **The Temple is monumental**, a wonder of the world and part of its salvation.
3. **The Onlooker is lonely, not evil.**
4. **100 stages in nine rooms**, and the Temple opens after chapter 6.
5. **The utopian ending doesn’t need the Temple**, it only gets better with it. Making it a condition would take that
   ending away from players who are ready for it now.
