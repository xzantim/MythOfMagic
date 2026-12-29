import { Injectable, computed, signal } from '@angular/core';
import {
  FLOORS_PER_BOSS,
  FLOORS_PER_START,
  FLOORS_PER_TIER,
  FULL_RANKS,
  LAUREL_SHARE,
  NOTE_STEPS,
  NoteId,
  SHELF_SIZE,
  SHELVES,
  TIER_SHARE,
  TROPHIES,
  TROPHY_CAP,
  Trophy,
} from './delve.data';
import type {
  CombatSpell,
  CombatSpellId,
  Monster,
  Move,
  MonsterId,
  Quirk,
  Rank,
  SpellType,
  StrongId,
} from './delve-fight.data';
import type { FamilyId } from './game.data';
import type { Effects } from './paths.data';
import { softCapped, softCappedDiscount } from './soft-cap';

/** What the player remembers about a monster. */
export interface Known {
  beaten: number;
  /** The types of spell that they have tried on it. */
  tried: SpellType[];
}

/** What a save holds about the Long Stair. A fight isn't saved, but the floor is. */
export interface DelveData {
  best: number;
  prepared: CombatSpellId[];
  known: Partial<Record<MonsterId, Known>>;
  isAuto: boolean;
  /** Whether the monsters show their moves for longer. */
  isSlow: boolean;
  /** The strong spells that the player has found, and the rows of runes that they tried for them. */
  learned: StrongId[];
  triedRunes: string[];
  /** Whether the player has ever let a frightened monster go. */
  hasLetGo: boolean;
  /** What the monsters leave behind, and the ranks of the notes in the margins. */
  lampblack: number;
  ranks: Partial<Record<NoteId, number>>;
  /** How many monsters the player knows everything about. */
  wellKnown: number;
  /** Whether they ever cleared a landing without being hit. */
  hasCleanLanding: boolean;
  /** The trophies with a laurel, by floor, and whether the player leaves everything at home. */
  laurels: number[];
  isBare: boolean;
  /** The moves that the player has learned to answer. */
  taught: Move[];
  /** Whether they have ever looked at the Stair, and what familiars found out that nobody has read yet. */
  hasSeen: boolean;
  scouts: number;
  /** How they finished Isaura's last page. */
  ending: string;
  /** The floor that the player is on, and the bottles that they have drunk, or null at home. */
  down: { floor: number; drunk: FamilyId[] } | null;
}

/** How strong the player is: with their hands, and with spells. */
export interface Power {
  hands: number;
  spells: number;
}

/** The last thing that happened, for the line under the bars. */
export type Happening =
  | 'stopped'
  | 'hurt'
  | 'dodged'
  | 'scared'
  | 'mended'
  | 'interrupted'
  | 'weak'
  | 'resisted'
  | 'twin'
  | null;

export interface StairFight {
  monster: Monster;
  rank: Rank;
  /** What it is up against: its strength is the same as that of the floor. */
  strength: number;
  life: number;
  mostLife: number;
  /** Which of its moves comes next, and in how many seconds. */
  turn: number;
  next: number;
  /** What it has extra, whether there is another one behind it, and whether it would rather go. */
  quirk: Quirk | null;
  hasTwin: boolean;
  isScared: boolean;
  /** How long the ward still holds, and the monster is off balance. */
  ward: number;
  open: number;
  /** Until the player can cast anything, and each spell. */
  pause: number;
  waits: Partial<Record<CombatSpellId, number>>;
  happened: Happening;
}

/** One time down the stairs. */
export interface Descent {
  floor: number;
  /** Fighting, on the stairs after a floor, or beaten. */
  phase: 'fight' | 'stairs' | 'lost';
  power: Power;
  /** The monsters that are left on this floor after this one. */
  coming: Rank[];
  /** Whether anything has hit the player on this floor. */
  isHit: boolean;
  /** How many moves they have stopped on it, and whether they cast every spell themselves. */
  stopped: number;
  isByHand: boolean;
  /** Whether the last floor brought a trophy, or a laurel for one. */
  isWon: boolean;
  /** What they did well on the last floor, and what it was worth. */
  praise: string;
  fight: StairFight | null;
  drunk: FamilyId[];
  /** How long the oil still works. */
  oil: number;
  /** How long the player has been on the stairs. */
  waited: number;
  /** What the last floor brought. */
  learned: CombatSpell | null;
  drops: string;
}

/** Nobody gets this far. It keeps a damaged save from freezing the game. */
const MOST_FLOORS = 10_000;
/** There's no need to remember more than one piece of news about each monster. */
export const MONSTERS_TO_SCOUT = 30;
/** The most letters in the end of Isaura's last page. */
export const LONGEST_ENDING = 160;

/** What a player who knows nothing else takes along. */
const FIRST_SPELLS: CombatSpellId[] = ['spark', 'pebble', 'ward'];

/**
 * How far the player got on the Long Stair, and what they know about it. A rewrite keeps it all. The fights
 * are in DelveFighter, which sets itself here once the browser has fetched it.
 */
@Injectable({ providedIn: 'root' })
export class DelveService {
  fighter: { pass(seconds: number): void } | null = null;

  /** The deepest floor that the player has ever cleared. */
  readonly best = signal(0);
  readonly known = signal<Partial<Record<MonsterId, Known>>>({});
  readonly descent = signal<Descent | null>(null);
  readonly isAuto = signal(false);
  readonly isSlow = signal(false);
  readonly learned = signal<StrongId[]>([]);
  readonly triedRunes = signal<string[]>([]);
  readonly hasLetGo = signal(false);
  readonly preparedIds = signal<CombatSpellId[]>(FIRST_SPELLS);

  readonly wellKnown = signal(0);
  readonly hasCleanLanding = signal(false);
  readonly ending = signal('');
  readonly laurels = signal<number[]>([]);
  /** Whether the player goes down with nothing but themselves. They choose that at the door. */
  readonly isBare = signal(false);
  readonly taught = signal<Move[]>([]);
  readonly hasSeen = signal(false);
  readonly scouts = signal(0);
  /** Whether the player is looking at the Stair. Then they already wear what they chose for it. */
  readonly isAtDoor = signal(false);
  readonly isThere = computed(() => this.isAtDoor() || !!this.descent());

  /** Unlike descent(), this only changes when a fight starts or ends. */
  readonly isFighting = computed(() => this.descent()?.phase === 'fight');
  /** The floors where the player can start. */
  readonly starts = computed(() => {
    const starts = [1];
    for (let floor = FLOORS_PER_START; floor <= this.best(); floor += FLOORS_PER_START) {
      starts.push(floor + 1);
    }
    return starts;
  });

  // --- Lampblack and trophies --------------------------------------------------------------------

  readonly lampblack = signal(0);
  readonly ranks = signal<Partial<Record<NoteId, number>>>({});

  /** What a note adds with this many ranks: 0.05 means 5%, except for the wicks, which are seconds. */
  noteWith(id: NoteId, ranks: number): number {
    const soft = id === 'chalk' ? softCappedDiscount : softCapped;
    return soft(ranks * NOTE_STEPS[id], FULL_RANKS * NOTE_STEPS[id]);
  }
  note(id: NoteId): number {
    return this.noteWith(id, this.ranks()[id] ?? 0);
  }
  /** Writes one more line in the margin. */
  improve(id: NoteId, price: number): boolean {
    if (this.lampblack() < price) return false;
    this.lampblack.update((had) => had - price);
    this.ranks.update((ranks) => ({ ...ranks, [id]: (ranks[id] ?? 0) + 1 }));
    return true;
  }

  /** How often the player has won a trophy: once for the first time, and again every hundred floors. */
  tierOf({ floor }: Trophy): number {
    return Math.max(0, Math.floor((this.best() - floor) / FLOORS_PER_TIER) + 1);
  }
  /** What a trophy adds with so many tiers: 0.1 means 10%. */
  trophyWith({ step }: Trophy, tier: number, hasLaurel = false): number {
    if (tier <= 0) return 0;
    const times = 1 + TIER_SHARE * (tier - 1) + (hasLaurel ? LAUREL_SHARE : 0);
    return softCapped(step * times, step * TROPHY_CAP);
  }
  hasLaurel({ floor }: Trophy): boolean {
    return this.laurels().includes(floor);
  }
  /** What it adds now. */
  trophyValue(trophy: Trophy): number {
    return this.trophyWith(trophy, this.tierOf(trophy), this.hasLaurel(trophy));
  }
  readonly trophies = computed(() => TROPHIES.filter((trophy) => this.tierOf(trophy) > 0));
  /** The shelves that have all their trophies. */
  readonly fullShelves = computed(() =>
    SHELVES.filter((_, index) => this.trophies().length >= (index + 1) * SHELF_SIZE),
  );
  /** What the trophies multiply something by that isn't in Effects. */
  trophyFactor(gives: 'training' | 'attributes'): number {
    return 1 + this.trophyValue(TROPHIES.find((each) => each.gives === gives)!);
  }
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => [
    ...this.trophies()
      .filter(({ gives }) => gives !== 'training' && gives !== 'attributes')
      .map((trophy) => ({
        name: trophy.name,
        effects: { [trophy.gives]: 1 + this.trophyValue(trophy) },
      })),
    ...this.fullShelves(),
    {
      name: 'Notes in the margins',
      effects: {
        potions: 1 + this.note('labels'),
        trips: 1 + this.note('trail'),
        leads: 1 + this.note('trail'),
        digLuck: 1 + this.note('trench'),
      },
    },
  ]);

  pass(seconds: number): void {
    if (this.descent()) this.fighter?.pass(seconds);
  }

  /** Goes home. Whatever the player has is theirs. */
  leave(): void {
    this.descent.set(null);
  }

  save(): DelveData {
    const descent = this.descent();
    // Whoever is in a fight has cleared the floor before it.
    const floor = descent && (descent.phase === 'stairs' ? descent.floor : descent.floor - 1);
    return {
      best: this.best(),
      prepared: this.preparedIds(),
      known: this.known(),
      isAuto: this.isAuto(),
      isSlow: this.isSlow(),
      learned: this.learned(),
      triedRunes: this.triedRunes(),
      hasLetGo: this.hasLetGo(),
      lampblack: this.lampblack(),
      ranks: this.ranks(),
      wellKnown: this.wellKnown(),
      hasCleanLanding: this.hasCleanLanding(),
      laurels: this.laurels(),
      isBare: this.isBare(),
      taught: this.taught(),
      hasSeen: this.hasSeen(),
      scouts: this.scouts(),
      ending: this.ending(),
      down: descent && floor && descent.phase !== 'lost' ? { floor, drunk: descent.drunk } : null,
    };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<DelveData> | null | undefined): void {
    const best = Math.min(MOST_FLOORS, readCount(saved?.best));
    this.best.set(best);
    const known = Object.entries(saved?.known ?? {}).map(([id, each]) => [
      id,
      { beaten: readCount(each?.beaten), tried: readTexts(each?.tried) },
    ]);
    this.known.set(Object.fromEntries(known));
    this.preparedIds.set(
      saved?.prepared ? (readTexts(saved.prepared) as CombatSpellId[]) : FIRST_SPELLS,
    );
    this.isAuto.set(saved?.isAuto === true);
    this.isSlow.set(saved?.isSlow === true);
    this.learned.set(readTexts(saved?.learned) as StrongId[]);
    this.triedRunes.set(readTexts(saved?.triedRunes));
    this.hasLetGo.set(saved?.hasLetGo === true);
    this.wellKnown.set(readCount(saved?.wellKnown));
    this.hasCleanLanding.set(saved?.hasCleanLanding === true);
    this.ending.set(typeof saved?.ending === 'string' ? saved.ending.slice(0, LONGEST_ENDING) : '');
    const laurels: unknown[] = Array.isArray(saved?.laurels) ? saved.laurels : [];
    this.laurels.set(
      TROPHIES.map(({ floor }) => floor).filter((at) => at <= best && laurels.includes(at)),
    );
    this.isBare.set(saved?.isBare === true);
    // Whoever went down before there were lessons doesn't need any.
    const isOld = best > 0 && !Array.isArray(saved?.taught);
    this.taught.set(
      isOld ? ['heavy', 'quick', 'fear', 'mending'] : (readTexts(saved?.taught) as Move[]),
    );
    this.hasSeen.set(saved?.hasSeen === true || best > 0);
    this.scouts.set(Math.min(MONSTERS_TO_SCOUT, readCount(saved?.scouts)));
    this.lampblack.set(readCount(saved?.lampblack));
    const ranks = Object.keys(NOTE_STEPS).map((id) => [
      id,
      readCount(saved?.ranks?.[id as NoteId]),
    ]);
    this.ranks.set(Object.fromEntries(ranks.filter(([, rank]) => rank)));
    const floor = readCount(saved?.down?.floor);
    this.descent.set(
      floor >= 1 && floor <= this.best()
        ? {
            floor,
            phase: 'stairs',
            power: { hands: 0, spells: 0 },
            coming: [],
            isHit: false,
            stopped: 0,
            isByHand: true,
            isWon: false,
            praise: '',
            fight: null,
            drunk: readTexts(saved?.down?.drunk) as FamilyId[],
            oil: 0,
            waited: 0,
            learned: null,
            drops: '',
          }
        : null,
    );
  }
}

const readCount = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
const readTexts = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((each) => typeof each === 'string') : [];
