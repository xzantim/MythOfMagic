import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { RUINS } from './archaeology.data';
import { inText } from './archaeology.service';
import { ListeningPapers } from './listening-papers';
import { ListeningService } from './listening.service';
import { LostText, RUIN_TEXTS, RUNE_TEXTS, STRAY_TEXTS, TOOL_TEXTS } from './lore.data';
import { ENDINGS, withWords } from './lore-words.data';
import { LoreService } from './lore.service';
import { MAKERS } from './makers.data';
import { PrestigeService } from './prestige.service';
import { GuildStories } from './guild-stories';
import { LostTextView } from './lost-text-view';

/** Everything that the player has found of those who tried the Waking before them. */
@Component({
  imports: [About, GuildStories, ListeningPapers, LostTextView],
  selector: 'app-lost-texts',
  styles: `
    section {
      margin-bottom: 1.5rem;
    }
    .texts {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
      gap: 0 0.75rem;
      align-items: start;
      max-width: var(--game-width);
    }
    h2 {
      margin-bottom: 0.5rem;
    }
    /* Each has a margin of its own, which the grid would show twice. */
    .texts app-lost-text {
      margin-block: -0.25rem;
    }
    .ending {
      margin: 0.5rem 0 0;
      color: var(--accent);
      font-family: var(--story-font);
      font-size: 1.125rem;
    }
  `,
  template: `
    <h2>Lost texts: {{ lore.count() }} of {{ lore.total }}</h2>
    <app-about topic="lore">
      Others had the book before you. What they left behind is in the ruins, on the runes you carve
      and in a few places you wouldn’t think to look. The guilds have kept some of it too.
    </app-about>
    @for (place of places(); track place.name) {
      <section>
        <h2>{{ place.name }}</h2>
        <div class="texts">
          @for (text of place.texts; track text.id) {
            <app-lost-text [text]="text" />
          }
        </div>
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
    @if (temple.rooms() > 0) {
      @defer (on immediate) {
        <app-listening-papers />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    }
    @if (lore.guildStories().length > 0) {
      <!-- The browser fetches this part, with all its words, the first time that it is needed. -->
      @defer (on immediate) {
        <app-guild-stories />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    }
  `,
})
export class LostTexts {
  protected readonly lore = inject(LoreService);
  private readonly prestige = inject(PrestigeService);
  protected readonly temple = inject(ListeningService);

  /** The last page that the player added to a maker's story, if they have. */
  private pageOf(ruin: string): LostText | null {
    const maker = MAKERS.find((each) => each.ruin === ruin);
    return maker && this.prestige.makersDone().includes(maker.id) ? withWords(maker.page) : null;
  }

  /** The places where the player has found something. */
  protected readonly places = computed(() => {
    const strays = this.lore.strays();
    return [
      ...RUIN_TEXTS.map(({ ruin }) => {
        const { name } = RUINS.find(({ id }) => id === ruin)!;
        return {
          name,
          texts: this.lore.from(ruin).map(withWords),
          missing: this.lore.missing(ruin),
          where: `by digging in ${inText(name)}`,
          ending: ENDINGS[ruin],
          page: this.pageOf(ruin),
        };
      }),
      ...[
        { name: 'On the runes', all: RUNE_TEXTS, where: 'by carving runes' },
        { name: 'Here and there', all: STRAY_TEXTS, where: 'as you go about your work' },
        { name: 'Around the workshop', all: TOOL_TEXTS, where: 'while your tools work' },
      ].map(({ name, all, where }) => {
        const texts = all.filter((text) => strays.includes(text)).map(withWords);
        return { name, texts, missing: all.length - texts.length, where, ending: null, page: null };
      }),
    ].filter(({ texts }) => texts.length > 0);
  });
}
