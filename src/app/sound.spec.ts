import { TestBed } from '@angular/core/testing';
import { CelebrationService } from './celebration.service';
import { DreamService, Fight } from './dream.service';
import { DREAMS, WARNING_SECONDS } from './dreams.data';
import { FeedbackService } from './feedback.service';
import { Notices } from './notices';
import { Settings } from './settings';
import { SoundPlayer, soundsOfFight } from './sound-player';
import { DREAM_MUSIC, PIECES, Piece, THEME, WAKING_MUSIC } from './music.data';
import { notesOf, secondsOf } from './music-player';
import { loudnessOf, makeHeld, makeSound, randomFrom } from './sound-maker';
import { SoundId, SoundService } from './sound.service';
import { NEWS, SOUNDS, pitchOf } from './sounds.data';
import { MORNING } from './test-time';
import { CIRCLES } from './waking.data';
import { WakingService } from './waking.service';
import { TutorialService } from './tutorial.service';
import { ViewState } from './view-state';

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

  it('should start with a tap, change its volume and stop when it is turned off', async () => {
    view.sound.set('quiet');
    const fixture = player();
    expect(FakeContext.made).toHaveLength(0);
    tap();
    const [context] = FakeContext.made;
    expect(context.state).toBe('running');
    await wait(20);
    expect(context.started.length).toBeGreaterThan(0); // the first piece of music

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
    await wait(20); // for the music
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

  it('should play pieces with a short rest between them', async () => {
    view.sound.set('quiet');
    player();
    tap();
    const [context] = FakeContext.made;
    await wait(2);
    expect(context.started.length).toBeGreaterThan(0); // the first piece comes at once
    // The slowest piece has a note every 5 seconds, so 6 without one are a rest.
    let quiet = 0;
    let longest = 0;
    let rests = 0;
    for (let seconds = 0; seconds < 400; seconds++) {
      const before = context.started.length;
      await wait(1);
      quiet = context.started.length === before ? quiet + 1 : 0;
      if (quiet === 6) rests++;
      longest = Math.max(longest, quiet);
    }
    expect(rests).toBeGreaterThanOrEqual(3);
    // The longest pause, and the last note before it, which can be a long one.
    expect(longest).toBeLessThan(14 + 10);
  });

  it('should play a stretch of a piece twice, with everything after it later', () => {
    const piece: Piece = {
      id: 'short',
      step: 0.5,
      bar: 2,
      loud: 1,
      suits: [],
      again: [2, 2],
      parts: [{ by: ['harp'], loud: 1, notes: 'C4 D4 | E4 F4 | G4*2' }],
    };
    const heard = notesOf(piece).map(({ name, at }) => `${name} ${at}`);
    expect(heard).toEqual(['C4 0', 'D4 0.5', 'E4 1', 'F4 1.5', 'E4 2', 'F4 2.5', 'G4 3']);
  });

  it('should make a small sound for a button that has none of its own', async () => {
    view.sound.set('quiet');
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
      const [first, last] = piece.again ?? [1, 0];
      const edges = [(first - 1) * piece.bar, last * piece.bar];
      const lengths = piece.parts.map(({ notes }) => {
        let steps = 0;
        for (const word of notes.trim().split(/\s+/)) {
          if (word === '|') {
            expect(steps % piece.bar, `${piece.id}, step ${steps}`).toBe(0);
            continue;
          }
          expect(word).toMatch(/^(\.|[A-G][2-6](\+[A-G][2-6])*)(\*\d+)?$/);
          const start = steps;
          steps += Number(word.split('*')[1] ?? 1);
          // What comes twice has to start and end between two notes.
          for (const edge of edges) {
            expect(start < edge && steps > edge, `${piece.id}, step ${start}`).toBe(false);
          }
        }
        return steps;
      });
      expect(new Set(lengths).size, `${piece.id}: ${lengths}`).toBe(1);

      const notes = notesOf(piece, () => 0);
      expect(notes[0].at).toBe(0);
      expect(secondsOf(notes)).toBeCloseTo((lengths[0] + edges[1] - edges[0]) * piece.step);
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
