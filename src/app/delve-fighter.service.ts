import { Injectable, computed, inject, signal } from '@angular/core';
import { LONGEST_ENDING } from './delve.service';
import { LAST_PAGE_FLOOR } from './delve-texts.data';
import { PrestigeService } from './prestige.service';
import { PerkService } from './perk.service';
import { GardenService } from './garden.service';
import { AttributeService } from './attribute.service';
import { ATTRIBUTE_IDS, AttributeId, LUCK_FOR_KINDNESS, LUCK_FOR_LOSING } from './attributes.data';
import {
  ARMOUR,
  AUTO_FORCE,
  AUTO_MISSES,
  AUTO_SPEED,
  AUTO_STAIRS,
  BARE_SECONDS,
  BASE_POWER,
  BOTTLE_FORCE,
  BOTTLE_HEALTH,
  BOTTLE_SECONDS,
  BOTTLE_STAMINA,
  COMBAT_SPELLS,
  CLEAN_PRAISE,
  CombatSpell,
  FEAR,
  FEAR_WILL,
  FLOOR_HEALTH,
  FLOOR_STAMINA,
  GRACE_DODGE,
  GRACE_WAIT,
  HASTE,
  HEAVY,
  LESSONS,
  LOST_HEALTH,
  MAIN_SHARE,
  MENDS,
  MONSTERS,
  MOST_DODGE,
  MOST_STOP_PRAISE,
  Monster,
  MonsterId,
  Move,
  NAMES_NEEDED,
  OPEN_FACTOR,
  OPEN_SECONDS,
  QUICK,
  QUIRKS,
  QUIRK_CHANCE,
  Quirk,
  RANKS,
  RESIST_FACTOR,
  Rank,
  SCARED_CHANCE,
  SCARED_RATIO,
  SIGN_SECONDS,
  SLOW_SIGN_SECONDS,
  SPELL_HIT,
  SPELL_PAUSE,
  SPELL_PLACES,
  TEA,
  SOFT_HANDS,
  STAMINA_BACK,
  STAMINA_WILL,
  SpellType,
  STOP_PRAISE,
  StrongId,
  TRICK,
  TRICKS,
  TWIN_LIFE,
  TYPE_NAMES,
  Trick,
  WARD_QUICK,
  WEAK_FACTOR,
  WIND,
  WIPED,
  WIPED_FLOOR,
  beatenToKnow,
  floorStrength,
  monstersOn,
  ranksOn,
  roundOf,
  twistOn,
} from './delve-fight.data';
import {
  FIRST_LAMPBLACK,
  SWEPT_LAMPBLACK,
  leftOn,
  lampblackOn,
  trophyText,
} from './delve-margins.data';
import {
  FIRST_HOURS,
  FLOORS_PER_BOSS,
  FLOORS_PER_TIER,
  LATER_HOURS,
  SHELF_SIZE,
  TROPHIES,
  Trophy,
  firstShards,
} from './delve.data';
import { DelveService, Descent, Power, StairFight } from './delve.service';
import { FamiliarService } from './familiar.service';
import { Amounts, FAMILIES, FamilyId, PotionId, TIERS, potionId } from './game.data';
import { GameService } from './game.service';
import { MomentumService } from './momentum.service';
import { countOf } from './prestige.service';
import { WakingService } from './waking.service';

/** The trophy that the boss of a floor has, if any. */
const trophyOn = (floor: number): Trophy | undefined =>
  TROPHIES.find((each) => (floor - each.floor) % FLOORS_PER_TIER === 0);
const isAttack = ({ type }: CombatSpell): boolean => type !== undefined;

/**
 * The fights on the Long Stair. The browser only fetches this once the player opens the Stair, and then it
 * tells DelveService that it's there. GameService must never import it.
 */
@Injectable({ providedIn: 'root' })
export class DelveFighter {
  private readonly delve = inject(DelveService);
  private readonly game = inject(GameService);
  private readonly momentum = inject(MomentumService);
  private readonly attributes = inject(AttributeService);
  private readonly familiars = inject(FamiliarService);
  private readonly waking = inject(WakingService);
  private readonly garden = inject(GardenService);
  private readonly perks = inject(PerkService);
  private readonly prestige = inject(PrestigeService);

  /** How many spells the player can take along. */
  readonly places = computed(() => SPELL_PLACES + (this.perks.has('fifthSpell') ? 1 : 0));
  /** A ripe nettle in the garden makes tea for the stairs. */
  readonly hasTea = computed(
    () => !this.delve.isBare() && this.garden.working().some(({ plant }) => plant.id === 'nettle'),
  );
  /** The Third eye ritual shows what everything is weak to. */
  readonly seesAll = computed(() => this.prestige.ritualSeconds().thirdEye > 0);

  /** Counts the signs, so that a fight that goes on by itself misses some of them. */
  private signs = 0;

  constructor() {
    this.delve.fighter = this;
  }

  /** The spells that the player knows, and those of them that they take along. */
  readonly spells = computed(() =>
    COMBAT_SPELLS.filter(
      ({ id, floor = Infinity }) =>
        floor <= this.delve.best() || this.delve.learned().includes(id as StrongId),
    ),
  );
  /** The strong spells that the player still has to find. */
  readonly unknown = computed(() =>
    COMBAT_SPELLS.filter((spell) => spell.clue && !this.spells().includes(spell)),
  );
  readonly prepared = computed(() =>
    this.spells()
      .filter(({ id }) => this.delve.preparedIds().includes(id))
      .slice(0, this.places()),
  );
  /** How strong the player is now. Each floor starts with what this is then. */
  readonly power = computed<Power>(() => {
    const totals = this.attributes.totals();
    const mean = ATTRIBUTE_IDS.reduce((sum, id) => sum + totals[id], 0) / ATTRIBUTE_IDS.length;
    const base = BASE_POWER + this.attributes.wornStrength() + (1 - MAIN_SHARE) * mean;
    return { hands: base + MAIN_SHARE * totals.might, spells: base + MAIN_SHARE * totals.wits };
  });

  /** What the familiar that travels with the player does here. */
  readonly helper = computed(() => {
    if (this.delve.isBare()) return null;
    const familiar = this.familiars.party().at(0)?.familiar;
    return familiar ? { familiar, ...TRICKS[familiar.id] } : null;
  });
  private has(kind: Trick['kind']): boolean {
    return this.helper()?.trick.kind === kind;
  }

  /** How long before a move the monster shows it. */
  readonly signSeconds = computed(
    () =>
      (this.delve.isSlow() ? SLOW_SIGN_SECONDS : SIGN_SECONDS) +
      (this.has('sign') ? TRICK.sign : 0),
  );

  /** Whether the player has beaten something so often that they know it by heart. */
  private knowsByHeart(id: MonsterId): boolean {
    const beaten = this.delve.known()[id]?.beaten ?? 0;
    return beaten >= beatenToKnow(this.attributes.totals().wits);
  }
  /** Whether the player knows both what works well on it and what works badly. */
  isKnown({ id, weak, resists }: Monster): boolean {
    const tried = this.delve.known()[id]?.tried ?? [];
    return this.knowsByHeart(id) || (tried.includes(weak) && tried.includes(resists));
  }

  /** Whether the player has found out for themselves what a monster can't stand. */
  private remembersWeak({ id, weak }: Monster): boolean {
    return this.knowsByHeart(id) || !!this.delve.known()[id]?.tried.includes(weak);
  }

  /** What the player knows a type of spell to do to a monster. */
  verdict({ id, weak, resists }: Monster, type: SpellType): 'weak' | 'resists' | 'usual' | null {
    const at = this.delve.descent();
    if (at?.phase === 'fight' && twistOn(at.floor)?.id === 'dark') return null;
    const isTold = (this.has('weakness') || this.seesAll()) && type === weak;
    const isTried = this.delve.known()[id]?.tried.includes(type);
    if (!isTried && !isTold && !this.knowsByHeart(id)) return null;
    if (type === weak) return 'weak';
    return type === resists ? 'resists' : 'usual';
  }

  /** Takes a spell along, or leaves it at home. */
  togglePrepared({ id }: CombatSpell): void {
    if (this.delve.isFighting() || !this.spells().some((spell) => spell.id === id)) return;
    this.delve.preparedIds.update((ids) => {
      if (ids.includes(id)) return ids.filter((each) => each !== id);
      return this.prepared().length < this.places() ? [...ids, id] : ids;
    });
  }

  /** Learns the strong spells whose time has come. */
  learnStrong(): void {
    if (this.waking.drawn() >= 2) this.learn('noon');
    const wellKnown = MONSTERS.filter((each) => this.isKnown(each)).length;
    // A rewrite makes the player's Wits smaller, but they don't forget whom they know.
    this.delve.wellKnown.update((most) => Math.max(most, wellKnown));
    if (wellKnown >= NAMES_NEEDED) {
      this.learn('wholeName');
    }
  }

  private learn(id: StrongId): boolean {
    if (this.delve.learned().includes(id)) return false;
    this.delve.learned.update((ids) => [...ids, id]);
    this.tellSpell(COMBAT_SPELLS.find((each) => each.id === id)!);
    return true;
  }

  // --- The wiped-out writing ---------------------------------------------------------------------

  /** The rows that the player hasn't found yet, or none if they haven't been far enough down. */
  readonly wiped = computed(() =>
    this.delve.best() >= WIPED_FLOOR
      ? WIPED.filter(({ id }) => !this.delve.learned().includes(id))
      : [],
  );

  /** In how many places a row differs from the nearest one that the player hasn't found yet. */
  wrongIn(runes: string): number {
    const rows = this.wiped().map((each) => each.runes);
    return Math.min(...rows.map((row) => [...row].filter((rune, at) => rune !== runes[at]).length));
  }

  /** Tries a row. Returns whether it was right. The player only pays for one that they haven't tried. */
  tryRunes(runes: string, cost: Amounts): boolean {
    if (this.wiped().length === 0 || this.delve.triedRunes().includes(runes)) return false;
    if (!this.game.pay(cost)) return false;
    const found = this.wiped().find((each) => each.runes === runes);
    if (found) return this.learn(found.id);
    this.delve.triedRunes.update((rows) => [...rows, runes]);
    return false;
  }

  // --- Up and down the stairs --------------------------------------------------------------------

  start(floor: number): boolean {
    if (this.delve.descent() || !this.delve.starts().includes(floor)) return false;
    this.learnStrong();
    this.delve.hasSeen.set(true);
    this.delve.descent.set(this.arrive(floor, []));
    return true;
  }

  /** Goes on to the next floor. */
  goDown(): boolean {
    const descent = this.delve.descent();
    if (descent?.phase !== 'stairs') return false;
    this.delve.descent.set(this.arrive(descent.floor + 1, descent.drunk));
    return true;
  }

  private arrive(floor: number, drunk: FamilyId[]): Descent {
    const [first, ...others] = ranksOn(floor);
    const coming: Rank[] = twistOn(floor)?.id === 'crowd' ? [...others, 'usual'] : others;
    return {
      floor,
      phase: 'fight',
      power: this.power(),
      coming,
      isHit: false,
      stopped: 0,
      isByHand: true,
      isWon: false,
      praise: '',
      fight: this.meet(floor, first),
      drunk,
      oil: 0,
      waited: 0,
      learned: null,
      drops: '',
    };
  }

  private meet(floor: number, rank: Rank): StairFight {
    const here = monstersOn(floor, rank);
    const monster = here[Math.floor(Math.random() * here.length)];
    const strength = floorStrength(floor);
    const quirks = Object.keys(QUIRKS) as Quirk[];
    const hasQuirk = roundOf(floor) > 0 && rank !== 'boss' && Math.random() < QUIRK_CHANCE;
    const quirk = hasQuirk ? quirks[Math.floor(Math.random() * quirks.length)] : null;
    const isTwin = quirk === 'twinned';
    const mostLife = strength * RANKS[rank].life * (isTwin ? TWIN_LIFE : 1);
    const isScared =
      rank === 'usual' &&
      this.power().hands >= strength * SCARED_RATIO &&
      Math.random() < SCARED_CHANCE;
    return {
      monster,
      rank,
      strength,
      life: mostLife,
      mostLife,
      turn: 0,
      next: this.every({ monster, quirk }, floor),
      quirk,
      hasTwin: isTwin,
      isScared,
      ward: 0,
      open: 0,
      pause: 0,
      waits: {},
      happened: null,
    };
  }

  /** What is left of the player's stamina, in points. */
  readonly staminaPoints = computed(
    () => this.attributes.stamina() * this.attributes.mostStamina(),
  );

  private hurt(points: number): void {
    const share = points / this.attributes.mostHealth();
    this.attributes.health.update((health) => Math.max(0, health - share));
  }
  private heal(share: number): void {
    this.attributes.health.update((health) => Math.min(1, health + share));
  }
  private tire(points: number): void {
    const share = points / this.attributes.mostStamina();
    this.attributes.stamina.update((stamina) => Math.min(1, Math.max(0, stamina - share)));
  }
  private teach(id: AttributeId): void {
    this.attributes.teach(id, LESSONS[id]);
  }

  // --- The last page ------------------------------------------------------------------------------

  /** Writes the end of Isaura's last page, and brings the player the title for it. */
  finishPage(ending: string): boolean {
    const text = ending.trim().slice(0, LONGEST_ENDING);
    if (!text || this.delve.ending() || this.delve.best() < LAST_PAGE_FLOOR) return false;
    this.delve.ending.set(text);
    this.game.addLog(`You finished Isaura’s last page: “You are strong enough when ${text}”`);
    this.game.save();
    return true;
  }

  // --- Casting -----------------------------------------------------------------------------------

  /** The seconds that the player waits before the same spell again. */
  waitOf({ id, wait }: CombatSpell): number {
    const isSnare = id === 'snare';
    const helped =
      (this.has('waits') ? TRICK.waits : 1) * (isSnare && this.has('snare') ? TRICK.snare : 1);
    return (wait * helped) / (1 + this.attributes.totals().grace / GRACE_WAIT);
  }

  canCast(spell: CombatSpell): boolean {
    const descent = this.delve.descent();
    const fight = descent?.fight;
    return (
      descent?.phase === 'fight' &&
      !!fight &&
      !fight.isScared &&
      fight.pause <= 0 &&
      (fight.waits[spell.id] ?? 0) <= 0 &&
      this.staminaPoints() >= spell.stamina
    );
  }

  /** The move that the monster is showing, or null while it doesn't. */
  signOf({ monster, turn, next, isScared }: StairFight): Move | null {
    return next <= this.signSeconds() && !isScared
      ? monster.moves[turn % monster.moves.length]
      : null;
  }

  /** Whether a spell is the answer to what is coming. */
  answers({ id, type }: CombatSpell, fight: StairFight): boolean {
    switch (this.signOf(fight)) {
      case 'heavy':
        return id === 'ward' && fight.ward <= 0;
      case 'quick':
        return id === 'snare';
      case 'fear':
        return id === 'steady';
      case 'mending':
        return type !== undefined || id === 'snare';
      default:
        return false;
    }
  }

  /**
   * The spell that a new player should cast now. The first time that a monster shows a move that they can
   * stop, everything waits for them until they do.
   */
  readonly lesson = computed<CombatSpell | null>(() => {
    const descent = this.delve.descent();
    if (descent?.phase !== 'fight' || !descent.fight || this.delve.isAuto()) return null;
    const { fight } = descent;
    const sign = this.signOf(fight);
    if (!sign || this.delve.taught().includes(sign)) return null;
    return this.prepared().find((each) => this.answers(each, fight) && this.canCast(each)) ?? null;
  });

  cast(spell: CombatSpell, isAimed = true): boolean {
    const descent = this.delve.descent();
    if (!descent?.fight || !this.canCast(spell)) return false;
    if (!this.prepared().includes(spell)) return false;
    const { fight: before, power } = descent;
    const sign = this.signOf(before);
    if (sign && this.lesson() && this.answers(spell, before)) {
      this.delve.taught.update((moves) => [...moves, sign]);
    }
    const fight: StairFight = {
      ...before,
      pause: SPELL_PAUSE,
      waits: { ...before.waits, [spell.id]: this.waitOf(spell) },
    };
    this.tire(spell.stamina);
    if (spell.type) {
      const { monster } = fight;
      const isWeak = spell.type === monster.weak;
      const factor = isWeak ? WEAK_FACTOR : spell.type === monster.resists ? RESIST_FACTOR : 1;
      const trick = this.helper()?.trick;
      const helped = trick?.kind === 'type' && trick.type === spell.type ? TRICK.type : 1;
      const force = (spell.force ?? 1) * helped * factor * (isAimed ? 1 : AUTO_FORCE);
      this.hit(fight, SPELL_HIT * power.spells * force, descent.oil > 0);
      if (isWeak) {
        fight.open = OPEN_SECONDS;
        this.teach('wits');
      }
      fight.happened = isWeak ? 'weak' : factor < 1 ? 'resisted' : null;
      this.remember(monster, spell.type);
    }
    if (spell.id === 'ward') fight.ward = this.signSeconds();
    if (spell.id === 'secondWind') this.heal(WIND);
    const stops =
      (sign === 'mending' && (isAttack(spell) || spell.id === 'snare')) ||
      (sign === 'fear' && spell.id === 'steady') ||
      (sign === 'quick' && spell.id === 'snare');
    if (stops) {
      this.signs++;
      fight.turn += 1;
      fight.next = this.every(fight);
      fight.open = OPEN_SECONDS;
      fight.happened = sign === 'mending' ? 'interrupted' : 'stopped';
      this.teach(sign === 'quick' ? 'grace' : 'will');
    } else if (spell.id === 'snare') {
      // Whatever else it was going to do takes a little longer.
      fight.next += SIGN_SECONDS;
    }
    this.delve.descent.set({ ...descent, fight, stopped: descent.stopped + (stops ? 1 : 0) });
    return true;
  }

  /** The seconds between two moves. */
  private every(
    { monster, quirk }: Pick<StairFight, 'monster' | 'quirk'>,
    floor = this.delve.descent()?.floor ?? 1,
  ): number {
    const isRushed = twistOn(floor)?.id === 'rush';
    return monster.every * (quirk === 'hasty' ? HASTE : 1) * (isRushed ? HASTE : 1);
  }

  /** Lets a frightened monster go, or fights it anyway. */
  letGo(): void {
    const descent = this.delve.descent();
    if (!descent?.fight?.isScared) return;
    if (!this.delve.hasLetGo()) this.attributes.bringLuck(LUCK_FOR_KINDNESS);
    this.delve.hasLetGo.set(true);
    this.teach('will');
    this.goOn(descent);
  }
  fightAnyway(): void {
    this.delve.descent.update(
      (at) => at && { ...at, fight: at.fight && { ...at.fight, isScared: false } },
    );
  }

  /** At least a sliver is left, so that a monster only ever goes out in pass(). */
  private hit(fight: StairFight, points: number, hasOil: boolean): void {
    const factor = (fight.open > 0 ? OPEN_FACTOR : 1) * (hasOil ? BOTTLE_FORCE : 1);
    fight.life = Math.max(Number.EPSILON, fight.life - points * factor);
  }

  private remember({ id }: Monster, type: SpellType | null, beaten = 0): void {
    const known = this.delve.known()[id] ?? { beaten: 0, tried: [] };
    if (beaten === 0 && (type === null || known.tried.includes(type))) return;
    const tried = type && !known.tried.includes(type) ? [...known.tried, type] : known.tried;
    this.delve.known.update((all) => ({ ...all, [id]: { beaten: known.beaten + beaten, tried } }));
  }

  // --- Bottles ---------------------------------------------------------------------------------

  /** The potion of a family with the lowest tier that the player has a bottle of. */
  bottle(family: FamilyId): PotionId | null {
    const kind = FAMILIES.find(({ id }) => id === family)!;
    return (
      TIERS.map((tier) => potionId(kind, tier)).find((id) => this.game.amounts()[id] >= 1) ?? null
    );
  }

  canDrink(family: FamilyId): boolean {
    const descent = this.delve.descent();
    return (
      descent?.phase === 'fight' &&
      !this.delve.isBare() &&
      twistOn(descent.floor)?.id !== 'dry' &&
      !descent.drunk.includes(family) &&
      this.bottle(family) !== null
    );
  }

  drink(family: FamilyId): void {
    const potion = this.bottle(family);
    if (!potion || !this.canDrink(family) || !this.game.pay({ [potion]: 1 })) return;
    const more = this.has('bottles') ? TRICK.bottles : 1;
    if (family === 'plants') this.heal(BOTTLE_HEALTH * more);
    if (family === 'metals') {
      this.tire(-BOTTLE_STAMINA * more * this.attributes.mostStamina());
    }
    const descent = this.delve.descent()!;
    const oil = family === 'wood' ? BOTTLE_SECONDS * more : descent.oil;
    this.delve.descent.set({ ...descent, oil, drunk: [...descent.drunk, family] });
  }

  // --- Time --------------------------------------------------------------------------------------

  /** Lets the player's time on the stairs go on for a moment. */
  pass(time: number): void {
    // A page that got stuck for a while mustn't make the player lose.
    const seconds = Math.min(1, time);
    const descent = this.delve.descent();
    if (!descent) return;
    if (descent.phase === 'stairs') {
      if (!this.delve.isAuto()) return;
      const waited = descent.waited + seconds;
      this.delve.descent.set({ ...descent, waited });
      if (waited >= AUTO_STAIRS) this.goDown();
      return;
    }
    if (descent.phase === 'lost' || this.lesson()) return;
    if (this.delve.isAuto() && descent.isByHand) {
      this.delve.descent.set({ ...descent, isByHand: false });
    }
    const isQuick = this.delve.isAuto() && descent.floor <= this.delve.best();
    if (descent.fight?.isScared) {
      if (this.delve.isAuto()) this.letGo();
      return;
    }
    for (let turn = 0; turn < (isQuick ? AUTO_SPEED : 1); turn++) {
      if (this.delve.isAuto()) this.castByItself();
      this.fightOn(seconds);
      // A frightened one waits for its turn, because nobody hits it.
      if (!this.delve.isFighting() || this.delve.descent()?.fight?.isScared) return;
    }
  }

  private fightOn(seconds: number): void {
    const descent = this.delve.descent()!;
    const before = descent.fight!;
    const { monster, strength, rank } = before;
    const { will, grace } = this.attributes.totals();
    const health = this.attributes.health();
    let { stopped } = descent;
    const less = (left: number) => Math.max(0, left - seconds);
    const fight: StairFight = {
      ...before,
      next: before.next - seconds,
      open: less(before.open),
      pause: less(before.pause),
      waits: Object.fromEntries(Object.entries(before.waits).map(([id, left]) => [id, less(left)])),
    };
    const hands =
      descent.power.hands *
      (this.has('hands') ? TRICK.hands : 1) *
      (fight.quirk === 'armoured' ? ARMOUR : 1) *
      (twistOn(descent.floor)?.id === 'soft' ? SOFT_HANDS : 1);
    this.hit(fight, (hands * seconds) / BARE_SECONDS, descent.oil > 0);
    if (fight.life <= Number.EPSILON) {
      if (!fight.hasTwin) return this.win({ ...descent, fight });
      fight.hasTwin = false;
      fight.life = fight.mostLife;
      fight.next = this.every(fight);
      fight.open = 0;
      fight.happened = 'twin';
    }
    this.tire(-(STAMINA_BACK + STAMINA_WILL * will) * seconds);

    if (fight.next <= 0) {
      const move = monster.moves[fight.turn % monster.moves.length];
      this.signs++;
      fight.turn += 1;
      fight.next += this.every(fight);
      const force = strength * RANKS[rank].force;
      const dodges =
        Math.random() <
        Math.min(MOST_DODGE, grace / GRACE_DODGE) + (this.has('dodge') ? TRICK.dodge : 0);
      if (move === 'mending') {
        fight.life = Math.min(fight.mostLife, fight.life + MENDS * fight.mostLife);
        fight.happened = 'mended';
      } else if (move === 'fear') {
        this.tire((FEAR * this.attributes.mostStamina()) / (1 + will / FEAR_WILL));
        this.hurt((QUICK / 2) * force);
        fight.happened = 'scared';
      } else if (dodges) {
        fight.happened = 'dodged';
      } else if (fight.ward > 0) {
        if (move === 'quick') this.hurt(QUICK * WARD_QUICK * force);
        else {
          this.teach('grit');
          fight.open = OPEN_SECONDS;
          stopped++;
        }
        fight.ward = 0;
        fight.happened = 'stopped';
      } else {
        this.hurt((move === 'heavy' ? HEAVY : QUICK) * force);
        if (this.has('thorns')) this.hit(fight, TRICK.thorns * fight.mostLife, false);
        fight.happened = 'hurt';
      }
    }
    // After the blow, because a ward that ends at the same moment still holds.
    fight.ward = less(fight.ward);
    const next = {
      ...descent,
      fight,
      stopped,
      oil: less(descent.oil),
      isHit: descent.isHit || this.attributes.health() < health,
    };
    if (this.attributes.health() <= 0) {
      this.delve.descent.set({ ...next, phase: 'lost' });
      // Not at nothing, so that they needn’t wait long before they try again.
      this.attributes.health.set(LOST_HEALTH);
      this.attributes.bringLuck(LUCK_FOR_LOSING);
      this.game.addLog(
        `${monster.name} got the better of you on floor ${descent.floor}. You come round at the top of the stairs, and you still have everything.`,
      );
      return;
    }
    this.delve.descent.set(next);
  }

  /** The monster goes out like a lamp. */
  private win(descent: Descent): void {
    this.remember(descent.fight!.monster, null, 1);
    this.teach('might');
    this.goOn(descent);
  }

  /** The next monster comes, or the floor is clear. */
  private goOn(descent: Descent): void {
    const { floor, coming } = descent;
    if (coming.length > 0) {
      const [rank, ...rest] = coming;
      this.delve.descent.set({ ...descent, coming: rest, fight: this.meet(floor, rank) });
      return;
    }
    const isFirst = floor > this.delve.best();
    const isLanding = floor % FLOORS_PER_BOSS === 0;
    const laurel = this.delve.isBare() ? trophyOn(floor) : undefined;
    const isNewLaurel = !!laurel && !this.delve.hasLaurel(laurel);
    if (isLanding && !descent.isHit) this.delve.hasCleanLanding.set(true);
    this.heal(
      isLanding
        ? 1
        : FLOOR_HEALTH + (this.has('rest') ? TRICK.rest : 0) + (this.hasTea() ? TEA : 0),
    );
    this.tire(-(isLanding ? 1 : FLOOR_STAMINA) * this.attributes.mostStamina());
    const learned = isFirst ? COMBAT_SPELLS.find((spell) => spell.floor === floor) : undefined;
    if (isFirst) {
      this.delve.best.set(floor);
      if (learned && this.prepared().length < this.places()) {
        this.delve.preparedIds.update((ids) => [...ids, learned.id]);
      }
    }
    if (isNewLaurel) this.delve.laurels.update((floors) => [...floors, laurel.floor]);
    const praise = this.praise(descent);
    this.delve.descent.set({
      ...descent,
      isWon: isNewLaurel || (isFirst && !!trophyOn(floor)),
      praise: praise.text,
      phase: 'stairs',
      fight: null,
      waited: 0,
      learned: learned ?? null,
      drops: this.reward(descent, isFirst, praise.worth),
    });
    if (isFirst) this.celebrate(floor, learned);
    if (isNewLaurel) this.tellLaurel(laurel, isFirst);
    this.learnStrong();
  }

  /** What the player did well on a floor, and what the lampblack is multiplied by for it. */
  private praise({ isByHand, isHit, stopped }: Descent): { text: string; worth: number } {
    if (!isByHand) return { text: '', worth: 1 };
    const forStops = Math.min(MOST_STOP_PRAISE, stopped * STOP_PRAISE);
    const parts = [
      isHit ? '' : `Nothing hit you: +${CLEAN_PRAISE * 100}% lampblack.`,
      stopped > 0
        ? `You stopped ${stopped === 1 ? 'a move' : `${stopped} moves`}: +${Math.round(forStops * 100)}% lampblack.`
        : '',
    ];
    return {
      text: parts.filter(Boolean).join(' '),
      worth: 1 + forStops + (isHit ? 0 : CLEAN_PRAISE),
    };
  }

  /** Gives the player what they find on a floor. Returns what that was, for the screen. */
  private reward({ floor, isByHand }: Descent, isFirst: boolean, worth: number): string {
    const left = isFirst ? 1 : leftOn(floor, this.delve.best());
    const family = FAMILIES[Math.floor(Math.random() * FAMILIES.length)].id;
    const hours =
      (isFirst ? FIRST_HOURS : LATER_HOURS * left) *
      this.attributes.luck() *
      (this.has('drops') ? TRICK.drops : 1);
    const materials = this.game.takeFinds({ goal: { kind: 'materials', family } }, hours);
    const shards = isFirst
      ? firstShards(floor)
      : floor > this.delve.best() - FLOORS_PER_BOSS
        ? 1
        : 0;
    if (shards) this.game.receive({ shards });
    const lampblack = Math.round(
      lampblackOn(floor) *
        worth *
        (twistOn(floor)?.worth ?? 1) *
        (this.has('lamp') ? TRICK.lamp : 1) *
        (isFirst ? FIRST_LAMPBLACK : isByHand ? left : left * SWEPT_LAMPBLACK),
    );
    this.delve.lampblack.update((had) => had + lampblack);
    this.momentum.add('stair');
    this.game.note({ kind: 'floors' });
    const found = [
      lampblack ? `${lampblack} lampblack` : '',
      shards ? countOf(shards, 'shard') : '',
      ...materials.split(', '),
    ].filter(Boolean);
    const start = found.slice(0, -1).join(', ');
    const drops = start ? `${start} and ${found.at(-1)}` : (found[0] ?? '');
    if (isFirst) {
      this.game.addLog(`You’ve cleared floor ${floor} of the Long Stair, and found ${drops}.`);
    }
    return drops;
  }

  /** Tells the player about what is new after a floor that they cleared for the first time. */
  private celebrate(floor: number, learned?: CombatSpell): void {
    if (learned) this.tellSpell(learned);
    const trophy = trophyOn(floor);
    if (trophy) {
      const text = trophyText(trophy, this.delve.trophyValue(trophy));
      const start = floor === trophy.floor ? 'A trophy' : 'A trophy has got better';
      this.game.addLog(`${start}: ${trophy.name} (${text}, permanently).`);
      this.game.celebrate('trophy', trophy.name, `${text}, permanently.`, true);
      const shelf = this.delve.fullShelves().at(-1);
      if (shelf && this.delve.trophies().length % SHELF_SIZE === 0 && floor <= FLOORS_PER_TIER) {
        this.game.addLog(`${shelf.name} in the trophy room (${shelf.text}, permanently).`);
        this.game.celebrate('trophy', shelf.name, `${shelf.text}, permanently.`, true);
      }
    }
    this.game.save();
  }

  /** Tells the player about a laurel, and saves it. */
  private tellLaurel(trophy: Trophy, isFirst: boolean): void {
    const text = trophyText(trophy, this.delve.trophyValue(trophy));
    this.game.addLog(
      `A laurel for ${trophy.name}, won with empty hands (now ${text}, permanently).`,
    );
    // The trophy itself has just been in the news, with the laurel on it.
    if (!isFirst) this.game.celebrate('trophy', 'A laurel', `${trophy.name}: ${text}.`, true);
    this.game.save();
  }

  // --- Familiars that look ahead ---------------------------------------------------------------

  /** What familiars found out on the Stair, for the screen. */
  readonly scouted = signal<string[]>([]);

  /** Lets the player read what their familiars found out: what the next monsters can’t stand. */
  hearScouts(): void {
    const floor = this.delve.best();
    for (let left = this.delve.scouts(); left > 0; left--) {
      const ahead = Array.from({ length: 2 * FLOORS_PER_BOSS }, (_, index) => floor + 1 + index);
      const monster = ahead
        .flatMap((at) => ranksOn(at).flatMap((rank) => monstersOn(at, rank)))
        .find((each) => !this.remembersWeak(each));
      if (!monster) break;
      this.remember(monster, monster.weak);
      this.scouted.update((news) => [
        ...news,
        `${monster.name} can’t stand ${TYPE_NAMES[monster.weak]}.`,
      ]);
    }
    this.delve.scouts.set(0);
  }

  private tellSpell({ name }: CombatSpell): void {
    this.game.addLog(`You learned a spell for the Long Stair: ${name}.`);
    this.game.celebrate('stairSpell', name, 'You learned a new spell for the Long Stair.');
  }

  /** What the player would cast now if they let it go on by itself. It isn't as good as they are. */
  private castByItself(): void {
    const fight = this.delve.descent()?.fight;
    if (!fight) return;
    const ready = this.prepared().filter((spell) => this.canCast(spell));
    const sees = this.signs % AUTO_MISSES !== 0;
    const answer = sees && ready.find((spell) => this.answers(spell, fight));
    const stopgap =
      sees && this.signOf(fight) === 'quick' && fight.ward <= 0
        ? ready.find(({ id }) => id === 'ward')
        : undefined;
    const wind =
      this.attributes.health() < 0.5 ? ready.find(({ id }) => id === 'secondWind') : undefined;
    // First what they know works, then what they haven't tried. Some stamina stays for the answers.
    const order = ['weak', null, 'usual'];
    const spare = this.staminaPoints() >= 12;
    const attacks = ready
      .filter((spell) => spell.type && this.verdict(fight.monster, spell.type) !== 'resists')
      .sort(
        (a, b) =>
          order.indexOf(this.verdict(fight.monster, a.type!)) -
            order.indexOf(this.verdict(fight.monster, b.type!)) || (b.force ?? 1) - (a.force ?? 1),
      );
    const spell = answer || stopgap || wind || (spare ? attacks.at(0) : undefined);
    if (spell) this.cast(spell, false);
  }
}
