# Perk choices for tellings 3 and 5: design

Status: both choices are built, on the branch `balance-pass`. _(measured)_ comes from seven runs of `src/app/pacing.spec.ts`. _(estimate)_ is
worked out from those.

## 1. What they're for

The start of tellings 3 and 5 is quiet. The log now also counts choices, and that changed the picture: halfway through each
telling **the player's path splits**, and that already fills part of the gap.

Hours into the telling, without the new choice _(measured)_:

| Player                 | Telling | Path splits | Circle or next chapter |
| ---------------------- | ------- | ----------- | ---------------------- |
| Looks every 5 minutes  | 3       | 1.5–2.0     | 2.3–3.0                |
| Looks every 5 minutes  | 5       | 1.3–1.8     | 1.3–3.3                |
| Looks every 10 minutes | 3       | 2.5–3.0     | 3.0–4.3                |
| Looks every 10 minutes | 5       | 1.3–2.7     | 3.3–3.5                |

So what is left is the stretch **before the path splits**. That's where the choice goes, and one in each of the two tellings is
enough.

## 2. How a choice works

- **When:** at 350 skill levels together in telling 3, and at 500 in telling 5. That's about 0.5 to 1.5 hours in
  _(measured)_. It counts all levels together, because the lowest level stays low for a long time and then jumps.
- **What:** three new perks are on the table, and the player takes one **for free**.
- **The other two** join the ordinary list of perks, for wisdom. So nobody loses anything for good, and the choice is only
  about which comes first.
- **For ever:** like every perk, it stays through rewrites and into later books.
- **Changing your mind:** "Choose again", once after each rewrite, also puts the three back on the table.
- **Only once:** later books don't bring these choices again. They have the seal gifts there, at every seal.
- **Older saves:** a player who is already past the mark gets the choice the next time they open the game.

It looks like the path splitting: a celebration, a dot on the Story tab, and three cards. Until the player chooses, it waits, and
nothing stops.

## 3. The perks

Together they cost 37 wisdom. With the 106 of the perks that are there, that's 143, and mastering everything gives 162.

None of them adds speed or XP by itself. The book is at about 38 hours, a little under the 40 that we want, so more speed would take
it further away.

### Telling 3: full stores and your path

By now the player knows full stores, carts and paths.

| Perk                      | What it does                                                                                                                                                                          | Who it suits      | Wisdom |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------ |
| **Second thoughts**       | Once in each telling, you can change to the other way where your path splits                                                                                                          | Who likes to plan | 5      |
| **A fair swap**           | Once an hour, when a store is three quarters full, swap half of it for a third as much of another material of the same kind and tier. It gives no XP, and doesn’t count for the story | Who plays by hand | 6      |
| **Something in the cart** | Each cart that comes home from the valley brings a wandering wisp, if there's room for one                                                                                            | Who is often away | 6      |

"A fair swap" and "Something in the cart" both make a full store useful. That's the lesson of the balance pass, as a reward.

### Telling 5: what you carry along

By now the player has rewritten four times, and knows what they miss each time.

| Perk                      | What it does                                                                                                         | Who it suits                  | Wisdom |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------ |
| **A bookmark**            | Mark one store. A quarter of everything in it comes along when you rewrite, as far as it fills half of the new store | Who prepares before a rewrite | 7      |
| **A teaching hand**       | Choose two skills. The second gets a third of the XP that work brings the first                                      | Who has one skill behind      | 7      |
| **A standing invitation** | Choose one person. There's always a quest from them on the board, if they have one that you can do                   | Who plays for quests          | 6      |

## 4. What I left out

| Idea                                       | Why not                                                                             |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| You gather something else while you wait   | It gives XP again with a full store, which is exactly what the balance pass stopped |
| Turn a quest down for another one          | Players can do that already                                                         |
| More places in the queue                   | The Wild lands challenge gives those                                                |
| Faster tasks, more XP, cheaper circles     | They shorten the book and don't fill a gap                                          |
| A choice in every telling                  | The other tellings don't need it, and a choice is only special while it's rare      |
| New rewards for the seals or the old perks | They come with a rewrite or with mastery, so not in the quiet stretch               |

## 5. What it should do to the pacing

|                                                      | Now                                                  | With the choices                   |
| ---------------------------------------------------- | ---------------------------------------------------- | ---------------------------------- |
| Longest wait for something at the start of telling 3 | up to 2.0 h, or 3.0 h for who looks every 10 minutes | about 1.2 h, or 1.6 h _(estimate)_ |
| The same for telling 5                               | up to 1.8 h, or 2.7 h                                | about 1.1 h, or 1.9 h _(estimate)_ |
| Length of the book                                   | 31–36 h and 42–43 h                                  | about the same _(estimate)_        |

**Risks**

- **A bookmark** and **A fair swap** save some work, so they can shorten tellings a little. If the book gets more than an hour shorter,
  lower the quarter to a tenth first.
- **Something in the cart:** up to three carts come home each hour. Wisps only wait up to the usual number, so time away can't
  pile them up, but somebody at the screen can catch them all. Measure this one by itself.
- **A teaching hand** helps the lowest skill, and that's what a seal waits for. Together with "A patient note" in later books it
  may be too good.
- **Second thoughts** is worth nothing with the god of Doors, who already gives both ways. By then the player is in another book.

### Measured

The simulated player now gives to the valley once, so it has carts, and it catches wisps. It did neither before.

|                                         | Looks every 5 minutes | Looks every 10 minutes |
| --------------------------------------- | --------------------- | ---------------------- |
| Telling 3: when the choice comes        | 0.8–1.3 h             | 1.0–1.5 h              |
| Telling 3: quiet start before and after | 1.3–1.8 h → 0.8–1.3 h | 2.0–3.7 h → 1.0–2.2 h  |
| Telling 5: when the choice comes        | 0.6–1.0 h             | 0.5–1.2 h              |
| Telling 5: quiet start before and after | 0.7–1.8 h → 0.6–1.0 h | 1.0–2.3 h → 0.5–1.2 h  |

Hours for the book, on average over the same six runs, three of each player. The perks of telling 5 come on top of
"Something in the cart", so compare those with that one:

| Perk                  | Hours |
| --------------------- | ----- |
| None                  | 37.8  |
| Second thoughts       | 38.5  |
| A fair swap           | 37.6  |
| Something in the cart | 38.0  |
| A bookmark            | 38.6  |
| A teaching hand       | 37.1  |
| A standing invitation | 37.5  |

Single runs differ by up to 4 hours, so only one of these says much: A teaching hand was faster in five of six runs, by
about an hour. If that turns out to be too much, pass on a quarter instead of a third.

The simulated player finishes only about 20 quests in a book, so it says little about **A standing invitation**. But a guest
takes somebody else's place on the board, so the player gets other quests and not more of them.

**Changed while building:** a swap stays within one kind, such as raw for raw, or cheap plants would buy runes. It works from
three quarters full, because a cart takes a quarter of a full store straight away. A bookmark fills at most half of a new store, or
its tasks would have no room and give no XP. A teaching hand shares XP from work only, or it would get round the limit on rewards.
After a "Not now", a guest stays away until another quest has gone.

## 6. Building it

| Part            | Where                                                                                                                              |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Perks and marks | `perks.data.ts`: six perks, and which three come at how many levels and with how many seals                                        |
| The choice      | `perk.service.ts`: a list of chosen perks beside the learned ones. They cost no wisdom, and `has()` looks at both                  |
| Saves           | One new field, with an empty start value, so the save version stays at 6                                                           |
| Screen          | A card like `path-turn.ts`, and the dot and celebration that the path has                                                          |
| The rules       | `takeTurn`, `sendToValley`, `moveCarts` and the rewrite in `game.service.ts`, where XP is added, and the quest board               |
| Checks          | A test for each perk, one for an old save, and the wisdom test that is there already. Then the simulation with each perk by itself |

What the player sets for a perk is in `perk-settings.ts`, under Rewrite, and for the guest on the quest board too.
