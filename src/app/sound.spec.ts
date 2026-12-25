import { TestBed } from '@angular/core/testing';
import { CelebrationService } from './celebration.service';
import { DreamService, Fight } from './dream.service';
import { DREAMS, WARNING_SECONDS } from './dreams.data';
import { FeedbackService } from './feedback.service';
import { Notices } from './notices';
import { Settings } from './settings';
import { SoundPlayer, soundsOfFight } from './sound-player';
import { SoundId, SoundService } from './sound.service';
import { BACKGROUNDS, SOUNDS } from './sounds.data';
import { MORNING } from './test-time';
import { TutorialService } from './tutorial.service';
import { ViewState } from './view-state';

/** Stands in for the browser's sound, which the tests don't have. It counts what gets started. */
class FakeContext {
  static made: FakeContext[] = [];
  state = 'suspended';
  currentTime = 0;
  sampleRate = 100;
  destination = this.node();
  started = 0;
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
      exponentialRampToValueAtTime: (value: number) => expect(value).toBeGreaterThan(0),
    };
    return param;
  }
  private node() {
    return {
      gain: this.param(),
      frequency: this.param(),
      Q: this.param(),
      connect: (next: unknown) => next,
      start: () => this.started++,
      stop: () => undefined,
    };
  }
  createGain() {
    const node = this.node();
    this.volumes.push(node);
    return node;
  }
  createOscillator = () => this.node();
  createBiquadFilter = () => this.node();
  createBufferSource = () => this.node();
  createDynamicsCompressor = () => this.node();
  createBuffer = (_: number, length: number) => ({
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

  it('should ask once, but not during the tutorial', () => {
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

  it('should start with a tap, change with the tab and stop when it is turned off', () => {
    view.sound.set('quiet');
    const fixture = player();
    expect(FakeContext.made).toHaveLength(0);
    tap();
    const [context] = FakeContext.made;
    expect(context.state).toBe('running');
    const { started } = context;
    expect(started).toBeGreaterThan(0); // the hearth of the Story tab
    view.activeTab.set('Buildings');
    fixture.detectChanges();
    expect(context.started).toBeGreaterThan(started);

    const [volume] = context.volumes;
    view.sound.set('loud');
    fixture.detectChanges();
    expect(volume.gain.value).toBe(1);
    view.sound.set('off');
    fixture.detectChanges();
    expect(volume.gain.value).toBe(0);
    const count = context.started;
    TestBed.inject(SoundService).play('wisp');
    vi.advanceTimersByTime(20_000);
    expect(context.started).toBe(count);
  });

  it('should be silent while the page is hidden', () => {
    view.sound.set('quiet');
    player();
    tap();
    const [context] = FakeContext.made;
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(context.state).toBe('suspended');
    const { started } = context;
    TestBed.inject(SoundService).play('wisp');
    vi.advanceTimersByTime(20_000);
    expect(context.started).toBe(started);
    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(context.state).toBe('running');
  });

  it('should play without wind and rain if the player likes that better', () => {
    view.sound.set('quiet');
    view.background.set('off');
    player();
    tap();
    const [context] = FakeContext.made;
    expect(context.started).toBe(0);
    const sounds = TestBed.inject(SoundService);
    sounds.play('good');
    const once = context.started;
    expect(once).toBe(SOUNDS.good.length);
    sounds.play('good'); // straight after the first
    expect(context.started).toBe(once);
    context.currentTime = 5;
    sounds.play('good');
    expect(context.started).toBe(2 * once);
  });

  it('should let go of everything when it leaves the page', () => {
    view.sound.set('quiet');
    const fixture = player();
    tap();
    fixture.destroy();
    expect(FakeContext.made[0].state).toBe('closed');
    expect(TestBed.inject(SoundService).listener).toBeNull();
  });

  it('should play for good news, a circle and something bought', () => {
    const heard: SoundId[] = [];
    TestBed.inject(SoundService).listener = (id) => heard.push(id);
    const celebrations = TestBed.inject(CelebrationService);
    celebrations.celebrate('level.mining', 'Mining level 2');
    celebrations.celebrate('chapter', 'A chapter', '', true);
    celebrations.celebrate('rewrite', 'You rewrite the myth', '', true);
    view.celebrations.set('off');
    celebrations.celebrate('level.mining', 'Mining level 3');
    celebrations.celebrate('circle', 'Circle of the Hearth', '', true);
    expect(heard).toEqual(['good', 'best', 'rewrite', 'circle']);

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
    const heard = vi.fn();
    TestBed.inject(SoundService).listener = heard;
    choose('Try it');
    expect(heard).toHaveBeenCalledWith('wisp');
  });

  it('should only have recipes that the browser can play', () => {
    const parts = [
      ...Object.values(SOUNDS).flat(),
      ...Object.values(BACKGROUNDS).flatMap(({ now = [] }) => now.flatMap((each) => each.parts)),
    ];
    for (const { from, to = from, rise = 0.005, lasts, loud } of parts) {
      expect(Math.min(from, to)).toBeGreaterThan(20);
      expect(Math.max(from, to)).toBeLessThan(12_000);
      expect(rise).toBeLessThan(lasts);
      expect(loud).toBeGreaterThan(0);
      expect(loud).toBeLessThanOrEqual(1);
    }
  });
});
