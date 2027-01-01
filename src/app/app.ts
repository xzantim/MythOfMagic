import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { ActiveTask } from './active-task';
import { AreaService } from './area.service';
import { ApprenticeWorker } from './apprentice-worker.service';
import { ApprenticeService } from './apprentice.service';
import { Buildings } from './buildings';
import { Celebrations } from './celebrations';
import { CircleDrawing } from './circle-drawing';
import { Character } from './character';
import { Crafting } from './crafting';
import { Equipment } from './equipment';
import { ExamineCard } from './examine-card';
import { ExamineService } from './examine.service';
import { Explore } from './explore';
import { DivinityService } from './divinity.service';
import { DelveService } from './delve.service';
import { DreamService } from './dream.service';
import { FamiliarService } from './familiar.service';
import { FestivalDecorations } from './festival-decorations';
import { FestivalService } from './festival.service';
import { FloatingNotes } from './floating-notes';
import { GameService } from './game.service';
import { Gather } from './gather';
import { Inventory } from './inventory';
import { LogView } from './log-view';
import { JournalService } from './journal.service';
import { LoreService } from './lore.service';
import { Magic } from './magic';
import { MomentumLine } from './momentum-line';
import { MomentCard } from './moment-card';
import { InstallService } from './install.service';
import { NextSteps } from './next-steps';
import { Notices } from './notices';
import { PlaceScene, placeColour } from './place-scene';
import { PrestigeService } from './prestige.service';
import { ScreenService } from './screen.service';
import { SecretService } from './secret.service';
import { SecretWatcher } from './secret-watcher';
import { Settings } from './settings';
import { SpellCaster } from './spell-caster.service';
import { SideTask } from './side-task';
import { ToolLine } from './tool-line';
import { QuestLine } from './quest-line';
import { ResearchTab } from './research';
import { RitualBar } from './ritual-bar';
import { Story } from './story';
import { StoryGoal } from './story-goal';
import { StoryService } from './story.service';
import { Tab, TabIcon } from './tab-icon';
import { TaskQueue } from './task-queue';
import { TitleService } from './title.service';
import { TesterNoteForm } from './tester-note-form';
import { Tips } from './tips';
import { Tutorial } from './tutorial';
import { TutorialService } from './tutorial.service';
import { UpdateService } from './update.service';
import { SoundPlayer } from './sound-player';
import { ViewState } from './view-state';
import { WaitingList } from './waiting-list';
import { WaitingService } from './waiting.service';
import { WanderingWisp } from './wandering-wisp';
import { LastEnding } from './last-ending';
import { WakingScene } from './waking-scene';
import { WakingService } from './waking.service';
import { WelcomeBack } from './welcome-back';

/** How many lines of the log are at the bottom of the page. The Log screen has them all. */
const LINES_SHOWN = 20;

@Component({
  imports: [
    ActiveTask,
    Buildings,
    Celebrations,
    Character,
    CircleDrawing,
    Crafting,
    Equipment,
    ExamineCard,
    Explore,
    FestivalDecorations,
    FloatingNotes,
    Gather,
    Inventory,
    LogView,
    Magic,
    MomentumLine,
    NextSteps,
    Notices,
    MomentCard,
    PlaceScene,
    QuestLine,
    Settings,
    ResearchTab,
    SecretWatcher,
    ToolLine,
    RitualBar,
    SideTask,
    SoundPlayer,
    Story,
    StoryGoal,
    TabIcon,
    TaskQueue,
    TesterNoteForm,
    Tips,
    Tutorial,
    WaitingList,
    LastEnding,
    WakingScene,
    WanderingWisp,
    WelcomeBack,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  // A style that starts with -- is a variable. Everything on the page can use this one.
  host: { '[style.--place]': 'placeColour(activeTab())' },
})
export class App {
  protected readonly game = inject(GameService);
  private readonly story = inject(StoryService);
  private readonly journal = inject(JournalService);
  private readonly lore = inject(LoreService);
  private readonly secrets = inject(SecretService);
  private readonly prestige = inject(PrestigeService);
  private readonly familiars = inject(FamiliarService);
  protected readonly tutorial = inject(TutorialService);
  private readonly dreams = inject(DreamService);
  private readonly delve = inject(DelveService);
  /** Whether every second counts, against a bad dream or on the Long Stair. */
  protected readonly isFighting = computed(
    () => this.dreams.isFighting() || this.delve.isFighting(),
  );
  protected readonly waking = inject(WakingService);
  private readonly divinity = inject(DivinityService);
  private readonly apprentice = inject(ApprenticeService);
  private readonly areas = inject(AreaService);
  protected readonly festivals = inject(FestivalService);
  protected readonly waiting = inject(WaitingService);
  /** These four are only here so that they work from the start, on every tab. */
  private readonly install = inject(InstallService);
  private readonly updates = inject(UpdateService);
  private readonly spellCaster = inject(SpellCaster);
  private readonly apprenticeWorker = inject(ApprenticeWorker);
  private readonly titles = inject(TitleService);
  protected readonly title = signal('Myth of Magic');

  protected readonly linesShown = LINES_SHOWN;
  protected readonly screen = inject(ScreenService);

  /** The tabs in the bar. The others have a button beside the title instead, to leave room. */
  protected readonly tabs: Tab[] = [
    'Story',
    'Magic',
    'Gather',
    'Crafting',
    'Explore',
    'Buildings',
    'Equipment',
    'Research',
  ];
  protected readonly moreTabs: Tab[] = ['Character', 'Log', 'Settings'];
  protected readonly view = inject(ViewState);
  protected readonly examine = inject(ExamineService);
  protected readonly activeTab = this.view.activeTab;
  /** Whether the button for the progress is in the title's place. The title only shows on Story then. */
  protected readonly hasProgressOnTop = computed(
    () => this.screen.phone() && this.activeTab() !== 'Story',
  );
  /** Whether the lines of the side tasks, the tools and the queue are behind the button in ActiveTask. */
  protected readonly hasFolded = computed(
    () => this.screen.phone() && !this.view.queueOpen() && !!this.game.activeTask(),
  );
  /** A paused queue waits for the player, so its line always shows. */
  protected readonly isQueuePaused = computed(
    () => this.game.queuePaused() && this.game.queue().length > 0,
  );
  protected readonly wantsSound = computed(() => !['new', 'off'].includes(this.view.sound()));

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // Starts each tab at the top. On a wide screen <main> scrolls, and on a small one the page does.
    let last = this.activeTab();
    effect(() => {
      const tab = this.activeTab();
      if (tab === last) return;
      last = tab;
      this.main().nativeElement.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    });
  }

  protected openRewrite(): void {
    this.view.storyArea.set('rewrite');
    this.activeTab.set('Story');
  }

  /** Goes to a tab, or back to the top of the one that is open. */
  protected openTab(tab: Tab): void {
    if (tab !== this.activeTab()) {
      this.activeTab.set(tab);
      return;
    }
    const isCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const top: ScrollToOptions = { top: 0, behavior: isCalm ? 'auto' : 'smooth' };
    // On a wide screen <main> scrolls, and on a small one the page does.
    this.main().nativeElement.scrollTo?.(top);
    document.documentElement.scrollTo?.(top);
  }

  /** The tabs that have something new for the player, or something that waits for them. */
  protected isNew(tab: Tab): boolean {
    if (this.waiting.isOn(tab) || this.areas.hasNewOn(tab)) return true;
    if (tab === 'Story') {
      const canRead = this.story.hasNew() || this.lore.hasNew() || this.secrets.hasNew();
      const hasEarned =
        this.prestige.hasNewDeeds() || this.titles.hasNew() || this.prestige.hasNewPages();
      const hasLodge = this.waking.wakings() > this.divinity.seen();
      return canRead || hasEarned || hasLodge;
    }
    if (tab === 'Explore') return this.dreams.hasNew();
    if (tab === 'Research') return this.apprentice.isNew() || this.journal.hasNew();
    return tab === 'Equipment' && this.familiars.hasNew();
  }

  /** What the folded panel on a phone says about what is inside. */
  protected readonly panelSummary = computed(() => {
    const parts: string[] = [];
    const next = this.story.next();
    if (next && next.goal.total !== 'ended') {
      const percent = Math.floor((100 * next.have) / next.goal.amount);
      const isLater = next.waitsFor !== null;
      parts.push(`Chapter ${next.number}: ${isLater ? 'a later telling' : `${percent}%`}`);
    }
    if (this.prestige.hasRituals()) {
      const candles = Math.floor(this.prestige.candles());
      parts.push(`Candles: ${candles}/${this.prestige.maxCandles()}`);
    }
    return parts.join(' · ') || 'Progress';
  });

  protected readonly placeColour = placeColour;
}
