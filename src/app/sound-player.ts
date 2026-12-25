import { Component, DestroyRef, computed, effect, inject, untracked } from '@angular/core';
import { BookService } from './book.service';
import { DreamService, Fight } from './dream.service';
import { WARNING_SECONDS } from './dreams.data';
import { MomentService } from './moment.service';
import { THEME } from './music.data';
import { Mood, MusicPlayer } from './music-player';
import { SoundStudio } from './sound-studio';
import { SoundId, SoundListener, SoundService } from './sound.service';
import { Layer, NEWS, PLACES, Recipe, SOUNDS, pitchOf } from './sounds.data';
import { Loudness, SoundChoice, ViewState } from './view-state';
import { WakingService } from './waking.service';

/** The volume of the whole game, and of each part of it. */
const VOLUMES: Record<SoundChoice, number> = { new: 0, off: 0, quiet: 0.7, medium: 1.4, loud: 2.5 };
const PARTS: Record<Loudness, number> = { off: 0, quiet: 0.5, medium: 1, loud: 1.7 };
/** The same sound doesn't start again within this many seconds, or it would get loud. */
const GAP = 0.05;
/** Good news often comes together. Then you hear the biggest, and nothing else for a moment. */
const NEWS_GAP = 0.9;
/** How much of the music is left while something big sounds, and for how many seconds. */
const MUSIC_BEHIND = 0.35;
const BEHIND_SECONDS = 3.5;
/** A sound that isn't there after this many seconds would come too late. */
const LATE = 0.25;
/** The time between two notes of the theme when a circle closes. */
const THEME_GAP = 0.36;

/**
 * Makes the sounds and the music of the game. The browser works them out while it plays them, so
 * there are no sound files. It shows nothing. It's a component so that the page can load it late with
 * @defer.
 */
@Component({ selector: 'app-sound-player', template: '' })
export class SoundPlayer implements SoundListener {
  private readonly view = inject(ViewState);
  private readonly dreams = inject(DreamService);
  private readonly waking = inject(WakingService);
  private readonly book = inject(BookService);
  private readonly moments = inject(MomentService);
  private readonly sounds = inject(SoundService);

  private readonly isOn = computed(() => VOLUMES[this.view.sound()] > 0);
  /** Which background belongs to what the player is doing. */
  private readonly place = computed(() => {
    if (!this.isOn() || this.view.background() === 'off') return null;
    return PLACES[this.dreams.isFighting() ? 'dream' : this.view.activeTab()];
  });
  private readonly mood = computed((): Mood => {
    if (!this.isOn() || this.view.music() === 'off') return 'none';
    const isEnding = this.waking.sceneOpen() || this.waking.endingOpen() || this.book.sceneOpen();
    if (isEnding) return 'waking';
    return this.dreams.isFighting() ? 'dream' : 'calm';
  });

  private studio: SoundStudio | null = null;
  private music: MusicPlayer | null = null;
  /** The sounds that are worked out already, or on their way. Some have several versions. */
  private readonly made = new Map<string, Promise<AudioBuffer[]>>();
  private readonly lastTimes = new Map<SoundId, number>();
  /** How many sounds there have been, to tell whether a tap has made one. */
  private count = 0;
  private lastNews = -Infinity;
  private waitingNews: SoundId[] = [];
  private musicTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.sounds.listener = this;
    // A page may only make sounds once the player has tapped something. An iPhone also stops them
    // for a phone call, and needs another tap to go on.
    const wake = () => this.wake();
    const onClick = (event: Event) => {
      this.wake();
      this.tapped(event.target);
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', wake, true);
    // The player has just tapped the button that turned the sound on.
    if (navigator.userActivation?.hasBeenActive) this.wake();
    // A game in the background is silent.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') this.wake();
      else this.studio?.pause();
    };
    document.addEventListener('visibilitychange', onVisibility);
    inject(DestroyRef).onDestroy(() => {
      this.sounds.listener = null;
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', wake, true);
      document.removeEventListener('visibilitychange', onVisibility);
      clearTimeout(this.musicTimer);
      this.music?.close();
      this.studio?.close();
    });

    effect(() => this.setVolumes());
    effect(() => {
      const place = this.place();
      this.studio?.goTo(place);
    });
    effect(() => {
      const mood = this.mood();
      this.music?.change(mood);
    });
    let last: Fight | null = null;
    effect(() => {
      const fight = this.dreams.fight();
      for (const id of soundsOfFight(last, fight)) this.play(id);
      last = fight;
    });
    let knocked = this.moments.waiting();
    effect(() => {
      const waiting = this.moments.waiting();
      if (waiting && !knocked) this.play('moment');
      knocked = waiting;
    });
  }

  /** Gets the sound going, or going again. Only works while the browser deals with a tap. */
  private wake(): void {
    if (!untracked(this.isOn) || typeof AudioContext === 'undefined') return;
    if (!this.studio) {
      // Lets the player's own music play on, where the browser can.
      const { audioSession } = navigator as { audioSession?: { type: string } };
      if (audioSession) audioSession.type = 'ambient';
      const studio = new SoundStudio();
      this.studio = studio;
      this.music = new MusicPlayer(studio, this.view.activeTab);
      untracked(() => {
        this.setVolumes();
        studio.goTo(this.place());
        this.music!.change(this.mood());
      });
      void this.prepare(studio);
    }
    this.studio.wake();
  }

  /** Has all sounds worked out, so that none of them is late when the game needs it. */
  private async prepare(studio: SoundStudio): Promise<void> {
    for (const [id, recipe] of Object.entries(SOUNDS)) {
      // One after the other, because the music and the rain mustn't have to wait for all of them.
      await this.versionsOf(studio, id, recipe);
    }
  }

  private setVolumes(): void {
    const { view, studio } = this;
    const all = VOLUMES[view.sound()];
    const music = PARTS[view.music()];
    const places = PARTS[view.background()];
    const sounds = PARTS[view.shortSounds()];
    if (!studio) return;
    studio.setVolume(all);
    studio.slide(studio.music, music);
    studio.slide(studio.places, places);
    studio.slide(studio.sounds, sounds);
  }

  /** Every button makes a small sound, unless what it does has already made one. */
  private tapped(target: EventTarget | null): void {
    const button = target instanceof Element && target.closest('button, summary, a[href]');
    if (!button || !this.studio) return;
    const before = this.count;
    const id = button.matches('.tab, h1 button') ? 'tab' : 'tap';
    // This runs before the button does anything, so it has to wait for that.
    setTimeout(() => {
      if (this.count === before) this.play(id);
    });
  }

  play(id: SoundId): void {
    const { studio } = this;
    if (!studio || !this.canHear()) return;
    this.count++;
    const now = studio.context.currentTime;
    if (now - (this.lastTimes.get(id) ?? -Infinity) < GAP) return;
    this.lastTimes.set(id, now);
    const recipe = SOUNDS[id];
    const { echo, varies = 0, isBig } = recipe;
    void this.versionsOf(studio, id, recipe).then((made) => {
      if (studio.context.currentTime > now + LATE) return;
      studio.play(made[Math.floor(Math.random() * made.length)], studio.sounds, {
        echo,
        // A little higher or lower each time, so that digging doesn't sound like a machine.
        rate: 1 + varies * (2 * Math.random() - 1),
        loud: varies ? 0.8 + 0.4 * Math.random() : 1,
        side: varies ? 0.3 * Math.random() - 0.15 : 0,
      });
    });
    if (id === 'circle') this.playTheme(studio);
    if (isBig) this.makeRoom(studio);
  }

  /** Waits until all news of this moment is there, and plays only one of them. */
  news(key: string, big: boolean): void {
    if (!this.studio || !this.canHear()) return;
    this.count++;
    this.waitingNews.push(NEWS[key.split('.')[0]] ?? (big ? 'best' : 'good'));
    if (this.waitingNews.length > 1) return;
    setTimeout(() => {
      const waiting = this.waitingNews;
      this.waitingNews = [];
      const now = this.studio!.context.currentTime;
      const id = waiting.find((each) => SOUNDS[each].isBig) ?? waiting[0];
      if (now - this.lastNews < NEWS_GAP && !SOUNDS[id].isBig) return;
      // The fight has said so already.
      if (now - (this.lastTimes.get(id) ?? -Infinity) < NEWS_GAP) return;
      this.lastNews = now;
      this.play(id);
    });
  }

  private canHear(): boolean {
    return (
      document.visibilityState === 'visible' &&
      untracked(() => this.isOn() && this.view.shortSounds() !== 'off')
    );
  }

  /** Each circle adds a note to the theme, and the last one lets it ring. */
  private playTheme(studio: SoundStudio): void {
    const notes = THEME.slice(0, untracked(this.waking.drawn));
    const start = studio.context.currentTime + 0.5;
    notes.forEach((note, index) => {
      const isLast = index === notes.length - 1;
      const recipe = { layers: themeNote(note, isLast), loud: isLast ? 0.075 : 0.055, echo: 0 };
      const time = start + index * THEME_GAP;
      void this.versionsOf(studio, `theme.${note}${isLast}`, recipe).then(([buffer]) =>
        studio.play(buffer, studio.sounds, { time, echo: 0.6 }),
      );
    });
  }

  private makeRoom(studio: SoundStudio): void {
    const volume = () => PARTS[untracked(this.view.music)];
    studio.slide(studio.music, volume() * MUSIC_BEHIND, 0.4);
    clearTimeout(this.musicTimer);
    this.musicTimer = setTimeout(
      () => studio.slide(studio.music, volume(), 2.5),
      BEHIND_SECONDS * 1_000,
    );
  }

  /** Has a sound worked out the first time that the game needs it. */
  private versionsOf(
    studio: SoundStudio,
    key: string,
    { layers, loud, versions = 1 }: Recipe,
  ): Promise<AudioBuffer[]> {
    let made = this.made.get(key);
    if (!made) {
      const make = () => studio.make({ what: 'sound', layers, loud });
      made = Promise.all(Array.from({ length: versions }, make));
      this.made.set(key, made);
    }
    return made;
  }
}

function themeNote(note: string, isLast: boolean): Layer[] {
  const pitch = pitchOf(note);
  const lasts = isLast ? 5 : 2.6;
  return [
    { kind: 'struck', of: 'bowl', pitch, lasts, loud: 0.7 },
    { kind: 'struck', of: 'string', pitch, lasts, loud: 1 },
    { kind: 'struck', of: 'glass', pitch: pitch * 2, lasts: lasts * 0.7, loud: 0.25 },
  ];
}

/** What there is to hear between two looks at a fight. */
export function soundsOfFight(before: Fight | null, now: Fight | null): SoundId[] {
  if (!before || !now || before.dream !== now.dream || before.outcome) return [];
  if (now.outcome) return [now.outcome];
  const sounds: SoundId[] = [];
  if (now.rest > before.rest) sounds.push('cast');
  // The time to the next blow only goes up when one has just come.
  if (now.blow > before.blow) sounds.push(now.open > before.open ? 'block' : 'blow');
  else if (now.blow <= WARNING_SECONDS && before.blow > WARNING_SECONDS) sounds.push('warning');
  return sounds;
}
