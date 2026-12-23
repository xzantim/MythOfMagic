import { Component, computed, inject, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { ChallengeService } from './challenge.service';
import {
  CHALLENGES,
  CHALLENGES_CHAPTER,
  CHALLENGE_LEVEL,
  ChallengeId,
  MAX_CHALLENGE_RANK,
  WISDOM_PER_RANK,
} from './challenges.data';
import { Choice, ChoiceCards } from './choice-cards';
import { ItemId } from './game.data';
import { GameService } from './game.service';
import { PATHS, PATHS_CHAPTER, PathId } from './paths.data';
import { BOOSTS, MAX_BOOST_RANK, SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { PerkService } from './perk.service';
import { StoryService } from './story.service';

/** The Rewrite area: the seals, the button that starts a new run, and the glyph shop. */
@Component({
  imports: [AmountPipe, ChoiceCards],
  selector: 'app-rewrite',
  styleUrl: './rewrite.css',
  templateUrl: './rewrite.html',
})
export class Rewrite {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly story = inject(StoryService);
  protected readonly perks = inject(PerkService);
  protected readonly seals = SEALS;
  protected readonly boosts = BOOSTS;
  protected readonly maxRank = MAX_BOOST_RANK;
  protected readonly paths = PATHS;
  protected readonly pathsChapter = PATHS_CHAPTER;
  /** The path that the player is choosing for the next run. */
  protected readonly chosenPath = signal<PathId | null>(null);
  private readonly challenges = inject(ChallengeService);
  /** Each challenge at the rank that the player would try next. */
  protected readonly challengeChoices = computed(() =>
    CHALLENGES.map(({ id, name, ranks, rewardText }): Choice<ChallengeId> => {
      const rank = this.challenges.nextRank(id);
      const finished = this.challenges.isMastered(id);
      return {
        id,
        name: `${name}, rank ${rank} of ${MAX_CHALLENGE_RANK}`,
        description: ranks[rank - 1].description,
        rewardText: this.rewardFor(rank === 1 || finished ? rewardText : null),
      };
    }),
  );
  /** The challenges with nothing left to give. */
  protected readonly challengesMastered = computed(() =>
    CHALLENGES.map(({ id }) => id).filter((id) => this.challenges.isMastered(id)),
  );
  protected readonly challengesChapter = CHALLENGES_CHAPTER;
  protected readonly challengeLevel = CHALLENGE_LEVEL;
  protected readonly chosenChallenge = signal<ChallengeId | null>(null);
  /** The item that the player wants to keep, if they have that perk. */
  protected readonly heirloom = signal<ItemId | null>(null);
  /** True after the first tap on Rewrite, so that one stray tap can't end the run. */
  protected readonly confirming = signal(false);

  /** What a rank of a challenge gives: its lasting reward, or wisdom. */
  protected rewardFor(rewardText: string | null): string {
    return rewardText ?? `${WISDOM_PER_RANK} wisdom for perks`;
  }

  protected rewrite(): void {
    this.game.rewrite(this.chosenPath(), this.chosenChallenge(), this.heirloom());
    this.heirloom.set(null);
    this.chosenChallenge.set(null);
    this.chosenPath.set(null);
    this.confirming.set(false);
  }
}
