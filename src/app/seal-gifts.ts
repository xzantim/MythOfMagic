import { Component, computed, inject } from '@angular/core';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { SEAL_GIFTS, SealGift } from './seal-gift-texts.data';
import { SPEED_PER_DREAM, SealGiftId, XP_PER_TITLE } from './seal-gifts.data';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { TitleService } from './title.service';

const giftOf = (id: SealGiftId): SealGift => SEAL_GIFTS.find((gift) => gift.id === id)!;

/** What a gift comes to now, for the two that count something. */
function giftNow(id: SealGiftId, dreams: number, titles: number): string | null {
  if (id === 'dreamcatcher') return `+${Math.round(100 * SPEED_PER_DREAM * dreams)}% so far`;
  if (id === 'callingCards') return `+${Math.round(100 * XP_PER_TITLE * titles)}% so far`;
  return null;
}

/** The gifts that a seal has brought, for the player to choose one. */
@Component({
  imports: [PictureComponent],
  selector: 'app-seal-gift-choice',
  styles: `
    :host {
      display: block;
      margin-bottom: 2rem;
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    }
  `,
  template: `
    <h2>Choose a gift</h2>
    <p class="hint">
      There’s a parcel for you behind every seal, wrapped in an old page. Take one of these gifts.
      You keep it until you pass this book on.
      @if (more() > 0) {
        After this, you can choose {{ more() === 1 ? 'one more' : more() + ' more' }}.
      }
    </p>
    <div class="cards">
      @for (each of gifts(); track each.gift.id) {
        <button type="button" class="card" (click)="choose(each.gift)">
          <span class="card-top">
            <app-picture class="well" [of]="each.gift.picture" />
            <span class="card-name">{{ each.gift.name }}</span>
          </span>
          <span>{{ each.gift.text }}</span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>{{ each.gift.gives }}</span>
            @if (each.now) {
              <span class="now">{{ each.now }}</span>
            }
          </span>
        </button>
      }
    </div>
  `,
})
export class SealGiftChoice {
  private readonly divinity = inject(DivinityService);
  private readonly dreams = inject(DreamService);
  private readonly game = inject(GameService);
  private readonly prestige = inject(PrestigeService);
  private readonly titles = inject(TitleService);

  protected readonly gifts = computed(() =>
    this.divinity.offer().map((id) => ({
      gift: giftOf(id),
      now: giftNow(id, this.dreams.beatenNow().length, this.titles.earned().length),
    })),
  );
  /** How many other seals still have a gift for the player. */
  protected readonly more = computed(
    () => this.prestige.seals() - this.divinity.gifts().length - 1,
  );

  protected choose({ id, name, gives }: SealGift): void {
    this.game.chooseGift(id, name, gives);
  }
}

/** The gifts that the player has chosen in this book. */
@Component({
  imports: [PictureComponent],
  selector: 'app-seal-gifts',
  styles: `
    ul {
      display: grid;
      gap: 0.5rem;
      max-width: 38rem;
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    .well {
      flex: none;
    }
    li span {
      display: grid;
    }
  `,
  template: `
    <h2>Gifts from the seals: {{ gifts().length }} of {{ seals }}</h2>
    <ul>
      @for (each of gifts(); track each.gift.id) {
        <li>
          <app-picture class="well" [of]="each.gift.picture" />
          <span>
            <strong>{{ each.gift.name }}</strong>
            <span class="bonus"
              >{{ each.gift.gives }}{{ each.now ? ' (' + each.now + ')' : '' }}</span
            >
          </span>
        </li>
      } @empty {
        <li class="hint">Each seal you open in this book has a gift for you.</li>
      }
    </ul>
  `,
})
export class SealGifts {
  private readonly divinity = inject(DivinityService);
  private readonly dreams = inject(DreamService);
  private readonly titles = inject(TitleService);
  protected readonly seals = SEALS.length;
  protected readonly gifts = computed(() =>
    this.divinity.gifts().map((id) => ({
      gift: giftOf(id),
      now: giftNow(id, this.dreams.beatenNow().length, this.titles.earned().length),
    })),
  );
}
