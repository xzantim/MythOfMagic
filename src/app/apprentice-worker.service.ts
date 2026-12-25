import { DestroyRef, Injectable, inject } from '@angular/core';
import { JobId, MOST_PER_TURN, TURN_MS } from './apprentice.data';
import { ApprenticeService } from './apprentice.service';
import { FeedbackService } from './feedback.service';
import { Amounts, listAmounts } from './game.data';
import { GameService } from './game.service';
import { STORES } from './storage.data';
import { StorageService } from './storage.service';

/** Does the jobs that the player has given to the apprentice, while the game is open. */
@Injectable({ providedIn: 'root' })
export class ApprenticeWorker {
  private readonly game = inject(GameService);
  private readonly apprentice = inject(ApprenticeService);
  private readonly feedback = inject(FeedbackService);
  private readonly storage = inject(StorageService);
  /** Goes round the jobs, so that the first one doesn't always get the materials. */
  private turn = 0;

  constructor() {
    const timer = setInterval(() => this.work(), TURN_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Does some of the next job. */
  work(): void {
    // The game is still adding up a time away, and what the player has isn't final yet.
    if (this.game.catchUp()) return;
    const jobs = this.apprentice.jobs();
    if (this.apprentice.places() === 0 || jobs.length === 0) return;
    // A job with nothing to do doesn't cost a turn.
    for (let tried = 0; tried < jobs.length; tried++) {
      const job = jobs[this.turn++ % jobs.length];
      let count = 0;
      this.feedback.together(() => {
        while (count < MOST_PER_TURN && this.step(job)) count++;
      });
      if (count === 0) continue;
      this.apprentice.count(job, count);
      return;
    }
  }

  /** Whether the price is within the share that the player allows. */
  private readonly isAllowed = (cost: Amounts): boolean =>
    listAmounts(cost).every(
      ({ id, amount }) => this.game.amounts()[id] * this.apprentice.share() >= amount,
    );

  /** Does one thing for a job. Returns false if there is nothing that the apprentice can pay for. */
  private step(job: JobId): boolean {
    const { game } = this;
    switch (job) {
      case 'buildings': {
        // The line with the fewest buildings goes first, so that all of them grow.
        const owned = (line: (typeof game.buildingLines)[number]) =>
          line.tiers.reduce((sum, { id }) => sum + game.owned()[id], 0);
        const lines = [...game.buildingLines].sort((a, b) => owned(a) - owned(b));
        for (const { tiers } of lines) {
          const next = game.bestBuy(tiers, this.isAllowed);
          if (!next) continue;
          game.buy(next, 1, false);
          return true;
        }
        return false;
      }
      case 'empower': {
        const next = game.buildingLines
          .flatMap(({ tiers }) => tiers)
          .find(
            (each) => game.canEmpower(each) && this.isAllowed(game.nextEmpowerment(each)!.cost),
          );
        if (next) game.empower(next, false);
        return !!next;
      }
      case 'research': {
        const next = game.learnable().find((each) => this.isAllowed(game.researchCost(each)!));
        if (next) game.learn(next, false);
        return !!next;
      }
      case 'craft': {
        const next = game
          .nextItemsWithin(this.isAllowed)
          .find((item) => this.isAllowed(game.craftCost(item)));
        if (!next) return false;
        game.craft(next, false);
        game.addLog(`Your apprentice made something: ${game.itemName(next)}.`);
        return true;
      }
      case 'improve': {
        const next = game
          .improvable()
          .find((item) => this.isAllowed(game.planImprovement(item)!.cost));
        if (next) game.improve(next, 1, false);
        return !!next;
      }
      case 'enchant': {
        const next = game
          .raisable()
          .find(({ item, enchantment }) =>
            this.isAllowed(game.planEnchantment(item, enchantment)!.cost),
          );
        if (next) game.enchant(next.item, next.enchantment, 1, false);
        return !!next;
      }
      case 'stores': {
        const levels = this.storage.levels();
        const next = [...STORES]
          .sort((a, b) => levels[a.id] - levels[b.id])
          .find((store) => this.isAllowed(game.storeCost(store)));
        if (next) game.expand(next, false);
        return !!next;
      }
    }
  }
}
