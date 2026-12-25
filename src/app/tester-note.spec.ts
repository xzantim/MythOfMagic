import { TestBed } from '@angular/core/testing';
import { GameService } from './game.service';
import { pack, unpack } from './pack';
import { NOTES_URL, TesterNoteService } from './tester-note.service';
import { TesterNoteForm } from './tester-note-form';
import { VERSION } from './version';
import { ViewState } from './view-state';

describe('Feedback from testers', () => {
  // No test may send a real note.
  const post = vi.fn<typeof fetch>();
  const answer = (success: boolean) =>
    post.mockImplementation(async () => new Response(JSON.stringify({ success })));
  const sent = () => JSON.parse(String(post.mock.calls.at(-1)![1]!.body));

  beforeEach(() => {
    localStorage.clear();
    post.mockReset();
    vi.stubGlobal('fetch', post);
    answer(true);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('should send the note with the version and the screen, but without the save', async () => {
    const note = TestBed.inject(TesterNoteService);
    TestBed.inject(ViewState).activeTab.set('Gather');
    note.text.set('  The herbs\nare gone  ');
    await note.send();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toBe(NOTES_URL);
    expect(sent()).toMatchObject({
      subject: 'Myth of Magic: The herbs are gone',
      message: 'The herbs\nare gone',
      Screen: 'Gather',
    });
    expect(sent().Version).toContain(VERSION);
    expect(sent()).not.toHaveProperty('Save');
    expect(sent()).not.toHaveProperty('email');
    expect(note.state()).toBe('sent');
    expect(note.text()).toBe('');
  });

  it('should add the save after a yes, for one note only', async () => {
    const note = TestBed.inject(TesterNoteService);
    const game = TestBed.inject(GameService);
    game.amounts.update((amounts) => ({ ...amounts, mana: 77 }));
    note.text.set('Look at my mana');
    note.withSave.set(true);
    await note.send();
    const save = await unpack(sent().Save);
    expect(JSON.parse(save).amounts.mana).toBe(77);
    game.amounts.update((amounts) => ({ ...amounts, mana: 0 }));
    expect(game.restore(save)).toBe(true);
    expect(game.amounts().mana).toBeGreaterThanOrEqual(77);
    expect(note.withSave()).toBe(false);
  });

  it('should keep the note if it can’t be sent', async () => {
    const note = TestBed.inject(TesterNoteService);
    note.text.set('Hello');
    note.withSave.set(true);
    for (const fail of [
      () => answer(false),
      () => post.mockRejectedValue(new TypeError('No connection')),
      () => post.mockImplementation(async () => new Response('Too many', { status: 429 })),
    ]) {
      fail();
      await note.send();
      expect(note.state()).toBe('failed');
      expect(note.text()).toBe('Hello');
      expect(note.withSave()).toBe(true);
    }
    answer(true);
    await note.send();
    expect(note.state()).toBe('sent');
  });

  it('should not send an empty note, or the same one twice', async () => {
    const note = TestBed.inject(TesterNoteService);
    note.text.set('   ');
    await note.send();
    expect(post).not.toHaveBeenCalled();
    note.text.set('Hello');
    await Promise.all([note.send(), note.send()]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('should leave the box for the save empty, and thank the tester', async () => {
    const view = TestBed.inject(ViewState);
    view.noteOpen.set(true);
    const fixture = TestBed.createComponent(TesterNoteForm);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector<HTMLInputElement>('input[type=checkbox]')!.checked).toBe(false);
    const send = page.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(send.disabled).toBe(true);
    const text = page.querySelector('textarea')!;
    text.value = 'Hello';
    text.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(page.textContent).toContain('Thank you'));
    view.noteOpen.set(false);
    await fixture.whenStable();
    expect(TestBed.inject(TesterNoteService).state()).toBe('writing');
  });

  it('should pack a text, and read it back even with line breaks in it', async () => {
    const text = JSON.stringify({ name: 'Sæwynn’s bœk', list: Array(500).fill('herb') });
    const packed = await pack(text);
    expect(packed.length).toBeLessThan(text.length / 5);
    expect(await unpack(packed.replace(/(.{20})/g, '$1\r\n'))).toBe(text);
    expect(await unpack(text)).toBe(text);
    expect(await unpack(packed.slice(0, 40))).toBe(packed.slice(0, 40));
  });
});
