import { Injectable, computed, inject } from '@angular/core';
import { ArchaeologyService, inText } from './archaeology.service';
import { potShards } from './archaeology.data';
import { formatAmount } from './amount.pipe';
import { EggService } from './egg.service';
import { FAMILIARS, MAX_FAMILIAR_LEVEL } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { FeedbackService } from './feedback.service';
import { Amounts, FAMILIES, Item, MOST_VOID_LEVELS, SkillId, TASKS, Task } from './game.data';
import { GameService, describeAmounts } from './game.service';
import { ListeningService } from './listening.service';
import { PrestigeService, countOf } from './prestige.service';
import { inSentence } from './qualities.data';
import { StoryService } from './story.service';
import { TotalsService } from './totals.service';
import { PLACES } from './wayfaring.data';
import { WispService } from './wisp.service';
import {
  GOLD,
  Gives,
  PRIZES,
  PRIZE_BY_ID,
  Prize,
  Tier,
  VoidSceneId,
  strengthOfNext,
} from './void.data';
import { Landed, VoidService } from './void.service';
import { ANSWERS } from './void.text';

/** A boat that the player kept without a closer look, when they called several times at once. */
export interface Kept {
  prize: Prize;
  text: string;
}

const GATHERING: SkillId[] = ['foraging', 'woodcutting', 'mining'];
/** How many minutes of mana a prize is worth that the player can't use any more when they keep it. */
const MANA_INSTEAD = [15, 90, 240, 720, 1_440, 10_080];
/** From this level in their best skill, raising the others to it is worth a gold boat. */
const KNOWS_ENOUGH = 25;
export const CALLS_AT_ONCE = 10;

/**
 * Calls to the void for the player, and hands out what comes back. A result is decided and saved
 * before the boats on the screen begin to move, so closing the page doesn't change it.
 */
@Injectable({ providedIn: 'root' })
export class VoidCaller {
  private readonly game = inject(GameService);
  private readonly void = inject(VoidService);
  private readonly prestige = inject(PrestigeService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly familiars = inject(FamiliarService);
  private readonly eggs = inject(EggService);
  private readonly wisps = inject(WispService);
  private readonly feedback = inject(FeedbackService);
  private readonly story = inject(StoryService);
  private readonly totals = inject(TotalsService).totals;
  private readonly listening = inject(ListeningService);

  /** The scene that waits to be read, if any. */
  readonly scene = computed<VoidSceneId | null>(() =>
    this.void.nextScene(this.listening.isWhole()),
  );
  /** The prizes that the player can use now. */
  readonly pool = computed(() => PRIZES.filter((prize) => this.canUse(prize.gives, prize.id)));

  /** Whether a gold boat waits for the player to choose. Nothing should choose for them. */
  private readonly mustChoose = computed(() => this.void.landed()?.tier === GOLD);

  /** Spends a page. The boat that comes waits in VoidService until the player decides about it. */
  call(): Landed | null {
    if (this.mustChoose()) return null;
    this.take();
    const tier = this.void.call();
    if (tier === null) return null;
    this.land(tier);
    return this.saved();
  }

  /**
   * Saves, and returns the boat that is at the step then. If the game went on in another tab, saving
   * takes over what happened there, and this boat never came.
   */
  private saved(): Landed | null {
    this.game.save();
    return this.void.landed();
  }

  /**
   * Calls several times and keeps everything. It stops at a gold boat, because the player has to
   * choose what to keep from that.
   */
  callTen(): Kept[] {
    const kept: Kept[] = [];
    if (this.mustChoose() || this.void.pages() < CALLS_AT_ONCE) return kept;
    this.take();
    for (let each = 0; each < CALLS_AT_ONCE; each++) {
      const { tier, prizes } = this.land(this.void.call()!);
      if (tier === GOLD) break;
      kept.push({ prize: PRIZE_BY_ID.get(prizes[0])!, text: this.take()! });
    }
    const calls = this.void.calls();
    this.saved();
    // If another tab had gone on, none of this happened.
    return this.void.calls() === calls ? kept : [];
  }

  /** Brings a boat of a kind that the player chooses, with a code word. */
  choose(tier: Tier): Landed | null {
    if (this.mustChoose() || !this.void.choices().includes(tier)) return null;
    this.take();
    this.void.choose(tier);
    this.land(tier);
    return this.saved();
  }

  /** Gives up a colour that the player could choose with a code word. */
  dismiss(tier: Tier): void {
    if (this.void.choose(tier)) this.game.save();
  }

  /** Pushes the boat back out. Returns the one that comes back, or null if it doesn't. */
  push(): Landed | null {
    const tier = this.void.push();
    if (tier === null) {
      this.game.save();
      return null;
    }
    this.land(tier);
    return this.saved();
  }

  /** Puts a prize in a boat that the player can use now. */
  private land(tier: Tier): Landed {
    const answer = this.listening.isWhole() ? this.void.answer(ANSWERS.length) : undefined;
    return this.void.land(
      tier,
      this.pool().filter((prize) => prize.tier === tier),
      answer,
    );
  }

  /**
   * Keeps what is in the boat, or one of the things in a gold one. Without a choice that's the first
   * of them. Returns what the player got, in words, or null if there was no boat.
   */
  keep(id?: string): string | null {
    const text = this.take(id);
    if (text !== null) this.game.save();
    return text;
  }

  /**
   * The same without saving. Saving can bring in what happened in another tab, so it has to wait until
   * everything is done.
   */
  private take(id?: string): string | null {
    const landed = this.void.landed();
    if (!landed) return null;
    const prize = PRIZE_BY_ID.get(landed.prizes.find((each) => each === id) ?? landed.prizes[0])!;
    // First, so that nothing can hand it out twice.
    this.void.landed.set(null);
    const text = this.canUse(prize.gives, prize.id)
      ? this.give(prize)
      : `You can’t use that any more, so it turns into mana: ${this.giveMana(MANA_INSTEAD[prize.tier])}`;
    this.feedback.gained(prize.name, 'find');
    this.game.addLog(`From the void: ${inSentence(prize.name)}. ${text}.`);
    return text;
  }

  /** Whether the player could do something with this now. */
  private canUse(gives: Gives, id: string): boolean {
    const { dug, rewritten, brewed, carved, processed } = this.totals();
    const hasRituals = this.prestige.hasRituals();
    switch (gives.kind) {
      case 'work':
        if (gives.in === 'processing') return processed > 0 || rewritten > 0;
        return gives.in !== 'runecrafting' || carved > 0;
      case 'shards':
      case 'leads':
        return dug > 0;
      case 'candles':
      case 'ritual':
        return hasRituals;
      case 'flame':
        return hasRituals && !this.void.hasFlame();
      case 'footnotes':
      case 'folios':
      case 'telling':
        return rewritten > 0;
      case 'familiar':
        return this.pupil() !== null;
      case 'bottles':
        return brewed > 0;
      case 'eggs': {
        const { nest, missingRare, sureEggs } = this.eggs;
        if (this.familiars.found().length === 0) return false;
        if (!gives.rare) return this.eggs.hasRoom();
        return missingRare() - sureEggs() >= gives.count && nest().length <= 3;
      }
      case 'blueprint':
        return dug > 0 && this.archaeology.nextPage() !== null;
      case 'spade':
        return dug > 0 && !this.void.spade() && this.archaeology.missingWonders().length > 0;
      case 'mend':
        return this.archaeology.canRaise().length > 0;
      case 'wonders':
        return dug > 0 && this.archaeology.missingWonders().length >= gives.count;
      case 'quality':
        return this.toImprove(gives.to === 'all').length >= (gives.to === 'all' ? 3 : 1);
      case 'levels':
        return this.game.lowestLevel() < this.prestige.levelCap();
      case 'allLevels':
        return (
          this.bestLevel() >= KNOWS_ENOUGH && this.game.lowestLevel() < this.levelFor(gives.above)
        );
      case 'hands':
        return this.void.hands() === 0;
      case 'bonus':
      case 'space':
        return strengthOfNext(gives, this.void.countOf(id)) > 0;
      default:
        return true;
    }
  }

  /** Gives the player a prize, and says what they got. */
  private give(prize: Prize): string {
    const { id, gives, tier } = prize;
    // Only a gold boat can teach more than this.
    const mostLevels = tier === GOLD ? Infinity : MOST_VOID_LEVELS;
    // Before it's added, because the next one can count for less.
    const text = this.void.textOf(prize);
    switch (gives.kind) {
      case 'mana':
        return this.giveMana(gives.minutes);
      case 'work':
        return this.giveWork(gives.minutes, mostLevels, gives.in);
      case 'xp':
        return this.game.teachLowest(gives.skills, gives.minutes * 60, mostLevels);
      case 'rares':
        return this.giveGoods(this.game.findsOf({ goal: { kind: 'rares' } }, gives.hours));
      case 'shards': {
        const newest = this.archaeology.ruins().length - 1;
        return this.giveGoods({ shards: gives.pots * potShards(newest) });
      }
      case 'leads':
        for (let each = 0; each < gives.count; each++) this.archaeology.bringLead();
        return `+${countOf(gives.count, 'lead')}`;
      case 'candles':
        this.prestige.bringCandles(gives.count);
        return `+${countOf(gives.count, 'candle')}`;
      case 'footnotes':
        this.prestige.bringFootnotes(gives.count);
        return `+${countOf(gives.count, 'footnote')}`;
      case 'wisps':
        this.wisps.bring(gives.count);
        return `+${countOf(gives.count, 'wandering wisp')}`;
      case 'familiar':
        return this.teachFamiliar(gives.hours);
      case 'bottles':
        return this.giveBottles(gives.count, !!gives.all);
      case 'eggs':
        return this.giveEggs(gives.count, !!gives.rare);
      case 'blueprint':
        return this.givePage();
      case 'spade':
        this.void.spade.set(true);
        return text;
      case 'mend': {
        const { name } = this.archaeology.raiseArtefact()!;
        return `${name}: +1 rank`;
      }
      case 'wonders':
        return this.game.bringWonders(gives.count);
      case 'ritual':
        this.game.burnFor(gives.id, gives.hours * 3_600);
        return text;
      case 'flame':
        this.void.keep(id, 'rewrite');
        this.game.lightAll();
        return text;
      case 'quality':
        return this.improve(gives.to);
      case 'folios':
        return this.prestige.bringFolios(Math.ceil(gives.share * this.prestige.foliosKept()));
      case 'telling':
        return this.giveTelling();
      case 'levels': {
        const skill = this.game.lowestSkill();
        const { level } = this.game.levels()[skill];
        const to = Math.min(this.prestige.levelCap(), level + Math.min(gives.count, mostLevels));
        this.game.raiseTo(skill, to);
        return `${this.game.skillName(skill)} is now level ${to}`;
      }
      case 'allLevels': {
        const to = this.levelFor(gives.above);
        for (const { id: skill } of this.game.skills) this.game.raiseTo(skill, to);
        return `Every skill is at least level ${to} now`;
      }
      case 'bonus':
        this.void.keep(id, gives.until);
        return text;
      case 'space':
        this.void.keep(id, 'ever');
        return text;
      case 'hands':
        this.void.keep(id, 'ever');
        this.game.tellOfHands();
        return text;
    }
  }

  /** Gives the player some goods. What doesn't fit stays at the step. */
  private giveGoods(goods: Amounts): string {
    const kept = this.game.receiveOrMoor(goods);
    const isAll = Object.entries(goods).every(
      ([id, amount]) => amount - (kept[id as keyof Amounts] ?? 0) < 1,
    );
    const text = `+${describeAmounts(goods)}`;
    return isAll ? text : `${text} (what doesn’t fit is moored at the step)`;
  }

  private giveMana(minutes: number): string {
    // A new player makes next to nothing by itself, so there's a least that it can be, as with wisps.
    const mana = Math.ceil(Math.max(8 * minutes, this.game.rate('mana') * minutes * 60));
    return this.giveGoods({ mana });
  }

  private giveWork(minutes: number, mostLevels: number, where?: string): string {
    const skills =
      where === undefined ? [null] : where === 'gathering' ? GATHERING : [where as SkillId];
    const goods: Amounts = {};
    const lessons: { skill: SkillId; xp: number }[] = [];
    const seconds = (minutes * 60) / skills.length;
    for (const each of skills) {
      const { made, xp, skill } = this.game.workFor(each, seconds);
      for (const [id, amount] of Object.entries(made) as [keyof Amounts, number][]) {
        goods[id] = (goods[id] ?? 0) + amount;
      }
      lessons.push({ skill, xp });
    }
    // The goods first, because the XP can raise a level, and that changes what the next one makes.
    const text = this.giveGoods(goods);
    const learned = lessons.map(({ skill, xp }) => {
      const lesson = this.game.lessonFor(skill, xp, seconds, mostLevels);
      const told = this.game.lessonText(lesson);
      this.game.teach(lesson);
      return told;
    });
    return [text, ...learned].join(', ');
  }

  /** The familiar that can learn something: the companion, or else the one with the lowest level. */
  private pupil() {
    const found = FAMILIARS.filter(({ id }) => this.familiars.found().includes(id)).filter(
      ({ id }) => this.familiars.level(id) < MAX_FAMILIAR_LEVEL,
    );
    const companion = found.find(({ id }) => id === this.familiars.companionId());
    if (companion || found.length === 0) return companion ?? null;
    return found.reduce((a, b) =>
      this.familiars.level(b.id) < this.familiars.level(a.id) ? b : a,
    );
  }

  private teachFamiliar(hours: number): string {
    const { id, name } = this.pupil()!;
    const before = this.familiars.level(id);
    this.familiars.learn(id, hours * 3_600);
    const level = this.familiars.level(id);
    const learned = `${name} learns as much as in ${countOf(hours, 'hour')} of work with you`;
    return level > before ? `${learned}, and is now level ${level}` : learned;
  }

  /** The best potion of each family that the player can brew now. */
  private giveBottles(count: number, all: boolean): string {
    const bottles: Amounts = {};
    for (const { id } of all ? FAMILIES : FAMILIES.slice(0, 1)) {
      const best = TASKS.filter(
        (task) => task.skill === 'alchemy' && task.family === id && this.game.isUnlocked(task),
      ).reduce<Task | null>((a, b) => (a && a.level >= b.level ? a : b), null);
      if (best) bottles[best.produces] = count;
    }
    return this.giveGoods(bottles);
  }

  private giveEggs(count: number, rare: boolean): string {
    // Only from places that the player's familiars can get to.
    const places = PLACES.filter((place) => this.game.canVisit(place));
    for (let each = 0; each < count; each++) {
      const { id } = places[Math.floor(Math.random() * places.length)] ?? PLACES[0];
      this.eggs.add(id, rare);
    }
    const what = rare ? (count === 1 ? 'rare egg' : 'rare eggs') : 'egg';
    return `+${count} ${what} in the nest`;
  }

  private givePage(): string {
    const ruin = this.archaeology.nextPage()!;
    this.archaeology.bringPage(ruin);
    const place = inText(ruin.name);
    return this.archaeology.hasBlueprint(ruin)
      ? `The last page of the blueprint from ${place}. See Blueprints, under Dig on the Explore tab`
      : `A page of the blueprint from ${place}`;
  }

  /** What the player is wearing that could be better, the best of it first. */
  private toImprove(withLegendary = false): Item[] {
    const worn = this.game.items.filter((item) => this.game.isEquipped(item));
    if (withLegendary && worn.some((item) => this.game.itemQuality(item)?.id !== 'legendary')) {
      return worn;
    }
    return worn
      .filter((item) => this.game.itemQuality(item)?.id !== 'legendary')
      .sort((a, b) => b.tier - a.tier);
  }

  private improve(to: 'next' | 'legendary' | 'all'): string {
    if (to !== 'all') {
      const [item] = this.toImprove();
      return this.game.improveQuality(item, to === 'legendary');
    }
    const worn = this.toImprove(true);
    for (const item of worn) this.game.improveQuality(item, true);
    // Rings are small, and there are ten of them, so something else stays if there is anything.
    const best = [...worn].sort(
      (a, b) => Number(a.slot === 'finger') - Number(b.slot === 'finger') || b.tier - a.tier,
    )[0];
    this.void.keepsafe.set(best.id);
    return `Everything you’re wearing is legendary now, and ${this.game.itemName(best)} stays with you when you rewrite`;
  }

  private giveTelling(): string {
    const glyphs = Math.max(10, this.prestige.glyphsEarned());
    this.prestige.glyphsGiven.update((given) => given + glyphs);
    const folios = this.prestige.bringFolios(2 * this.prestige.foliosKept());
    return `${folios} and ${countOf(glyphs, 'glyph')}`;
  }

  private levelFor(above: number): number {
    return Math.min(this.prestige.levelCap(), this.bestLevel() + above);
  }

  private bestLevel(): number {
    return Math.max(...this.game.skills.map(({ id }) => this.game.levels()[id].level));
  }
}
