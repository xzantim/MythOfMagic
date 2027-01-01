import { Injectable, computed, inject, signal } from '@angular/core';
import { ChallengeService } from './challenge.service';
import { FamilyId, FAMILIES, SKILLS, SkillId } from './game.data';
import { FeedbackService } from './feedback.service';
import { MasteryService } from './mastery.service';
import { LEVELS_PER_WISDOM, PERKS, PERK_CHOICES, Perk, PerkId } from './perks.data';

/** What a save holds about the perks. The wisdom itself follows from mastery and the challenges. */
export interface PerkData {
  learned: PerkId[];
  canForget: boolean;
  /** The perks that were free. */
  chosen: PerkId[];
  /** How many times the player has had a free one to choose. */
  offered: number;
  /** What the player has chosen for the perks that need it. */
  settings: PerkSettings;
}

export interface PerkSettings {
  /** The store that A bookmark is in. */
  store: FamilyId | null;
  /** The skill that A teaching hand takes XP from, and the one that gets it. */
  teacher: SkillId | null;
  pupil: SkillId | null;
  /** The id of the person who has A standing invitation. */
  guest: string | null;
}
const NO_SETTINGS: PerkSettings = { store: null, teacher: null, pupil: null, guest: null };

/** The perks that the player has learned with the wisdom from mastery and the challenges. */
@Injectable({ providedIn: 'root' })
export class PerkService {
  private readonly mastery = inject(MasteryService);
  private readonly challenges = inject(ChallengeService);
  private readonly feedback = inject(FeedbackService);

  /** The ones that wisdom has paid for. */
  readonly learned = signal<PerkId[]>([]);
  /** The ones that were free. */
  readonly chosen = signal<PerkId[]>([]);
  private readonly offered = signal(0);
  /** They stay when the player chooses other perks, and do nothing without theirs. */
  readonly settings = signal(NO_SETTINGS);
  readonly all = computed(() => [...this.chosen(), ...this.learned()]);
  /** The free choice that the player hasn't made yet, or null. */
  readonly choice = computed(
    () => PERK_CHOICES.slice(0, this.offered()).find(({ perks }) => !this.isMade(perks)) ?? null,
  );
  /** Whether the player can take their wisdom back. Each rewrite allows it once. */
  readonly canForget = signal(false);
  /** All the wisdom that the player has earned, spent or not. */
  readonly earned = computed(
    () =>
      Math.floor(this.mastery.total() / LEVELS_PER_WISDOM) + Math.floor(this.challenges.wisdom()),
  );
  readonly wisdom = computed(() => this.earned() - this.costOf(this.learned()));
  /** Mastery levels until the next wisdom. */
  readonly levelsToNext = computed(
    () => LEVELS_PER_WISDOM - (this.mastery.total() % LEVELS_PER_WISDOM),
  );

  has(id: PerkId): boolean {
    return this.all().includes(id);
  }

  /** Whether a perk is on the list for wisdom. One from a free choice has to wait until that is made. */
  isListed(id: PerkId): boolean {
    return PERK_CHOICES.every(({ perks }) => !perks.includes(id) || this.isMade(perks));
  }

  /**
   * Puts the next free choice on the table, once the player has come far enough. It stays there from
   * then on, whatever happens to the levels. Returns whether there's a new one.
   */
  offer(seals: number, levels: number, isLaterBook: boolean): boolean {
    const next = PERK_CHOICES.at(this.offered());
    if (!next) return false;
    const isThere = seals === next.seals && levels >= next.levels;
    if (!isThere && seals <= next.seals && !isLaterBook) return false;
    this.offered.update((count) => count + 1);
    return true;
  }

  /** The skill that gets part of the XP from work with this one, or null. */
  pupilOf(skill: SkillId): SkillId | null {
    const { teacher, pupil } = this.settings();
    if (teacher !== skill || pupil === skill || !this.has('teachingHand')) return null;
    return pupil;
  }

  set(changes: Partial<PerkSettings>): void {
    this.settings.update((settings) => ({ ...settings, ...changes }));
  }

  /** Takes one of the free perks. Returns false if it isn't on the table. */
  choose(id: PerkId): boolean {
    if (!this.choice()?.perks.includes(id)) return false;
    this.chosen.update((chosen) => [...chosen, id]);
    return true;
  }

  canLearn({ id, cost }: Perk): boolean {
    return !this.has(id) && this.isListed(id) && cost <= this.wisdom();
  }

  learn(perk: Perk): void {
    if (!this.canLearn(perk)) return;
    this.learned.update((learned) => [...learned, perk.id]);
    this.feedback.usedUp(`${perk.cost} wisdom`);
    this.feedback.gained(perk.name);
  }

  /** Gives all the wisdom back, and puts the free perks on the table, so that the player can choose again. */
  forget(): void {
    if (!this.canForget()) return;
    this.learned.set([]);
    this.chosen.set([]);
    this.canForget.set(false);
  }

  save(): PerkData {
    return {
      learned: this.learned(),
      canForget: this.canForget(),
      chosen: this.chosen(),
      offered: this.offered(),
      settings: this.settings(),
    };
  }

  /** Reads a save, after the mastery and the challenges that pay for the perks. Older ones have no perks. */
  load(saved: Partial<PerkData> | null | undefined): void {
    const { store, teacher, pupil, guest } = saved?.settings ?? NO_SETTINGS;
    this.settings.set({
      store: FAMILIES.find(({ id }) => id === store)?.id ?? null,
      teacher: SKILLS.find(({ id }) => id === teacher)?.id ?? null,
      pupil: SKILLS.find(({ id }) => id === pupil)?.id ?? null,
      guest: typeof guest === 'string' ? guest : null,
    });
    const count = saved?.offered;
    const isCount = typeof count === 'number' && count > 0;
    this.offered.set(isCount ? Math.min(Math.floor(count), PERK_CHOICES.length) : 0);
    const free: unknown[] = Array.isArray(saved?.chosen) ? saved.chosen : [];
    this.chosen.set(
      PERK_CHOICES.slice(0, this.offered()).flatMap(({ perks }) =>
        perks.filter((id) => free.includes(id)).slice(0, 1),
      ),
    );
    const ids: unknown[] = Array.isArray(saved?.learned) ? saved.learned : [];
    const learned = PERKS.map(({ id }) => id).filter(
      (id) => ids.includes(id) && !this.chosen().includes(id) && this.isListed(id),
    );
    this.learned.set(this.costOf(learned) <= this.earned() ? learned : []);
    this.canForget.set(saved?.canForget === true);
  }

  private isMade(perks: PerkId[]): boolean {
    return perks.some((id) => this.chosen().includes(id));
  }

  private costOf(ids: PerkId[]): number {
    return PERKS.filter(({ id }) => ids.includes(id)).reduce((sum, { cost }) => sum + cost, 0);
  }
}
