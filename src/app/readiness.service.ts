import { Injectable, computed, inject } from '@angular/core';
import { BOOK_PAGES } from './book.data';
import { ChallengeService } from './challenge.service';
import { CHALLENGES, MAX_CHALLENGE_RANK } from './challenges.data';
import { DEEDS, isForTools, isNewer, isOnStair } from './deeds.data';
import { DivinityService } from './divinity.service';
import { EndingId } from './endings.data';
import { DreamService } from './dream.service';
import { FIRST_DREAM } from './dreams.data';
import { GameService } from './game.service';
import { JournalService } from './journal.service';
import { MAKERS } from './makers.data';
import { PATHS } from './paths.data';
import { PerkService } from './perk.service';
import { PERKS } from './perks.data';
import { PrestigeService } from './prestige.service';
import { MOST_STRENGTH, endingFor } from './readiness.data';
import { DECORATIONS } from './valley.data';
import { ValleyService } from './valley.service';
import { WakingService } from './waking.service';

/** Something that the player keeps for good, and how much of it there is. */
export interface Lasting {
  name: string;
  have: number;
  goal: number;
}

/**
 * What came with the Long Stair, with the animated tools and later. It counts, but nobody needs it to be ready:
 * whoever had everything before there was a Stair still has everything.
 */
const CAME_LATER: Record<string, number> = {
  Familiars: 1,
  'Rare colours': 1,
  Deeds: DEEDS.filter((deed) => isOnStair(deed) || isForTools(deed) || isNewer(deed)).length,
  Perks: 2,
};

/**
 * How ready the player is for the last ritual, which decides how it ends. Half of that is the strength of
 * their pantheon, and half is how much they have of everything that stays with them from book to book.
 */
@Injectable({ providedIn: 'root' })
export class ReadinessService {
  private readonly game = inject(GameService);
  private readonly challenges = inject(ChallengeService);
  private readonly divinity = inject(DivinityService);
  private readonly dreams = inject(DreamService);
  private readonly journal = inject(JournalService);
  private readonly perks = inject(PerkService);
  private readonly prestige = inject(PrestigeService);
  private readonly valley = inject(ValleyService);
  private readonly waking = inject(WakingService);

  /** Everything that lasts: the pages of the collection book, and what isn't in there. */
  readonly lasting = computed<Lasting[]>(() => {
    const state = this.game.bookState();
    return [
      ...BOOK_PAGES.map(({ name, goal, have }) => ({ name, goal, have: have(state) })),
      { name: 'Deeds', have: this.prestige.deedsDone().length, goal: DEEDS.length },
      { name: 'Paths', have: this.prestige.pathsDone().length, goal: PATHS.length },
      {
        name: 'Challenge ranks',
        have: this.challenges.total(),
        goal: CHALLENGES.length * MAX_CHALLENGE_RANK,
      },
      {
        name: 'Last pages for earlier makers',
        have: this.prestige.makersDone().length,
        goal: MAKERS.length,
      },
      { name: 'Perks', have: this.perks.all().length, goal: PERKS.length },
      { name: 'Things in your valley', have: this.valley.owned().length, goal: DECORATIONS.length },
    ].map(({ name, have, goal }) => {
      const needed = goal - (CAME_LATER[name] ?? 0);
      return { name, have: Math.min(have, needed), goal: needed };
    });
  });
  /** How much of it the player has, from 0 to 1. Each kind counts for as much as the others. */
  private readonly lastingShare = computed(() => {
    const all = this.lasting();
    return all.reduce((sum, { have, goal }) => sum + have / goal, 0) / all.length;
  });
  readonly strength = computed(() => this.divinity.strengthWith(this.game.ownStrength()));
  private readonly strengthShare = computed(() => Math.min(1, this.strength() / MOST_STRENGTH));

  /** All of these in whole percent, rounded down, so that 100 means everything. */
  readonly lastingPercent = computed(() => percent(this.lastingShare()));
  readonly strengthPercent = computed(() => percent(this.strengthShare()));
  readonly ready = computed(() => percent((this.lastingShare() + this.strengthShare()) / 2));

  /**
   * Whether the player knows enough about the dark for the best ending. That takes the whole research journal.
   * Whoever saw that ending before there was a journal can have it again without.
   */
  readonly knowsEnough = computed(
    () => this.journal.isWhole() || this.waking.endings().includes('utopian'),
  );
  /** How it would end if the player opened the gate now. */
  readonly ending = computed<EndingId>(() => {
    const ending = endingFor(this.ready());
    return ending === 'utopian' && !this.knowsEnough() ? 'good' : ending;
  });

  /** Whether the player can draw the tenth circle although they aren't ready, or on their own. */
  readonly canFail = computed(() => this.waking.woken() && !this.waking.tenth());

  /** Draws the tenth circle without enough gods. It breaks, and the pantheon turns back the evening. */
  drawAlone(): void {
    if (!this.canFail()) return;
    this.waking.showEnding('disaster');
    this.game.addLog('The tenth circle broke. Everything is as it was the evening before.');
    this.game.save();
  }

  /** Opens the gate once the First Dream is seen off. How ready the player is now decides what follows. */
  openGate(): void {
    if (!this.dreams.isBeatenNow(FIRST_DREAM) || this.waking.settled()) return;
    this.waking.settled.set(true);
    this.waking.showEnding(this.ending());
    this.game.save();
  }
}

/** The small addition is for sums such as 0.95, which can come out a hair below. */
const percent = (share: number): number => Math.floor(share * 100 + 1e-9);
