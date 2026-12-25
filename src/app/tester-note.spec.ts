import { TestBed } from '@angular/core/testing';
import { GameService } from './game.service';
import { pack, unpack } from './pack';
import { PlayTimeService } from './play-time.service';
import { MORNING } from './test-time';
import { NOTES_URL, TesterNoteService } from './tester-note.service';
import { TesterNoteForm } from './tester-note-form';
import { TotalsService } from './totals.service';
import { TUTORIAL, TUTORIAL_PARTS } from './tutorial.data';
import { TutorialService } from './tutorial.service';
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

  it('should say how far the tester is', async () => {
    vi.useFakeTimers({ now: MORNING, toFake: ['Date', 'setInterval', 'clearInterval'] });
    try {
      const note = TestBed.inject(TesterNoteService);
      const game = TestBed.inject(GameService);
      const view = TestBed.inject(ViewState);
      const tutorial = TestBed.inject(TutorialService);
      const fact = (name: string) => note.about().find((each) => each.name === name)?.value;
      expect(fact('Time played')).toBe('less than a minute since 10 March 2027');
      expect(fact('Chapter')).toBe('1, 0% done');
      expect(fact('Tutorial')).toBe('Not started');

      tutorial.start();
      tutorial.next();
      expect(fact('Tutorial')).toBe('Now at part 1, step 2 (waking)');
      tutorial.stop();
      expect(fact('Tutorial')).toBe('Stopped at part 1, step 2 (waking)');
      tutorial.offer();
      tutorial.stop();
      expect(fact('Tutorial')).toBe('Skipped');
      view.tutorialStep.set(TUTORIAL.at(-1)!.id);
      tutorial.start(TUTORIAL_PARTS.at(-1)!);
      while (tutorial.isOn()) tutorial.next();
      expect(fact('Tutorial')).toBe('Finished');

      TestBed.inject(TotalsService).count('gathered', 50);
      expect(fact('Chapter')).toBe('1, 50% done');
      vi.advanceTimersByTime(125.5 * 60_000);
      expect(fact('Time played')).toBe('2h 5m since 10 March 2027');
      // Time away is not time played.
      game.save();
      vi.setSystemTime(Date.now() + 9 * 3_600_000);
      vi.advanceTimersByTime(1_000);
      expect(fact('Time played')).toBe('2h 5m since 10 March 2027');

      note.text.set('Hello');
      await note.send();
      expect(sent()).toMatchObject({ 'Time played': '2h 5m since 10 March 2027' });
    } finally {
      vi.useRealTimers();
    }
  });

  it('should keep the time played in the save, and know when an older save has none', () => {
    vi.useFakeTimers({ now: MORNING, toFake: ['Date', 'setInterval', 'clearInterval'] });
    try {
      const game = TestBed.inject(GameService);
      const playTime = TestBed.inject(PlayTimeService);
      vi.advanceTimersByTime(3.5 * 60_000);
      const save = JSON.parse(game.backup());
      expect(save.playTime.seconds).toBeCloseTo(210, 0);
      game.reset();
      expect(playTime.text()).toMatch(/^less than a minute since/);
      game.restore(JSON.stringify(save));
      expect(playTime.text()).toBe('3m since 10 March 2027');
      delete save.playTime;
      game.restore(JSON.stringify(save));
      expect(playTime.text()).toBe('less than a minute, and some more before the game kept count');
    } finally {
      vi.useRealTimers();
    }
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
