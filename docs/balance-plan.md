# Balance pass: design, as built

Status: built on the branch `balance-pass`. _(measured)_ comes from `src/app/pacing.spec.ts`, where a simple player goes
through the real game. _(estimate)_ is worked out from that, and nobody has played it yet.

## 1. Goals and decisions

| Question                                     | Decision                                                             |
| -------------------------------------------- | -------------------------------------------------------------------- |
| How long is the first book for a 50% player? | About **40 hours at the screen**. It's the basis for the later books |
| Do the later books shrink too?               | Yes. Each god still makes a book about 1.3 times as fast             |
| Do carts work while the game is closed?      | Yes                                                                  |
| May the big jumps in level from the void go? | Yes, except for gold                                                 |

## 2. How long it takes

Hours at the screen for the first book _(measured)_:

| Player                                                                                          | Telling 1 | 2       | 3       | 4       | 5       | 6       | 7       | 8       | Book         |
| ----------------------------------------------------------------------------------------------- | --------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------------ |
| An hour twice a day, looks every 5 minutes                                                      | 6.3–7.1   | 3.0–3.5 | 3.3–4.2 | 3.9–6.4 | 3.0–3.5 | 2.4–2.9 | 2.9–3.3 | 6.7–7.4 | **34 to 35** |
| The same, but looks every 10 minutes                                                            | 6.2–6.7   | 4.8–5.2 | 4.5–5.5 | 5.2–6.5 | 3.3–6.0 | 4.0–5.2 | 3.2–3.5 | 7.0–8.2 | **40 to 44** |
| Never leaves, and hardly ever looks away (one run, from before the player used carts and wisps) | 4.3       | 2.6     | 3.7     | 1.6     | 1.4     | 1.3     | 3.5     | 3.6     | **22**       |

A 50% player is somewhere between the first two, so a little under 40 hours, in roughly three weeks of two hours a day. The
simulated player isn't a person: it makes some mistakes that nobody would, and skips systems that many would use. Trust
the comparison between two versions more than the hours themselves.

All nine books, for a player who looks every 10 minutes _(measured: three players, but only two got through book 8 and one
through book 9 before the run was over)_, next to a plan where each book is 1.3 times as fast as the one before:

| Book                            | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | All      |
| ------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | -------- |
| Plan                            | 42  | 32  | 25  | 19  | 15  | 11  | 9   | 7   | 5   | ~164     |
| Measured                        | 42  | 31  | 25  | 17  | 13  | 11  | 9   | 7   | 6   | **~162** |
| Before the two changes below    | 41  | 23  | 16  | 13  | 13  | 12  | 11  | 11  | 10  | ~149     |
| Looks every 5 minutes, 1 player | 35  | 22  | 17  | 13  | 8   | 7   | 5   | 4   | –   |          |

Without them, books 2 to 4 were far too short, and from book 5 on they hardly got any shorter. Two things fix that:

- **Levels take more XP in the earlier of the later books**: 13 times as much with one or two gods, then 11, 9, 3 and 2 times, and
  nothing extra from seven gods on (`XP_NEEDED` in `divinity.data.ts`). The lodge shows it.
- **The gods help with the Waking.** Each one has everything ready for the circle of their seat, and brings one of the nine gifts.
  The level and the seals of a circle stay. So the last telling no longer takes about 5 hours in every book.

Players who look more often still go faster than the plan in book 2 (1.6 times).

**The best ending** is within reach at the end of book nine _(simulated, four players who collect everything)_. They got
it 0 to 21 hours after the last Waking, after about 114 to 175 hours in all. They had whole guild lines in
most books, all the research in one telling, the whole Temple and nearly the whole collection.

The god of the Hearth brings time away back to full speed, which makes the books after it a bit shorter still.

## 3. Pacing

- **XP:** each level needs 10% more than the last up to level 20, 5.5% more up to level 99, and 7% more after that. It was
  10%, then 16.5% up to level 131, then 11.5%.
- **`PACE`** stays as it was. Without it the book was hardly shorter.
- **Folios and footnotes** come from XP, so their sum has new numbers, and a level is worth about what it was. XP past the
  level limit still counts for little.
- **Each chapter belongs to a telling** (`sealsForChapter`). Otherwise the big reveals came a telling early, once several within
  12 minutes. A save keeps the chapters that it has.
- **The last ruin waits for chapter 30**, in which the player digs down to it, and the page that all five guilds share waits
  for chapter 28. Somebody who loved digging found the first workshop three tellings early, and its letter gives both away.
- **Story goals** fit the new totals, so that the chapters still come one at a time. "Nine lamps" asks for 190 items
  instead of 600. Simulated players got stuck there for good, because crafting skips tiers that they had outgrown.
- **Circles** from the third on come about halfway through a telling. They used to need nearly the level of the seal, so all the
  chapters behind them came in the last minutes. Each circle now also names the seals that it needs (`seals`), so that a
  telling keeps its own circles. Seals keep their levels.
- **Gifts** wait for all seven seals, and the first three come from goods of tiers 18 to 23, so the last telling starts with them.
- Circles, gifts and the Waking cost less. Before, players were at the highest level for hours, only to save up for them.
- **Guilds:** `PACES` has new hours and levels from the same simulation.
- **Saves** go to version 6. Every skill keeps its level, and its progress to the next. They have a new key in the
  browser (`SAVE_KEY`), because a tab with the older version would take a new save for a very old one and empty its stores.
  The old save stays where it is.

## 4. A full store makes the task wait

A task never starts a loop whose goods have no room. It waits, uses nothing, and gives no XP, mastery or rare finds. It goes on
by itself once there's room. If something else in the queue can go on, that goes first.

| Where             | What the player sees                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Active task bar   | From 90%: "full in 4m". When full: "No room for more herbs: no XP" and **Send half to the valley** |
| The skill's tab   | A grey XP bar with "waiting", and a note with both ways out: give half away, or a bigger store     |
| Task card         | "Full, so no XP"                                                                                   |
| Side tasks, queue | That they wait for room                                                                            |
| Welcome back      | "Your work waited for 3h 25m, because you had no room for more herbs", with the same two buttons   |
| Tips              | "Nearly full" explains both ways out. "No more room" points at the button the first time           |

## 5. Giving to the valley

- The three works take everything from their store, not only raw materials: the apothecary the Herb loft, the log road the
  Timber yard, and the mana channels the Ore vault. Made goods count for what went into them, plus a quarter.
- **Carts** each take a quarter of a store when it's full, and are back after an hour, also while the game is closed. The first comes
  after the first gift, and two more with seals 3 and 6. They only take what the player is making, and each work has a
  switch for them. That replaces "Keep this much" in the first design. It's simpler, and a cart always leaves more in the
  store than a quest can ask for.
- Every fifth level of a work finishes something in the village, and brings mana worth 15 minutes.

## 6. Limits on XP rewards

| Source                                                                 | Most levels, per skill |
| ---------------------------------------------------------------------- | ---------------------- |
| The void, ember (red) and below                                        | 10                     |
| The void, first morning (gold)                                         | No limit               |
| Quests, chains, festivals, guilds, events, days of the week and spells | 5                      |
| Ordinary work, also while away                                         | No limit               |

When a limit takes away more than half of a reward, the rest becomes mana. Otherwise XP quests would be the worst ones late in
a telling.

## 7. Time away

Half speed instead of 70%. Hale Marrin's telling takes off less than before (`SHEPHERD_AWAY` 0.7), so that it
stays at today's 35%.

## 8. What to watch

- **Turning points** (a chapter, circle, gift or seal) are at most 2.8 hours apart for the player who looks every 5
  minutes, and mostly 2.3 or less _(measured)_. For the one who looks every 10 minutes it's up to 4.5. In the second book it's at most 1.6 and 3. It was about 5 and 7. The starts of tellings 3 and 5 also have a free perk to choose, which comes on top of these: see `perk-choices.md`.
- **The first telling** is the longest but one. That is the tutorial and every new system, so it may be right.
- **Large collection goals**, such as potions or digs, were made for a longer game and haven't changed.
- **Work for guilds, the Temple and quests** is never more than 90% of a store, because work in a full one doesn't count. Before
  that, the last books asked for up to 30 full stores and more.
- **The Long Stair** isn't simulated. The player who collects gets a floor for free whenever their guild asks for one, and the secrets
  one at a time every 4 hours.
- **Three short scenes in telling 1** (Four small candles, The river at a walk, A line missing) can turn up together for a
  player with uneven levels. With higher levels they could come too late for one who keeps them even.
- **Hearth** is now worth more than before. If everybody picks it first, make it 75%.

To measure again, set `PACING` to `steady`, `half`, `perfect`, `slow` or `evening`:

```
PACING=steady PACING_SEED=2 PACING_BOOKS=2 PACING_MS=270000 VITEST_MAX_WORKERS=1 npx ng test --watch=false --include src/app/pacing.spec.ts
```

`PACING_BOOKS=9` plays all the books, and `PACING_COLLECT=1` makes the player collect everything and go for the best ending.
