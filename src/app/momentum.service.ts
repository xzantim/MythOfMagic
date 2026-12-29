import { Injectable, computed, inject, signal } from '@angular/core';
import { DivinityService } from './divinity.service';
import { SIGN_MOMENTUM } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { Effects } from './paths.data';
import { TEA_MOMENTUM } from './seal-gifts.data';

/** The different things that keep the player going. */
export const MOMENTUM = [
  { id: 'wisp', name: 'Wisp' },
  { id: 'moment', name: 'Event' },
  { id: 'dig', name: 'Dig' },
  { id: 'trip', name: 'Trip' },
  { id: 'ritual', name: 'Ritual' },
  { id: 'request', name: 'Quest' },
  { id: 'spell', name: 'Spell' },
  { id: 'dream', name: 'Bad dream' },
  { id: 'stair', name: 'The Stair' },
] as const;
export type MomentumId = (typeof MOMENTUM)[number]['id'];

/** How long each thing counts, in seconds with the game open. Doing it again starts this time again. */
export const MOMENTUM_SECONDS = 15 * 60;
/** Each kind of thing adds this much task speed and XP, up to the most. */
export const MOMENTUM_STEP = 0.02;
export const MOST_MOMENTUM = 0.1;

export type MomentumData = Partial<Record<MomentumId, number>>;

/**
 * Rewards a player who does different things with the game open. The same thing twice adds nothing,
 * and the time stands still while they are away, so there's no reason to hurry back.
 */
@Injectable({ providedIn: 'root' })
export class MomentumService {
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  /** How many seconds each thing still counts. */
  readonly left = signal<MomentumData>({});
  /** On while the game works out what happened while the player was away, which gets no bonus. */
  readonly isAway = signal(false);

  /** How many different things count now. Unlike the seconds, it seldom changes. */
  private readonly count = computed(() => Object.keys(this.left()).length);
  private readonly strength = computed(() => (this.divinity.hasGift('tea') ? TEA_MOMENTUM : 1));
  /** What each kind of thing adds for this player, and the most that they add together. */
  readonly step = computed(() => MOMENTUM_STEP * this.strength());
  readonly most = computed(() => MOST_MOMENTUM * this.strength());
  readonly bonus = computed(() => Math.min(this.most(), this.count() * this.step()));
  /** How long each thing counts for this player. */
  private readonly length = computed(
    () => MOMENTUM_SECONDS * (this.keepsake.signs().includes('shadow') ? SIGN_MOMENTUM : 1),
  );
  readonly effects = computed<Partial<Effects>>(() => {
    const factor = this.isAway() ? 1 : 1 + this.bonus();
    return { taskSpeed: factor, xp: factor };
  });

  add(id: MomentumId): void {
    this.left.update((left) => ({ ...left, [id]: this.length() }));
  }

  /** Lets some time go by with the game open. */
  pass(seconds: number): void {
    if (this.count() === 0) return;
    this.left.update((left) =>
      Object.fromEntries(
        Object.entries(left)
          .map(([id, time]) => [id, time - seconds] as const)
          .filter(([, time]) => time > 0),
      ),
    );
  }

  load(saved: MomentumData | null | undefined): void {
    const left: MomentumData = {};
    for (const { id } of MOMENTUM) {
      const time = saved?.[id];
      if (typeof time === 'number' && time > 0) left[id] = Math.min(time, this.length());
    }
    this.left.set(left);
  }
}
