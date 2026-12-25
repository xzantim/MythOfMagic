import { Component, OnInit, inject, input, signal } from '@angular/core';
import { ViewState } from './view-state';

/**
 * What a screen is for, in a few sentences. It goes right after a heading. The first time that the
 * player comes here it's open. After that it's folded away behind the question mark at the end of
 * the heading, so that it doesn't take room from the game. Usage:
 *
 *   <h2>Titles</h2>
 *   <app-about topic="titles">A title is harder to get than a deed.</app-about>
 *
 * Whatever is between the tags comes out where the template says <ng-content />.
 */
@Component({
  selector: 'app-about',
  styles: `
    :host {
      display: block;
      position: relative;
    }
    /* On the line of the heading above. It's bigger than it looks, for a fingertip. */
    button {
      position: absolute;
      right: 0;
      bottom: calc(100% + 0.25rem);
      display: grid;
      place-items: center;
      width: 44px;
      padding: 0;
      border: none;
      background: none;
      box-shadow: none;
    }
    span {
      display: grid;
      place-items: center;
      width: 1.625rem;
      height: 1.625rem;
      border: 1px solid var(--edge);
      border-radius: 50%;
      background: var(--raised);
      color: var(--muted);
      font-size: 0.875rem;
      font-weight: 600;
    }
    button[aria-expanded='true'] span {
      border-color: var(--accent);
      background: var(--chosen);
      color: var(--text);
    }
    /* A wide line of small text is hard to read. */
    .hint {
      max-width: 44rem;
    }
  `,
  template: `
    <button
      type="button"
      title="What is this?"
      aria-label="What is this?"
      [attr.aria-expanded]="isOpen()"
      (click)="isOpen.set(!isOpen())"
    >
      <span aria-hidden="true">?</span>
    </button>
    <div class="hint" [hidden]="!isOpen()"><ng-content /></div>
  `,
})
export class About implements OnInit {
  private readonly view = inject(ViewState);
  /** A name for the browser to remember that the player has seen this one. */
  readonly topic = input.required<string>();
  protected readonly isOpen = signal(false);

  /** Runs once, as soon as the inputs have their values. */
  ngOnInit(): void {
    this.isOpen.set(!this.view.seen().includes(this.topic()));
    this.view.markSeen(this.topic());
  }
}
