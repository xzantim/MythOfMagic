import { Component, computed, inject, signal } from '@angular/core';
import { PictureComponent } from './picture';
import { QuestNeeds } from './quest-needs';
import { FinishedQuest, QuestPlanner } from './quest-planner.service';
import { QUEST_TEXTS } from './quest-texts.data';
import { QUESTS, QuestService, questOf } from './quest.service';
import { MOST_QUESTS } from './quests.data';

/**
 * The quests that the player is on, and the ones that they can take on, on the Explore tab. The
 * words that come with it are a big file, so Explore only loads this inside @defer.
 */
@Component({
  imports: [PictureComponent, QuestNeeds],
  selector: 'app-quest-board',
  styles: `
    :host {
      display: block;
      margin-bottom: 1.5rem;
    }
    .quests {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
      gap: 0.75rem;
      align-items: start;
      margin-bottom: 1.25rem;
    }
    article {
      display: grid;
      gap: 0.625rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .ready {
      border-color: var(--accent);
      background: linear-gradient(160deg, #f4bd581f, transparent 60%), var(--surface);
    }
    .thanks {
      max-width: 34.5rem;
      margin-bottom: 1.25rem;
    }
    h3,
    h4,
    p,
    blockquote {
      margin: 0;
    }
    h3 {
      margin-bottom: 0.5rem;
    }
    h4 {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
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
    <h2>Quests</h2>
    @if (!planner.isOpen()) {
      <p class="hint">
        Nobody has asked you for anything yet. Craft your first item, on the Equipment tab, and word
        will get round.
      </p>
    } @else {
      @if (last(); as finished) {
        <article class="ready thanks" role="status">
          <div class="card-top">
            <app-picture class="well" [of]="finished.quest.person.picture" />
            <div>
              <h4>{{ finished.quest.title }}</h4>
              <p class="who">Done, for {{ finished.quest.person.name }}</p>
            </div>
          </div>
          <blockquote>“{{ texts[finished.quest.id].thanks }}”</blockquote>
          <p class="bonus">{{ finished.gained }}</p>
          <div class="buttons">
            <button type="button" (click)="last.set(null)">You’re welcome</button>
          </div>
        </article>
      }

      <h3>Your quests ({{ quests.active().length }} of {{ most }})</h3>
      @if (quests.active().length === 0) {
        <p class="hint">You aren’t on a quest now. Take one on below.</p>
      }
      <div class="quests">
        @for (each of active(); track each.id) {
          <article [class.ready]="each.isReady">
            <div class="card-top">
              <app-picture class="well" [of]="each.quest.person.picture" />
              <div>
                <h4>{{ each.quest.title }}</h4>
                <p class="who">{{ each.quest.person.name }}, {{ each.quest.person.about }}</p>
              </div>
            </div>
            <blockquote>“{{ texts[each.id].ask }}”</blockquote>
            <app-quest-needs active [quest]="each.quest" [goals]="each.goals" />
            <div class="gives">
              <span class="caption">You get</span>
              <span>{{ each.reward }}</span>
            </div>
            <div class="buttons">
              @if (leaving() === each.id) {
                <button type="button" (click)="giveUp(each.id)">Give up, and lose progress</button>
                <button type="button" (click)="leaving.set(null)">Keep it</button>
              } @else {
                <button
                  type="button"
                  class="special"
                  [disabled]="!each.isReady"
                  (click)="finish(each.id)"
                >
                  Hand it in
                </button>
                <button type="button" (click)="leaving.set(each.id)">Give up</button>
              }
            </div>
          </article>
        }
      </div>

      <h3>People who need help</h3>
      <div class="quests">
        @for (each of planner.offers(); track each.quest.id) {
          <article>
            <div class="card-top">
              <app-picture class="well" [of]="each.quest.person.picture" />
              <div>
                <h4>{{ each.quest.title }}</h4>
                <p class="who">{{ each.quest.person.name }}, {{ each.quest.person.about }}</p>
              </div>
            </div>
            <blockquote>“{{ texts[each.quest.id].ask }}”</blockquote>
            <app-quest-needs [quest]="each.quest" [goals]="each.goals" />
            <div class="gives">
              <span class="caption">You get</span>
              <span>{{ each.reward }}</span>
            </div>
            <div class="buttons">
              <button
                type="button"
                [disabled]="quests.isFull()"
                (click)="planner.accept(each.quest.id)"
              >
                {{ quests.isFull() ? 'You’re on three already' : 'Take it on' }}
              </button>
              <button type="button" (click)="planner.turnAway(each.quest.id)">Not now</button>
            </div>
          </article>
        }
      </div>
      <p class="hint">
        What you do counts from when you take a quest on, and once for every quest that asks for it.
        Research that you know already counts too. Quests have no time limit, and they stay with you
        when you rewrite the myth. You have done {{ quests.done().length }} of the {{ all }}
        different quests.
      </p>
    }
  `,
})
export class QuestBoard {
  protected readonly planner = inject(QuestPlanner);
  protected readonly quests = inject(QuestService);
  protected readonly most = MOST_QUESTS;
  protected readonly all = QUESTS.length;
  protected readonly texts = QUEST_TEXTS;
  /** The quest that the player has just handed in, until they say goodbye. */
  protected readonly last = signal<FinishedQuest | null>(null);
  /** The quest that the player may want to give up. They have to say so twice. */
  protected readonly leaving = signal<string | null>(null);

  protected readonly active = computed(() =>
    this.quests.active().map((each) => {
      const quest = questOf(each.id);
      const isReady = this.planner.ready().includes(each.id);
      return { ...each, quest, isReady, reward: this.planner.rewardFor(quest).text };
    }),
  );

  protected finish(id: string): void {
    this.last.set(this.planner.finish(id));
  }

  protected giveUp(id: string): void {
    this.leaving.set(null);
    this.planner.giveUp(id);
  }
}
