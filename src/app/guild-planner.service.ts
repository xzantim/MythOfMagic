import { DestroyRef, Injectable, computed, inject } from '@angular/core';
import { GameService } from './game.service';
import { GuildService, needsOf } from './guild.service';
import {
  GUILDS_LEVEL,
  Guild,
  GuildId,
  GuildPart,
  MOST_PART_RANKS,
  fitNeed,
  Topic,
  TopicKey,
  guildOf,
  paceFor,
} from './guilds.data';
import { ListeningService } from './listening.service';
import { LoreService } from './lore.service';
import { MomentumService } from './momentum.service';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { boonText } from './quests.data';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { WakingService } from './waking.service';
import { FeedbackService } from './feedback.service';

/** How often to look whether the next part can open, in milliseconds. */
const UPDATE_MS = 1_000;

/** A finished part, with what the player got for it. */
export interface FinishedPart {
  guild: Guild;
  /** The place of the part in the quest line. */
  index: number;
  part: GuildPart;
  gained: string;
}

/**
 * Opens the parts of a guild's quest line as the player's skills grow, works out how much they ask
 * for, and hands out what they give. GuildService only keeps count.
 */
@Injectable({ providedIn: 'root' })
export class GuildPlanner {
  private readonly game = inject(GameService);
  private readonly guilds = inject(GuildService);
  private readonly planner = inject(QuestPlanner);
  private readonly prestige = inject(PrestigeService);
  private readonly momentum = inject(MomentumService);
  private readonly feedback = inject(FeedbackService);
  private readonly lore = inject(LoreService);
  private readonly story = inject(StoryService);
  private readonly temple = inject(ListeningService);
  private readonly waking = inject(WakingService);

  /** The levels of all the player's skills together. */
  readonly totalLevel = this.game.totalLevel;
  /** Whether the guilds have noticed the player. After the first telling they know them. */
  readonly isOpen = computed(
    () => this.prestige.rewrites() > 0 || this.totalLevel() >= GUILDS_LEVEL,
  );
  readonly canJoin = computed(() => this.isOpen() && !this.guilds.guild());
  private readonly pace = computed(() => paceFor(this.prestige.seals()));

  /** The total level that opens the part that comes next. The first one is open from the start. */
  readonly nextOpensAt = computed(() => this.pace().opens[this.guilds.part() - 1] ?? 0);
  readonly isWaiting = computed(() => !!this.guilds.currentPart() && !this.guilds.active());

  /** Whether the player can hand in the part that they are on. */
  readonly isReady = computed(() => {
    const active = this.guilds.active();
    return !!active && this.planner.isDone(this.guilds.needs(), active.goals);
  });
  /** How far the player is with the part that they are on, from 0 to 1. */
  readonly progress = computed(() => {
    const active = this.guilds.active();
    return active ? this.planner.progress(this.guilds.needs(), active.goals) : 0;
  });

  /** What the player knows enough about to ask their guild. */
  readonly topics = computed<Topic[]>(() => {
    const guild = this.guilds.current();
    if (!guild) return [];
    const ranks = this.guilds.ranks()[guild.id];
    const told = ranks.filter((times) => times > 0).length;
    return guild.topics.filter(({ after, stories }) => told >= stories && this.knows(after));
  });

  /**
   * What the last look found, so that each thing makes the news once. null when the next look
   * shouldn't make any.
   */
  private known: { open: boolean; ready: boolean } | null = null;

  constructor() {
    this.update();
    const timer = setInterval(() => this.update(), UPDATE_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  update(): void {
    this.openPart();
    const active = this.guilds.active();
    const goals = active && this.planner.fitWork(this.guilds.needs(), active.goals);
    if (goals) this.guilds.active.set({ ...active, goals });
    const now = { open: this.isOpen(), ready: this.isReady() };
    if (this.known) {
      if (now.open && !this.known.open) {
        const text = 'You can join one of them. See Guilds on the Explore tab.';
        this.game.addLog(`The guilds have heard about you. ${text}`);
        this.game.celebrate('guilds', 'The guilds have heard about you', text, true);
      }
      if (now.ready && !this.known.ready) {
        const { title } = this.guilds.currentPart()!;
        const { speaker, picture } = this.guilds.current()!;
        const text = `Tell ${speaker} on the Explore tab.`;
        this.game.addLog(`Guild quest ready: ${title}. ${text}`);
        this.game.celebrate(`guild.${picture}`, `Guild quest ready: ${title}`, text);
      }
    }
    this.known = now;
  }

  private knows(key: TopicKey): boolean {
    if (key === 'woken') return this.waking.hasWoken();
    if ('ruin' in key) return this.lore.missing(key.ruin) === 0;
    if ('stages' in key) return this.temple.finished() >= key.stages;
    if ('circles' in key) return this.waking.hasWoken() || this.waking.drawn() >= key.circles;
    return CHAPTERS.slice(0, this.story.finished()).some(({ title }) => title === key.chapter);
  }

  /** Opens the next part once the player's skills are high enough and they can do all of it. */
  private openPart(): void {
    const part = this.guilds.currentPart();
    if (!part || this.guilds.active() || this.totalLevel() < this.nextOpensAt()) return;
    const instead = part.needs.map(
      ({ need, instead }) => !!instead && !this.planner.canDo(fitNeed(need, this.pace())),
    );
    const needs = needsOf(part, instead).map((need) => fitNeed(need, this.pace()));
    // This only lasts a few levels, such as when a skill can't make anything of its own yet.
    if (!needs.every((need) => this.planner.canDo(need))) return;
    this.guilds.open({ instead, goals: this.planner.goalsOf({ needs }) });
    // Whoever has just joined, handed something in or opened the game can see it for themselves.
    if (!this.known || this.guilds.part() === 0) return;
    const { picture } = this.guilds.current()!;
    this.game.addLog(`Your guild has something new for you: ${part.title}.`);
    this.game.celebrate(
      `guild.${picture}`,
      `Guild quest: ${part.title}`,
      'See Guilds on the Explore tab.',
    );
  }

  /** Joins a guild until the end of this telling. */
  join(id: GuildId): void {
    if (!this.canJoin()) return;
    this.guilds.join(id);
    this.known = null;
    const { name } = guildOf(id);
    this.feedback.gained(name);
    this.game.addLog(`You join ${inSentence(name)}, until you rewrite the myth.`);
    this.update();
    this.game.save();
  }

  /** Finishes the part that the player is on. Returns what they got, or null if it isn't done yet. */
  finish(): FinishedPart | null {
    const guild = this.guilds.current();
    const part = this.guilds.currentPart();
    const active = this.guilds.active();
    if (!guild || !part || !active || !this.isReady()) return null;
    if (!this.game.pay(this.planner.goodsOf(this.guilds.needs(), active.goals))) return null;
    const index = this.guilds.part();
    const gained = this.rewardText(guild.id, index);
    const hadAll = this.hasEveryLine();
    this.guilds.finish();
    this.momentum.add('request');
    this.game.thankWithWisp();
    this.feedback.gained(gained);
    this.game.addLog(`Guild quest done: ${part.title}. ${gained}.`);
    if (this.guilds.isLineDone()) {
      this.game.addLog(`You’ve finished the quest line of ${inSentence(guild.name)}.`);
    }
    if (this.hasEveryLine() && !hadAll) {
      const text = 'Read what they found under Lost texts, on the Story tab.';
      this.game.addLog(`All five guilds have sat down to supper together. ${text}`);
      this.game.celebrate('lore', 'All five guilds sit down together', text, true);
    }
    this.known = null; // the next part may be ready at once, and the player is looking at it
    this.update();
    this.game.save();
    return { guild, index, part, gained };
  }

  /** Whether the player has ever finished the quest line of every guild. */
  private hasEveryLine(): boolean {
    return Object.values(this.guilds.lines()).every((lines) => lines > 0);
  }

  /** What a part would give now. */
  rewardText(guild: GuildId, index: number): string {
    const { id, amount } = guildOf(guild).parts[index].bonus;
    if (this.guilds.canEarn(guild, index)) return `${boonText(id, amount)}, permanently`;
    return `You have this bonus ${MOST_PART_RANKS} times already, which is the most`;
  }
}

/** A guild's name in the middle of a sentence. */
const inSentence = (name: string): string => name.replace(/^The/, 'the');
