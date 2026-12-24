import { Component, computed, effect, inject } from '@angular/core';
import { CHAPTERS, PROLOGUE } from './story.data';
import { DeedList } from './deed-list';
import { PrestigeService } from './prestige.service';
import { StudyCards } from './study-cards';
import { Rewrite } from './rewrite';
import { StoryService } from './story.service';
import { Switch } from './switch';
import { TotalsList } from './totals-list';
import { FolioIndex } from './folio-index';
import { StoryArea, ViewState } from './view-state';

/** The Story tab: the chapters so far, newest first, and the areas for rewriting the myth. */
@Component({
  imports: [DeedList, StudyCards, Rewrite, Switch, TotalsList, FolioIndex],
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
    <app-switch
      areas
      label="Chapters, deeds, rewriting, the Index or studies"
      [options]="areas()"
      [(value)]="view.storyArea"
    />
    @if (view.storyArea() === 'deeds') {
      <app-deed-list />
    } @else if (view.storyArea() === 'rewrite') {
      <app-rewrite />
    } @else if (view.storyArea() === 'index') {
      <app-folio-index />
    } @else if (view.storyArea() === 'studies') {
      <app-study-cards />
    } @else {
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
        <summary>Your lifetime totals</summary>
        <app-totals-list />
      </details>
    }
  `,
})
export class Story {
  private readonly story = inject(StoryService);
  protected readonly view = inject(ViewState);
  private readonly prestige = inject(PrestigeService);
  /** A dot marks the areas that have something new. */
  protected readonly areas = computed<{ id: StoryArea; name: string }[]>(() => [
    { id: 'chapters', name: this.story.hasNew() ? 'Chapters •' : 'Chapters' },
    { id: 'deeds', name: this.prestige.hasNewDeeds() ? 'Deeds •' : 'Deeds' },
    { id: 'rewrite', name: 'Rewrite' },
    { id: 'index', name: 'Index' },
    { id: 'studies', name: 'Studies' },
  ]);
  protected readonly prologue = PROLOGUE;

  /** The finished chapters, newest first. */
  protected readonly chapters = computed(() =>
    CHAPTERS.slice(0, this.story.finished())
      .map((chapter, index) => ({ ...chapter, number: index + 1 }))
      .reverse(),
  );

  constructor() {
    // An effect runs again whenever a signal that it reads changes. While the chapters are open, the
    // player sees a new chapter as soon as it is finished, so it counts as read.
    effect(() => {
      if (this.view.storyArea() === 'chapters') this.story.read.set(this.story.finished());
    });
  }
}
