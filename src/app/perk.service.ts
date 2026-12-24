import { Injectable, computed, inject, signal } from '@angular/core';
import { ChallengeService } from './challenge.service';
import { FeedbackService } from './feedback.service';
import { MasteryService } from './mastery.service';
import { LEVELS_PER_WISDOM, PERKS, Perk, PerkId } from './perks.data';

/** What a save holds about the perks. The wisdom itself follows from mastery and the challenges. */
export interface PerkData {
  learned: PerkId[];
  canForget: boolean;
}

/** The perks that the player has learned with the wisdom from mastery and the challenges. */
@Injectable({ providedIn: 'root' })
export class PerkService {
  private readonly mastery = inject(MasteryService);
  private readonly challenges = inject(ChallengeService);
  private readonly feedback = inject(FeedbackService);

  readonly learned = signal<PerkId[]>([]);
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
    return this.learned().includes(id);
  }

  canLearn({ id, cost }: Perk): boolean {
    return !this.has(id) && cost <= this.wisdom();
  }

  learn(perk: Perk): void {
    if (!this.canLearn(perk)) return;
    this.learned.update((learned) => [...learned, perk.id]);
    this.feedback.usedUp(`${perk.cost} wisdom`);
    this.feedback.gained(perk.name);
  }

  /** Gives all the wisdom back, so that the player can choose again. */
  forget(): void {
    if (!this.canForget()) return;
    this.learned.set([]);
    this.canForget.set(false);
  }

  save(): PerkData {
    return { learned: this.learned(), canForget: this.canForget() };
  }

  /** Reads a save, after the mastery and the challenges that pay for the perks. Older ones have no perks. */
  load(saved: Partial<PerkData> | null | undefined): void {
    const ids: unknown[] = Array.isArray(saved?.learned) ? saved.learned : [];
    const learned = PERKS.map(({ id }) => id).filter((id) => ids.includes(id));
    this.learned.set(this.costOf(learned) <= this.earned() ? learned : []);
    this.canForget.set(saved?.canForget === true);
  }

  private costOf(ids: PerkId[]): number {
    return PERKS.filter(({ id }) => ids.includes(id)).reduce((sum, { cost }) => sum + cost, 0);
  }
}
