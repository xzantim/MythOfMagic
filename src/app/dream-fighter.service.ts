import { Injectable, computed, inject } from '@angular/core';
import { DelveService } from './delve.service';
import { AttributeService } from './attribute.service';
import { DreamService } from './dream.service';
import {
  AID_FACTOR,
  DREAM_BOTTLES,
  Dream,
  DreamAid,
  EASY_RATIO,
  FAIR_RATIO,
  FAMILIAR_STRENGTH,
  FIRST_DREAM,
  HARD_RATIO,
  PANTHEON_SHARE,
  SPELL_STRENGTH,
  TIER_STRENGTH,
  WILL_STRENGTH,
} from './dreams.data';
import { STRENGTH_NEEDED } from './divinity.data';
import { DivinityService } from './divinity.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS, FamiliarId } from './familiars.data';
import { FAMILIES, FamilyId, PotionId, RESOURCE_NAMES, TIERS, WORDS, potionId } from './game.data';
import { GameService } from './game.service';
import { OutfitService } from './outfit.service';
import { SpellService } from './spell.service';
import { TotalsService } from './totals.service';
import { WayfaringService } from './wayfaring.service';

/** What the player takes along to a fight. */
export type Brought = Partial<Record<DreamAid, string>>;

/** One thing that the player can take along. */
export interface AidOption {
  id: string;
  name: string;
}

/** Works out how strong the player is against a bad dream, and what they can bring. */
@Injectable({ providedIn: 'root' })
export class DreamFighter {
  private readonly game = inject(GameService);
  private readonly attributes = inject(AttributeService);
  private readonly dreams = inject(DreamService);
  private readonly familiars = inject(FamiliarService);
  private readonly outfits = inject(OutfitService);
  private readonly spells = inject(SpellService);
  private readonly totals = inject(TotalsService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly delve = inject(DelveService);
  private readonly divinity = inject(DivinityService);

  /** The average level of the player's skills. */
  private readonly level = computed(() => {
    const levels = Object.values(this.game.levels()).map(({ level }) => level);
    return levels.reduce((sum, level) => sum + level, 0) / levels.length;
  });
  /** What the player wears in dreams: the outfit they chose for it, and what they have on where it has nothing. */
  private readonly clothes = computed(() => this.game.clothesFor(this.outfits.forDreams()));
  /** What the equipment adds. An empty slot counts for nothing, and a better quality for more. */
  private readonly equipment = computed(() => {
    const tiers = this.clothes().map(
      (item) => item.tier * (this.game.itemQuality(item)?.strength ?? 1),
    );
    return (TIER_STRENGTH * tiers.reduce((sum, tier) => sum + tier, 0)) / this.game.slots.length;
  });

  /** The potion that a family stands for: the lowest tier that the player has enough bottles of. */
  bottle(family: FamilyId): PotionId | null {
    const kinds = TIERS.map((tier) =>
      potionId(
        FAMILIES.find(({ id }) => id === family)!,
        tier,
      ),
    );
    return kinds.find((kind) => this.game.amounts()[kind] >= DREAM_BOTTLES) ?? null;
  }

  private readonly potions = computed<AidOption[]>(() =>
    FAMILIES.flatMap(({ id }) => {
      const bottle = this.bottle(id);
      return bottle ? [{ id, name: `${DREAM_BOTTLES} ${RESOURCE_NAMES[bottle]}` }] : [];
    }),
  );
  /** Whoever has carved a rune knows the words. */
  private readonly words = computed<AidOption[]>(() =>
    this.totals.totals().carved > 0 ? WORDS.map(({ id, name }) => ({ id, name })) : [],
  );
  /** The familiars that aren't on a trip. */
  private readonly animals = computed<AidOption[]>(() =>
    FAMILIARS.filter(
      ({ id }) => this.familiars.found().includes(id) && !this.wayfaring.isAway(id),
    ).map(({ id, name }) => ({ id, name: `${name} (level ${this.familiars.level(id)})` })),
  );

  options(aid: DreamAid): AidOption[] {
    if (aid === 'potion') return this.potions();
    return aid === 'word' ? this.words() : this.animals();
  }

  /** Where the player's strength comes from, without what helps against one dream. */
  parts(familiar: string | undefined, dream?: Dream): { name: string; amount: number }[] {
    const level = familiar ? this.familiars.level(familiar as FamiliarId) : 0;
    const basic = [
      { name: 'Your skill levels', amount: this.level() },
      { name: 'What you wear', amount: this.equipment() },
      { name: 'Your familiar', amount: level * FAMILIAR_STRENGTH },
    ];
    const sum = basic.reduce((total, { amount }) => total + amount, 0);
    const known = this.spells.known().length;
    const spells = sum * known * SPELL_STRENGTH;
    const parts = [...basic, { name: 'The spells you know', amount: spells }];
    if (dream !== FIRST_DREAM) {
      if (!this.attributes.isOpen()) return parts;
      const all = [
        ...parts,
        { name: 'Your will', amount: this.attributes.totals().will * WILL_STRENGTH },
      ];
      const watch = this.delve.note('watch') * all.reduce((total, { amount }) => total + amount, 0);
      return watch > 0 ? [...all, { name: 'The note about the night watch', amount: watch }] : all;
    }
    // The gods stay up on the hill, so they only help with what is out there. Whoever had the five lamps
    // that the lodge used to sell can be here with fewer gods.
    const gods = this.divinity.strengthWith(this.game.ownStrength());
    const amount = PANTHEON_SHARE * Math.max(STRENGTH_NEEDED, gods);
    return [...parts, { name: 'Your pantheon', amount }];
  }

  private strength(dream: Dream, brought: Brought, helps: (aid: DreamAid) => boolean): number {
    const right = (Object.keys(brought) as DreamAid[]).filter(
      (aid) => brought[aid] === dream.weakness[aid] && helps(aid),
    );
    const parts = this.parts(brought.familiar, dream);
    return parts.reduce((sum, { amount }) => sum + amount, 0) * AID_FACTOR ** right.length;
  }

  /** The player's strength as far as they can tell. What they don't know yet stays a secret. */
  knownStrength(dream: Dream, brought: Brought): number {
    return this.strength(dream, brought, (aid) => this.dreams.knows(dream, aid));
  }

  /** What the player can expect of the fight. */
  outlook(dream: Dream, brought: Brought): string {
    const ratio = this.knownStrength(dream, brought) / this.dreams.strengthOf(dream);
    if (ratio >= EASY_RATIO) return 'You should win this, even without casting anything.';
    if (ratio >= FAIR_RATIO) return 'You can win this if you cast at the right moments.';
    if (ratio >= HARD_RATIO) return 'This will be hard. It helps to bring the right things.';
    return 'It’s much stronger than you are. Come back with higher skill levels or better equipment.';
  }

  /** Only the things that the player really has. */
  private check(brought: Brought): Brought {
    const entries = (Object.entries(brought) as [DreamAid, string][]).filter(([aid, id]) =>
      this.options(aid).some((option) => option.id === id),
    );
    return Object.fromEntries(entries);
  }

  face(dream: Dream, wanted: Brought): boolean {
    const brought = this.check(wanted);
    const ratio = this.strength(dream, brought, () => true) / this.dreams.strengthOf(dream);
    const potion = brought.potion ? this.bottle(brought.potion as FamilyId) : null;
    return this.dreams.start(dream, ratio, brought, potion);
  }
}
