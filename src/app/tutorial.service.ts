import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { AnimationService } from './animation.service';
import { GameService } from './game.service';
import { GardenService } from './garden.service';
import { TotalsService } from './totals.service';
import { Advice, Place, TUTORIAL, TUTORIAL_PARTS, TutorialPart } from './tutorial.data';
import { ViewState } from './view-state';
import { WispService } from './wisp.service';

/** What the buttons are called that lead to a place, by the value that they choose. */
const AREA_NAMES: Record<string, string> = {
  actions: 'Make mana',
  upgrades: 'Upgrades',
  processing: 'Processing',
  process: 'Process',
  plants: 'Plants',
  wood: 'Wood',
  metals: 'Metals',
  dig: 'Dig',
  garden: 'Gardens',
  camp: 'Camps',
  chapters: 'Story',
  rewrite: 'Rewrite',
  gather: 'Gather',
  quests: 'Quests',
};

/** Leads a new player through the game. ViewState remembers how far they are. */
@Injectable({ providedIn: 'root' })
export class TutorialService {
  private readonly animation = inject(AnimationService);
  private readonly game = inject(GameService);
  private readonly garden = inject(GardenService);
  private readonly view = inject(ViewState);
  private readonly totals = inject(TotalsService).totals;
  private readonly wisps = inject(WispService);

  readonly count = TUTORIAL.length;
  readonly index = computed(() =>
    Math.max(
      0,
      TUTORIAL.findIndex(({ id }) => id === this.view.tutorialStep()),
    ),
  );
  readonly isOn = computed(() => this.view.tutorial() === 'on');
  /** Someone who has bought things knows the way. */
  private readonly isNewPlayer = computed(
    () => this.view.tutorial() === 'new' && this.totals().bought + this.totals().crafted === 0,
  );
  /** Whether the introduction is open. Nobody gets it in the middle of a game, and all else waits for it. */
  readonly isOpening = computed(
    () => this.view.introduction() === 'new' && this.isNewPlayer() && this.totals().gathered === 0,
  );
  /** Whether to ask if the player wants the tutorial. */
  readonly isOffered = computed(() => this.isNewPlayer() && !this.isOpening());
  readonly step = computed(() => TUTORIAL[this.index()]);
  readonly parts = TUTORIAL_PARTS;
  /** The number of the part that the player is in, from 0. */
  readonly partIndex = computed(() =>
    TUTORIAL_PARTS.findIndex(({ steps }) => steps.includes(this.step())),
  );
  readonly part = computed(() => TUTORIAL_PARTS[this.partIndex()]);
  /** Which step of the part this is, from 0. */
  readonly indexInPart = computed(() => this.part().steps.indexOf(this.step()));
  /** Whether the player has done what the step asks, or null if it only explains something. */
  readonly hasDone = computed(() => this.step().isDone?.(this.game) ?? null);
  /** Whether the player can go on. */
  readonly isDone = computed(() => this.hasDone() ?? true);

  /** How far the player got, in a few words for a tester's note. */
  readonly progress = computed(() => {
    const choice = this.view.tutorial();
    const index = this.index();
    if (choice === 'new') return 'Not started';
    if (choice === 'off' && index === 0) return 'Skipped';
    if (choice === 'off' && index === this.count - 1) return 'Finished';
    const place = `part ${this.partIndex() + 1}, step ${this.indexInPart() + 1} (${this.step().id})`;
    return choice === 'on' ? `Now at ${place}` : `Stopped at ${place}`;
  });

  /** What to do now, or null if this step is done. */
  readonly advice = computed<Advice | null>(() => {
    const step = this.step();
    if (this.hasDone()) return null;
    const advice = step.advice?.(this.game);
    return advice ? this.leadTo(advice) : null;
  });

  constructor() {
    // Goes on by itself when the player does what a step asks. If it was done already, such as in
    // a tutorial that the player opened again, it waits for the Next button. It also waits while the
    // card is hidden, so that the player doesn't miss what the next steps say.
    let last = { step: '', done: true };
    effect(() => {
      const now = { step: this.step().id, done: this.isDone() };
      const isOpen = this.isOn() && !this.view.tutorialHidden();
      const finished = isOpen && now.step === last.step && now.done && !last.done;
      last = now;
      if (finished) untracked(() => this.next());
    });
    // The step about wandering wisps doesn't have to wait for one.
    effect(() => {
      if (!this.step().bringsWisp || !this.view.inTutorial() || this.hasDone()) return;
      if (this.wisps.waiting() === 0) untracked(() => this.wisps.call());
    });
  }

  start(part: TutorialPart = TUTORIAL_PARTS[0]): void {
    this.view.tutorialStep.set(part.steps[0].id);
    this.view.tutorialHidden.set(false);
    this.view.tutorial.set('on');
  }

  stop(): void {
    this.view.tutorial.set('off');
  }

  /** Goes from the introduction to the first page of the story. */
  closeIntroduction(): void {
    this.view.introduction.set('read');
    this.view.storyArea.set('chapters');
    this.view.activeTab.set('Story');
  }

  /** Opens with the introduction and asks again, for a new game. */
  offer(): void {
    this.view.introduction.set('new');
    this.view.tutorialStep.set(TUTORIAL[0].id);
    this.view.tutorial.set('new');
  }

  next(): void {
    const { teaches = [] } = this.step();
    if (this.hasDone()) {
      this.view.seenTips.update((seen) => [...new Set([...seen, ...teaches])]);
    }
    const next = TUTORIAL.slice(this.index() + 1).find((step) => !step.isSkipped?.(this.game));
    if (next) this.view.tutorialStep.set(next.id);
    else this.finish();
  }

  /** Leaves the player with a list of things to do next. Whoever has rewritten the myth knows them. */
  private finish(): void {
    this.stop();
    if (this.totals().rewritten > 0) return;
    this.view.nextSteps.set('on');
    this.view.holdNews();
    // On a phone, the list is in the part that folds away.
    this.view.panelOpen.set(true);
  }

  back(): void {
    const before = TUTORIAL.slice(0, this.index()).filter((step) => !step.isSkipped?.(this.game));
    this.view.tutorialStep.set((before.at(-1) ?? TUTORIAL[0]).id);
  }

  /** What a tap on a task does here instead of starting it. A mode without its button does nothing. */
  private modeInTheWay({ areas }: Place): 'side' | 'tool' | null {
    const mode = this.view.tapMode();
    if (mode === 'side' && this.game.sidePlaces() > 0) return mode;
    const isProcess = areas?.processingArea === 'process';
    return mode === 'tool' && isProcess && this.animation.isOpen() ? mode : null;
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
        const mode = this.modeInTheWay(place);
        if (!mode) continue;
        const name = mode === 'side' ? 'Side' : 'Tool';
        return { text: `Tap ${name} to switch it off first.`, target: mode, progress };
      }
      return { text: `Choose ${AREA_NAMES[wanted]}.`, target: `area.${wanted}`, progress };
    }
    return advice;
  }
}
