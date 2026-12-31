import { Injectable, computed, inject, signal } from '@angular/core';
import { DelveService } from './delve.service';
import { DivinityService } from './divinity.service';
import { TIERS, Tier } from './game.data';
import { GROOVE_REST } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { CHALK_REST } from './seal-gifts.data';
import {
  LEAST_POWER,
  SELF_CASTING,
  SPELLS,
  SPELL_LENGTHS,
  SPELL_REST,
  Spell,
  SpellId,
  wrongRunes,
} from './spells.data';

/** What a save holds about the spells. */
export interface SpellData {
  known: SpellId[];
  /** The rows of runes that did nothing, the newest last. */
  tried: string[];
  rest: number;
  self: SpellId | null;
  /** The tier of runes that the player chose, or null for the best that they have enough of. */
  tier: Tier | null;
}

/**
 * The spells that the player has discovered, and what they have tried. All of it stays when they
 * rewrite the myth. SpellCaster makes the spells work, because it knows the rest of the game.
 */
@Injectable({ providedIn: 'root' })
export class SpellService {
  private readonly delve = inject(DelveService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly knownIds = signal<SpellId[]>([]);
  readonly known = computed(() => SPELLS.filter(({ id }) => this.knownIds().includes(id)));
  readonly tried = signal<string[]>([]);
  /** How long until the player can cast again, in seconds. */
  readonly rest = signal(0);
  /** How long the player rests after a spell, in seconds. */
  readonly restLength = computed(
    () =>
      SPELL_REST *
      (this.divinity.hasGift('chalk') ? CHALK_REST : 1) *
      (this.keepsake.has('groove') ? GROOVE_REST : 1) *
      (1 - this.delve.note('chalk')),
  );
  /** Unlike rest(), this only changes when a rest starts or ends. */
  readonly isRested = computed(() => this.rest() <= 0);
  /** The id of the spell that casts itself. */
  readonly self = signal<SpellId | null>(null);
  /** The tier of runes to cast with, or null for the best that the player has enough of. */
  readonly tier = signal<Tier | null>(null);
  readonly canCastItself = computed(() => this.known().length >= SELF_CASTING);

  /** How many runes in a row the player can use. */
  readonly longest = computed(
    () => SPELL_LENGTHS.filter(({ known }) => this.known().length >= known).at(-1)!.length,
  );
  /** The next length and how many spells it needs, or null after the last. */
  readonly nextLength = computed(
    () => SPELL_LENGTHS.find(({ length }) => length > this.longest()) ?? null,
  );

  isKnown({ id }: Spell): boolean {
    return this.knownIds().includes(id);
  }

  /** How many spells of a length the player hasn't discovered. */
  hidden(length: number): Spell[] {
    return SPELLS.filter((spell) => spell.runes.length === length && !this.isKnown(spell));
  }

  /** How many runes are wrong, compared with the nearest spell that the player doesn't know. */
  wrongIn(runes: string): number {
    const hidden = this.hidden(runes.length);
    return Math.min(Infinity, ...hidden.map((spell) => wrongRunes(runes, spell.runes)));
  }

  discover({ id }: Spell): void {
    this.knownIds.update((ids) => [...ids, id]);
  }

  remember(runes: string): void {
    this.tried.update((tried) => [...tried, runes]);
  }

  /** Starts the rest after a spell. A weak one can make it longer. */
  startRest(factor = 1): void {
    this.rest.set(this.restLength() * factor);
  }

  /** Lets some time go by, also while the game is closed. */
  pass(seconds: number): void {
    if (this.rest() > 0) this.rest.update((rest) => Math.max(0, rest - seconds));
  }

  /** Lets a spell cast itself, or none of them. */
  chooseSelf(id: SpellId | null): void {
    if (this.canCastItself()) this.self.set(id);
  }

  save(): SpellData {
    // In the order of the book, which is how load() reads them.
    const known = this.known().map(({ id }) => id);
    return { known, tried: this.tried(), rest: this.rest(), self: this.self(), tier: this.tier() };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<SpellData> | null | undefined): void {
    const known: unknown[] = Array.isArray(saved?.known) ? saved.known : [];
    this.knownIds.set(SPELLS.map(({ id }) => id).filter((id) => known.includes(id)));
    const tried: unknown[] = Array.isArray(saved?.tried) ? saved.tried : [];
    const rows = tried.filter(
      (row): row is string => typeof row === 'string' && /^[PWM]{3,5}$/.test(row),
    );
    this.tried.set([...new Set(rows)]);
    const rest: unknown = saved?.rest;
    this.rest.set(
      typeof rest === 'number' && rest > 0 ? Math.min(rest, SPELL_REST / LEAST_POWER) : 0,
    );
    this.tier.set(TIERS.find((tier) => tier === saved?.tier) ?? null);
    const self = this.known().find(({ id }) => id === saved?.self);
    this.self.set(self && this.canCastItself() ? self.id : null);
  }
}
