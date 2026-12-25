import { DatePipe } from '@angular/common';
import { Component, ElementRef, afterRenderEffect, inject, signal } from '@angular/core';
import { RELEASES } from './releases.data';
import { Switch } from './switch';
import { BUILD, VERSION } from './version';
import { ViewState } from './view-state';

/** The version of the game, what's new in it, and who made it. It's the last part of Settings. */
@Component({
  imports: [DatePipe, Switch],
  selector: 'app-about-game',
  styles: `
    :host {
      display: block;
      /* The tabs stay at the top of the screen, and mustn't lie over the heading. */
      scroll-margin-top: 8rem;
    }
    /* Here only the part below the tabs scrolls. */
    @media (min-width: 901px) {
      :host {
        scroll-margin-top: 2rem;
      }
    }
    p,
    ul {
      margin: 0 0 0.75rem;
    }
    ul {
      display: grid;
      gap: 0.375rem;
      padding-left: 1.25rem;
    }
    li::marker {
      color: var(--accent);
    }
    h3 {
      margin: 0 0 0.25rem;
    }
    summary {
      padding: 0.75rem 0;
      cursor: pointer;
    }
    .version {
      color: var(--muted);
    }
    a {
      color: var(--accent);
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1.25rem;
      margin-bottom: -0.75rem;
    }
    /* High enough for a fingertip. */
    .links a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
    }
    .open > :last-child {
      margin-bottom: 0;
    }
  `,
  template: `
    <h2>About the game</h2>
    <p class="version">Version {{ version }}{{ build && ', build ' + build }}</p>
    <app-switch label="About the game" [options]="pages" [(value)]="page" />
    <div class="open">
      @if (page() === 'news') {
        @for (release of releases; track release.version) {
          <details [open]="$first">
            <summary>
              <strong>Version {{ release.version }}</strong>
              <span class="version">, {{ release.date | date: 'd MMMM y' }}</span>
            </summary>
            <p>{{ release.about }}</p>
            <ul>
              @for (change of release.changes; track change) {
                <li>{{ change }}</li>
              }
            </ul>
          </details>
        }
      } @else {
        <p>
          Myth of Magic is made by xzantim, with help from Claude, an AI model by Anthropic, on the
          code, text, pictures, sounds and music.
        </p>
        <p>Thank you to everyone who tests the game and says what’s wrong with it.</p>
        <h3>Fonts</h3>
        <p>
          Alegreya is by the Alegreya Project Authors, and Almendra is by Ana Sanfelippo. Both are
          under the SIL Open Font License.
        </p>
        <h3>Software</h3>
        <p>The game runs on Angular, RxJS and tslib.</p>
        <h3>Licence</h3>
        <p>
          Copyright © 2026 xzantim. The game is under the MIT licence, so you may use, change and
          share it as long as you keep the copyright line and the licence with it.
        </p>
        <p class="links">
          <a href="https://github.com/xzantim/MythOfMagic" target="_blank" rel="noopener"
            >The code on GitHub</a
          >
          <!-- The full address, because only the published game has this file. -->
          <a
            href="https://xzantim.github.io/MythOfMagic/3rdpartylicenses.txt"
            target="_blank"
            rel="noopener"
            >All licences</a
          >
        </p>
      }
    </div>
  `,
})
export class AboutGame {
  private readonly view = inject(ViewState);
  protected readonly version = VERSION;
  protected readonly build = BUILD;
  protected readonly releases = RELEASES;
  protected readonly page = signal<'news' | 'credits'>('news');
  protected readonly pages: { id: 'news' | 'credits'; name: string }[] = [
    { id: 'news', name: 'What’s new' },
    { id: 'credits', name: 'Credits' },
  ];
  constructor() {
    const element: HTMLElement = inject(ElementRef).nativeElement;
    // The line about a new version sends the player here, and this is at the bottom of a long page.
    // It waits until this is on the page, because before that there's nowhere to go.
    afterRenderEffect(() => {
      if (!this.view.wantsNews()) return;
      this.view.wantsNews.set(false);
      this.page.set('news');
      element.scrollIntoView?.({ block: 'start' });
    });
  }
}
