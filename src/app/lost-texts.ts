import { Component, computed, inject } from '@angular/core';
import { RUINS } from './archaeology.data';
import { inText } from './archaeology.service';
import { LostText, RUIN_TEXTS, RUNE_TEXTS, STRAY_TEXTS } from './lore.data';
import { LoreService } from './lore.service';
import { MAKERS } from './makers.data';
import { PrestigeService } from './prestige.service';
import { LostTextView } from './lost-text-view';

/** Everything that the player has found of those who tried the Waking before them. */
@Component({
  imports: [LostTextView],
  selector: 'app-lost-texts',
  styles: `
    section {
      margin-bottom: 1.5rem;
      max-width: 38rem;
    }
    h2 {
      margin-bottom: 0.25rem;
    }
    .hint {
      margin-bottom: 0.25rem;
    }
    .ending {
      margin: 0.5rem 0 0;
      color: var(--accent);
      font-family: var(--story-font);
      font-size: 1.125rem;
    }
  `,
  template: `
    <h2>Lost texts: {{ lore.found().length }} of {{ lore.total }}</h2>
    <p class="hint">
      Others had the book before you. What they left behind is in the ruins, on the runes that you
      carve and in a few places where you wouldn’t look for it.
    </p>
    @for (place of places(); track place.name) {
      <section>
        <h2>{{ place.name }}</h2>
        @for (text of place.texts; track text.id) {
          <app-lost-text [text]="text" />
        }
        @if (place.missing > 0) {
          <p class="hint">{{ place.missing }} more to find {{ place.where }}.</p>
        } @else if (place.ending) {
          <p class="ending">{{ place.ending }}</p>
        }
        @if (place.page) {
          <app-lost-text [text]="place.page" />
        }
      </section>
    }
  `,
})
export class LostTexts {
  protected readonly lore = inject(LoreService);
  private readonly prestige = inject(PrestigeService);

  /** The last page that the player added to a maker's story, if they have. */
  private pageOf(ruin: string): LostText | null {
    const maker = MAKERS.find((each) => each.ruin === ruin);
    return maker && this.prestige.makersDone().includes(maker.id) ? maker.page : null;
  }

  /** The places where the player has found something. */
  protected readonly places = computed(() => {
    const strays = this.lore.strays();
    return [
      ...RUIN_TEXTS.map(({ ruin, ending }) => {
        const { name } = RUINS.find(({ id }) => id === ruin)!;
        return {
          name,
          texts: this.lore.from(ruin),
          missing: this.lore.missing(ruin),
          where: `by digging in ${inText(name)}`,
          ending,
          page: this.pageOf(ruin),
        };
      }),
      ...[
        { name: 'On the runes', all: RUNE_TEXTS, where: 'by carving runes' },
        { name: 'Here and there', all: STRAY_TEXTS, where: 'as you go about your work' },
      ].map(({ name, all, where }) => {
        const texts = all.filter((text) => strays.includes(text));
        return { name, texts, missing: all.length - texts.length, where, ending: null, page: null };
      }),
    ].filter(({ texts }) => texts.length > 0);
  });
}
