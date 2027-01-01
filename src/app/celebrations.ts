import { Component, inject } from '@angular/core';
import { CelebrationService } from './celebration.service';
import { Drawing, PictureComponent } from './picture';
import { PictureId } from './pictures.data';

/** What a celebration is about has a key such as 'level.mining', and these end in something with a picture. */
const KINDS_WITH_PICTURE = [
  'level',
  'familiar',
  'found',
  'trip',
  'empower',
  'mastery',
  'guild',
  'craft',
];
/** The stick from the first circle, with its black end. */
const BURNT_STICK: Drawing = {
  tint: '#a87850',
  finish: 'wood',
  parts: [
    [
      'tint',
      'M35 6.500q3.500-1 4.500 2Q32 22 17.500 41.500q-3.500 2.500-5.500-1.500Q25 22 35 6.500z',
    ],
    ['dark', 'M27.500 19.900a1.600 1.600 0 1 0 .1 0z'],
    [
      'night',
      'M17 32.500l1.500 2 1.500-1.500 1 2.500 1.700.5-5.200 5.500q-3.500 2.500-5.500-1.500z',
    ],
  ],
};
/** The pictures for some of the others. */
const PICTURES: Record<string, PictureId | Drawing> = {
  archaeology: 'shards',
  wayfaring: 'trips',
  crafting: 'tools4',
  wonder: 'digLuck',
  chapter: 'researchCost',
  journal: 'researchCost',
  lore: 'leads',
  blueprint: 'leads',
  wisdom: 'learning',
  perk: 'learning',
  title: 'crown',
  guilds: 'words',
  visit: 'candles',
  spell: 'words',
  dream: 'thirdEye',
  apprentice: 'learning',
  keepsake: BURNT_STICK,
  seeds: 'garden1',
  plant: 'garden1',
  egg: 'worldEgg',
  secret: 'rareFinds',
  book: 'learning',
  telling: 'learning',
  festival: 'candles',
  festivalFind: 'candles',
};

/** Shows level-ups, finished deeds and other good news over the page for a few seconds. */
@Component({
  imports: [PictureComponent],
  selector: 'app-celebrations',
  styles: `
    :host {
      position: fixed;
      right: 0.75rem;
      /* Above the button for something that has happened. See moment-card.ts. */
      bottom: calc(6.5rem + var(--tutorial-room, 0px));
      z-index: 2;
      display: grid;
      gap: 0.5rem;
      justify-items: end;
      max-width: min(22rem, calc(100vw - 1.5rem));
      /* Taps go through to the page, so a card that pops up can't get in the way. */
      pointer-events: none;
    }
    div {
      position: relative;
      display: flex;
      gap: 0.75rem;
      align-items: center;
      box-sizing: border-box;
      padding: 0.5rem 0.875rem;
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#ffffff14, transparent), var(--raised);
      box-shadow: 0 6px 20px #000000b3;
      font-size: 0.875rem;
      animation: arrive 0.35s ease-out;
    }
    strong {
      color: var(--accent);
      font-family: var(--story-font);
      font-size: 1.125em;
      font-variant-numeric: lining-nums;
      line-height: 1.2;
    }
    p {
      margin: 0.125rem 0 0;
    }
    .big {
      padding: 0.75rem 1rem;
      border-color: var(--accent);
      background: linear-gradient(120deg, var(--chosen), var(--surface) 80%);
      box-shadow:
        inset 0 1px 0 #ffffff26,
        0 0 28px #f4bd5859;
      font-size: 1rem;
    }
    /* Each spark starts in the middle and flies off at its own angle. */
    i {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      opacity: 0;
      animation: fly 0.9s ease-out 0.15s;
    }
    i:nth-of-type(even) {
      background: var(--bonus);
    }
    @keyframes arrive {
      from {
        opacity: 0;
        transform: translateY(1rem) scale(0.95);
      }
    }
    @keyframes fly {
      from {
        opacity: 1;
        transform: rotate(var(--angle)) translateX(2rem);
      }
      to {
        opacity: 0;
        transform: rotate(var(--angle)) translateX(9rem) scale(0.4);
      }
    }
    /* Some people get dizzy from movement and tell their device so. */
    @media (prefers-reduced-motion: reduce) {
      div,
      i {
        animation: none;
      }
    }
    /* Above the tabs on a phone too. */
    @media (max-width: 600px) {
      :host {
        bottom: calc(
          var(--tabs-height) + 4.75rem + env(safe-area-inset-bottom) + var(--tutorial-room, 0px)
        );
      }
    }
  `,
  template: `
    @for (item of celebrations.shown(); track item) {
      <div [class.big]="item.big">
        @if (item.big) {
          @for (angle of angles; track angle) {
            <i aria-hidden="true" [style.--angle]="angle + 'deg'"></i>
          }
        }
        @if (pictureFor(item.key); as picture) {
          <app-picture class="well" [of]="picture" />
        }
        <section>
          <strong>{{ item.title }}</strong>
          @if (item.text) {
            <p>{{ item.text }}</p>
          }
        </section>
      </div>
    }
  `,
  // Screen readers read each new card when they have finished what they are saying.
  host: { role: 'status' },
})
export class Celebrations {
  protected readonly celebrations = inject(CelebrationService);
  protected pictureFor(key: string): PictureId | Drawing | null {
    const [kind, id] = key.split('.');
    return KINDS_WITH_PICTURE.includes(kind) ? (id as PictureId) : (PICTURES[kind] ?? null);
  }

  protected readonly angles = Array.from({ length: 14 }, (_, index) => (index * 360) / 14);
}
