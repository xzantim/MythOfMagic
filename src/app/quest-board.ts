import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { About } from './about';
import { AmountPipe } from './amount.pipe';
import { DivinityService } from './divinity.service';
import { GainText } from './gain-text';
import { GOD_TEXTS } from './god-texts.data';
import { rumourAt } from './listening-world.data';
import { ListeningService } from './listening.service';
import { PerkSettingsPanel } from './perk-settings';
import { Portrait } from './portrait';
import { PORTRAITS, portraitOf } from './portraits.data';
import { QuestNeeds } from './quest-needs';
import { FinishedQuest, QuestPlanner } from './quest-planner.service';
import { endlessText } from './endless-texts.data';
import { ERRAND_TEXTS } from './errand-texts.data';
import { isErrand } from './errands.data';
import { JournalService } from './journal.service';
import { QuestChainService } from './quest-chain.service';
import { CHAIN_TEXTS } from './quest-chain-texts.data';
import { CHAINS, QuestChain, chainOf, mementoText, partOf } from './quest-chains.data';
import { PEOPLE } from './quest-list.data';
import { QUEST_TEXTS, QuestText } from './quest-texts.data';
import { QUESTS, QuestService, questOf } from './quest.service';
import { GIFT_EVERY, MOST_QUESTS, Quest, SIZE_NAMES, boonText, sizeOf } from './quests.data';
import { QuietPlaceComponent } from './quiet-place';

/**
 * The quests that the player is on, and the ones that they can take on, on the Explore tab. The
 * words that come with it are a big file, so Explore only loads this inside @defer.
 */
@Component({
  imports: [
    About,
    AmountPipe,
    GainText,
    PerkSettingsPanel,
    NgTemplateOutlet,
    Portrait,
    QuestNeeds,
    QuietPlaceComponent,
  ],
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
    article,
    .gift {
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
    .ending {
      display: grid;
      gap: 0.625rem;
      max-width: 34.5rem;
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.45;
    }
    .gift {
      margin-bottom: 1.25rem;
    }
    .gift h3 {
      margin: 0;
    }
    .gift ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
      gap: 0.125rem 1rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    summary {
      min-height: 2.75rem;
      align-content: center;
      cursor: pointer;
    }
    .count {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-variant-numeric: tabular-nums;
    }
    .count progress {
      flex: 1;
      min-width: 0;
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
      <app-quiet-place of="quests" />
      <p class="hint">
        Nobody has asked you for anything yet. Put up your first building, on the Buildings tab, and
        word will get round.
      </p>
    } @else {
      <app-about topic="quests">
        What you do counts from the moment you take a quest on, and it counts for every quest that
        asks for it. Research you know already counts too. Quests have no time limit, and they stay
        with you when you rewrite the myth. You have done {{ quests.done().length }} of the
        {{ all }} stories from the valleys. When there are none left you can do, people come with
        other jobs, and those never run out. Now and then somebody has a longer story, told in five
        to ten quests, with more for you at the end of it. An errand is a small job for older goods.
        It takes up none of your three places, and it doesn’t count as a quest.
      </app-about>
      @if (last(); as finished) {
        <article class="ready thanks" role="status">
          <div class="card-top">
            <app-portrait [of]="faceOf(finished.quest.person.id)" />
            <div>
              <h4>{{ finished.quest.title }}</h4>
              <p class="who">Done, for {{ finished.quest.person.name }}</p>
            </div>
          </div>
          <blockquote>“{{ textOf(finished.quest).thanks }}”</blockquote>
          <p class="bonus"><app-gain-text [text]="finished.gained" /></p>
          @if (finished.ending; as ending) {
            <h4>{{ ending.chain.title }}</h4>
            <div class="ending">
              @for (paragraph of endingOf(ending.chain); track $index) {
                <p>{{ paragraph }}</p>
              }
            </div>
            <p class="bonus"><app-gain-text [text]="ending.gained" /></p>
          }
          <div class="buttons">
            <button type="button" (click)="last.set(null)">You’re welcome</button>
          </div>
        </article>
      }

      @if (hearsay(); as said) {
        <article class="heard">
          <div class="card-top">
            <app-portrait [of]="faceOf(said.person.id)" />
            <div>
              <h4>Heard in the valley</h4>
              <p class="who">{{ said.person.name }}, {{ said.person.about }}</p>
            </div>
          </div>
          <blockquote>“{{ said.text }}”</blockquote>
        </article>
      }

      <h3>Your quests ({{ quests.active().length }} of {{ most }})</h3>
      @if (quests.active().length === 0) {
        <p class="hint">You aren’t on a quest now. Take one on below.</p>
      }
      <div class="quests" data-tour="your-quests">
        @for (each of active(); track each.id) {
          <article [class.ready]="each.isReady">
            <div class="card-top">
              <app-portrait [of]="faceOf(each.quest.person.id)" />
              <div>
                <h4>{{ each.quest.title }}</h4>
                <p class="who">{{ each.quest.person.name }}, {{ each.quest.person.about }}</p>
                <p class="who">{{ kindOf(each.quest) }}</p>
              </div>
            </div>
            <blockquote>“{{ textOf(each.quest).ask }}”</blockquote>
            <app-quest-needs active [quest]="each.quest" [goals]="each.goals" />
            <div class="gives">
              <span class="caption">You get</span>
              <app-gain-text [text]="each.reward" />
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

      <section class="gift">
        <h3>Thanks from the valleys</h3>
        <p>
          Every {{ giftEvery }} quests earn you a permanent bonus, which you keep when you rewrite
          the myth.
        </p>
        <div class="gives">
          <span class="caption">Next, at {{ nextGiftAt() | amount }} quests</span>
          <span>{{ nextGift() }}</span>
        </div>
        <div class="count">
          <progress aria-hidden="true" [value]="towardsGift()" [max]="giftEvery"></progress>
          <span>{{ towardsGift() }} / {{ giftEvery }}</span>
        </div>
        @if (gifts().length > 0) {
          <details>
            <summary>What you have so far ({{ quests.gifts().length }})</summary>
            <ul class="bonus">
              @for (gift of gifts(); track gift) {
                <li>{{ gift }}</li>
              }
            </ul>
          </details>
        }
      </section>

      @if (planner.chainOffers().length + chains.quiet().length > 0) {
        <h3>Longer stories</h3>
        @for (each of chains.quiet(); track each.chain.id) {
          <p class="hint">
            {{ each.chain.title }}: {{ each.parts }} of {{ each.chain.quests.length }} parts done.
            @if (each.percent; as percent) {
              You’ll hear more when you’ve learned {{ percent }}% of all the research. You’re at
              {{ journal.percent() }}%.
            } @else {
              You’ll hear more when you’ve helped some other people.
            }
          </p>
        }
        <div class="quests">
          @for (each of planner.chainOffers(); track each.quest.id) {
            <ng-container *ngTemplateOutlet="offer; context: { $implicit: each }" />
          }
        </div>
      }

      <h3>People who need help</h3>
      @if (planner.isFirst()) {
        <p class="hint">
          Your first quest is a short one. Once you’ve finished it, people ask for more.
        </p>
      }
      <app-perk-settings only="invitation" />
      <div class="quests" data-tour="quest-offers">
        @for (each of planner.offers(); track each.quest.id) {
          <ng-container *ngTemplateOutlet="offer; context: { $implicit: each }" />
        }
        @if (planner.errand(); as errand) {
          <article [class.ready]="errand.isReady">
            <div class="card-top">
              <app-portrait [of]="faceOf(errand.quest.person.id)" />
              <div>
                <h4>{{ errand.quest.title }}</h4>
                <p class="who">{{ errand.quest.person.name }}, {{ errand.quest.person.about }}</p>
                <p class="who">{{ kindOf(errand.quest) }}</p>
              </div>
            </div>
            <blockquote>“{{ textOf(errand.quest).ask }}”</blockquote>
            <app-quest-needs active [quest]="errand.quest" [goals]="errand.goals" />
            <div class="gives">
              <span class="caption">You get</span>
              <app-gain-text [text]="errand.reward" />
            </div>
            <div class="buttons">
              <button
                type="button"
                class="special"
                [disabled]="!errand.isReady"
                (click)="last.set(planner.finishErrand())"
              >
                Hand it over
              </button>
              <button type="button" (click)="planner.refuseErrand()">Not now</button>
            </div>
          </article>
        }
      </div>

      @if (chains.finished().length > 0) {
        <section class="gift">
          <h3>Stories you’ve finished ({{ chains.finished().length }} of {{ allChains }})</h3>
          @for (chain of chains.finished(); track chain.id) {
            <details>
              <summary>{{ chain.title }}</summary>
              <div class="ending">
                @for (paragraph of endingOf(chain); track $index) {
                  <p>{{ paragraph }}</p>
                }
              </div>
              <p class="bonus">{{ chain.memento.name }}: {{ mementoText(chain.memento) }}</p>
            </details>
          }
        </section>
      }
    }

    <ng-template #offer let-each>
      <article>
        <div class="card-top">
          <app-portrait [of]="faceOf(each.quest.person.id)" />
          <div>
            <h4>{{ each.quest.title }}</h4>
            <p class="who">{{ each.quest.person.name }}, {{ each.quest.person.about }}</p>
            <p class="who">{{ kindOf(each.quest) }}</p>
          </div>
        </div>
        <blockquote>“{{ textOf(each.quest).ask }}”</blockquote>
        <app-quest-needs [quest]="each.quest" [goals]="each.goals" />
        <div class="gives">
          <span class="caption">You get</span>
          <app-gain-text [text]="each.reward" />
        </div>
        @if (chainOf(each.quest.id); as chain) {
          <div class="gives">
            <span class="caption">At the end of the story</span>
            <app-gain-text [text]="planner.chainRewardFor(chain).text" />
          </div>
        }
        <div class="buttons">
          <button
            type="button"
            [disabled]="quests.isFull()"
            (click)="planner.accept(each.quest.id)"
          >
            {{ quests.isFull() ? 'You’re on three already' : 'Take it on' }}
          </button>
          @if (chainOf(each.quest.id); as chain) {
            @if (canWait(chain, each.quest.id)) {
              <button type="button" (click)="planner.postpone(chain)">Not now</button>
            }
          } @else {
            <button type="button" (click)="planner.turnAway(each.quest.id)">Not now</button>
          }
        </div>
      </article>
    </ng-template>
  `,
})
export class QuestBoard {
  protected readonly planner = inject(QuestPlanner);
  protected readonly quests = inject(QuestService);
  protected readonly chains = inject(QuestChainService);
  protected readonly journal = inject(JournalService);
  private readonly divinity = inject(DivinityService);
  private readonly temple = inject(ListeningService);
  protected readonly most = MOST_QUESTS;
  protected readonly all = QUESTS.length;
  protected readonly allChains = CHAINS.length;
  protected readonly giftEvery = GIFT_EVERY;
  protected readonly chainOf = chainOf;
  /** Whether the player can send a quest of a chain away for now. */
  protected canWait({ form }: QuestChain, questId: string): boolean {
    return form === 'wandering' || (form === 'steady' && partOf(questId) === 1);
  }
  protected readonly partOf = partOf;
  protected readonly mementoText = mementoText;
  /** The quest that the player has just handed in, until they say goodbye. */
  protected readonly last = signal<FinishedQuest | null>(null);
  /** The quest that the player may want to give up. They have to say so twice. */
  protected readonly leaving = signal<string | null>(null);

  protected readonly faceOf = (id: string) => portraitOf(PORTRAITS[id]);

  /** What somebody says about a god or the Temple. After each quest, it's about another one. */
  protected readonly hearsay = computed(() => {
    const rumour = rumourAt(this.temple.finished());
    // The newest god comes first, and the Temple last.
    const all = [
      ...this.divinity
        .joined()
        .map((seat) => GOD_TEXTS[seat].hearsay)
        .reverse(),
      ...(rumour ? [rumour] : []),
    ];
    if (all.length === 0) return null;
    const { person, text } = all[this.quests.finished() % all.length];
    return { person: PEOPLE.find(({ id }) => id === person)!, text: this.divinity.tell(text) };
  });

  protected readonly active = computed(() =>
    this.quests.active().map((each) => {
      const quest = questOf(each.id);
      const isReady = this.planner.ready().includes(each.id);
      const reward = this.planner.rewardFor(quest);
      // Only once the player can take it, because there may be room by then.
      const text = isReady ? this.planner.textNow(reward) : reward.text;
      return { ...each, quest, isReady, reward: text };
    }),
  );

  protected readonly towardsGift = computed(() => this.quests.finished() % GIFT_EVERY);
  protected readonly nextGiftAt = computed(
    () => this.quests.finished() - this.towardsGift() + GIFT_EVERY,
  );
  protected readonly nextGift = computed(() => {
    const { id, amount } = this.quests.nextGift();
    return boonText(id, amount);
  });
  protected readonly gifts = computed(() =>
    this.quests.gifts().map(({ id, amount }) => boonText(id, amount)),
  );

  protected textOf(quest: Quest): QuestText {
    if (isErrand(quest)) return ERRAND_TEXTS[quest.id];
    const chain = chainOf(quest.id);
    if (chain) return CHAIN_TEXTS[chain.id].quests[partOf(quest.id) - 1];
    return QUEST_TEXTS[quest.id] ?? endlessText(quest);
  }

  /** How long a quest is, and its place in a longer story: "Standard quest, part 2 of 5 of ...". */
  protected kindOf(quest: Quest): string {
    if (isErrand(quest)) return 'Errand';
    const size = `${SIZE_NAMES[sizeOf(quest)]} quest`;
    const chain = chainOf(quest.id);
    if (!chain) return size;
    return `${size} · ${chain.title}, part ${partOf(quest.id)} of ${chain.quests.length}`;
  }

  protected endingOf({ id }: QuestChain): string[] {
    return CHAIN_TEXTS[id].ending;
  }

  protected finish(id: string): void {
    this.last.set(this.planner.finish(id));
  }

  protected giveUp(id: string): void {
    this.leaving.set(null);
    this.planner.giveUp(id);
  }
}
