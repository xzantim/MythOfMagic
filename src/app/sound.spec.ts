import { TestBed } from '@angular/core/testing';
import { CelebrationService } from './celebration.service';
import { DreamService, Fight } from './dream.service';
import { DREAMS, WARNING_SECONDS } from './dreams.data';
import { FeedbackService } from './feedback.service';
import { Notices } from './notices';
import { Settings } from './settings';
import { SoundPlayer, soundsOfFight } from './sound-player';
import { DREAM_MUSIC, PIECES, THEME, WAKING_MUSIC } from './music.data';
import { notesOf, secondsOf } from './music-player';
import {
  RATE,
  loudnessOf,
  makeGusts,
  makeHeld,
  makeLoop,
  makeSound,
  randomFrom,
} from './sound-maker';
import { SoundId, SoundService } from './sound.service';
import { NEWS, PLACES, SOUNDS, pitchOf } from './sounds.data';
import { MORNING } from './test-time';
import { CIRCLES } from './waking.data';
import { WakingService } from './waking.service';
import { TutorialService } from './tutorial.service';
import { VIEW_KEY, ViewState } from './view-state';

/** Stands in for the browser's sound, which the tests don't have. It counts what gets started. */
class FakeContext {
  static made: FakeContext[] = [];
  state = 'suspended';
  currentTime = 0;
  sampleRate = 100;
  destination = this.node();
  /** How long each thing is that has been started, in seconds. */
  started: number[] = [];
  volumes: ReturnType<FakeContext['node']>[] = [];
  constructor() {
    FakeContext.made.push(this);
  }
  private param() {
    const param = {
      value: 0,
      setTargetAtTime: (value: number) => (param.value = value),
      setValueAtTime: () => undefined,
      cancelScheduledValues: () => undefined,
      linearRampToValueAtTime: () => undefined,
    };
    return param;
  }
  private node() {
    const node = {
      buffer: null as { duration: number } | null,
      gain: this.param(),
      frequency: this.param(),
      playbackRate: this.param(),
      pan: this.param(),
      Q: this.param(),
      threshold: this.param(),
      knee: this.param(),
      ratio: this.param(),
      attack: this.param(),
      release: this.param(),
      connect: (next: unknown) => next,
      start: () => this.started.push(node.buffer!.duration),
      stop: () => undefined,
    };
    return node;
  }
  createGain() {
    const node = this.node();
    this.volumes.push(node);
    return node;
  }
  createBiquadFilter = () => this.node();
  createBufferSource = () => this.node();
  createDynamicsCompressor = () => this.node();
  createStereoPanner = () => this.node();
  createConvolver = () => this.node();
  createBuffer = (_: number, length: number, rate: number) => ({
    duration: length / rate,
    getChannelData: () => new Float32Array(length),
  });
  resume = async () => void (this.state = 'running');
  suspend = async () => void (this.state = 'suspended');
  close = async () => void (this.state = 'closed');
}

describe('Sound', () => {
  let view: ViewState;
  const tap = () => document.body.click();

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    FakeContext.made = [];
    vi.stubGlobal('AudioContext', FakeContext);
    TestBed.configureTestingModule({ imports: [Notices, Settings, SoundPlayer] });
    view = TestBed.inject(ViewState);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const player = () => {
    const fixture = TestBed.createComponent(SoundPlayer);
    fixture.detectChanges();
    return fixture;
  };

  it('should stay silent until the player says yes', () => {
    player();
    tap();
    expect(FakeContext.made).toHaveLength(0);
  });

  it('should ask once, but not during the tutorial', async () => {
    TestBed.inject(TutorialService).start();
    const fixture = TestBed.createComponent(Notices);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(page.textContent).not.toContain('sounds');
    view.tutorial.set('off');
    fixture.detectChanges();
    expect(page.textContent).toContain('Would you like to hear them?');
    page.querySelectorAll('button')[1].click();
    fixture.detectChanges();
    expect(view.sound()).toBe('off');
    expect(page.textContent!.trim()).toBe('');
  });

  /** Lets time go by, for the timers and for the sound. */
  const wait = async (seconds: number) => {
    for (let left = seconds; left > 0; left -= 0.2) {
      FakeContext.made[0].currentTime += 0.2;
      await vi.advanceTimersByTimeAsync(200);
    }
  };
  /** Lets the sounds arrive that the workshop has made. No time goes by. */
  const arrive = () => vi.advanceTimersByTimeAsync(0);

  it('should start with a tap, change with the tab and stop when it is turned off', async () => {
    view.sound.set('quiet');
    const fixture = player();
    expect(FakeContext.made).toHaveLength(0);
    tap();
    const [context] = FakeContext.made;
    expect(context.state).toBe('running');
    await arrive();
    const started = context.started.length;
    expect(started).toBeGreaterThan(0); // the hearth of the Story tab
    view.activeTab.set('Buildings');
    fixture.detectChanges();
    await arrive();
    expect(context.started.length).toBeGreaterThan(started);

    const [volume] = context.volumes;
    view.sound.set('loud');
    fixture.detectChanges();
    const loud = volume.gain.value;
    view.sound.set('medium');
    fixture.detectChanges();
    expect(volume.gain.value).toBeLessThan(loud);
    view.sound.set('off');
    fixture.detectChanges();
    expect(volume.gain.value).toBe(0);
    const count = context.started.length;
    TestBed.inject(SoundService).play('wisp');
    await wait(20);
    expect(context.started).toHaveLength(count);
  });

  it('should be silent while the page is hidden', async () => {
    view.sound.set('quiet');
    player();
    tap();
    const [context] = FakeContext.made;
    await wait(1); // for the embers of the hearth
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(context.state).toBe('suspended');
    const started = context.started.length;
    TestBed.inject(SoundService).play('wisp');
    await vi.advanceTimersByTimeAsync(20_000);
    expect(context.started).toHaveLength(started);
    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(context.state).toBe('running');
  });

  it('should have a volume for each part', async () => {
    view.sound.set('quiet');
    view.background.set('off');
    view.music.set('off');
    const fixture = player();
    tap();
    const [context] = FakeContext.made;
    await wait(20);
    expect(context.started).toHaveLength(0);
    const sounds = TestBed.inject(SoundService);
    sounds.play('good');
    await arrive();
    expect(context.started).toHaveLength(1);
    sounds.play('good'); // straight after the first
    await arrive();
    expect(context.started).toHaveLength(1);
    await wait(1);
    sounds.play('good');
    await arrive();
    expect(context.started).toHaveLength(2);

    view.shortSounds.set('off');
    fixture.detectChanges();
    sounds.play('wisp');
    await arrive();
    expect(context.started).toHaveLength(2);
    view.music.set('medium');
    fixture.detectChanges();
    await wait(20);
    expect(context.started.length).toBeGreaterThan(10);
  });

  it('should play a piece, and then be quiet for a while', async () => {
    view.sound.set('quiet');
    view.background.set('off');
    player();
    tap();
    const [context] = FakeContext.made;
    await wait(110); // the longest piece takes 75 seconds
    const { length } = context.started;
    expect(length).toBeGreaterThan(30);
    let quiet = 0;
    for (let seconds = 0; seconds < 170; seconds++) {
      const before = context.started.length;
      await wait(1);
      if (context.started.length === before) quiet++;
    }
    expect(quiet).toBeGreaterThan(20);
    expect(context.started.length).toBeGreaterThan(length);
  });

  it('should make a small sound for a button that has none of its own', async () => {
    view.sound.set('quiet');
    view.background.set('off');
    view.music.set('off');
    player();
    tap();
    const [context] = FakeContext.made;
    await arrive();
    expect(context.started).toHaveLength(0); // the page isn't a button
    const button = document.body.appendChild(document.createElement('button'));
    button.click();
    await arrive();
    expect(context.started).toHaveLength(1);

    context.currentTime = 1;
    const sounds = TestBed.inject(SoundService);
    button.addEventListener('click', () => sounds.play('wisp'));
    button.click();
    await arrive();
    button.remove();
    expect(context.started).toHaveLength(2);
    expect(context.started[1]).toBeGreaterThan(1); // a wisp rings for longer than a tap
  });

  it('should play one sound for news that comes together, and the theme for a circle', async () => {
    view.sound.set('quiet');
    view.background.set('off');
    view.music.set('off');
    player();
    tap();
    const [context] = FakeContext.made;
    const sounds = TestBed.inject(SoundService);
    sounds.news('level.mining', false);
    sounds.news('chapter', true);
    sounds.news('deed.dig', false);
    await arrive();
    expect(context.started).toHaveLength(1);
    expect(context.started[0]).toBeGreaterThan(3); // the chapter

    context.currentTime = 10;
    TestBed.inject(WakingService).drawn.set(4);
    sounds.news('circle', true);
    await arrive();
    expect(context.started).toHaveLength(1 + 1 + 4);
  });

  it('should let go of everything when it leaves the page', async () => {
    view.sound.set('quiet');
    const fixture = player();
    tap();
    await arrive();
    fixture.destroy();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(FakeContext.made[0].state).toBe('closed');
    expect(TestBed.inject(SoundService).listener).toBeNull();
  });

  it('should play for good news, a circle and something bought', () => {
    const heard: string[] = [];
    TestBed.inject(SoundService).listener = {
      play: (id) => heard.push(id),
      news: (key) => heard.push(key),
    };
    const celebrations = TestBed.inject(CelebrationService);
    celebrations.celebrate('level.mining', 'Mining level 2');
    celebrations.celebrate('chapter', 'A chapter', '', true);
    celebrations.celebrate('rewrite', 'You rewrite the myth', '', true);
    view.celebrations.set('off');
    celebrations.celebrate('level.mining', 'Mining level 3');
    celebrations.celebrate('circle', 'Circle of the Hearth', '', true);
    expect(heard).toEqual(['level.mining', 'chapter', 'rewrite', 'circle']);

    // One tap that buys three things makes one sound, also without the effects.
    heard.length = 0;
    view.effects.set('off');
    const feedback = TestBed.inject(FeedbackService);
    const button = document.body.appendChild(document.createElement('button'));
    button.addEventListener('click', () => [1, 2, 3].forEach(() => feedback.gained('A garden')));
    button.click();
    feedback.gained('A garden'); // by the apprentice, not by a tap
    button.remove();
    expect(heard).toEqual(['buy']);
  });

  it('should tell what happens in a fight', () => {
    const dreams = TestBed.inject(DreamService);
    dreams.wins.set(Object.fromEntries(DREAMS.map(({ id }) => [id, 1])));
    const fight: Fight = {
      dream: DREAMS[0],
      ratio: 1,
      potion: null,
      helped: [],
      strength: 1,
      courage: 1,
      blow: WARNING_SECONDS + 0.1,
      shield: 0,
      open: 0,
      rest: 0,
      outcome: null,
      learned: null,
    };
    const coming = { ...fight, blow: WARNING_SECONDS - 0.1 };
    expect(soundsOfFight(null, fight)).toEqual([]);
    expect(soundsOfFight(fight, coming)).toEqual(['warning']);
    expect(soundsOfFight(coming, { ...coming, rest: 1 })).toEqual(['cast']);
    expect(soundsOfFight(coming, { ...coming, blow: 9 })).toEqual(['blow']);
    expect(soundsOfFight(coming, { ...coming, blow: 9, open: 3 })).toEqual(['block']);
    expect(soundsOfFight(coming, { ...coming, outcome: 'lost' })).toEqual(['lost']);
    expect(soundsOfFight({ ...coming, outcome: 'lost' }, null)).toEqual([]);
    expect(soundsOfFight(coming, null)).toEqual([]);
  });

  it('should have a volume setting', () => {
    const fixture = TestBed.createComponent(Settings);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const choose = (name: string) => {
      [...page.querySelectorAll('button')].find((b) => b.textContent!.trim() === name)!.click();
      fixture.detectChanges();
    };
    expect(page.textContent).not.toContain('Try it');
    choose('Medium');
    expect(view.sound()).toBe('medium');
    const play = vi.fn();
    TestBed.inject(SoundService).listener = { play, news: vi.fn() };
    choose('Try it');
    expect(play).toHaveBeenCalledWith('wisp');
    const music = page.querySelector('[aria-label="Music"]')!;
    [...music.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Off')!.click();
    expect(view.music()).toBe('off');
    expect(view.sound()).toBe('medium');
  });

  it('should keep the wind and rain of a player who had them on or off before', () => {
    for (const [before, after] of [
      ['on', 'medium'],
      ['off', 'off'],
    ]) {
      localStorage.setItem(VIEW_KEY, JSON.stringify({ background: before }));
      TestBed.resetTestingModule();
      expect(TestBed.inject(ViewState).background()).toBe(after);
    }
  });

  /** What anyone would notice: a sound that is cut off, that clicks, or that isn't there. */
  const expectClean = (sound: Float32Array, loud: number, name: string) => {
    const highest = sound.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
    expect(highest, name).toBeLessThan(0.96); // also false if something isn't a number
    expect(Math.abs(sound[0]), name).toBeLessThan(0.02 * highest);
    expect(Math.abs(sound.at(-1)!), name).toBeLessThan(0.02 * highest);
    // A sound with a very high point stays softer, but never by more than half.
    expect(loudnessOf(sound), name).toBeGreaterThan(loud * 0.5);
    expect(loudnessOf(sound), name).toBeLessThan(loud * 1.01);
  };

  it('should have short sounds that are as loud as they should be and never click', () => {
    const random = randomFrom(1);
    for (const [id, { layers, loud }] of Object.entries(SOUNDS)) {
      expectClean(makeSound(layers, loud, random), loud, id);
    }
    for (const id of Object.values(NEWS)) expect(SOUNDS[id]).toBeDefined();
  });

  it('should have places that repeat without a seam', () => {
    const random = randomFrom(2);
    for (const [id, { visitors = [], loop }] of Object.entries(PLACES)) {
      for (const { layers, loud } of visitors) {
        expectClean(makeSound(layers, loud, random), loud, id);
      }
      if (!loop) continue;
      const [left, right] = makeLoop(loop, random);
      expect(left).toHaveLength(loop.seconds * RATE);
      // Each part of the loop is about as loud as the next, so nobody hears it start again.
      const quarter = left.length / 4;
      const parts = [0, 1, 2, 3].map((part) =>
        left
          .slice(part * quarter, (part + 1) * quarter)
          .reduce((sum, sample) => sum + sample * sample, 0),
      );
      expect(Math.max(...parts) / Math.min(...parts), id).toBeLessThan(4);
      expect(right).not.toEqual(left);
    }
    const gusts = makeGusts(5, random);
    expect(Math.abs(gusts[0] - gusts.at(-1)!)).toBeLessThan(0.01);
  });

  it('should hold a note without a seam', () => {
    const [left] = makeHeld(220, 'choir', 0.02, randomFrom(3));
    let steepest = 0;
    left.forEach((sample, index) => {
      if (index > 0) steepest = Math.max(steepest, Math.abs(sample - left[index - 1]));
    });
    expect(Math.abs(left[0] - left.at(-1)!)).toBeLessThanOrEqual(steepest);
  });

  it('should have music whose parts fit together', () => {
    expect(pitchOf('A4')).toBeCloseTo(440);
    expect(pitchOf('C4')).toBeCloseTo(261.63, 1);
    expect(THEME).toHaveLength(CIRCLES.length);
    for (const piece of [...PIECES, DREAM_MUSIC, WAKING_MUSIC]) {
      const lengths = piece.parts.map(({ notes }) => {
        let steps = 0;
        for (const word of notes.trim().split(/\s+/)) {
          if (word === '|') {
            expect(steps % piece.bar, `${piece.id}, step ${steps}`).toBe(0);
            continue;
          }
          expect(word).toMatch(/^(\.|[A-G][2-6](\+[A-G][2-6])*)(\*\d+)?$/);
          steps += Number(word.split('*')[1] ?? 1);
        }
        return steps;
      });
      expect(new Set(lengths).size, `${piece.id}: ${lengths}`).toBe(1);

      const notes = notesOf(piece, () => 0);
      expect(notes[0].at).toBe(0);
      expect(secondsOf(notes)).toBeCloseTo(lengths[0] * piece.step);
      // Two notes right beside each other sound wrong if they start together.
      for (const note of notes) {
        const together = notes.filter(({ at }) => at === note.at);
        const steps = together.map(({ name }) => Math.round(12 * Math.log2(pitchOf(name) / 440)));
        const own = Math.round(12 * Math.log2(pitchOf(note.name) / 440));
        expect(steps, `${piece.id} at ${note.at}: ${note.name}`).not.toContain(own + 1);
      }
    }
  });
});
