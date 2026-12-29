import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import {
  ATTRIBUTES,
  ATTRIBUTE_IDS,
  Attribute,
  AttributeId,
  BOOK_ATTRIBUTE,
  FIRST_ATTRIBUTE,
  FIRST_LIMIT,
  HEALTH_SECONDS,
  KEPT_SHARE,
  LIMIT_PER_SEAL,
  LUCK_PER_DAY,
  MOST_LUCK,
  OTHER_POINTS,
  OTHERS_SHARE,
  PUSH_SECONDS,
  PUSH_STAMINA,
  PerAttribute,
  STAMINA_SECONDS,
  attributeBonus,
  attributeLevel,
  attributeXp,
  luckOf,
  mostHealth,
  mostStamina,
} from './attributes.data';
import { DelveService } from './delve.service';
import { Effects } from './paths.data';
import { ShapingService } from './shaping.service';

/** What a save holds about the attributes. */
export interface AttributeData {
  isOpen: boolean;
  xp: Partial<PerAttribute>;
  regimen: AttributeId;
  luck: number;
  /** The last day that luck grew, counted from 1970, and how much it grew then. */
  luckDay: { day: number; seconds: number };
  /** The shares that are left, from 0 to 1. */
  health: number;
  stamina: number;
}

/** The same number for every attribute. */
const all = (value: number): PerAttribute => forEach(() => value);
function forEach(make: (id: AttributeId) => number): PerAttribute {
  return Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, make(id)])) as PerAttribute;
}
const today = () => Math.floor(Date.now() / 86_400_000);

/**
 * The player's attributes, and how they train them. Like PotionService, it knows nothing about the rest
 * of the game, because PrestigeService needs it. GameService tells it about the seals and equipment.
 */
@Injectable({ providedIn: 'root' })
export class AttributeService {
  private readonly delve = inject(DelveService);
  private readonly shaping = inject(ShapingService);
  /** Nothing here works until the player has found the map to the Long Stair. */
  readonly isOpen = signal(false);
  private readonly xp = signal<PerAttribute>(all(0));
  readonly regimen = signal<AttributeId>('might');
  readonly health = signal(1);
  readonly stamina = signal(1);
  private readonly luckXp = signal(0);
  private luckDay = { day: 0, seconds: 0 };

  /** GameService sets these four. */
  seals: Signal<number> = signal(0);
  worn: Signal<PerAttribute> = signal(all(0));
  /** What else gives some points, and to which attribute. */
  others: Signal<{ name: string; id: AttributeId }[]> = signal([]);
  /** How good the player's equipment is altogether. Only the Stair looks at this. */
  wornStrength: Signal<number> = signal(0);

  readonly limit = computed(() => FIRST_LIMIT + LIMIT_PER_SEAL * this.seals());
  /** What the player has trained. */
  readonly levels = computed<PerAttribute>(
    () => forEach((id) => Math.min(this.limit(), attributeLevel(this.xp()[id]))),
    { equal: isSame },
  );
  /** What their equipment adds. */
  readonly gear = computed<PerAttribute>(
    () => forEach((id) => Math.round(this.worn()[id] * (1 + this.delve.note('skin')))),
    { equal: isSame },
  );
  /** Everything together, and what the last page and a shaping add to that. */
  readonly totals = computed<PerAttribute>(() =>
    forEach((id) =>
      Math.round(
        (this.levels()[id] +
          this.gear()[id] +
          OTHER_POINTS * this.others().filter((each) => each.id === id).length) *
          this.delve.trophyFactor('attributes') *
          this.shaping.extra('attributes'),
      ),
    ),
  );
  readonly mostHealth = computed(() => mostHealth(this.totals()));
  readonly mostStamina = computed(() => mostStamina(this.totals()));

  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() =>
    this.isOpen()
      ? ATTRIBUTES.map(({ id, name, gives }) => ({
          name,
          effects: Object.fromEntries(
            gives.map(({ effect, step }) => [effect, 1 + attributeBonus(this.totals()[id], step)]),
          ),
        }))
      : [],
  );

  /** What luck multiplies a chance by. It isn't among the sources, because it's a secret. */
  readonly luckShare = computed(() => luckOf(this.luckXp()));
  readonly luck = computed(() => 1 + MOST_LUCK * this.luckShare());

  /** How far the player is to the next level, from 0 to 1. */
  progress(id: AttributeId): number {
    const level = this.levels()[id];
    if (level >= this.limit()) return 1;
    const from = attributeXp(level);
    return Math.min(1, Math.max(0, (this.xp()[id] - from) / (attributeXp(level + 1) - from)));
  }

  choose(id: AttributeId): void {
    this.regimen.set(id);
  }

  /** Adds some seconds of training to one attribute. Returns whether it got better. */
  teach(id: AttributeId, seconds: number): boolean {
    if (!this.isOpen()) return false;
    const before = this.levels()[id];
    const most = attributeXp(this.limit());
    this.xp.update((xp) => ({ ...xp, [id]: Math.min(most, xp[id] + seconds) }));
    return this.levels()[id] > before;
  }

  /** Lets the regimen go on for a while. Returns the attributes that got better. */
  train(seconds: number): Attribute[] {
    if (!this.isOpen() || seconds <= 0) return [];
    const worth = seconds * (1 + this.delve.note('straw')) * this.delve.trophyFactor('training');
    return ATTRIBUTES.filter(({ id }) =>
      this.teach(id, worth * (id === this.regimen() ? 1 : OTHERS_SHARE)),
    );
  }

  readonly canPush = computed(
    () => this.stamina() >= PUSH_STAMINA && this.levels()[this.regimen()] < this.limit(),
  );

  /** Uses all of the player's stamina for some training at once. */
  push(): Attribute[] {
    if (!this.canPush()) return [];
    const share = this.stamina();
    this.stamina.set(0);
    return this.train(share * PUSH_SECONDS);
  }

  /** Lets the player get their breath back, also while the game is closed. */
  rest(seconds: number): void {
    if (this.health() < 1) this.health.update((at) => Math.min(1, at + seconds / HEALTH_SECONDS));
    if (this.stamina() < 1)
      this.stamina.update((at) => Math.min(1, at + seconds / STAMINA_SECONDS));
  }

  /** Makes the player luckier, up to so much in a day. */
  bringLuck(seconds: number): void {
    if (!this.isOpen()) return;
    const day = today();
    const had = this.luckDay.day === day ? this.luckDay.seconds : 0;
    const more = Math.min(seconds, LUCK_PER_DAY - had);
    if (more <= 0) return;
    this.luckDay = { day, seconds: had + more };
    this.luckXp.update((xp) => xp + more);
  }

  // --- Tellings and saving -----------------------------------------------------------------------

  /** A rewrite takes half of what the player has trained. */
  startTelling(): void {
    this.xp.update((xp) =>
      forEach((id) =>
        attributeXp(Math.max(FIRST_ATTRIBUTE, Math.floor(attributeLevel(xp[id]) * KEPT_SHARE))),
      ),
    );
    this.health.set(1);
    this.stamina.set(1);
  }

  startBook(): void {
    if (this.isOpen()) this.xp.set(all(attributeXp(BOOK_ATTRIBUTE)));
  }

  save(): AttributeData {
    return {
      isOpen: this.isOpen(),
      xp: this.xp(),
      regimen: this.regimen(),
      luck: this.luckXp(),
      luckDay: this.luckDay,
      health: this.health(),
      stamina: this.stamina(),
    };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<AttributeData> | null | undefined): void {
    this.isOpen.set(saved?.isOpen === true);
    const most = attributeXp(this.limit());
    this.xp.set(forEach((id) => Math.min(most, readNumber(saved?.xp?.[id], 0))));
    this.regimen.set(ATTRIBUTE_IDS.find((id) => id === saved?.regimen) ?? 'might');
    this.luckXp.set(readNumber(saved?.luck, 0));
    this.luckDay = {
      day: readNumber(saved?.luckDay?.day, 0),
      seconds: readNumber(saved?.luckDay?.seconds, 0),
    };
    this.health.set(Math.min(1, readNumber(saved?.health, 1)));
    this.stamina.set(Math.min(1, readNumber(saved?.stamina, 1)));
  }
}

const readNumber = (value: unknown, otherwise: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : otherwise;

function isSame(a: PerAttribute, b: PerAttribute): boolean {
  return ATTRIBUTE_IDS.every((id) => a[id] === b[id]);
}
