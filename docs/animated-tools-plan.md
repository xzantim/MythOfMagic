# Animated tools: design and build plan

Built on the branch `animated-workshop`, as version 0.97.0. Where this plan and the code differ, the code is right. **It gives story details
away.**

## 1. The short version

- The player wakes a tool, and it does **one processing task by itself, at 50% of the player's own speed**: cloth, planks or bars, and nothing else.
- It follows the player's rules: level, materials, mana per loop, chance to fail and bonuses.
- **It gives no XP.** The goods are the player's, but the practice isn't.
- It takes no task slot. It works beside the active task, the queue and the side tasks.
- While it works, it takes a **share of the player's mana income**: 60% at first, so one tool at a time.
- Rewards bring that share down to about 23% by the end of the game, which is enough for four tools.
- It arrives a few minutes after the player finishes the "What to do next" list, with a scene of its own.
- It lives under **Crafting → Processing → Tools**, with one thin line in the bar at the top of every tab.

## 2. How it differs from a side task

The game already has something close, so the two need to feel different.

|          | Side task                       | Animated tool                          |
| -------- | ------------------------------- | -------------------------------------- |
| Opens    | With the first seal             | Early in the first telling             |
| Does     | Any task                        | Processing only                        |
| Speed    | 50%, up to 100% and more        | Always 50%                             |
| Costs    | Nothing                         | A share of mana income                 |
| How many | One, with two rare extra places | As many as the player's mana can carry |

Speed bonuses for side tasks (the _Side work_ perk, the mill's rule and so on) don't touch tools. General task
speed does, because a tool copies the player.

## 3. The rules

### Cloth, planks and bars

A tool can only do the tasks of the Processing skill: weaving cloth, sawing planks and smelting bars. **Refining,
brewing, carving and gathering are never possible**, and no reward adds them. The game checks this when a task is
chosen and again when a save loads, so a changed or damaged save can't get around it.

### Mana

The game has no "regeneration" as such. **Mana income** here means what Magic upgrades and towers make each
second (`upgradeRates().mana`). Mana from eating herbs, wisps, quests and trips is never touched.

- **Upkeep** is the share that one tool takes: 60% at first, and never less than 15%.
- **Reach** is the most that all tools may take together: 90% at first, 95% from the third seal, 100% from
  the sixth.
- **The number of tools** is reach ÷ upkeep, rounded down, and at most five.
- The normal mana price of each loop is still paid on top, as it is for the player.

**A tool only takes mana while it works.** This matters more than it seems. At tier 1 a tool wants a quarter of
a log each second, but one forager or woodcutter brings in a tenth. Early tools will often wait, and paying 60%
for a tool that stands still would feel like a bug.

### What a tool gives, and what it doesn't

| Yes                                                          | No                                            |
| ------------------------------------------------------------ | --------------------------------------------- |
| The goods, with all the player's bonuses                     | Skill XP, also not for loops that fail        |
| Progress for quests and guilds that ask for goods            | Progress for quests that ask for XP           |
| The total of materials processed, so also chapters and deeds | Mastery, and so wisdom                        |
|                                                              | Familiars that learn, or that find the player |

You asked for no XP. Leaving out **mastery and familiars** too is my reading of it: they are the player's
practice under other names, and mastery pays for perks.

This gives the player a real choice. **Every log that a tool saws is a log that taught them nothing.** Someone
who needs levels works by hand, and someone who needs planks wakes the plane.

### Keep back

Each tool leaves some of its material alone, so that it can't use up what the player is saving. The choices are
nothing, **100 (at first)** or half the store.

### When a tool waits

| Why                      | What happens                            | Mana                |
| ------------------------ | --------------------------------------- | ------------------- |
| No materials or mana     | It waits, and goes on by itself         | Free while it waits |
| The store is full        | It waits (the player can turn that off) | Free while it waits |
| The player lets it rest  | It stops, and remembers its task        | Free                |
| Upkeep went up (rewrite) | The newest tools rest first             | Free                |

A waiting tool still counts towards the number of tools.

### Decisions that protect the rest of the game

1. **All the mana still counts as made.** Glyphs come from all the mana ever made. If the tool's part didn't
   count, a player with one tool would earn about 20% fewer glyphs without being told. The mana is made, and
   then the tool uses it.
2. **Gifts still look at the whole income.** Wisps, trips, spells and quests use `rate('mana')`, and that
   doesn't change. Otherwise a player could wake a tool just to get an easier quest.
3. **The rate on the screen is what's left.** `balance('mana')` takes the upkeep off.
4. **Work order:** active task, then side tasks, then tools. A tool never takes the last log from the player.
5. **Time away** works as for everything else: 70% speed, for up to 12 hours.
6. **A rewrite** wakes nothing by itself. With _Standing orders_ the tools keep their tasks.

**Known weak spot:** with a full mana store, upkeep costs nothing that the player would notice. I think that's
fine, because it gives overflowing mana a use, but it's the first thing to look at in playtests.

## 4. Progression

Upkeep = 60% × every reward below, multiplied together. Research adds up among itself first.

| Source        | What                                                                     | Effect         |
| ------------- | ------------------------------------------------------------------------ | -------------- |
| Research      | **Light hands**, 27 ranks, starts again each telling                     | −1.5% per rank |
| Deed          | **Many hands**: tools make 100 goods                                     | −3%            |
| Deed          | **Nobody asked them**: tools make 5,000 goods                            | −4%            |
| Perk          | **A light touch**, bought with wisdom                                    | −15%           |
| Title         | **Keeper of the Quiet Workshop**: tools make 250,000 goods               | −10%           |
| Artefact      | The **worn broom** from the first workshop, which is in the game already | −8%            |
| Mana shaping  | **The Willing Hand**, for a while                                        | −2% per round  |
| Seals 3 and 6 | Nothing to choose                                                        | +5% reach each |

What that gives:

| When                                     | Upkeep | Tools |
| ---------------------------------------- | -----: | ----: |
| The start                                |  60.0% |     1 |
| End of the first telling (rank 8, deeds) |  49.2% |     1 |
| Second telling (rank 10, perk)           |  40.4% |     2 |
| Fourth telling (rank 16)                 |  36.1% |     2 |
| Fourth telling, with the title           |  32.5% |     2 |
| Seventh telling (rank 22, artefact)      |  26.3% |     3 |
| Last telling (rank 27)                   |  23.4% |     4 |

The fifth tool needs an upkeep of 20%. That takes every reward and a shaping of eight rounds or more, and it rests
again when the shaping ends. Shapings of a price normally give 4% per round. This one should give half, or ten
rounds would cut the upkeep by 40%. When fewer tools run than
could, the lower upkeep is still worth something: the player keeps more mana.

Research starts again in each telling, so a player can go back from two tools to one after a rewrite. The first
visit after that should say so.

**More sources for later:** a trophy from the Long Stair (she had a broom swarm), a stage of the Temple, a
Builders' guild reward, a word for the apron, or a ritual that makes tools free while its candle burns.

**Kept out on purpose:** nothing raises the 50% speed. That number is what makes a tool different, and task
speed raises it already.

## 5. Where it goes on the screen

I looked at the running game at 1366 × 768 and at phone size, both early on and with everything open.

### Why not under Magic

Magic was your first idea and it fits the theme, but there are two problems:

- **There's no room on a phone.** The five areas of Magic already take 350 of about 351 pixels.
- **It's far from the work.** Cloth, planks and bars, their prices and the Processing level are on Crafting.

**Processing** has a second row with only _Process_ and _Refine_. A third button fits there on every screen.
Magic still plays its part: tapping the mana in the inventory shows where it goes (see below).

### The Tools area

```
Crafting:  [Processing]  Alchemy  Runecrafting  Equipment
            Process | Refine | Tools •

 MANA   Income 17.0/s    ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░   Tools 10.2/s · You keep 6.8/s
 Each tool takes 60%. You can keep 1 awake.  A second needs 45% or less.

 ┌──────────────────────┐  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
 │ [plane]  The plane   │     A sleeping tool
 │ Saw pine             │  │  Needs an upkeep of   │
 │ ▓▓▓▓▓▓░░░  7.4s      │     45% or less
 │ +1 plank · −10.2/s   │  │                       │
 │ [Change] [Let it rest]│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
 └──────────────────────┘
 What makes them lighter:  Light hands 0/27 · Many hands 34/100 …
```

- **The mana bar comes first**, because that's the real decision: what the tools take, and what's left.
- The picture follows the task: a **spindle** for cloth, a **plane** for planks and a **hammer** for bars.
- _Change_ opens the same tasks as _Process_. On the _Process_ screen itself, a **Tool** button beside the
  skill works like the _Side_ button does now: tap it, then tap a task.
- Before the first tap, the card says what it will cost: "Your mana: +17/s → +6.8/s".

### On every tab

Side tasks have a line each, 45 pixels high. With two of them and the queue, the bar at the top is 240 pixels
high on a phone. With the tabs at the bottom, that's 41% of the screen. Up to five more lines is out of the
question, so **all tools share one line**, however many there are:

```
 [plane ◔] [hammer ◑] [spindle zZ]                       −12.3 mana/s   ▸
```

- Each tool is a small picture with a ring that fills up. One that waits is grey, with the reason in its label.
- A tap on the line opens the Tools area. There's no stop button here, so nobody stops one by accident.
- The line is only there while the player has given a tool something to do.

**Worth doing at the same time:** let side tasks use this line too. That gives phones 45 pixels back in the
late game. It changes something that players know, so it's a step of its own.

### Everywhere else

- **Inventory:** the mana rate is what's left. A small tool beside it shows that something is taking a part.
- **Examining mana:** "Magic +12.0/s, towers +5.0/s, tools −10.2/s".
- **Goods and raw materials:** their rates include the tools, as they do for side tasks.
- **Welcome back:** "Your tools made 412 pine planks."

## 6. How the player gets there

### The moment

The list is "What to do next", which appears after the tutorial (`next-steps.ts`). It has six things: empower
the Wisps, learn some research, finish a quest, build a Pine camp, make an item, and reach level 5 in Foraging,
Woodcutting and Mining.

1. All six are done, whether or not the list was on the screen, because players who skip the tutorial never see it.
   Finishing chapter 4 counts too, for those who leave one of the six undone.
2. **Three more minutes of play** pass, so that it doesn't land on top of the last tick or of another new scene.
3. A new scene turns up on the Story tab, **A spare pair of hands**, with the usual message.
4. The Tools area opens with a dot, and has two short tips.

It stays open for ever after that, also after a rewrite. Players who have already rewritten the myth get it at
once, and the scene goes quietly to its place among the earlier ones.

### Two things the story already says

- **The first tool can't be a broom.** In "Something to sweep with", after chapter 4, the player doesn't own one.
- **The tools can't sweep the floor for the first circle.** The book wants the player to do that themselves. One
  sentence in that scene can turn this into a joke (below).

## 7. The story

### What it's about

The valley is falling asleep, and nobody knows where its strength goes. The tools are the same thing in small:
**whatever gets up and works has taken its waking from somebody.** The player is the somebody. The texts never
say so. They show lamps that burn lower, wisps that sink, tea that goes cold and a lot of yawning, and leave the
player to look at their mana.

There's a second half to it, much later. **The player does to the lamps what the thing in the north does to the
valley**, and without noticing it either. They don't hate the lamps. They were thinking about a shelf. See "The other end of it" below.

The numbers on the Tools screen stay honest. The hints are for the story, not for hiding the price.

### The scene: A spare pair of hands

> You fall asleep at the bench with a plank half finished, and you wake up because somebody is planing it.
> There's nobody there. The plane is going up and down the wood on its own, slowly and very neatly, and a long
> curl of pine drops on the floor.
>
> You think about it over breakfast. Your hands have been full of mana for weeks, and the handle of that plane
> has soaked it up like butter. You try the hammer, and then the spindle. You hold each of them for a while and
> think hard about what you'd like it to do. When you let go, it doesn't fall.
>
> They only know what your hands know, and your hands learn nothing from watching. The plane makes the same mistake at
> the end of a board that you do. It takes twice as long over it, because it stops now and then, as if it were waiting
> for something to arrive.
>
> By the evening there's a neat pile of planks, and you haven't touched one. You ought to be delighted. But the
> lamps are burning lower than they should, and your wisps have come down from the rafters to sit on the floor.
> You've yawned eleven times since supper. You put the plane back on its hook, only to see. It stops moving, and
> all the lamps in the room stand up straight.

### Later hints

**A sentence for "Something to sweep with"**, if the player has woken a tool by then:

> You do ask the plane. It gets as far as the door with the broom, and then it lies down. Some work has to be
> your own.

**Three lost texts**, which turn up when the tools have made enough:

| Goods made by tools | Title                 | Text                                                                                                                                                                        | What the player makes of it                                                                                    |
| ------------------: | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
|                  50 | On the back of a hook | "One at a time. I mean it this time."                                                                                                                                       | It's scratched into the wall where the hammer hangs. There are nine hooks. Eight of them have never been used. |
|               1,000 | A cooper's daybook    | "Monday, two mallets going. Forty barrels. Tuesday, three mallets. Sixty barrels. Wednesday, four. I sat down for a minute. Friday, I think. Who has been feeding the cat?" | The barrels are very good. You go and check that everybody in your own house has had their supper.             |
|              20,000 | Pinned under a chisel | "They never get tired. I asked myself for a long time how that could be. Then I asked myself who does."                                                                     | You read it twice. Then you put the kettle on, and let one of the tools rest until it has boiled.              |

**Log lines**, now and then and never twice in a row:

- The hammer stops when you hold your breath. You try it three times to be sure.
- Your tea has gone cold again. The spindle is warm.
- You wake a second tool, and have to sit down for a moment. (only for the second tool)
- All your tools are resting. You feel as if you'd slept for a week.

**The Unwriter**, one new paragraph in chapter 18, "The workshop at the end":

> It won't sit near the tools. "We had those," it says. "They were so useful. Everybody had one, and then
> everybody had four." It watches the plane go up and down for a while. "Nobody wondered why we were all going to
> bed so early."
>
> You ask if the tools did it. "No," it says. "I don't think so. But it's a funny thing to see from this side."

Chapter 29 says that the sleep "would have happened if none of us had ever touched the book", so the tools can't
be what caused it. That's why the Unwriter says no.

### The other end of it

You asked for a much colder thing in the north: indifferent, uncaring and mysterious. Today the Temple and the
endings make it lonely, curious and polite. It tucks the valleys in because they might be cold, and it asks if it's
allowed to look. **That changes.** What is true from now on (the notes call it the Onlooker):

1. **It harvests the light**, one world after another. That's why lamps go out, and why people get heavy and fall
   asleep.
2. **Nobody ever learns what for.** Not El, not the First Dream, not the gods.
3. **If it notices anybody, it doesn't care.** Nobody can tell which it is. It isn't angry, curious, sorry or shy. It
   never answers, nods or asks.
4. **The earth over the valleys is what's left over**, like sawdust under a bench. Nobody was tucked in. The Unwriter
   only thought that it looked that way.
5. **It's held at bay.** It comes for this world and is rebuffed, because the people care and hold on to their light
   together. The tree and the Temple are how they do it. It isn't beaten, and it doesn't learn anything. It will reach
   for them again, and somebody will be there.
6. **The First Dream stays as it is**, small and lonely, and is still let in. But it's the makers' own loneliness, and
   not a piece of the thing outside. So the endings keep their warmth, and it all comes from people. **It
   doesn't care, and they do**: that's what the whole story is about now.

The old maker still keeps the weight off everybody and is still worn out by it. The tools are the comparison: the
player uses up the lamps a little, for a shelf, without a thought.

**A new scene, "The hook by the window"**, after "The north window" and before the ninth circle. Only players who
have woken a tool get it:

> You need a shelf for the flasks that the night watch leaves everywhere. So you take the plane off its hook and
> show it a board. The lamps sink, as they always do. You don't even look up any more.
>
> Linnet does. "Does the lamp mind?" she asks. You tell her that a lamp can't mind. "Did you ask it?" You start to
> laugh, and then you don't. You've never wished that lamp any harm. You weren't thinking about it at all. You were
> thinking about a shelf.
>
> She has fetched the broom. The dust under the bench is as fine as flour, and it lies in a straight line where the
> board was. You've seen that before. You've dug through it, eight valleys deep. "What was it making?" says Linnet. She
> has always been quicker than you.
>
> You look at the north window. You've spent years wondering what the dark has against you all. It has never crossed
> your mind that it might not care whether you're here. You try to imagine what it could be making, and you get about as
> far as the lamp would, if you asked it what a shelf is for. Then you hang the plane back on its hook, and finish the
> board by hand. It takes you until midnight. In the north, nothing changes.

**The epilogue** ("Two endings") changes for everybody. It's in the list of rewrites below.

After that scene the Tools screen gets one more button, **Thank the lamps**. It lets all the tools rest at once.
It's useful, and it means something by then.

### The thing in the north, stranger

How to make it feel larger than people can understand, without changing what it is:

- **Never describe it.** Show what's wrong with small, ordinary things near it: a hand, a clock, a reflection.
- **Let people measure it, and let the answer be impossible.** The Temple does that already: Perrin's distance is nought.
- **Nobody screams.** Hester would tidy up. The calm is what makes it uncanny.
- **It's never cruel, and never explained.** Words such as "ancient evil" or "unspeakable" would spoil it.

These are additions to the chapters before the endings. Only the line in chapter 31 is replaced.

| Where                  | What's there now                                 | Addition                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chapter 4              | A piece of sky without a star, taken for a cloud | "There's a good wind tonight, and all the other clouds are moving."                                                                                                             |
| Chapter 9, the curtain | "I'd keep that one shut at night"                | "Is it to keep something out?" you ask. It thinks about that for longer than you'd like. "No," it says. "It isn't that sort of thing."                                          |
| "A gap in the stars"   | The gap is three fingers wide                    | Linnet measures it too. Her hand is half the size of yours, and she gets three fingers. So does Hester, from down in the lane.                                                  |
| "The last evening"     | The stars went out, one after another            | You ask if there was any sound. "You know when everybody in a room stops talking at the same moment?" it says. "It was like that. But nobody had been talking."                 |
| "Market day"           | Everybody stops, and gets heavy                  | All the clocks in the square have stopped at the same minute. So has the watch in the carter's pocket, and that hasn't gone since his father died. It has moved on to be there. |
| Chapter 21             | The page goes dim, as if somebody bent over it   | All the words are still on the page. But the ink is grey now, as if the page had lain in the sun for years.                                                                     |
| "Ten past three"       | The sleepers turn their heads to the north       | There's an empty cradle at the mill. Nobody has touched it for years. On Wednesday morning it's facing north too.                                                               |
| "The north window"     | The flames lean to the north                     | You can see one of them in the dark glass, with its reflection. They ought to lean towards each other. They're both leaning the same way.                                       |
| Chapter 31, the name   | "Something else has heard your name as well"     | Cut "Something else has heard your name as well". Instead: You wait for something to answer. Nothing does. The lamps would have leaned for any name.                            |

**Log lines**, rare, from chapter 9 on:

- You count the lamps on the ridge and get one too many. You count them again, and it's right.
- The birds stop. Then they go on, from the middle of the same note.
- You look up from your work, sure that somebody has asked you a question.
- At ten past three all your tools stop, for about as long as it takes to breathe in. (after "Ten past three", with a
  tool awake)

### The colder rewrites

These passages contradict the new version, so they have to change. Each one is a draft for you to approve.

**Chapters and scenes**

- **"The last evening"**, now "like somebody bending down to look into a cradle":
  > It was like somebody going through a house and putting out the lamps, who doesn't know that there's anybody in it.
- **Chapter 36, "The Waking"**, now "the dark has turned to see who's there now. You've never been looked at like that.
  You look back":
  > High above you, the dark takes hold of the light, all of it at once, as you'd pick up a pencil. If it can tell that
  > somebody new is holding the other end, it doesn't care. But you do. You think of Wilf, and the bread, and you don't
  > let go. It pulls once more, and then it stops pulling, and you find your balance.
- **Chapter 39, "Two endings"**, now "it likes to look at lights, and it was never as angry as people thought":
  > It was there before anybody else, and it came for the light. You don't know why. It wasn't angry with anyone. If it
  > ever knew that there was anyone, it didn't care. "But we did," you say, "so it couldn't have it." You tell them to put
  > a lamp in the window, and to leave the curtains open. When they ask if it'll come back, you say yes, and that
  > somebody will be up.

**The Temple**

- **"The folded edge"** (stage 76), now ends with "something tucked them in". The edge is no longer folded, so the title,
  the name of the stage and the painting change too. New title: **The straight edge**
  > There are no roots and no stones, and it's as fine as flour. At the bottom it stops in a straight line, as if
  > something had been lying there, and had been picked up afterwards.
  >
  > You've seen that before, but not in a trench. You've seen it on your own floor, under the bench, every time that you
  > saw a plank. "El," you say, "I don't think that anybody buried them. I think this is what was left over."
- **Ilse's letter** (stage 87), now "it's much too big to look at anybody gently":
  > It isn't making us sleep. It's using the light, and we happen to be what the light is for. I'd call it an onlooker,
  > because we have to call it something. I don't know if it has ever seen us. I don't think
  > that it would make any difference.
- **"The Onlooker"** (stage 92), now "It's only looking":
  > "It isn't doing anything to us," you say. "It's doing something else, and we're in the way of it." El nods. "We were
  > so sure that it must want something from us," she says. "That would've been easier."
- **"What it likes best"** (the child in the night ward), now "Us," she says:

  > "Nothing," she says, as if you ought to have known. "It's busy." Then she breathes on the glass, draws a face on it,
  > and goes to bed.

  The other choice loses "it isn't bored yet". She now holds up your work until she's sure that it isn't going to look.

- **"Somebody to answer the door"** (stage 100), now it moves back like somebody who's standing on your foot:
  > Nothing happens. Everybody waits. Then the dark comes down over the great window, and the lamp sinks to a blue spark.
  > You feel yourself getting heavy. Somebody on the stairs takes hold of the next person's hand, and so does everybody
  > else, all thousand steps of them, and the lamp comes up again. It comes up until you can't look at it. The dark slides
  > off the glass.
  >
  > "We had a lamp as well," says El. "We never had anywhere for it to shine out, and I was up here by myself." You ask if
  > it'll come back. "Of course it will," she says. "It doesn't care. We'll have to do that for it."
- **What El says to a player who has rewritten the myth**, now "It doesn't mean any harm":
  > "It's called the Onlooker. It doesn't mean anything by it, and it's putting out every light there is."

**The endings**

- **The bad ending**, now "It's only curious, and it's so heavy":
  > The patch without stars comes right down over the hill, for the last lamp. It isn't angry with you. That's the worst
  > thing about it. You shout at it, and you might as well be shouting at the winter.
- **At the gate**, where the dream says that the dark dreamed it first:
  > There's one thing that you still don't understand. If the dream only wanted company, then what put out the lights? The
  > dream turns round and looks up, at the patch of sky without any stars, and it moves a little closer to your legs.
  > "Not me," it says. "That." Nobody moves. It's so large that you can't see where it ends.
- **At the gate**, now "They'd all gone to sleep, and it thought that they'd be cold":
  > So that's what has been there at the end of every world. You ask the dream what it wants. "I called to it," says the
  > dream. "For longer than there's been anybody else. I don't think that it's the kind of thing that hears." It takes
  > the light, and when there's none left it goes on to the next one. You think of the earth in the trench, as fine as flour.
  > Nobody laid it over those straight beds. It only fell there.
- **At the gate**, now "so that it can see how many there are":
  > You can't hurt something like that, and you can't ask it to stop. But you can stop being the last light. It
  > reaches down for the lamps, and you all hold on to them. When one goes out, whoever is next to it lights it again.
  > Nobody lets go, and after a long time the dark lifts off the hill with nothing in its hand.
- **The long watch**, now "it's still leaning in to look":

  > Whatever is up there, it'll be back tomorrow, and you'll have to hold it off again.

  With the Temple, El still talks to the dark. "But it leans a little less when somebody talks to it" becomes:

  > It has never once answered. She says that she isn't doing it for the dark.

- **The morning after, in the two best endings**, now it looks at the leaves and the two on the doorstep:
  > What was in front of them has gone back to where it came from. It came down once more before it got light. You felt it
  > take hold of the tree and pull, and the tree has roots now, and all of you in it. It didn't move by a leaf. The dark
  > will try again. It doesn't care how often. But you do, all of you, and nobody gets heavy.
- **The feast**, where Hester carries a lamp to the north side and lays a place for it, and the flame seems to nod. She
  still carries the lamp, but the place is for whoever keeps watch:
  > "That's for whoever's turn it is," she says. "It'll be back, and it won't care that we're having our supper. So
  > somebody ought to sit here who does." She sits down there herself, with a bowl of soup. The flame leans over a
  > little, and she moves the lamp closer, and it stands up straight again.
- **The feast with the Temple**, now "It wants to know if it's allowed to look":

  > "It doesn't care that we're having a party," says the First Dream. It has climbed onto a bench so that it can see over
  > the hedge. You ask if that makes it sad. The dream thinks about it, with its mouth full. "It used to," it says. "But
  > you know."

  The two stars that close and open like eyes go away, in the text and in the painting. "They were all going out.
  They can feel it too. It's stopped leaning" becomes "They were all going out, one at a time. Now they can see that
  somebody held on."

**What stays:** the heaviness, the lamps that lean, the frost, "ten past three" and "It's looking in". People say that
it _looks_ because they have no better word, and the later rooms show that they were wrong. Chapter 14 stays too: "as if
somebody had tucked them in" is now a kind guess, and the truth is worse.

**What it costs:** the endings lose a little comfort, because the danger isn't over for ever. They gain something
too: the people aren't lucky that it was kind, they saved themselves. The dream, the old maker and everybody else
are as they were. The tree still means that no god has to hold the world up alone, so "the cycle is over" stays
true. It also has to be right everywhere at once, so it's better as **a change of its own**, before the tools or
after them. [The Temple's story notes](listening-house-story.md) have to change with it.

## 8. Existing saves

### Example: a player at the end of chapter 4

Chapter 4 ends with 75 upgrades and buildings bought. So this player has at least that, 30 materials processed
and 5 digs. They haven't rewritten the myth, so they have **no side task**. A tool will be their first way to do
two things at once. Next they need chapter 5: every skill at level 15, and **20,000 mana, 100 of the third plant
and 40 of its berries** for the first circle.

**What happens when they load the game:**

1. The save has nothing about tools, so nothing is awake. The time they were away is added up exactly as before.
2. The game sees that they're far enough. After three minutes of play the scene turns up as news, in its place
   after chapter 4, and the Tools area opens.
3. No tool starts by itself. Their mana income doesn't change until they wake one.
4. The deeds for tools start at 0. What they processed by hand doesn't count, because it wasn't made by tools.

**What had to change in the plan for them:**

- **The list isn't enough as a condition.** Someone can finish chapter 4 without ever helping with a quest, which is
  one of the six things. They'd wait for the tools without knowing why. So the end of chapter 4 opens them too, for
  old and new players.
- **Scenes can pile up.** "The neighbour's bees" and "Something to sweep with" come at this point as well. The tools
  wait until three minutes after any other new scene.
- **The broom scene may be read already.** The extra sentence about the plane only appears if the tools came first.
  The save knows the order of the scenes, so a page never changes after it has been read.

**What it costs them.** This is where a tool can hurt. An example with a mana income of 40/s, saving 20,000 mana
for the circle from nothing:

| What the tool does       | Upkeep | Price of its loops | Left | Time to 20,000 |
| ------------------------ | -----: | -----------------: | ---: | -------------: |
| No tool                  |      – |                  – | 40/s |          8 min |
| Tier 1 (5 mana a loop)   |   24/s |              0.7/s | 15/s |         22 min |
| Tier 2 (25 mana a loop)  |   24/s |                3/s | 13/s |         25 min |
| Tier 3 (130 mana a loop) |   24/s |               10/s |  6/s |         58 min |

The upkeep is only part of it: **at tier 3 the loops cost a good deal too**. With less than about 25/s of income, a
tier 3 tool uses up more than what's left, and the player's savings go _down_. So the Tools screen must:

- show upkeep **and** the price of the loops in "You keep", and turn red below zero;
- say what it means for the next circle: "20,000 mana: 58 min, or 8 min with your tools at rest".

The tool is still worth it at this point, because buildings need planks and bars while the player is out picking
the third plant. It just shouldn't be on all the time, and that's the choice this feature is about.

**Keep back** protects them as well: a tool that weaves the third plant leaves 100 alone, which is exactly what the
circle needs.

### Everybody else

| Save                                  | What happens                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| Still busy with the list              | Nothing until it's done, like a new player                                   |
| List done, before chapter 4           | Three minutes of play, then the scene                                        |
| Chapters 5 to 8                       | The same as at the end of chapter 4                                          |
| Chapter 9 or later, or has rewritten  | The tools open at once with a message, and the scene is quietly in its place |
| Past the ninth circle                 | "The hook by the window" is added quietly, once they've woken a tool         |
| Has everything in the collection book | A new title must not make a full book incomplete: see below                  |

- **The message for experienced players needs code of its own.** An area that's already open when a save loads isn't
  announced. `load()` has a pattern for this, which side tasks used when they were new.
- **The collection book** counts titles. The new one should stay out of that count, like the titles from the endings.
- **Going back to an older version** is safe. It ignores the part about tools and the scenes that it doesn't know.

### The colder story

It changes nothing in a save: the ids of all scenes and rooms stay the same. But the texts are read from the game and
not from the save, so somebody who has finished the story finds **different words when they reread a page or an
ending**. The news should say so, without giving anything away. A player at the end of chapter 4 has only read the
star that's missing, so for them it was never any different.

## 9. How to build it

| File                                               | What                                                                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `animation.data.ts` (new)                          | The numbers: 60%, 15%, 90%, 50%, five tools                                                                                  |
| `animation.service.ts` (new)                       | Which tools are awake, their tasks and progress, upkeep, reach, saving                                                       |
| `game.service.ts`                                  | `playThrough()`, `balance()`, `rate()`, the glove rule, rewrite, saving, the away report                                     |
| `animated-tools.ts`, `tool-line.ts` (new)          | The Tools area, and the line in the bar                                                                                      |
| `crafting.ts`, `view-state.ts`, `area.service.ts`  | The third Processing button. `area.service.ts` must learn that Processing can have a later area too                          |
| `paths.data.ts`                                    | A new effect, `toolUpkeep`, so that deeds, titles and shapings can use it as they are                                        |
| `interludes.data.ts`, `interlude.service.ts`       | The scene. Interludes only wait for levels and chapters now, so they need an extra condition. The second scene needs one too |
| `chapter-texts.data.ts`, `interlude-texts.data.ts` | The additions to existing scenes                                                                                             |
| `totals.service.ts`, `lore.data.ts`                | A new total, goods made by tools, and the lost texts                                                                         |

**The one hard part is in `playThrough()`.** A step can be a tenth of a second or many hours. For each step:

1. Make the mana, count all of it as made, and hold the tools' part back.
2. Do the active task and the side tasks, then the tools.
3. Work out for how much of the step each tool really had materials, and give back the rest of its part.
4. Then put away what doesn't fit.

Holding it back first means that mana can never go below zero.

Tool progress is kept **per tool**. Side tasks keep theirs per task, which wouldn't allow two tools to do the
same one. Old saves need no conversion: the new part is simply missing. The save version can stay at 5.

### Steps

Each one can be played and tested on its own.

1. **Rules:** the service, upkeep, time away and saving, with tests and no screen.
2. **Screen:** the Tools area, the line, the inventory and the examine card.
3. **Arrival:** the condition, the scene and the tips.
4. **Progression:** research, deeds, perk, title, artefact, shaping and seals.
5. **Story:** the lost texts, the log lines, and the additions to existing scenes.
6. **The colder north:** the rewrites from section 7, two paintings, the Temple notes and the news. This is a change of
   its own, and doesn't need any of the other steps. "The hook by the window" needs it, so that scene comes after it.
7. **Balance:** play the first two tellings with and without tools, then the version and the news.

### Tests that matter most

- One tool makes exactly half of what the player makes in the same time, with the same bonuses.
- A tool adds no XP, no mastery and nothing for familiars, but its goods count for quests and chapters.
- One 8-hour step gives about the same as many short ones, for goods and for mana.
- A tool with no materials costs no mana, and mana never goes below zero.
- The mana total and the glyphs are the same with and without a tool.
- A save from the end of chapter 4, without a quest done, loads with the same amounts as before. It gets the scene
  after three minutes of play, and not together with another one.
- A save with a rewrite gets the area and the message at once.
- A tool never takes the material that it should keep back.
- A tool refuses every task that isn't cloth, planks or bars, also from a changed save.
- A new player's scene doesn't come before all six things are done or chapter 4 is, and comes without the tutorial too.

### Risks

- **Processing falls behind:** seals look at the lowest level as well as the average. A player who leaves all their
  processing to tools gets stuck on that one skill, so the Tools screen has to say plainly that tools teach nothing.
- **Wisdom:** all perks together may not cost more than mastery can give. They cost 98 of 162 now, so there's
  room for one more.
- **Size:** the line in the bar is part of the first download, which has a limit. The rest can load late.

## 10. Open questions

1. **Are the colder endings right?** They touch the last pages of the game, so they matter most.
2. **Are the texts right?** They're first drafts, to show the tone and how strong the hints are.
3. **Mastery and familiars:** is it right that tools give nothing there either?

Decided: only cloth, planks and bars; no XP; the area goes under Crafting, for the reasons in section 5.
