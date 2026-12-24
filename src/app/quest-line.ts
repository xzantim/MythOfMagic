import { PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { GuildPlanner } from './guild-planner.service';
import { GuildService } from './guild.service';
import { QuestPlanner } from './quest-planner.service';
import { QuestService, questOf } from './quest.service';
import { ViewState } from './view-state';

/** The quests that the player is on, and their guild's, beside every tab. A tap opens them. Shows nothing without any. */
@Component({
  imports: [PercentPipe],
  selector: 'app-quest-line',
  styles: `
    button {
      display: grid;
      gap: 0.375rem;
      width: 100%;
      margin-bottom: 0.75rem;
      padding: 0.5rem 0.625rem;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
      text-align: left;
    }
    .quest {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.125rem 0.5rem;
    }
    .ready {
      color: var(--accent);
    }
    progress {
      grid-column: 1 / -1;
      width: 100%;
      height: 3px;
    }
  `,
  template: `
    @if (lines().length > 0) {
      <button type="button" (click)="open()">
        <span class="caption">Quests</span>
        @for (line of lines(); track line.id) {
          <span class="quest" [class.ready]="line.isReady">
            <span>{{ line.title }}</span>
            <span>{{ line.isReady ? 'Ready' : (line.share | percent) }}</span>
            <progress aria-hidden="true" [value]="line.share"></progress>
          </span>
        }
      </button>
    }
    @if (guild(); as line) {
      <button type="button" (click)="openGuild()">
        <span class="caption">{{ line.name }}</span>
        <span class="quest" [class.ready]="line.isReady">
          <span>{{ line.title }}</span>
          <span>{{ line.text }}</span>
          <progress aria-hidden="true" [value]="line.share"></progress>
        </span>
      </button>
    }
  `,
})
export class QuestLine {
  private readonly quests = inject(QuestService);
  private readonly planner = inject(QuestPlanner);
  private readonly guilds = inject(GuildService);
  private readonly guildPlanner = inject(GuildPlanner);
  private readonly view = inject(ViewState);
  protected readonly lines = computed(() =>
    this.quests.active().map((each) => ({
      id: each.id,
      title: questOf(each.id).title,
      isReady: this.planner.ready().includes(each.id),
      // Rounded down, so that it never says 100% too early.
      share: Math.floor(this.planner.progress(questOf(each.id).needs, each.goals) * 100) / 100,
    })),
  );

  /** The part of the guild's quest line that the player is on, or how far off the next one is. */
  protected readonly guild = computed(() => {
    const guild = this.guilds.current();
    const part = this.guilds.currentPart();
    if (!guild || !part) return null;
    const { name } = guild;
    const { title } = part;
    if (this.guildPlanner.isWaiting()) {
      const goal = this.guildPlanner.nextOpensAt();
      const have = Math.min(goal, this.guildPlanner.totalLevel());
      const share = goal > 0 ? have / goal : 1;
      return { name, title, isReady: false, share, text: `Opens at ${goal} levels` };
    }
    const isReady = this.guildPlanner.isReady();
    const share = Math.floor(this.guildPlanner.progress() * 100) / 100;
    return { name, title, isReady, share, text: isReady ? 'Ready' : `${Math.round(share * 100)}%` };
  });

  protected openGuild(): void {
    this.view.exploreArea.set('guilds');
    this.view.activeTab.set('Explore');
  }

  protected open(): void {
    this.view.exploreArea.set('quests');
    this.view.activeTab.set('Explore');
  }
}
