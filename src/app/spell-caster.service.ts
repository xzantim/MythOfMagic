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
  ResourceId,
  SkillId,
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
  runesEach,
} from './spells.data';
import { WARD_SECONDS } from './storage.data';
import { StorageService } from './storage.service';
import { TotalsService } from './totals.service';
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
}

/** What came of a row of runes. */
export interface Attempt {
  runes: string;
  /** The spell that it is, if the player has just discovered one. */
  found: Spell | null;
  text: string;
}

const minutes = (seconds: number) => `${seconds / 60} minutes`;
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

  /** The runes that a row takes, always of the best tier that the player can carve. */
  cost(runes: string): Amounts {
    const cost: Amounts = {};
    for (const letter of runes as Iterable<RuneLetter>) {
      const id = this.runeOf(letter);
      cost[id] = (cost[id] ?? 0) + runesEach(this.tierOf(letter));
    }
    return cost;
  }

  /** The rune that a letter stands for now. */
  runeOf(letter: RuneLetter): ResourceId {
    return runeId(this.familyOf(letter), this.tierOf(letter));
  }

  private familyOf(letter: RuneLetter): Family {
    const { family } = RUNE_LETTERS.find((each) => each.letter === letter)!;
    return FAMILIES.find(({ id }) => id === family)!;
  }

  private tierOf(letter: RuneLetter): Tier {
    return this.game.bestTier(this.familyOf(letter), 'runecrafting');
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
    if (!this.canCast(spell) || !this.game.pay(this.cost(spell.runes))) return;
    this.spells.startRest();
    this.perform(spell);
  }

  private perform(spell: Spell): void {
    const { text, work } = this.deed(spell);
    if (!work) return;
    this.totals.count('cast');
    this.momentum.add('spell');
    this.feedback.gained(spell.name);
    this.game.addLog(`You cast ${spell.name}. ${text}.`);
    work();
  }

  /** Tries a row of runes. Discovering a spell also casts it, without a rest before or after. */
  attempt(runes: string): Attempt | null {
    if (this.spells.hidden(runes.length).length === 0) return null;
    if (runes.length > this.spells.longest()) return null;
    if (this.whyNot(runes) || !this.game.pay(this.cost(runes))) return null;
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
    this.perform(found);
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
    if (wrong === 1) return 'Very close, only one rune is wrong.';
    if (wrong === 2) return 'Close, two runes are wrong.';
    return 'Nothing close to this one.';
  }

  /** How much some seconds of a task make on average. */
  private yieldOf(task: Task, seconds: number): number {
    const loops = (seconds / this.game.loopSeconds(task)) * this.game.successChance(task);
    return Math.ceil(loops * this.game.taskYield(task));
  }

  /** The best task that the player can do for a skill, with the materials of one family. */
  private best(skill: SkillId, family?: Family): Task {
    return this.game.tasks
      .filter((task) => task.skill === skill && (!family || task.family === family.id))
      .filter((task) => this.game.isUnlocked(task))
      .reduce((best, task) => (task.level > best.level ? task : best));
  }

  /** The task for the best plants, logs or ore that the player can get. */
  private raw(family: Family): Task {
    const id = rawId(family, this.game.bestTier(family, family.skill));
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
  private exchange(seconds: number): Deed {
    const used: Amounts = {};
    const made: Amounts = {};
    for (const family of FAMILIES) {
      const tier = this.game.bestTier(family, family.skill);
      if (tier === 1) continue;
      const old = rawId(family, (tier - 1) as Tier);
      const most = this.yieldOf(this.raw(family), seconds);
      const better = rawId(family, tier);
      const room = Math.floor(this.game.caps()[better] - this.game.amounts()[better]);
      const count = Math.min(most, room, Math.floor(this.game.amounts()[old] / 4));
      if (count < 1) continue;
      used[old] = count * 2;
      made[better] = count;
    }
    if (listAmounts(made).length === 0) {
      return blocked(
        'You need some plants, logs or ore from the tier below your best, and room for better ones',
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
  private surprise(): Deed {
    return {
      text: `Casts ${SPELL_SURPRISES} of your other spells, picked at random`,
      work: () => {
        const others = this.spells
          .known()
          .filter((spell) => spell.id !== 'surprise' && !this.isBlocked(spell));
        for (let count = 0; count < SPELL_SURPRISES && others.length > 0; count++) {
          const [spell] = others.splice(Math.floor(Math.random() * others.length), 1);
          // The one before can have used up the last chance for this one.
          this.perform(spell);
        }
      },
    };
  }

  private deed(spell: Spell): Deed {
    const { game } = this;
    const seconds = SPELL_WORTH[spell.runes.length];
    const active = game.activeTask();
    const [plants, wood, metals] = FAMILIES;
    switch (spell.id) {
      case 'quickHands':
        if (!active) return blocked('You need an active task');
        return {
          text: `Does ${minutes(seconds)} of your active task at once`,
          work: () => game.hurry(seconds),
        };
      case 'allHands':
        if (!active) return blocked('You need an active task');
        return {
          text: `Does ${minutes(seconds)} of your active task and your side tasks at once`,
          work: () => game.hurry(seconds, true),
        };
      case 'overflow':
        return this.gift({
          mana: Math.ceil(Math.max(LEAST_MANA, game.rate('mana') * seconds * 1.5)),
        });
      case 'littleLight':
        if (!this.wisps.hasRoom()) return blocked('You have wisps waiting to be caught already');
        return { text: 'A wandering wisp comes to you', work: () => this.wisps.call() };
      case 'goodSoil':
        return this.goods([this.raw(plants)], seconds);
      case 'windfall':
        return this.goods([this.raw(wood)], seconds);
      case 'openSeam':
        return this.goods([this.raw(metals)], seconds);
      case 'workshop':
        return this.goods(
          FAMILIES.map((family) => this.best('processing', family)),
          seconds,
        );
      case 'clearDrops':
        return this.goods(
          FAMILIES.map((family) => this.best('refining', family)),
          seconds,
        );
      case 'cellar':
        return this.goods(
          FAMILIES.map((family) => this.best('alchemy', family)),
          seconds,
        );
      case 'softGround':
        if (!this.archaeology.isDigging()) return blocked('You need to be on a dig');
        return {
          text: `Marks ${SPELL_TILES} tiles of your dig that have something in them`,
          work: () => this.archaeology.showFinds(SPELL_TILES),
        };
      case 'shortCut':
        if (this.wayfaring.secondsToChange() === Infinity) {
          return blocked('You need a familiar that’s out on a trip');
        }
        return {
          text: `Takes ${minutes(SPELL_TRIP_SECONDS)} off every trip`,
          work: () => game.passTrips(SPELL_TRIP_SECONDS),
        };
      case 'deepBottle':
        if (Object.keys(this.potions.active()).length === 0) {
          return blocked('You need a potion that’s working');
        }
        return {
          text: `Every potion that’s working lasts ${minutes(SPELL_POTION_SECONDS)} longer`,
          work: () => this.potions.extend(SPELL_POTION_SECONDS),
        };
      case 'knock':
        if (!this.moments.hasRoom()) {
          return blocked(
            this.moments.waiting()
              ? 'Something is waiting for you already'
              : 'Small events are off in Settings',
          );
        }
        return {
          text: 'A small event happens now',
          work: () => this.moments.pass(Infinity, active?.skill ?? 'foraging'),
        };
      case 'fastFriends': {
        const companion = this.familiars.companion();
        if (!companion) return blocked('You need a familiar that travels with you');
        if (this.familiars.level(companion.id) >= MAX_FAMILIAR_LEVEL) {
          return blocked(`${companion.name} has nothing left to learn`);
        }
        return {
          text: `${minutes(SPELL_LEARNING)}’ worth of experience for ${companion.name}`,
          work: () => this.familiars.learn(companion.id, SPELL_LEARNING),
        };
      }
      case 'oldForNew':
        return this.exchange(seconds);
      case 'glint': {
        const finds: Amounts = {};
        for (const family of FAMILIES) {
          const task = this.best(family.skill, family);
          const loops = (seconds / game.loopSeconds(task)) * game.successChance(task);
          finds[family.rare] = Math.ceil(loops * game.rareChance(task) * game.rareAmount());
        }
        return this.gift(finds);
      }
      case 'oneMoreBrick': {
        const building = game.fewestBuilding();
        if (!building) return blocked('You need a building');
        return { text: `+1 ${building.name}`, work: () => game.addBuilding(building) };
      }
      case 'candleEnd':
        if (!this.prestige.hasRituals()) return blocked('You have no rituals to use it for yet');
        if (this.prestige.secondsToCandle() === null) return blocked('You have all your candles');
        return {
          text: 'A quarter of a candle',
          work: () => this.prestige.addCandle(SPELL_CANDLE),
        };
      case 'pointer':
        return { text: 'A lead, for digging', work: () => this.archaeology.bringLead() };
      case 'brokenPots':
        return this.gift({ shards: potShards(this.archaeology.ruins().length - 1) });
      case 'secondLook': {
        const skill = game.skills.reduce((low, each) =>
          game.xp()[each.id] < game.xp()[low.id] ? each : low,
        );
        const task = this.best(skill.id);
        const loops = (seconds / game.loopSeconds(task)) * game.successChance(task);
        const xp = Math.ceil(loops * game.taskXp(task));
        return {
          text: `+${formatAmount(xp)} ${skill.name} XP`,
          work: () => game.addXp(skill.id, xp),
        };
      }
      case 'lockedDoor':
        if (!this.storage.canWard()) return blocked('Your stores are warded for a whole day');
        return {
          text: `Your stores hold twice as much for ${WARD_SECONDS / 3_600} hours`,
          work: () => this.storage.ward(),
        };
      case 'surprise':
        return this.surprise();
    }
  }
}
