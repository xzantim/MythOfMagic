import { Component, computed, inject, signal } from '@angular/core';
import { FinishedPart, GuildPlanner } from './guild-planner.service';
import { GuildCrest } from './guild-crest';
import { GUILD_ANSWERS } from './guild-stories.data';
import { storyOf } from './guild-stories';
import { GUILD_TEXTS } from './guild-texts.data';
import { GuildService } from './guild.service';
import {
  ALL_GUILDS_STORY_ID,
  GUILDS,
  GUILDS_LEVEL,
  Guild,
  GuildId,
  MOST_PART_RANKS,
  PARTS,
  storyId,
  topicId,
} from './guilds.data';
import { LostText } from './lore.data';
import { LoreService } from './lore.service';
import { LostTextView } from './lost-text-view';
import { PictureComponent } from './picture';
import { Portrait } from './portrait';
import { GUILD_PORTRAITS, portraitOf } from './portraits.data';
import { QuestNeeds } from './quest-needs';
import { boonText } from './quests.data';
import { QuietPlaceComponent } from './quiet-place';
import { TITLES } from './titles.data';
import { TitleService } from './title.service';

/** One part of a quest line, for the list of all of them. */
interface PartLine {
  title: string;
  /** What it gives each time. */
  bonus: string;
  /** How often the player has earned that so far. */
  times: number;
  state: 'done' | 'now' | 'later';
}

/**
 * The guilds, on the Explore tab. The player joins one in each telling, and then this shows its quest
 * line. The words are a big file, so Explore only loads this inside @defer.
 */
@Component({
  imports: [GuildCrest, LostTextView, PictureComponent, Portrait, QuestNeeds, QuietPlaceComponent],
  selector: 'app-guild-hall',
  styles: `
    :host {
      display: block;
      margin-bottom: 1.5rem;
    }
    .guilds {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
      gap: 0.75rem;
      align-items: start;
    }
    article {
      display: grid;
      gap: 0.625rem;
      box-sizing: border-box;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .now {
      max-width: 38rem;
      margin-bottom: 1.25rem;
    }
    .ready {
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
    }
    h3,
    p,
    blockquote {
      margin: 0;
    }
    h3 {
      margin: 1.25rem 0 0.5rem;
    }
    .guilds h3 {
      margin: 0;
    }
    h3.title {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
    }
    .hint {
      margin: 0 0 0.75rem;
    }
    .who {
      color: var(--muted);
      font-size: 0.875rem;
    }
    blockquote {
      color: var(--paper);
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.45;
    }
    /* Whoever speaks for the guild, beside what they say. */
    .says {
      display: flex;
      gap: 0.75rem;
      align-items: start;
    }
    progress {
      width: 100%;
    }
    ol {
      display: grid;
      gap: 0.5rem;
      max-width: 38rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 1.25rem minmax(0, 1fr) auto;
      gap: 0 0.5rem;
      font-variant-numeric: tabular-nums;
    }
    li.later {
      color: var(--muted);
    }
    li .bonus {
      grid-column: 2 / -1;
      font-size: 0.875rem;
    }
    .gives .have {
      color: var(--muted);
    }
    li .text {
      color: var(--bonus);
    }
    ol + .hint {
      margin-top: 0.75rem;
    }
    .mark {
      color: var(--accent);
      text-align: center;
    }
    summary {
      min-height: 2.75rem;
      align-content: center;
      cursor: pointer;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .buttons > :first-child {
      flex: 1;
    }
  `,
  template: `
    <h2>Guilds</h2>
    @if (!planner.isOpen()) {
      <app-quiet-place of="guilds" />
      <p class="hint" data-tour="guilds-closed">
        The guilds haven’t heard about you yet. They will once your seven skills have
        {{ firstLevel }} levels between them. You have {{ planner.totalLevel() }}.
      </p>
    } @else {
      @if (last(); as done) {
        <article class="ready now" role="status">
          <div class="card-top">
            <app-picture class="well" [of]="done.guild.picture" />
            <div>
              <h3 class="title">{{ done.part.title }}</h3>
              <p class="who">Done, for {{ done.guild.speaker }}</p>
            </div>
          </div>
          <div class="says">
            <app-portrait [of]="faceOf(done.guild)" />
            <blockquote>“{{ textsOf(done.guild).parts[done.index].thanks }}”</blockquote>
          </div>
          <p class="bonus">{{ done.gained }}</p>
          <div>
            <p class="who">{{ done.guild.speaker }} has something to show you</p>
            @for (story of storiesOf(done); track story.id) {
              <app-lost-text [text]="story" />
            }
            <p class="who">You can read it again under Lost texts, on the Story tab.</p>
          </div>
          <div class="buttons">
            <button type="button" (click)="last.set(null)">You’re welcome</button>
          </div>
        </article>
      }

      @if (guilds.current(); as guild) {
        @if (guilds.currentPart(); as part) {
          <article class="now" [class.ready]="planner.isReady()" data-tour="guild">
            <div class="card-top">
              <app-guild-crest [guild]="guild" />
              <div>
                <h3 class="title">{{ part.title }}</h3>
                <p class="who">{{ guild.speaker }}, {{ guild.about }}</p>
              </div>
            </div>
            @if (guilds.active(); as active) {
              <div class="says">
                <app-portrait [of]="faceOf(guild)" />
                <blockquote>“{{ textsOf(guild).parts[guilds.part()].ask }}”</blockquote>
              </div>
              @if (hasInstead()) {
                <p class="who">
                  You couldn’t do all of that when this part opened, so the list has something else
                  for you.
                </p>
              }
              <app-quest-needs active [quest]="{ needs: guilds.needs() }" [goals]="active.goals" />
            } @else if (planner.totalLevel() < planner.nextOpensAt()) {
              <p>
                {{ guild.speaker }} will have this ready once your seven skills have
                {{ planner.nextOpensAt() }} levels between them. You have
                {{ planner.totalLevel() }}.
              </p>
              <progress
                aria-hidden="true"
                [value]="planner.totalLevel()"
                [max]="planner.nextOpensAt()"
              ></progress>
            } @else {
              <p>
                You can’t do everything that this part needs yet. It opens as soon as you’ve gained
                a few more levels.
              </p>
            }
            <div class="gives">
              <span class="caption">You get</span>
              <span>{{ planner.rewardText(guild.id, guilds.part()) }}</span>
            </div>
            @if (guilds.active()) {
              <div class="buttons">
                <button
                  type="button"
                  class="special"
                  [disabled]="!planner.isReady()"
                  (click)="finish()"
                >
                  Hand it in
                </button>
              </div>
            }
          </article>
        } @else {
          <p class="hint">
            You’ve finished the quest line of {{ guild.members }} in this telling. After you rewrite
            the myth, you can join any of the five guilds, this one too.
          </p>
        }
        <h3 data-tour="guild-ask">Ask {{ guild.speaker }} about…</h3>
        @for (topic of answers(); track topic.id) {
          <app-lost-text [text]="topic" />
        }
        @if (guild.topics.length - answers().length; as more) {
          <p class="hint">
            {{ more }}
            {{ answers().length > 0 ? 'more ' : '' }}{{ more === 1 ? 'thing' : 'things' }} to ask
            about once you know more. Go on with this quest line, the story and the Waking, and look
            for lost texts in the ruins.
          </p>
        }
        <h3 data-tour="guild-parts">{{ guild.name }}, part by part</h3>
        <ol>
          @for (line of linesOf(guild); track line.title) {
            <li [class.later]="line.state === 'later'">
              <span class="mark" aria-hidden="true">{{ marks[line.state] }}</span>
              <span>{{ line.title }}</span>
              <span>{{ line.times }} / {{ mostTimes }}</span>
              <span class="bonus">{{ line.bonus }}</span>
            </li>
          }
          <li [class.later]="!hasTitle(guild)">
            <span class="mark" aria-hidden="true">{{ hasTitle(guild) ? '★' : '☆' }}</span>
            <span>Title: {{ titleOf(guild).name }}</span>
            <span>{{ hasTitle(guild) ? 'Yours' : '' }}</span>
            <span class="bonus">{{ titleOf(guild).rewardText }}</span>
          </li>
        </ol>
        <p class="hint">
          Every bonus here is permanent. The numbers show how often you’ve earned each one. If you
          join {{ guild.members }} again in another telling, the quest line starts again, and each
          part can give its bonus up to {{ mostTimes }} times. Finish all {{ parts }} parts in one
          telling to get the title.
        </p>
      } @else {
        <p class="hint">
          You can join one guild in each telling, and you stay with it until you rewrite the myth.
          Each has a quest line of {{ parts }} parts. Every part gives you a permanent bonus, and
          finishing the whole line in one telling gives you a permanent title. The guilds also
          remember things about the Waking that aren’t in your book.
        </p>
        <div class="guilds" data-tour="guild">
          @for (guild of all; track guild.id) {
            <article>
              <div class="card-top">
                <app-guild-crest [guild]="guild" />
                <div>
                  <h3>{{ guild.name }}</h3>
                  <p class="who">{{ guild.speaker }}, {{ guild.about }}</p>
                </div>
              </div>
              <div class="says">
                <app-portrait [of]="faceOf(guild)" />
                <blockquote>“{{ textsOf(guild).invitation }}”</blockquote>
              </div>
              <p data-tour="guild-focus">{{ guild.focus }}.</p>
              <div class="gives">
                <span class="caption">Title: {{ titleOf(guild).name }}</span>
                <span>{{ titleOf(guild).rewardText }}</span>
                @if (hasTitle(guild)) {
                  <span class="have">You have this title already</span>
                }
              </div>
              <details>
                <summary data-tour="guild-bonuses">
                  Bonuses from the {{ parts }} parts ({{ earnedBy(guild) }} of
                  {{ parts * mostTimes }} earned)
                </summary>
                <ol>
                  @for (line of linesOf(guild); track line.title) {
                    <li>
                      <span class="mark" aria-hidden="true">{{ $index + 1 }}</span>
                      <span class="text">{{ line.bonus }}</span>
                      <span>{{ line.times }} / {{ mostTimes }}</span>
                    </li>
                  }
                </ol>
              </details>
              <p class="who">Stories they’ve told you: {{ toldBy(guild) }} of {{ parts }}</p>
              <div class="buttons">
                @if (joining() === guild.id) {
                  <button type="button" class="special" (click)="join(guild.id)">
                    Join until you rewrite
                  </button>
                  <button type="button" (click)="joining.set(null)">Not yet</button>
                } @else {
                  <button type="button" data-tour="guild-join" (click)="joining.set(guild.id)">
                    Join
                  </button>
                }
              </div>
            </article>
          }
        </div>
      }
    }
  `,
})
export class GuildHall {
  protected readonly planner = inject(GuildPlanner);
  protected readonly guilds = inject(GuildService);
  private readonly titles = inject(TitleService);
  private readonly lore = inject(LoreService);
  protected readonly all = GUILDS;
  protected readonly parts = PARTS;
  protected readonly mostTimes = MOST_PART_RANKS;
  protected readonly firstLevel = GUILDS_LEVEL;
  protected readonly marks: Record<PartLine['state'], string> = { done: '✓', now: '➤', later: '○' };

  /** The part that the player has just handed in, until they say goodbye. */
  protected readonly last = signal<FinishedPart | null>(null);
  /** The guild that the player may want to join. They can't leave again, so they say so twice. */
  protected readonly joining = signal<GuildId | null>(null);
  protected readonly hasInstead = computed(() => this.guilds.active()?.instead.includes(true));

  /** What the player can ask their guild about, as texts to unfold. */
  protected readonly answers = computed<LostText[]>(() => {
    const guild = this.guilds.guild();
    if (!guild) return [];
    return this.planner.topics().map(({ id, about }) => ({
      id: topicId(guild, id),
      title: about[0].toUpperCase() + about.slice(1),
      lines: [],
      note: GUILD_ANSWERS[guild][id],
    }));
  });

  /** What the guild has to tell after a part, and what all five have after the last line. */
  protected storiesOf({ guild, index }: FinishedPart): LostText[] {
    const story = storyOf(storyId(guild.id, index));
    const isLast = index === PARTS - 1 && this.lore.guildStories().includes(ALL_GUILDS_STORY_ID);
    return isLast ? [story, storyOf(ALL_GUILDS_STORY_ID)] : [story];
  }

  /** How many of a guild's stories the player has heard. */
  protected toldBy({ id }: Guild): number {
    return this.guilds.ranks()[id].filter((times) => times > 0).length;
  }

  protected faceOf({ id }: Guild) {
    return portraitOf(GUILD_PORTRAITS[id]);
  }

  protected textsOf({ id }: Guild) {
    return GUILD_TEXTS[id];
  }

  protected titleOf({ id }: Guild) {
    return TITLES.find(({ guild }) => guild === id)!;
  }

  protected hasTitle(guild: Guild): boolean {
    return this.titles.earned().includes(this.titleOf(guild).id);
  }

  /** How many bonuses the parts of a guild have given so far. */
  protected earnedBy({ id }: Guild): number {
    return this.guilds.ranks()[id].reduce((sum, times) => sum + times, 0);
  }

  protected linesOf({ id, parts }: Guild): PartLine[] {
    const reached = this.guilds.guild() === id ? this.guilds.part() : -1;
    return parts.map(({ title, bonus }, index) => ({
      title,
      bonus: boonText(bonus.id, bonus.amount),
      times: this.guilds.ranks()[id][index],
      state: index < reached ? 'done' : index === reached ? 'now' : 'later',
    }));
  }

  protected join(id: GuildId): void {
    this.joining.set(null);
    this.planner.join(id);
  }

  protected finish(): void {
    this.last.set(this.planner.finish());
  }
}
