import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { AttributeService } from './attribute.service';
import { DelveService } from './delve.service';
import { AnimationService } from './animation.service';
import { ArchaeologyService } from './archaeology.service';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { FamiliarService } from './familiar.service';
import { GameService } from './game.service';
import { GuildPlanner } from './guild-planner.service';
import { GuildService } from './guild.service';
import { ListeningPlanner } from './listening-planner.service';
import { ListeningService } from './listening.service';
import { MomentService } from './moment.service';
import { GUIDES, Guide, Tip, TipContext } from './tips.data';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { ShapingService } from './shaping.service';
import { StorageService } from './storage.service';
import { StoryService } from './story.service';
import { TutorialService } from './tutorial.service';
import { ViewState } from './view-state';
import { WispService } from './wisp.service';

/**
 * Decides which tip the player sees now. A guide starts on the first visit to its screen, and then
 * its tips come one by one, each at its own moment. ViewState remembers which ones they have seen.
 */
@Injectable({ providedIn: 'root' })
export class TipService {
  private readonly view = inject(ViewState);
  private readonly tutorial = inject(TutorialService);
  private readonly now: TipContext = {
    game: inject(GameService),
    view: this.view,
    animation: inject(AnimationService),
    archaeology: inject(ArchaeologyService),
    attributes: inject(AttributeService),
    delve: inject(DelveService),
    divinity: inject(DivinityService),
    dreams: inject(DreamService),
    familiars: inject(FamiliarService),
    guilds: inject(GuildService),
    guildPlanner: inject(GuildPlanner),
    moments: inject(MomentService),
    perks: inject(PerkService),
    prestige: inject(PrestigeService),
    shaping: inject(ShapingService),
    storage: inject(StorageService),
    story: inject(StoryService),
    temple: inject(ListeningService),
    templePlanner: inject(ListeningPlanner),
    wisps: inject(WispService),
  };

  /** The guides that have something to say here: the basics, and the one of this screen. */
  readonly guides = computed<Guide[]>(() => GUIDES.filter(({ isHere }) => isHere(this.view)), {
    equal: (a, b) => a.length === b.length && a.every((guide, index) => guide === b[index]),
  });
  /** The tips whose moment is now, the most important first. */
  private readonly fitting = computed<Tip[]>(() => {
    if (this.isBusy()) return [];
    return this.guides()
      .filter(({ id }) => this.view.guides[id]() === 'on')
      .flatMap(({ groups }) => groups)
      .filter(({ isHere }) => isHere(this.now))
      .flatMap(({ tips }) => tips)
      .filter(
        (tip) =>
          !this.view.seenTips().includes(tip.id) &&
          (tip.when?.(this.now) ?? true) &&
          !tip.isDone?.(this.now),
      );
  });
  readonly tip = signal<Tip | null>(null);
  /**
   * The tip, as long as its moment lasts. When something changes, the effect below only picks another
   * tip a little later. Until then, the old one could ask for a find that has gone.
   */
  private readonly current = computed(() => {
    const tip = this.tip();
    return tip && this.fitting().includes(tip) ? tip : null;
  });
  readonly text = computed(() => this.current()?.text(this.now) ?? []);
  /** Whether it's about something on every tab, and not about this screen. */
  readonly isBasic = computed(() => !!this.tip()?.id.startsWith('basics.'));
  readonly target = computed(() => this.current()?.target(this.now) ?? null);

  constructor() {
    effect(() => {
      if (this.isBusy()) return;
      for (const { id, isKnown } of this.guides()) {
        const choice = this.view.guides[id];
        if (choice() === 'new') untracked(() => choice.set(isKnown(this.now) ? 'off' : 'on'));
      }
    });
    // A tip stays for as long as it fits, even if a more important one comes up, so that it never
    // changes while somebody is reading it.
    effect(() => {
      const fitting = this.fitting();
      const last = untracked(this.tip);
      if (last && fitting.includes(last)) return;
      // Whoever has done what it asks doesn't have to hear it again.
      if (last?.isDone && untracked(() => last.isDone!(this.now))) untracked(() => this.see(last));
      this.tip.set(fitting[0] ?? null);
    });
  }

  /** The player has read the tip. */
  next(): void {
    const tip = this.tip();
    if (tip) this.see(tip);
  }

  /** The player doesn't want any more tips from the guide of this one. */
  stop(): void {
    const guide = GUIDES.find(({ id }) => this.tip()?.id.startsWith(`${id}.`));
    if (guide) this.view.guides[guide.id].set('off');
  }

  /** Only one thing explains something at a time, so the tutorial goes first. */
  private isBusy(): boolean {
    if (this.tutorial.isOpening() || this.tutorial.isOffered()) return true;
    return this.tutorial.isOn() && !this.view.tutorialHidden();
  }

  private see({ id }: Tip): void {
    this.view.seenTips.update((seen) => (seen.includes(id) ? seen : [...seen, id]));
  }
}
