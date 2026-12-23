import { Component, computed, effect, inject } from '@angular/core';
import { CHAPTERS, PROLOGUE } from './story.data';
import { StoryService } from './story.service';
import { TotalsList } from './totals-list';

/** The Story tab: the chapters so far, newest first, and the player's totals. */
@Component({
  imports: [TotalsList],
  selector: 'app-story',
  styles: `
    article {
      max-width: 38rem;
      margin-bottom: 2rem;
    }
    p {
      margin: 0 0 0.75rem;
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 1.0625rem;
      line-height: 1.6;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
  `,
  template: `
    @for (chapter of chapters(); track chapter.number) {
      <article>
        <h2>Chapter {{ chapter.number }}: {{ chapter.title }}</h2>
        @for (paragraph of chapter.text; track $index) {
          <p>{{ paragraph }}</p>
        }
      </article>
    }
    <article>
      <h2>The blank book</h2>
      @for (paragraph of prologue; track $index) {
        <p>{{ paragraph }}</p>
      }
    </article>
    <details>
      <summary>Everything you have ever made</summary>
      <app-totals-list />
    </details>
  `,
})
export class Story {
  private readonly story = inject(StoryService);
  protected readonly prologue = PROLOGUE;

  /** The finished chapters, newest first. */
  protected readonly chapters = computed(() =>
    CHAPTERS.slice(0, this.story.finished())
      .map((chapter, index) => ({ ...chapter, number: index + 1 }))
      .reverse(),
  );

  constructor() {
    // An effect runs again whenever a signal that it reads changes. While this tab is open, the
    // player sees a new chapter as soon as it is finished, so it counts as read.
    effect(() => this.story.read.set(this.story.finished()));
  }
}
