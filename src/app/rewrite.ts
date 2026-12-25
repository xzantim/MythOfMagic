import { Component, computed, inject, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { ChallengeService } from './challenge.service';
import {
  CHALLENGES,
  CHALLENGES_CHAPTER,
  CHALLENGE_LEVEL,
  ChallengeId,
  MAX_CHALLENGE_RANK,
} from './challenges.data';
import { Choice, ChoiceCards } from './choice-cards';
import { ItemId } from './game.data';
import { GameService } from './game.service';
import { GuildService } from './guild.service';
import { PARTS } from './guilds.data';
import { ItemQuality } from './item-quality';
import { MAKER_LEVEL, MakerId } from './makers.data';
import { PathTurn } from './path-turn';
import { RaceList } from './race-list';
import { PATHS, PATHS_CHAPTER, PathId } from './paths.data';
import { BOOSTS, MAX_BOOST_RANK, SEALS } from './prestige.data';
import { countOf, PrestigeService } from './prestige.service';
import { PerkService } from './perk.service';
import { StoryService } from './story.service';
import { PictureComponent } from './picture';
import { Price } from './price';

/** The Rewrite area: the seals, the button that starts a new run, and the glyph shop. */
@Component({
  imports: [AmountPipe, ChoiceCards, ItemQuality, PathTurn, PictureComponent, Price, RaceList],
  selector: 'app-rewrite',
  styleUrl: './rewrite.css',
  templateUrl: './rewrite.html',
})
export class Rewrite {
  protected readonly countOf = countOf;
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly story = inject(StoryService);
  protected readonly perks = inject(PerkService);
  protected readonly guilds = inject(GuildService);
  protected readonly parts = PARTS;
  protected readonly seals = SEALS;
  protected readonly boosts = BOOSTS;
  protected readonly maxRank = MAX_BOOST_RANK;
  protected readonly paths = PATHS;
  protected readonly pathsChapter = PATHS_CHAPTER;
  /** The path that the player is choosing for the next run. */
  protected readonly chosenPath = signal<PathId | null>(null);
  protected readonly challenges = inject(ChallengeService);
  /** Each challenge at the rank that the player would try next. */
  protected readonly challengeChoices = computed(() =>
    CHALLENGES.map((challenge): Choice<ChallengeId> => {
      const { id, name, ranks, rewardTexts } = challenge;
      const rank = this.challenges.nextRank(id);
      return {
        id,
        name: `${name}, rank ${rank} of ${MAX_CHALLENGE_RANK}`,
        description: ranks[rank - 1].description,
        rewardText: this.challenges.isMastered(id)
          ? rewardTexts[1]
          : this.challenges.rewardText(challenge, rank),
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
  protected readonly makerLevel = MAKER_LEVEL;
  protected readonly chosenMaker = signal<MakerId | null>(null);
  /** The item that the player wants to keep, if they have that perk. */
  protected readonly heirloom = signal<ItemId | null>(null);
  /** True after the first tap on Rewrite, so that one stray tap can't end the run. */
  protected readonly confirming = signal(false);

  /** A telling can have a challenge or go the way of a maker, so choosing one drops the other. */
  protected chooseChallenge(id: ChallengeId | null): void {
    this.chosenChallenge.set(id);
    if (id) this.chosenMaker.set(null);
  }

  protected chooseMaker(id: MakerId | null): void {
    this.chosenMaker.set(id);
    if (id) this.chosenChallenge.set(null);
  }

  protected rewrite(): void {
    this.game.rewrite(
      this.chosenPath(),
      this.chosenChallenge(),
      this.heirloom(),
      this.chosenMaker(),
    );
    this.heirloom.set(null);
    this.chosenChallenge.set(null);
    this.chosenPath.set(null);
    this.chosenMaker.set(null);
    this.confirming.set(false);
  }
}
