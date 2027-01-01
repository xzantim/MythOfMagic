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
import { DivinityService } from './divinity.service';
import { ItemId } from './game.data';
import { GameService } from './game.service';
import { GuildService } from './guild.service';
import { KeepsakeService } from './keepsake.service';
import { PARTS } from './guilds.data';
import { ItemQuality } from './item-quality';
import { MAKER_LEVEL, MakerId } from './makers.data';
import { PathTurn } from './path-turn';
import { PerkChoiceCards } from './perk-choice';
import { PerkSettingsPanel } from './perk-settings';
import { RaceList } from './race-list';
import { PATHS, PATHS_CHAPTER, PathId } from './paths.data';
import { BOOSTS, MAX_BOOST_RANK, SEALS } from './prestige.data';
import { SealNeeds } from './seal-needs';
import { countOf, PrestigeService } from './prestige.service';
import { PerkService } from './perk.service';
import { TellingRules } from './telling-rules';
import { TELLINGS, TELLING_LEVEL } from './tellings.data';
import { StoryService } from './story.service';
import { PictureComponent } from './picture';
import { ValleyShop } from './valley-shop';
import { ViewState } from './view-state';
import { Price } from './price';
import { VoidService } from './void.service';

/** The Rewrite area: the seals, the button that starts a new run, and the glyph shop. */
@Component({
  imports: [
    AmountPipe,
    ChoiceCards,
    ItemQuality,
    PathTurn,
    PerkChoiceCards,
    PerkSettingsPanel,
    PictureComponent,
    Price,
    RaceList,
    SealNeeds,
    TellingRules,
    ValleyShop,
  ],
  selector: 'app-rewrite',
  styleUrl: './rewrite.css',
  templateUrl: './rewrite.html',
})
export class Rewrite {
  protected readonly countOf = countOf;
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly divinity = inject(DivinityService);
  protected readonly keepsake = inject(KeepsakeService);
  protected readonly story = inject(StoryService);
  protected readonly perks = inject(PerkService);
  protected readonly guilds = inject(GuildService);
  protected readonly tide = inject(VoidService);
  protected readonly parts = PARTS;
  protected readonly seals = SEALS;
  protected readonly boosts = BOOSTS;
  /** Then the player starts to wonder what the glyphs are for afterwards. */
  protected readonly hasFullBoost = computed(() =>
    BOOSTS.some(({ id }) => this.prestige.boosts()[id] >= MAX_BOOST_RANK),
  );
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
  private readonly view = inject(ViewState);
  /** The one of Linnet's tellings that the player has chosen in her book. */
  protected readonly nextTelling = computed(
    () => TELLINGS.find(({ id }) => id === this.view.nextTelling()) ?? null,
  );
  protected readonly tellingLevel = TELLING_LEVEL;
  /** Whether some of those are left to tell. */
  protected readonly hasTellings = computed(
    () =>
      this.prestige.tellingsOpen() > this.prestige.tellingsDone().length &&
      this.prestige.canTell(this.prestige.seals() + this.game.sealsReady()),
  );
  protected readonly confirming = signal(this.nextTelling() !== null);

  /** A telling can have a challenge or go the way of a maker, so choosing one drops the other. */
  protected chooseChallenge(id: ChallengeId | null): void {
    this.chosenChallenge.set(id);
    if (id) this.chosenMaker.set(null);
  }

  protected chooseMaker(id: MakerId | null): void {
    this.chosenMaker.set(id);
    if (id) this.chosenChallenge.set(null);
  }

  protected openLinnet(): void {
    this.view.storyArea.set('linnet');
  }

  protected dropTelling(): void {
    this.view.nextTelling.set(null);
  }

  protected rewrite(): void {
    this.game.rewrite(
      this.chosenPath(),
      this.chosenChallenge(),
      this.heirloom(),
      this.chosenMaker(),
      this.view.nextTelling(),
    );
    this.heirloom.set(null);
    this.chosenChallenge.set(null);
    this.chosenPath.set(null);
    this.chosenMaker.set(null);
    this.view.nextTelling.set(null);
    this.confirming.set(false);
  }
}
