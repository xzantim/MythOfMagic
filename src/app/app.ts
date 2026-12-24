import { PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { Buildings } from './buildings';
import { Celebrations } from './celebrations';
import { Cost } from './cost';
import { Equipment } from './equipment';
import { FamiliarService } from './familiar.service';
import { BONUS_NAMES, FAMILIES, RESOURCE_NAMES, Resource } from './game.data';
import { GameService } from './game.service';
import { Gather } from './gather';
import { Magic } from './magic';
import { PrestigeService } from './prestige.service';
import { ResourceLine } from './resource-line';
import { Settings } from './settings';
import { SideTask } from './side-task';
import { RitualBar } from './ritual-bar';
import { Story } from './story';
import { StoryGoal } from './story-goal';
import { StoryService } from './story.service';
import { Tab, TabIcon } from './tab-icon';
import { ViewState } from './view-state';
import { WanderingWisp } from './wandering-wisp';
import { WayfaringService } from './wayfaring.service';
import { WelcomeBack } from './welcome-back';

/** How many tiers each group of the resource list shows. The older ones fold away. */
const TIERS_SHOWN = 2;

@Component({
  imports: [
    AmountPipe,
    Buildings,
    Celebrations,
    Cost,
    Equipment,
    Gather,
    Magic,
    PercentPipe,
    ResourceLine,
    Settings,
    RitualBar,
    SideTask,
    Story,
    StoryGoal,
    TabIcon,
    WanderingWisp,
    WelcomeBack,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly game = inject(GameService);
  private readonly story = inject(StoryService);
  private readonly prestige = inject(PrestigeService);
  protected readonly familiars = inject(FamiliarService);
  private readonly wayfaring = inject(WayfaringService);
  protected readonly title = signal('Myth of Magic');

  /** The tabs in the bar. Settings has a button beside the title instead, to leave room. */
  protected readonly tabs: Tab[] = [
    'Magic',
    'Gather',
    'Buildings',
    'Equipment',
    'Research',
    'Story',
  ];
  protected readonly view = inject(ViewState);
  protected readonly activeTab = this.view.activeTab;

  protected openRewrite(): void {
    this.view.storyArea.set('rewrite');
    this.activeTab.set('Story');
  }

  /** The tabs that have something new for the player. */
  protected isNew(tab: Tab): boolean {
    if (tab === 'Story') return this.story.hasNew() || this.prestige.hasNewDeeds();
    const familiarNews = this.familiars.hasNew() || this.wayfaring.waiting().length > 0;
    return tab === 'Equipment' && familiarNews;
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
    // Older tiers and rare materials are often full without being needed, so they don't count.
    const full = this.groups()
      .filter(({ id }) => id !== 'rare')
      .flatMap(({ resources }) => resources)
      .filter(({ id }) => this.game.isFull(id)).length;
    if (full > 0) parts.push(`${full} ${full === 1 ? 'material' : 'materials'} full`);
    return parts.join(' · ') || 'Resources';
  });

  /** Whole seconds until the active task pays out. */
  protected readonly secondsLeft = computed(() => {
    const task = this.game.activeTask();
    if (!task) return 0;
    const left = 1 - this.game.taskElapsed() / task.seconds;
    return Math.ceil(left * this.game.loopSeconds(task));
  });

  protected readonly mana = this.game.resources[0];
  /** The resource list, in groups that open and close. Empty groups are left out. */
  protected readonly groups = computed(() =>
    [...FAMILIES, { id: 'rare', name: 'Rare' }]
      .map(({ id, name }) => {
        const shown = this.game.resources.filter(
          (resource) => resource.group === id && this.game.isShown(resource),
        );
        const highest = Math.max(...shown.map(({ tier }) => tier ?? 0));
        const isOld = ({ tier }: Resource) => !!tier && tier <= highest - TIERS_SHOWN;
        return {
          id,
          name,
          resources: shown.filter((resource) => !isOld(resource)),
          older: shown.filter(isOld),
        };
      })
      .filter(({ resources }) => resources.length > 0),
  );
  /** Phones start with the groups closed, so the resources don't fill the screen. */
  protected readonly startOpen = window.innerWidth > 900;

  protected readonly bonusNames = BONUS_NAMES;
  protected readonly names = RESOURCE_NAMES;

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}
