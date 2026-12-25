import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { ArchaeologyService } from './archaeology.service';
import { DivinityService } from './divinity.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { GameService } from './game.service';
import { GuildService } from './guild.service';
import { PictureComponent } from './picture';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { TitleService } from './title.service';
import { TotalsList } from './totals-list';
import { ValleyService } from './valley.service';
import { WakingService } from './waking.service';

/** A summary of everything that the player has done, over all their tellings. */
@Component({
  imports: [AmountPipe, PictureComponent, TotalsList],
  selector: 'app-whole-story',
  styles: `
    :host {
      display: block;
    }
    header {
      margin-bottom: 1.25rem;
      text-align: center;
    }
    h2 {
      margin: 0;
      color: var(--accent);
      font-size: 1.75rem;
    }
    header p {
      margin: 0.25rem 0 0;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.4;
    }
    .groups {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
      gap: 0.75rem;
    }
    section {
      padding: 0.75rem 0.875rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    section.together {
      grid-column: 1 / -1;
    }
    h3 {
      margin-bottom: 0.375rem;
    }
    dl {
      margin: 0;
    }
    dl .fact {
      padding: 0.125rem 0;
    }
    dt {
      color: var(--muted);
    }
    dd {
      margin: 0;
    }
    .friend {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      margin-top: 0.5rem;
      padding-top: 0.625rem;
      border-top: 1px solid var(--line);
      line-height: 1.35;
    }
  `,
  template: `
    <header>
      <h2>{{ name() || 'The whole story' }}</h2>
      <p>{{ waking.standing() }}</p>
      @if (titles.wornTitle(); as title) {
        <p>{{ title.name }}</p>
      }
    </header>
    <div class="groups">
      @for (group of groups(); track group.name) {
        <section>
          <h3>{{ group.name }}</h3>
          <dl>
            @for (fact of group.facts; track fact.name) {
              <div class="fact">
                <dt>{{ fact.name }}</dt>
                <dd>{{ fact.count | amount: 'round' }}</dd>
              </div>
            }
          </dl>
          @if (group.hasFriend && friend(); as friend) {
            <div class="friend">
              <app-picture class="well" [of]="friend.id" />
              <span
                >Your {{ friend.name.toLowerCase() }} has learned the most, and is at level
                {{ friend.level }}.</span
              >
            </div>
          }
        </section>
      }
      <section class="together">
        <h3>All your tellings together</h3>
        <app-totals-list />
      </section>
    </div>
  `,
})
export class WholeStory {
  private readonly game = inject(GameService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly divinity = inject(DivinityService);
  private readonly familiars = inject(FamiliarService);
  private readonly guilds = inject(GuildService);
  private readonly prestige = inject(PrestigeService);
  private readonly story = inject(StoryService);
  protected readonly titles = inject(TitleService);
  private readonly valley = inject(ValleyService);
  protected readonly waking = inject(WakingService);

  /** The name that the player wrote in the last circle, if they wrote one. */
  protected readonly name = computed(() => this.waking.name().trim());

  protected readonly groups = computed(() => {
    const state = this.game.bookState();
    const books = this.divinity.past().length;
    const fact = (name: string, count: number) => ({ name, count });
    return [
      {
        name: 'The myth',
        facts: [
          fact('Tellings', state.rewrites + 1),
          fact('Chapters', this.story.finished()),
          fact('Paths finished', state.pathsDone),
          fact('Challenge ranks', state.challengeRanks),
          fact('Last pages for earlier makers', state.makersDone),
          fact('Pages in Linnet’s book', state.tellings),
          fact('Glyphs earned', this.prestige.glyphsEarned()),
          // Only for those who have passed one on.
          ...(books > 0 ? [fact('Books passed on', books)] : []),
          fact('Things in your valley', this.valley.owned().length),
          fact('Deeds', state.deeds),
          fact('Titles', state.titles),
        ],
      },
      {
        name: 'Your company',
        hasFriend: true,
        facts: [
          fact('Familiars', state.familiars),
          fact('Eggs hatched', state.eggsHatched),
          fact('Rare colours', state.rareColours),
          fact(
            'Guild quest lines finished',
            Object.values(this.guilds.lines()).reduce((sum, lines) => sum + lines, 0),
          ),
          fact('Most days in a row', state.mostDays),
        ],
      },
      {
        name: 'What you found out',
        facts: [
          fact('Kinds of artefacts', state.artefacts),
          fact('Wonders', state.wonders),
          fact('Lost texts', state.texts),
          fact('Spells', state.spellsKnown),
          fact('Garden plants', state.plants),
          fact('Bad dreams seen off', state.dreamsBeaten),
          fact('Secrets', state.secrets),
          fact('Archaeology level', this.archaeology.level()),
        ],
      },
    ];
  });

  /** The familiar with the highest level. */
  protected readonly friend = computed(() => {
    const [best] = FAMILIARS.filter(({ id }) => this.familiars.found().includes(id))
      .map(({ id, name }) => ({ id, name, level: this.familiars.level(id) }))
      .sort((a, b) => b.level - a.level);
    return best ?? null;
  });
}
