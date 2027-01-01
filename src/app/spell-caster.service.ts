import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { potShards } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { MAX_FAMILIAR_LEVEL } from './familiars.data';
import { FeedbackService } from './feedback.service';
import {
  Amounts,
  FAMILIES,
  Family,
  FamilyId,
  ResourceId,
  SkillId,
  TIERS,
  TIER_LEVELS,
  Task,
  Tier,
  listAmounts,
  nameFor,
  rawId,
  runeId,
} from './game.data';
import { GameService } from './game.service';
import { MomentService } from './moment.service';
import { MomentumService } from './momentum.service';
import { PotionService } from './potion.service';
import { PrestigeService } from './prestige.service';
import { SpellService } from './spell.service';
import {
  LEAST_POWER,
  RUNE_LETTERS,
  RuneLetter,
  SPELLS,
  SPELL_CANDLE,
  SPELL_LEARNING,
  SPELL_POTION_SECONDS,
  SPELL_SURPRISES,
  SPELL_TILES,
  SPELL_TRIP_SECONDS,
  SPELL_WORTH,
  Spell,
  WEAKER_PER_TIER,
  runesEach,
} from './spells.data';
import { WARD_SECONDS } from './storage.data';
import { StorageService } from './storage.service';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

/** At least this much comes from Overflow, so that it does something for a new player too. */
const LEAST_MANA = 25;

/** What a spell does now. */
interface Deed {
  /** What the player gets, in words, or why they can't cast it. */
  text: string;
  /** Does it, or null if it can't do anything now. */
  work: (() => void) | null;
  /** How much longer the rest after it is, for what can't be made weaker. */
  rest?: number;
}

/** What came of a row of runes. */
export interface Attempt {
  runes: string;
  /** The spell that it is, if the player has just discovered one. */
  found: Spell | null;
  text: string;
}

/** Rounded to tenths, because a weak spell can be worth 1.8 minutes. */
const minutes = (seconds: number) => {
  const count = Math.round(seconds / 6) / 10;
  return count === 1 ? '1 minute' : `${count} minutes`;
};
const blocked = (text: string): Deed => ({ text, work: null });

/** Makes the spells work: what each one costs, what it gives now, and what happens on casting it. */
@Injectable({ providedIn: 'root' })
export class SpellCaster {
  private readonly game = inject(GameService);
  private readonly spells = inject(SpellService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly familiars = inject(FamiliarService);
  private readonly feedback = inject(FeedbackService);
  private readonly moments = inject(MomentService);
  private readonly momentum = inject(MomentumService);
  private readonly potions = inject(PotionService);
  private readonly prestige = inject(PrestigeService);
  private readonly storage = inject(StorageService);
  private readonly totals = inject(TotalsService);
  private readonly view = inject(ViewState);
  private readonly wayfaring = inject(WayfaringService);
  private readonly wisps = inject(WispService);

  /** The spell that casts itself, at the moments when it can. */
  private readonly ready = computed(() => {
    const id = this.spells.self();
    if (!id || !this.spells.isRested()) return null;
    const spell = SPELLS.find((each) => each.id === id)!;
    return this.canCast(spell) ? spell : null;
  });

  constructor() {
    // This only reads ready(), so it runs again when that changes and not with every tick.
    effect(() => {
      const spell = this.ready();
      if (spell) untracked(() => this.cast(spell));
    });
  }

  /** The best tier of each kind of rune that the player can carve. The screen asks for these a lot. */
  private readonly bestTiers = computed(
    () =>
      Object.fromEntries(
        RUNE_LETTERS.map(({ letter }) => [
          letter,
          this.game.bestTier(this.familyOf(letter), 'runecrafting'),
        ]),
      ) as Record<RuneLetter, Tier>,
  );

  /** The same by family, for the choice on the screen. */
  readonly familyTiers = computed(
    () =>
      Object.fromEntries(
        RUNE_LETTERS.map(({ letter, family }) => [family, this.bestTiers()[letter]]),
      ) as Record<FamilyId, Tier>,
  );

  /** The highest tier of runes that the player can choose. */
  readonly mostTier = computed(() => this.topOf('PWM'));

  /** The runes that a row takes in some tier. */
  cost(runes: string, tier: Tier = this.tierFor(runes)): Amounts {
    const cost: Amounts = {};
    for (const letter of runes as Iterable<RuneLetter>) {
      const id = this.runeOf(letter, tier);
      cost[id] = (cost[id] ?? 0) + runesEach(this.tierOf(letter, tier));
    }
    return cost;
  }

  /** The rune that a letter stands for in some tier. */
  runeOf(letter: RuneLetter, tier: Tier): ResourceId {
    return runeId(this.familyOf(letter), this.tierOf(letter, tier));
  }

  /** The tier that a row is cast in: the one that the player chose, or else the best that they can pay for. */
  tierFor(runes: string): Tier {
    const chosen = this.spells.tier();
    return chosen ? (Math.min(chosen, this.topOf(runes)) as Tier) : this.bestPaid(runes);
  }

  /** The best tier that the player has enough runes for, or the highest if they have too few of all. */
  bestPaid(runes: string): Tier {
    const top = this.topOf(runes);
    const paid = TIERS.filter((tier) => tier <= top && this.game.canAfford(this.cost(runes, tier)));
    return paid.at(-1) ?? top;
  }

  private topOf(runes: string): Tier {
    const most = [...runes].map((letter) => this.bestOf(letter as RuneLetter));
    return Math.max(...most) as Tier;
  }

  /** How strong a row is, compared with the best runes that the player can carve for it. */
  power(runes: string, tier: Tier): number {
    // Surprise me can hand its own tier to a spell whose runes don't go as high.
    const below = Math.max(0, this.topOf(runes) - tier);
    return Math.max(LEAST_POWER, 1 - WEAKER_PER_TIER * below);
  }

  private familyOf(letter: RuneLetter): Family {
    const { family } = RUNE_LETTERS.find((each) => each.letter === letter)!;
    return FAMILIES.find(({ id }) => id === family)!;
  }

  /** A kind of rune that the player can't carve in this tier yet is of the best tier they can. */
  private tierOf(letter: RuneLetter, tier: Tier): Tier {
    return Math.min(tier, this.bestOf(letter)) as Tier;
  }

  private bestOf(letter: RuneLetter): Tier {
    return this.bestTiers()[letter];
  }

  /** What a spell gives now, or why it can't do anything. */
  describe(spell: Spell): string {
    return this.deed(spell).text;
  }

  isBlocked(spell: Spell): boolean {
    return this.deed(spell).work === null;
  }

  canCast(spell: Spell): boolean {
    return (
      this.spells.isKnown(spell) &&
      this.spells.isRested() &&
      this.game.canAfford(this.cost(spell.runes)) &&
      !this.isBlocked(spell)
    );
  }

  cast(spell: Spell): void {
    if (!this.canCast(spell)) return;
    // Paying changes what the player has enough runes for, so all of this comes first.
    const tier = this.tierFor(spell.runes);
    const { rest } = this.deed(spell, tier);
    if (!this.game.pay(this.cost(spell.runes, tier))) return;
    this.spells.startRest(rest);
    this.perform(spell, tier);
  }

  /** How long the player rests after a spell, in seconds. */
  restAfter(spell: Spell): number {
    return this.spells.restLength() * (this.deed(spell).rest ?? 1);
  }

  private perform(spell: Spell, tier: Tier): void {
    const { text, work } = this.deed(spell, tier);
    if (!work) return;
    this.totals.count('cast');
    this.momentum.add('spell');
    this.feedback.gained(spell.name);
    this.game.addLog(`You cast ${spell.name}. ${text}.`);
    work();
  }

  /**
   * Tries a row of runes. Discovering a spell also casts it, without a rest before or after. It still
   * works once there are no more spells to discover, because two of the secrets start with a wrong row.
   */
  attempt(runes: string): Attempt | null {
    if (runes.length > this.spells.longest()) return null;
    const tier = this.tierFor(runes);
    if (this.whyNot(runes) || !this.game.pay(this.cost(runes, tier))) return null;
    const found = SPELLS.find((spell) => spell.runes === runes) ?? null;
    if (!found) {
      this.spells.remember(runes);
      return { runes, found, text: this.hint(runes) };
    }
    this.spells.discover(found);
    const known = this.spells.known().length;
    this.game.addLog(`You’ve discovered a spell: ${found.name}.`);
    this.game.celebrate(
      'spell',
      `You’ve discovered ${found.name}`,
      `That makes ${known} of ${SPELLS.length} spells.`,
      true,
    );
    this.perform(found, tier);
    return { runes, found, text: `You’ve discovered ${found.name}.` };
  }

  /** Why it makes no sense to try a row, or null if it does. */
  whyNot(runes: string): string | null {
    const known = this.spells.known().find((spell) => spell.runes === runes);
    if (known) return `That’s ${known.name}, which you know already.`;
    if (this.spells.tried().includes(runes)) return `You’ve tried that. ${this.hint(runes)}`;
    return null;
  }

  /** How close a row came to a spell. */
  hint(runes: string): string {
    const wrong = this.spells.wrongIn(runes);
    if (wrong === 1) return 'Very close: only one rune is wrong.';
    if (wrong === 2) return 'Close: two runes are wrong.';
    return 'Nothing close to this one.';
  }

  /** How much some seconds of a task make on average. */
  private yieldOf(task: Task, seconds: number): number {
    const loops = (seconds / this.game.loopSeconds(task)) * this.game.successChance(task);
    return Math.ceil(loops * this.game.taskYield(task));
  }

  /** The best task that the player can do for a skill up to a tier, with the materials of one family. */
  private best(skill: SkillId, tier: Tier, family?: Family): Task {
    const end = TIER_LEVELS.at(tier) ?? Infinity; // where the next tier starts
    return this.game.tasks
      .filter((task) => task.skill === skill && (!family || task.family === family.id))
      .filter((task) => task.level < end && this.game.isUnlocked(task))
      .reduce((best, task) => (task.level > best.level ? task : best));
  }

  /** The tier of a family that runes of some tier bring: theirs, or the best that the player can gather. */
  private reach(family: Family, tier: Tier): Tier {
    return Math.min(tier, this.game.bestTier(family, family.skill)) as Tier;
  }

  /** The task for the plants, logs or ore that runes of some tier bring. */
  private raw(family: Family, tier: Tier): Task {
    const id = rawId(family, this.reach(family, tier));
    return this.game.tasks.find(({ produces }) => produces === id)!;
  }

  /** Gives what the player would make in some time, shared among some of their best tasks. */
  private goods(tasks: Task[], seconds: number): Deed {
    const made: Amounts = {};
    for (const task of tasks) made[task.produces] = this.yieldOf(task, seconds / tasks.length);
    return this.gift(made);
  }

  private gift(made: Amounts): Deed {
    if (!this.game.hasStoreRoom(made)) return blocked('You have no room for what this brings');
    const names = listAmounts(made).map(
      ({ name, amount }) => `+${formatAmount(amount)} ${nameFor(name, amount)}`,
    );
    return {
      text: names.join(', ') + this.game.roomNote(made),
      work: () => this.game.receive(made),
    };
  }

  /**
   * Turns up to half of the materials from the tier before into better ones, two for one. It never
   * makes more than fits.
   */
  private exchange(seconds: number, runes: Tier): Deed {
    if (runes === 1) return blocked('You need runes of tier 2 or higher for this');
    const used: Amounts = {};
    const made: Amounts = {};
    for (const family of FAMILIES) {
      const tier = this.reach(family, runes);
      if (tier === 1) continue;
      const old = rawId(family, (tier - 1) as Tier);
      const most = this.yieldOf(this.raw(family, tier), seconds);
      const better = rawId(family, tier);
      const room = Math.floor(this.game.caps()[better] - this.game.amounts()[better]);
      const count = Math.min(most, room, Math.floor(this.game.amounts()[old] / 4));
      if (count < 1) continue;
      used[old] = count * 2;
      made[better] = count;
    }
    if (listAmounts(made).length === 0) {
      return blocked(
        'You need some plants, logs or ore from the tier below these runes, and room for better ones',
      );
    }
    const describe = (amounts: Amounts) =>
      listAmounts(amounts)
        .map(({ name, amount }) => `${formatAmount(amount)} ${nameFor(name, amount)}`)
        .join(', ');
    return {
      text: `Turns ${describe(used)} into ${describe(made)}`,
      work: () => {
        if (this.game.pay(used)) this.game.receive(made);
      },
    };
  }

  /** Casts some of the other spells that can do something now. */
  private surprise(tier: Tier): Deed {
    const castable = () =>
      this.spells.known().filter((spell) => spell.id !== 'surprise' && this.deed(spell, tier).work);
    if (castable().length === 0) return blocked('None of your other spells can do anything now');
    return {
      text: `Casts ${SPELL_SURPRISES} of your other spells, picked at random`,
      work: () => {
        const others = castable();
        for (let count = 0; count < SPELL_SURPRISES && others.length > 0; count++) {
          const [spell] = others.splice(Math.floor(Math.random() * others.length), 1);
          // The one before can have used up the last chance for this one.
          this.perform(spell, tier);
        }
      },
    };
  }

  private deed(spell: Spell, tier: Tier = this.tierFor(spell.runes)): Deed {
    const { game } = this;
    const power = this.power(spell.runes, tier);
    const seconds = SPELL_WORTH[spell.runes.length];
    /** For spells that give time or a share of something, and not materials of some tier. */
    const weakened = seconds * power;
    const rest = 1 / power;
    const active = game.activeTask();
    const [plants, wood, metals] = FAMILIES;
    switch (spell.id) {
      case 'quickHands':
        if (!active) return blocked('You need an active task');
        if (game.isWaiting()) return blocked('Your task has no room for what it makes');
        return {
          text: `Does ${minutes(weakened)} of your active task at once`,
          work: () => game.hurry(weakened),
        };
      case 'allHands':
        if (!active) return blocked('You need an active task');
        if (game.isWaiting()) return blocked('Your task has no room for what it makes');
        return {
          text: `Does ${minutes(weakened)} of your active task and your side tasks at once`,
          work: () => game.hurry(weakened, true),
        };
      case 'overflow':
        return this.gift({
          mana: Math.ceil(Math.max(LEAST_MANA, game.rate('mana') * weakened * 1.5)),
        });
      case 'littleLight':
        if (!this.wisps.hasRoom()) return blocked('You have wisps waiting to be caught already');
        return { text: 'A wandering wisp comes to you', work: () => this.wisps.call(), rest };
      case 'goodSoil':
        return this.goods([this.raw(plants, tier)], seconds);
      case 'windfall':
        return this.goods([this.raw(wood, tier)], seconds);
      case 'openSeam':
        return this.goods([this.raw(metals, tier)], seconds);
      case 'workshop':
        return this.goods(
          FAMILIES.map((family) => this.best('processing', tier, family)),
          seconds,
        );
      case 'clearDrops':
        return this.goods(
          FAMILIES.map((family) => this.best('refining', tier, family)),
          seconds,
        );
      case 'cellar':
        return this.goods(
          FAMILIES.map((family) => this.best('alchemy', tier, family)),
          seconds,
        );
      case 'softGround': {
        const tiles = Math.round(SPELL_TILES * power);
        if (!this.archaeology.isDigging()) return blocked('You need to be on a dig');
        if (!this.archaeology.hasUnknownFinds()) {
          return blocked('You know where everything in your dig is already');
        }
        return {
          text:
            tiles === 1
              ? 'Marks a tile of your dig that has something in it'
              : `Marks ${tiles} tiles of your dig that have something in them`,
          work: () => this.archaeology.showFinds(tiles),
        };
      }
      case 'shortCut':
        if (this.wayfaring.secondsToChange() === Infinity) {
          return blocked('You need a familiar that’s out on a trip');
        }
        return {
          text: `Takes ${minutes(SPELL_TRIP_SECONDS * power)} off every trip`,
          work: () => game.passTrips(SPELL_TRIP_SECONDS * power),
        };
      case 'deepBottle': {
        const longer = SPELL_POTION_SECONDS * power;
        if (this.potions.active().length === 0) {
          return blocked('You need a potion that’s working');
        }
        if (!this.potions.canExtend(longer)) {
          return blocked('Your potions can’t last any longer than they do now');
        }
        return {
          text: `Every potion that’s working lasts ${minutes(longer)} longer`,
          work: () => this.potions.extend(longer),
        };
      }
      case 'knock':
        if (!this.moments.hasRoom()) {
          return blocked(
            this.moments.waiting()
              ? 'Something is waiting for you already'
              : 'Small events are off in Settings',
          );
        }
        if (this.view.inTutorial()) return blocked('Small events wait until the tutorial is over');
        return {
          text: 'A small event happens now',
          work: () => this.moments.pass(Infinity, active?.skill ?? 'foraging'),
          rest,
        };
      case 'fastFriends': {
        const companion = this.familiars.companion();
        if (!companion) return blocked('You need a familiar that travels with you');
        if (this.familiars.level(companion.id) >= MAX_FAMILIAR_LEVEL) {
          return blocked(`${companion.name} has nothing left to learn`);
        }
        return {
          text: `${minutes(SPELL_LEARNING * power)}’ worth of experience for ${companion.name}`,
          work: () => this.familiars.learn(companion.id, SPELL_LEARNING * power),
        };
      }
      case 'oldForNew':
        return this.exchange(seconds, tier);
      case 'glint': {
        const finds: Amounts = {};
        for (const family of FAMILIES) {
          const task = this.best(family.skill, tier, family);
          const loops = (seconds / game.loopSeconds(task)) * game.successChance(task);
          finds[family.rare] = Math.ceil(loops * game.rareChance(task) * game.rareAmount());
        }
        return this.gift(finds);
      }
      case 'oneMoreBrick': {
        const building = game.fewestBuilding(tier);
        if (!building) return blocked(`You need a building of tier ${tier} or lower`);
        return { text: `+1 ${building.name}`, work: () => game.addBuilding(building) };
      }
      case 'candleEnd':
        if (!this.prestige.hasRituals()) return blocked('You have no rituals to use it for yet');
        if (this.prestige.secondsToCandle() === null) return blocked('You have all your candles');
        return {
          text:
            power === 1
              ? 'A quarter of a candle'
              : `${Math.round(SPELL_CANDLE * power * 1_000) / 10}% of a candle`,
          work: () => this.prestige.addCandle(SPELL_CANDLE * power),
        };
      case 'pointer':
        return { text: 'A lead, for digging', work: () => this.archaeology.bringLead(), rest };
      case 'brokenPots':
        return this.gift({
          shards: Math.ceil(potShards(this.archaeology.ruins().length - 1) * power),
        });
      case 'secondLook': {
        const skill = game.skills.reduce((low, each) =>
          game.xp()[each.id] < game.xp()[low.id] ? each : low,
        );
        const task = this.best(skill.id, tier);
        const loops = (seconds / game.loopSeconds(task)) * game.successChance(task);
        const xp = Math.ceil(loops * game.taskXp(task));
        const lesson = game.lessonFor(skill.id, xp, seconds);
        return {
          text: game.lessonText(lesson),
          work: () => game.teach(lesson),
        };
      }
      case 'lockedDoor':
        if (!this.storage.canWard()) return blocked('Your stores are warded for a whole day');
        return {
          text: `Your stores hold twice as much for ${WARD_SECONDS / 3_600} hours`,
          work: () => this.storage.ward(),
          rest,
        };
      case 'surprise':
        return this.surprise(tier);
    }
  }
}
