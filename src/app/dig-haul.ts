import { PercentPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RARITIES, RUINS } from './archaeology.data';
import { ArchaeologyService, Haul } from './archaeology.service';
import { FindKind } from './dig';
import { ExamineService, Examined } from './examine.service';
import { FindPicture } from './find-picture';
import { GainText } from './gain-text';
import { GameService } from './game.service';
import { withWords } from './lore-words.data';
import { LostTextView } from './lost-text-view';

/** One line of the haul. */
interface Line {
  picture: FindKind;
  text: string;
  /** Its place in RARITIES, for an artefact. */
  rarity: number | null;
  isNew: boolean;
  /** Whether it didn't come home, because the pickaxe ruined it. */
  isRuined?: boolean;
  /** What the examine card says, for an artefact. */
  artefact?: Examined;
}

/** For a dig that left something in the ground. They never say what it was. */
const MISSED = [
  'You’re sure that you missed something.',
  'You’re too tired to dig any more, but there’s still something down there.',
  'You had to stop, and there’s still something in the ground.',
  'Your trowel touched something just before you had to stop.',
  'There’s one corner that you didn’t get to.',
];

const count = (amount: number, one: string, more: string) =>
  `${amount} ${amount === 1 ? one : more}`;

/** What the last dig brought home, with the best of it first. */
@Component({
  imports: [AmountPipe, FindPicture, GainText, LostTextView],
  selector: 'app-dig-haul',
  styles: `
    p {
      margin: 0 0 0.25rem;
    }
    .swept {
      color: var(--accent);
      font-weight: 600;
    }
    ul {
      display: grid;
      gap: 0.375rem;
      margin: 0.5rem 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      gap: 0.625rem;
      align-items: center;
      padding: 0.375rem 0.5rem;
      border-left: 3px solid var(--rarity, var(--edge));
      border-radius: 4px;
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--rarity, var(--edge)) 18%, transparent),
        transparent
      );
      /* The lines come one after another. */
      animation: arrive 0.35s ease-out calc(0.35s + var(--place) * 0.12s) backwards;
    }
    li app-find-picture {
      flex: none;
      width: 3rem;
      height: 2rem;
    }
    /* Looks like a name in <app-gain-text>. */
    li button {
      min-height: 0;
      margin: -0.625rem 0;
      padding: 0.625rem 0;
      border: none;
      background: none;
      box-shadow: none;
      text-align: left;
      text-decoration: underline dotted;
      text-underline-offset: 0.2em;
    }
    [data-rarity='0'] {
      --rarity: var(--muted);
    }
    [data-rarity='1'] {
      --rarity: var(--text);
    }
    [data-rarity='2'] {
      --rarity: var(--bonus);
    }
    [data-rarity='3'] {
      --rarity: var(--accent);
    }
    .rarity {
      color: var(--rarity);
      font-size: 0.875rem;
    }
    /* It lies in the ground above, so the player has to see here that they didn't get it. */
    .ruined {
      --rarity: var(--warning);
    }
    .ruined app-find-picture {
      opacity: 0.55;
    }
    .new {
      margin-left: auto;
      padding: 0.0625rem 0.5rem;
      border-radius: 999px;
      background: var(--chosen);
      color: var(--bonus);
      font-size: 0.8125rem;
    }
    .wonder {
      margin-bottom: 0.75rem;
      padding: 1rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: radial-gradient(circle at 50% 20%, var(--chosen), transparent 80%);
      text-align: center;
      animation: arrive 0.6s ease-out 0.3s backwards;
    }
    .wonder app-find-picture {
      width: 6rem;
      height: 6rem;
      margin: 0 auto 0.5rem;
      filter: drop-shadow(0 0 1rem var(--accent));
    }
    .wonder strong {
      color: var(--accent);
      font-size: 1.125rem;
    }
    .missed {
      margin: 0.5rem 0;
      color: var(--muted);
      font-family: var(--story-font);
      font-size: 1.0625rem;
      font-style: italic;
    }
    .xp {
      margin: 0;
      color: var(--muted);
    }
    @keyframes arrive {
      from {
        opacity: 0;
        transform: translateY(0.75rem);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      li,
      .wonder {
        animation: none;
      }
    }
  `,
  template: `
    <div class="note" role="status">
      @for (ruin of last().haul.wonders; track ruin.id) {
        <div class="wonder">
          <app-find-picture kind="wonder" />
          <p>
            <strong>{{ ruin.wonder.name }}</strong>
          </p>
          <p>{{ ruin.wonder.text }}</p>
          <p>
            <strong>{{ ruin.wonder.rewardText }}, permanently</strong>
          </p>
        </div>
      }
      @if (last().byCrew) {
        <p>
          Your crew followed {{ last().haul.digs }} {{ last().haul.digs === 1 ? 'lead' : 'leads' }}.
        </p>
      } @else if (last().haul.swept) {
        <p class="swept">
          You {{ hasRuined() ? 'uncovered' : 'found' }} everything: 50% more XP and shards.
        </p>
      }
      @if (lines().length > 0) {
        <ul>
          @for (line of lines(); track $index) {
            <li
              [attr.data-rarity]="line.rarity"
              [class.ruined]="line.isRuined"
              [style.--place]="$index"
            >
              <app-find-picture [kind]="line.picture" [artefact]="line.artefact?.id ?? null" />
              <span>
                @if (line.artefact; as artefact) {
                  <button type="button" title="Examine" (click)="examine.show(artefact)">
                    {{ line.text }}
                  </button>
                } @else {
                  <app-gain-text [text]="line.text" />
                }
                @if (line.rarity !== null) {
                  &ngsp;<span class="rarity">{{ rarities[line.rarity].name }}</span>
                }
              </span>
              @if (line.isNew) {
                <span class="new">New</span>
              }
            </li>
          }
        </ul>
      }
      @for (text of texts(); track text.id) {
        <app-lost-text [text]="text" />
      }
      @if (!last().byCrew && !last().haul.swept) {
        <p class="missed">{{ missed() }}</p>
      }
      <p class="xp">{{ last().haul.xp | amount }} XP</p>
    </div>
  `,
})
export class DigHaul {
  private readonly archaeology = inject(ArchaeologyService);
  private readonly game = inject(GameService);
  private readonly amount = new AmountPipe();

  protected readonly examine = inject(ExamineService);

  readonly last = input.required<{ haul: Haul; materials: string; byCrew: boolean }>();
  protected readonly rarities = RARITIES;
  protected readonly texts = computed(() => this.last().haul.texts.map(withWords));
  /** The next line for each dig, so that it never says the same twice in a row. */
  protected readonly missed = computed(
    () => MISSED[this.game.deedState().totals.dug % MISSED.length],
  );

  /** Whether something that the player uncovered didn't come home. */
  protected readonly hasRuined = computed(() => {
    const { ruinedPages, ruinedArtefacts } = this.last().haul;
    return ruinedPages + ruinedArtefacts > 0;
  });

  protected readonly lines = computed<Line[]>(() => {
    const { haul, materials } = this.last();
    const other = (picture: FindKind, text: string): Line => ({
      picture,
      text,
      rarity: null,
      isNew: false,
    });
    // The bits that are left of it count as half a pot of shards.
    const ruined = (picture: FindKind, amount: number, one: string, more: string): Line[] =>
      amount > 0
        ? [
            {
              ...other(
                picture,
                `${count(amount, one, more)} ruined by your pickaxe. You only got a few shards for ${amount === 1 ? 'it' : 'them'}.`,
              ),
              isRuined: true,
            },
          ]
        : [];
    return [
      ...this.artefacts(),
      ...(haul.pages > 0
        ? [other('page', count(haul.pages, 'blueprint page', 'blueprint pages'))]
        : []),
      ...ruined('page', haul.ruinedPages, 'blueprint page', 'blueprint pages'),
      ...ruined('artefact', haul.ruinedArtefacts, 'artefact', 'artefacts'),
      ...(haul.sparePages > 0
        ? [
            other(
              'page',
              `${count(haul.sparePages, 'blueprint page', 'blueprint pages')} you already have, swapped for a few shards`,
            ),
          ]
        : []),
      ...(haul.leads > 0 ? [other('map', count(haul.leads, 'lead', 'leads'))] : []),
      ...(haul.shards > 0
        ? [other('shards', `${this.amount.transform(haul.shards)} ancient shards`)]
        : []),
      ...(materials ? [other('cache', materials)] : []),
    ];
  });

  /** The artefacts, the rarest first. */
  private artefacts(): Line[] {
    const { artefacts } = this.last().haul;
    const copies = (id: string) => artefacts.filter((each) => each.id === id).length;
    return [...new Set(artefacts)]
      .map(({ id, name, text }): Line & { rarity: number } => {
        const ruin = RUINS.find((each) => each.artefacts.some((artefact) => artefact.id === id))!;
        const rarity = ruin.artefacts.findIndex((each) => each.id === id);
        const step = new PercentPipe('en').transform(RARITIES[rarity].step, '1.0-1');
        const bonus = `The first one gives +${step} ${ruin.effectText}, permanently.`;
        return {
          picture: 'artefact',
          text: copies(id) > 1 ? `${name} ×${copies(id)}` : name,
          rarity,
          isNew: this.archaeology.copies()[id] === copies(id),
          artefact: { id, name, text, bonus },
        };
      })
      .sort((a, b) => b.rarity - a.rarity);
  }
}
