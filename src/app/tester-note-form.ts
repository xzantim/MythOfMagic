import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { TesterNoteService } from './tester-note.service';
import { ViewState } from './view-state';

/** The form where a tester writes a note, in a dialog over whichever screen they're on. */
@Component({
  selector: 'app-tester-note-form',
  styles: `
    dialog {
      box-sizing: border-box;
      width: min(32rem, 100vw - 1.5rem);
      padding: 1.5rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#f4bd5814, transparent 8rem), var(--surface);
      box-shadow: 0 12px 48px #000000cc;
      color: var(--text);
    }
    dialog::backdrop {
      background: #060c12cc;
    }
    form,
    .thanks {
      display: grid;
      gap: 1rem;
    }
    h2,
    p,
    dl,
    dd {
      margin: 0;
    }
    .field {
      display: grid;
      gap: 0.375rem;
    }
    textarea,
    .field input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--raised);
      color: inherit;
      font: inherit;
      /* An iPhone zooms in on anything smaller. */
      font-size: 1rem;
    }
    textarea {
      min-height: 8rem;
      resize: vertical;
    }
    .choice {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      min-height: 44px;
      cursor: pointer;
    }
    .choice input {
      flex: none;
      width: 1.375rem;
      height: 1.375rem;
      margin: 0;
      accent-color: var(--accent);
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    dl {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.25rem 1rem;
      margin-bottom: 0.75rem;
      font-size: 0.875rem;
    }
    dt {
      color: var(--muted);
    }
    dd {
      overflow-wrap: anywhere;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: end;
    }
    p:empty {
      display: none;
    }
  `,
  template: `
    <dialog #dialog aria-labelledby="note-title" (close)="view.noteOpen.set(false)">
      @if (note.state() === 'sent') {
        <div class="thanks">
          <h2 id="note-title">Thank you</h2>
          <p role="status">Your note is on its way.</p>
          <div class="buttons">
            <button type="button" (click)="note.state.set('writing')">Write another</button>
            <button type="button" class="special" (click)="view.noteOpen.set(false)">Close</button>
          </div>
        </div>
      } @else {
        <form (submit)="send($event)">
          <h2 id="note-title">Send feedback</h2>
          <label class="field">
            What went wrong, or what could be better?
            <textarea
              #text
              required
              maxlength="4000"
              [value]="note.text()"
              (input)="note.text.set(text.value)"
            ></textarea>
          </label>
          <label class="field">
            Your email address, only if you’d like an answer
            <input
              #email
              type="email"
              autocomplete="email"
              [value]="note.email()"
              (input)="note.email.set(email.value)"
            />
          </label>
          <label class="choice">
            <input
              #save
              type="checkbox"
              [checked]="note.withSave()"
              (change)="note.withSave.set(save.checked)"
            />
            <span>Add a copy of my save, which helps to find out what happened</span>
          </label>
          <details>
            <summary>What else is in the note</summary>
            <dl>
              @for (fact of note.about(); track fact.name) {
                <dt>{{ fact.name }}</dt>
                <dd>{{ fact.value }}</dd>
              }
            </dl>
          </details>
          <p class="hint">
            Your note goes to the maker of the game by email, through a service called Web3Forms.
          </p>
          @if (note.state() === 'failed') {
            <p #problem class="risky" role="alert">
              Your note couldn’t be sent. Check your connection and try again, or copy the note and
              send it yourself.
            </p>
          }
          <p role="status">{{ copyMessage() }}</p>
          <div class="buttons">
            <button type="button" (click)="view.noteOpen.set(false)">Not now</button>
            @if (note.state() === 'failed') {
              <button type="button" (click)="copy()">Copy the note</button>
            }
            <button
              type="submit"
              class="special"
              [disabled]="!note.text().trim() || note.state() === 'sending'"
            >
              {{ note.state() === 'sending' ? 'Sending…' : 'Send' }}
            </button>
          </div>
        </form>
      }
    </dialog>
  `,
})
export class TesterNoteForm {
  protected readonly note = inject(TesterNoteService);
  protected readonly view = inject(ViewState);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  /** Only there after a note couldn't be sent. */
  private readonly problem = viewChild<ElementRef<HTMLElement>>('problem');
  protected readonly copyMessage = signal('');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      const isOpen = this.view.noteOpen();
      // The tests run without a real browser, which has no dialogs.
      if (isOpen && !dialog.open) dialog.showModal?.();
      if (!isOpen && dialog.open) dialog.close();
      if (isOpen) return;
      // The next time starts with an empty form, unless there's a note that still has to go.
      this.copyMessage.set('');
      if (this.note.state() === 'sent') this.note.state.set('writing');
    });
    // On a small screen the bad news could be below the edge.
    effect(() => this.problem()?.nativeElement.scrollIntoView?.({ block: 'center' }));
  }

  /** The browser has checked the email address by now. It would load the page again after this. */
  protected send(event: Event): void {
    event.preventDefault();
    this.copyMessage.set('');
    void this.note.send();
  }

  protected async copy(): Promise<void> {
    this.copyMessage.set(
      (await this.note.copy())
        ? 'Copied. You can paste it into a message.'
        : 'Your browser doesn’t allow that. Select the text and copy it by hand.',
    );
  }
}
