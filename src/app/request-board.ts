import { Component, inject } from '@angular/core';
import { RUINS } from './archaeology.data';
import { Cost } from './cost';
import { listAmounts } from './game.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { OpenRequest, RequestService, requestOf } from './request.service';
import { Need, RequestReward } from './requests.data';
import { PictureId } from './pictures.data';
import { RITUALS } from './rituals.data';
import { TimePipe } from './time.pipe';
import { PLACES } from './wayfaring.data';

/** A name in the middle of a sentence. */
const inText = (name: string): string => name.replace(/^The/, 'the');

const REWARDS: Record<RequestReward, string> = {
  leads: '2 leads, for digging',
  candle: '2 candles, even if that’s over your limit',
  familiar: 'An hour’s worth of experience for the familiar travelling with you',
};

/** The people from the valleys who need the player's help, on the Explore tab. */
@Component({
  imports: [Cost, PictureComponent, TimePipe],
  selector: 'app-request-board',
  styles: `
    :host {
      display: block;
      max-width: 34.5rem;
      margin-bottom: 1.5rem;
    }
    article {
      display: grid;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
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
    app-cost {
      border-radius: 8px;
      overflow: hidden;
    }
    blockquote {
      color: var(--paper);
    }
    h3,
    p,
    ul {
      margin: 0;
    }
    blockquote {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    ul {
      display: grid;
      gap: 0.25rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      gap: 0.5rem;
      font-variant-numeric: tabular-nums;
    }
    /* A ring in front of each thing to do. It fills up once that is done. */
    li::before {
      content: '';
      flex: none;
      box-sizing: border-box;
      width: 0.8125rem;
      height: 0.8125rem;
      margin-top: 0.3125rem;
      border: 2px solid var(--edge);
      border-radius: 50%;
    }
    li.bonus::before {
      border-color: var(--bonus);
      background: radial-gradient(circle, var(--bonus) 0 2.5px, transparent 3px);
    }
    li span:last-child {
      flex: none;
      margin-left: auto;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  `,
  template: `
    <h2>Requests from the valleys</h2>
    @if (!game.hasRequests()) {
      <p class="hint">
        Nobody has asked you for anything yet. Once you’ve finished a dig and found a familiar, word
        will get round.
      </p>
    } @else {
      @if (game.lastHelped(); as last) {
        <article class="ready" role="status">
          <h3>{{ last.who }}</h3>
          <blockquote>“{{ last.thanks }}”</blockquote>
          <p class="bonus">{{ last.gained }}</p>
        </article>
      }
      @for (each of requests.open(); track each.id) {
        @let request = requestOf(each.id);
        <article [class.ready]="game.canHelp(each)">
          <div class="card-top">
            <app-picture class="well" [of]="wanted(each)" />
            <h3>{{ request.who }}</h3>
          </div>
          <blockquote>“{{ request.text }}”</blockquote>
          <ul>
            @for (need of request.needs; track $index) {
              <li [class.bonus]="each.done[$index] >= need.count">
                <span>{{ describe(need) }}</span>
                <span>{{ each.done[$index] }} / {{ need.count }}</span>
              </li>
            }
          </ul>
          <app-cost [cost]="each.goods" />
          <div class="gives">
            <span class="caption">You get</span>
            <span>{{ rewards[request.reward] }}</span>
          </div>
          <div class="buttons">
            <button
              type="button"
              class="special"
              [disabled]="!game.canHelp(each)"
              (click)="game.help(each)"
            >
              Hand it over
            </button>
            <button type="button" (click)="turnAway(each)">Turn down</button>
          </div>
        </article>
      }
      <p class="hint">
        @if (requests.isFull()) {
          Nobody else will come while three people are waiting.
        } @else {
          The next person will be here in
          {{
            requests.secondsToNext() < 60
              ? 'less than a minute'
              : (requests.secondsToNext() | time)
          }}.
        }
        If two people ask for the same thing, doing it once counts for both. They’ll wait as long as
        it takes, even if you rewrite the myth.
      </p>
    }
  `,
})
export class RequestBoard {
  protected readonly game = inject(GameService);
  protected readonly requests = inject(RequestService);
  protected readonly requestOf = requestOf;
  protected readonly rewards = REWARDS;

  /** What to draw beside the name: the first of the goods that they ask for. */
  protected wanted({ goods }: OpenRequest): PictureId {
    return listAmounts(goods)[0]?.id ?? 'gathering';
  }

  protected describe(need: Need): string {
    switch (need.kind) {
      case 'dig': {
        const ruin = RUINS.find(({ id }) => id === need.ruin);
        return ruin ? `Finish digs in ${inText(ruin.name)}` : 'Finish digs in any ruin';
      }
      case 'sweep':
        return 'Find everything in a dig';
      case 'trip':
        return `Send a familiar to ${inText(PLACES.find(({ id }) => id === need.place)!.name)} and back`;
      case 'ritual':
        return `Perform the ${RITUALS.find(({ id }) => id === need.ritual)!.name} ritual`;
      case 'wisp':
        return 'Catch wandering wisps';
      case 'improve':
        return 'Improve items';
    }
  }

  protected turnAway(request: OpenRequest): void {
    this.requests.remove(request.id);
  }
}
