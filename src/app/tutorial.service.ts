import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { GameService } from './game.service';
import { GardenService } from './garden.service';
import { TotalsService } from './totals.service';
import { Advice, Place, TUTORIAL } from './tutorial.data';
import { ViewState } from './view-state';

/** What the buttons are called that lead to a place, by the value that they choose. */
const AREA_NAMES: Record<string, string> = {
  actions: 'Make mana',
  upgrades: 'Upgrades',
  process: 'Process',
  plants: 'Plants',
  wood: 'Wood',
  metals: 'Metals',
  garden: 'Gardens',
  crafting: 'Crafting',
  make: 'Make',
  chapters: 'Story',
  gather: 'Gather',
  dig: 'Dig',
  site: 'Site',
  quests: 'Quests',
  guilds: 'Guilds',
  dreams: 'Dreams',
};

/** Leads a new player through the game. ViewState remembers how far they are. */
@Injectable({ providedIn: 'root' })
export class TutorialService {
  private readonly game = inject(GameService);
  private readonly garden = inject(GardenService);
  private readonly view = inject(ViewState);
  private readonly totals = inject(TotalsService).totals;

  readonly count = TUTORIAL.length;
  readonly index = computed(() =>
    Math.max(
      0,
      TUTORIAL.findIndex(({ id }) => id === this.view.tutorialStep()),
    ),
  );
  readonly isOn = computed(() => this.view.tutorial() === 'on');
  /** Whether to ask if the player wants the tutorial. Someone who has bought things knows the way. */
  readonly isOffered = computed(
    () => this.view.tutorial() === 'new' && this.totals().bought + this.totals().crafted === 0,
  );
  readonly step = computed(() => TUTORIAL[this.index()]);
  readonly isDone = computed(() => this.step().isDone?.(this.game) ?? true);

  /** What to do now, or null if this step is done. */
  readonly advice = computed<Advice | null>(() => {
    const step = this.step();
    if (step.isDone && this.isDone()) return null;
    const advice = step.advice?.(this.game);
    return advice ? this.leadTo(advice) : null;
  });

  constructor() {
    // Goes on by itself when the player does what a step asks. If it was done already, such as in
    // a tutorial that the player opened again, it waits for the Next button.
    let last = { step: '', done: true };
    effect(() => {
      const now = { step: this.step().id, done: this.isDone() };
      const finished = this.isOn() && now.step === last.step && now.done && !last.done;
      last = now;
      if (finished) untracked(() => this.next());
    });
  }

  start(): void {
    this.view.tutorialStep.set(TUTORIAL[0].id);
    this.view.tutorialHidden.set(false);
    this.view.tutorial.set('on');
  }

  stop(): void {
    this.view.tutorial.set('off');
  }

  /** Asks again, for a new game. */
  offer(): void {
    this.view.tutorial.set('new');
  }

  next(): void {
    const next = TUTORIAL.at(this.index() + 1);
    if (next) this.view.tutorialStep.set(next.id);
    else this.stop();
  }

  back(): void {
    this.view.tutorialStep.set(TUTORIAL[Math.max(0, this.index() - 1)].id);
  }

  /** Points at the tab or button that leads to the place, if the player isn't there yet. */
  private leadTo(advice: Advice): Advice {
    const { place, progress } = advice;
    if (!place) return advice;
    if (this.view.activeTab() !== place.tab) {
      return { text: `Open the ${place.tab} tab.`, target: `tab.${place.tab}`, progress };
    }
    for (const [area, wanted] of Object.entries(place.areas ?? {})) {
      if (this.view[area as keyof NonNullable<Place['areas']>]() === wanted) continue;
      // Without a garden, the Gather tab has nothing to choose.
      if (area === 'gatherArea' && !this.garden.isOpen()) continue;
      if (area === 'tapMode') {
        return { text: 'Switch the queue off first.', target: 'queue', progress };
      }
      return { text: `Choose ${AREA_NAMES[wanted]}.`, target: `area.${wanted}`, progress };
    }
    return advice;
  }
}
