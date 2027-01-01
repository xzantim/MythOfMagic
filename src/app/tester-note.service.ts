import { Injectable, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { pack } from './pack';
import { PlayTimeService } from './play-time.service';
import { StoryService } from './story.service';
import { TutorialService } from './tutorial.service';
import { BUILD, VERSION } from './version';
import { ViewState } from './view-state';

/** Web3Forms turns a note into an email. */
export const NOTES_URL = 'https://api.web3forms.com/submit';
/**
 * Tells Web3Forms whose inbox a note is for. It isn't a secret: it can only be used to send a note.
 * If you run your own copy of the game, get a key of your own at https://web3forms.com.
 */
export const NOTES_KEY = 'c74f90c7-2eff-4d24-8188-35cd9b49153a';
/** Without an answer after this long, there's probably no connection. */
const PATIENCE_MS = 20_000;

export type NoteState = 'writing' | 'sending' | 'sent' | 'failed';

/**
 * Sends a tester's note to whoever makes the game. What the tester has written stays here while the
 * form is closed, so they can look something up in the game and then go on.
 */
@Injectable({ providedIn: 'root' })
export class TesterNoteService {
  private readonly game = inject(GameService);
  private readonly view = inject(ViewState);
  private readonly playTime = inject(PlayTimeService);
  private readonly story = inject(StoryService);
  private readonly tutorial = inject(TutorialService);

  readonly text = signal('');
  /** The tester's own address, if they would like an answer. */
  readonly email = signal('');
  /** Whether the save may come along. Off until the tester says yes, and off again for the next note. */
  readonly withSave = signal(false);
  readonly state = signal<NoteState>('writing');

  /**
   * What the note says about the game, how far the player is, and the device. The form shows it
   * before it's sent.
   */
  about(): { name: string; value: string }[] {
    return [
      { name: 'Time played', value: this.playTime.text() },
      { name: 'Chapter', value: this.chapter() },
      { name: 'Tutorial', value: this.tutorial.progress() },
      { name: 'Version', value: BUILD ? `${VERSION} (${BUILD})` : VERSION },
      { name: 'Screen', value: this.view.activeTab() },
      { name: 'Window', value: `${window.innerWidth} × ${window.innerHeight}` },
      { name: 'Browser', value: navigator.userAgent },
    ];
  }

  async send(): Promise<void> {
    const text = this.text().trim();
    if (!text || this.state() === 'sending') return;
    this.state.set('sending');
    const isSent = await this.post(text);
    this.state.set(isSent ? 'sent' : 'failed');
    if (!isSent) return; // the note stays, to try again
    this.text.set('');
    this.withSave.set(false);
  }

  /** Puts the note on the clipboard, to send it in some other way. Returns whether that worked. */
  async copy(): Promise<boolean> {
    const about = this.about().map(({ name, value }) => `${name}: ${value}`);
    try {
      await navigator.clipboard.writeText([this.text().trim(), '', ...about].join('\n'));
      return true;
    } catch {
      return false;
    }
  }

  /** The chapter that the player is working towards, as the Progress panel shows it. */
  private chapter(): string {
    const next = this.story.next();
    if (!next) return 'All of them are written';
    if (next.waitsFor) return `${next.number}, waits for seal ${next.waitsFor}`;
    return `${next.number}, ${Math.floor((100 * next.have) / next.goal.amount)}% done`;
  }

  /** Returns whether the note has arrived. */
  private async post(text: string): Promise<boolean> {
    try {
      const email = this.email().trim();
      const note = {
        access_key: NOTES_KEY,
        subject: `Myth of Magic: ${text.replace(/\s+/g, ' ').slice(0, 60)}`,
        from_name: 'Myth of Magic',
        message: text,
        // Web3Forms uses this one for the Reply button.
        ...(email && { email }),
        ...Object.fromEntries(this.about().map(({ name, value }) => [name, value])),
        ...(this.withSave() && { Save: await pack(this.game.backup()) }),
      };
      const answer = await fetch(NOTES_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(note),
        signal: AbortSignal.timeout(PATIENCE_MS),
      });
      return answer.ok && (await answer.json()).success === true;
    } catch {
      return false;
    }
  }
}
