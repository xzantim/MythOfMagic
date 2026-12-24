import { Component, computed, inject } from '@angular/core';
import { ALL_GUILDS_STORY, GUILD_STORIES } from './guild-stories.data';
import { ALL_GUILDS_STORY_ID, GUILDS, PARTS, storyId } from './guilds.data';
import { LostText } from './lore.data';
import { LoreService } from './lore.service';
import { LostTextView } from './lost-text-view';

const STORIES = new Map<string, LostText>(
  [
    ...GUILDS.flatMap(({ id: guild }) =>
      GUILD_STORIES[guild].map((story, index) => ({ id: storyId(guild, index), ...story })),
    ),
    { id: ALL_GUILDS_STORY_ID, ...ALL_GUILDS_STORY },
  ].map((story) => [story.id, story]),
);

/** The words that go with the id of a guild's story. */
export const storyOf = (id: string): LostText => STORIES.get(id)!;

/**
 * What the guilds have told the player, below the other lost texts. The words are a big file, so
 * those only load this inside @defer.
 */
@Component({
  imports: [LostTextView],
  selector: 'app-guild-stories',
  styles: `
    section {
      margin-bottom: 1.5rem;
      max-width: 38rem;
    }
    h2 {
      margin-bottom: 0.5rem;
    }
  `,
  template: `
    @for (guild of guilds(); track guild.name) {
      <section>
        <h2>{{ guild.name }}</h2>
        @for (story of guild.stories; track story.id) {
          <app-lost-text [text]="story" />
        }
        @if (guild.missing > 0) {
          <p class="hint">
            {{ guild.missing }} more to hear by finishing other parts of the quest line of
            {{ guild.members }}.
          </p>
        }
      </section>
    }
    <section>
      <h2>All five guilds</h2>
      @if (supper(); as story) {
        <app-lost-text [text]="story" />
      } @else {
        <p class="hint">
          Each quest line ends at an old circle with something written in it. Finish all five, over
          as many tellings as you like, and the guilds will put the writing together.
        </p>
      }
    </section>
  `,
})
export class GuildStories {
  private readonly lore = inject(LoreService);

  /** The guilds that have told the player something. */
  protected readonly guilds = computed(() => {
    const told = this.lore.guildStories();
    return GUILDS.map(({ id, name, members }) => {
      const ids = GUILD_STORIES[id].map((_, index) => storyId(id, index));
      const stories = ids.filter((each) => told.includes(each)).map(storyOf);
      return { name, members, stories, missing: PARTS - stories.length };
    }).filter(({ stories }) => stories.length > 0);
  });

  /** What they find out together, once the player has finished every quest line. */
  protected readonly supper = computed(() =>
    this.lore.guildStories().includes(ALL_GUILDS_STORY_ID) ? storyOf(ALL_GUILDS_STORY_ID) : null,
  );
}
