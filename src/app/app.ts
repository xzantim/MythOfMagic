import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { ApprenticeWorker } from './apprentice-worker.service';
import { ApprenticeService } from './apprentice.service';
import { Buildings } from './buildings';
import { Celebrations } from './celebrations';
import { CircleDrawing } from './circle-drawing';
import { Character } from './character';
import { Equipment } from './equipment';
import { ExamineCard } from './examine-card';
import { Explore } from './explore';
import { DreamService } from './dream.service';
import { FamiliarService } from './familiar.service';
import { FestivalDecorations } from './festival-decorations';
import { FestivalPlanner } from './festival-planner.service';
import { FestivalService } from './festival.service';
import { FloatingNotes } from './floating-notes';
import { RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { EggService } from './egg.service';
import { GardenService } from './garden.service';
import { Gather } from './gather';
import { Inventory } from './inventory';
import { GuildPlanner } from './guild-planner.service';
import { LogView } from './log-view';
import { LoreService } from './lore.service';
import { Magic } from './magic';
import { MomentumLine } from './momentum-line';
import { MomentCard } from './moment-card';
import { InstallService } from './install.service';
import { Notices } from './notices';
import { PictureComponent } from './picture';
import { PlaceScene, placeColour } from './place-scene';
import { PrestigeService } from './prestige.service';
import { ScreenService } from './screen.service';
import { SecretService } from './secret.service';
import { SecretWatcher } from './secret-watcher';
import { Settings } from './settings';
import { SpellCaster } from './spell-caster.service';
import { SideTask } from './side-task';
import { Processing } from './processing';
import { QuestLine } from './quest-line';
import { QuestPlanner } from './quest-planner.service';
import { ResearchTab } from './research';
import { RitualBar } from './ritual-bar';
import { Story } from './story';
import { StoryGoal } from './story-goal';
import { StoryService } from './story.service';
import { Tab, TabIcon } from './tab-icon';
import { TitleService } from './title.service';
import { Tutorial } from './tutorial';
import { UpdateService } from './update.service';
import { SoundPlayer } from './sound-player';
import { ViewState } from './view-state';
import { WanderingWisp } from './wandering-wisp';
import { WayfaringService } from './wayfaring.service';
import { WakingScene } from './waking-scene';
import { WelcomeBack } from './welcome-back';

/** How many lines of the log are at the bottom of the page. The Log screen has them all. */
const LINES_SHOWN = 20;

@Component({
  imports: [
    AmountPipe,
    Buildings,
    Celebrations,
    Character,
    CircleDrawing,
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
    Notices,
    MomentCard,
    PictureComponent,
    PlaceScene,
    Processing,
    QuestLine,
    Settings,
    ResearchTab,
    SecretWatcher,
    RitualBar,
    SideTask,
    SoundPlayer,
    Story,
    StoryGoal,
    TabIcon,
    Tutorial,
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
  private readonly lore = inject(LoreService);
  private readonly secrets = inject(SecretService);
  private readonly prestige = inject(PrestigeService);
  protected readonly familiars = inject(FamiliarService);
  private readonly wayfaring = inject(WayfaringService);
  protected readonly dreams = inject(DreamService);
  private readonly planner = inject(QuestPlanner);
  private readonly guildPlanner = inject(GuildPlanner);
  private readonly apprentice = inject(ApprenticeService);
  private readonly garden = inject(GardenService);
  protected readonly eggs = inject(EggService);
  private readonly festivalPlanner = inject(FestivalPlanner);
  protected readonly festivals = inject(FestivalService);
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
    'Processing',
    'Explore',
    'Buildings',
    'Equipment',
    'Research',
  ];
  protected readonly moreTabs: Tab[] = ['Character', 'Log', 'Settings'];
  protected readonly view = inject(ViewState);
  protected readonly activeTab = this.view.activeTab;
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

  /** The tabs that have something new for the player. */
  protected isNew(tab: Tab): boolean {
    if (tab === 'Story') {
      const canGoOn =
        this.game.canDraw() ||
        this.game.canWake() ||
        this.prestige.canTurn(this.game.lowestLevel());
      const canRead = this.story.hasNew() || this.lore.hasNew() || this.secrets.hasNew();
      const hasEarned = this.prestige.hasNewDeeds() || this.titles.hasNew();
      return canRead || hasEarned || canGoOn;
    }
    if (tab === 'Explore') {
      const isReady = this.planner.ready().length > 0 || this.guildPlanner.isReady();
      return (
        this.wayfaring.waiting().length > 0 ||
        isReady ||
        this.dreams.hasNew() ||
        this.festivalPlanner.hasNew()
      );
    }
    if (tab === 'Gather') return this.garden.hasNew();
    if (tab === 'Research') return this.apprentice.isNew();
    return tab === 'Equipment' && (this.familiars.hasNew() || this.eggs.ready() > 0);
  }

  /** What the folded panel on a phone says about what is inside. */
  protected readonly panelSummary = computed(() => {
    const parts: string[] = [];
    const next = this.story.next();
    if (next) {
      const percent = Math.floor((100 * next.have) / next.goal.amount);
      parts.push(`Chapter ${next.number}: ${percent}%`);
    }
    if (this.prestige.rewrites() > 0) {
      const candles = Math.floor(this.prestige.candles());
      parts.push(`Candles: ${candles}/${this.prestige.maxCandles()}`);
    }
    if (this.planner.ready().length > 0) parts.push('Quest ready');
    if (this.guildPlanner.isReady()) parts.push('Guild quest ready');
    return parts.join(' · ') || 'Progress';
  });

  /** Whole seconds until the active task pays out. */
  protected readonly secondsLeft = computed(() => {
    const task = this.game.activeTask();
    if (!task) return 0;
    const left = 1 - this.game.taskElapsed() / task.seconds;
    return Math.ceil(left * this.game.loopSeconds(task));
  });

  /** Shows the tasks, also when the player last looked at the garden. */
  protected goGather(): void {
    this.view.gatherArea.set('gather');
    this.activeTab.set('Gather');
  }

  protected readonly placeColour = placeColour;
  protected readonly names = RESOURCE_NAMES;
}
