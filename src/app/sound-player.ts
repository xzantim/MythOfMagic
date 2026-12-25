import { Component, DestroyRef, computed, effect, inject, untracked } from '@angular/core';
import { DreamService, Fight } from './dream.service';
import { WARNING_SECONDS } from './dreams.data';
import { makeNoise, playParts, startBackground } from './sound-maker';
import { SoundId, SoundService } from './sound.service';
import { BACKGROUNDS, SOUNDS } from './sounds.data';
import { SoundChoice, ViewState } from './view-state';

const VOLUMES: Record<SoundChoice, number> = { new: 0, off: 0, quiet: 0.3, medium: 0.6, loud: 1 };
/** The background stays behind the short sounds. */
const BACKGROUND_VOLUME = 0.35;
/** The same sound doesn't start again within this many seconds, or it would get loud. */
const SHORTEST_GAP: Partial<Record<SoundId, number>> = { good: 1, best: 1 };
const GAP = 0.05;

/** What the browser needs to make sounds. */
interface Studio {
  context: AudioContext;
  noise: AudioBuffer;
  volume: GainNode;
  background: GainNode;
}

/**
 * Makes the sounds of the game. The browser works them out while it plays them, so there are no sound
 * files. It shows nothing. It's a component so that the page can load it late with @defer.
 */
@Component({ selector: 'app-sound-player', template: '' })
export class SoundPlayer {
  private readonly view = inject(ViewState);
  private readonly dreams = inject(DreamService);
  private readonly sounds = inject(SoundService);

  /** Which background belongs to what the player is doing. */
  private readonly place = computed(() => {
    if (VOLUMES[this.view.sound()] === 0 || this.view.background() === 'off') return null;
    return this.dreams.isFighting() ? 'dream' : this.view.activeTab();
  });
  private studio: Studio | null = null;
  private stopBackground: (() => void) | null = null;
  private readonly lastTimes = new Map<SoundId, number>();

  constructor() {
    this.sounds.listener = (id) => this.play(id);
    // A page may only make sounds once the player has tapped something. An iPhone also stops them
    // for a phone call, and needs another tap to go on.
    const wake = () => this.wake();
    document.addEventListener('click', wake, true);
    document.addEventListener('keydown', wake, true);
    // The player has just tapped the button that turned the sound on.
    if (navigator.userActivation?.hasBeenActive) this.wake();
    // A game in the background is silent.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') this.wake();
      else void this.studio?.context.suspend();
    };
    document.addEventListener('visibilitychange', onVisibility);
    inject(DestroyRef).onDestroy(() => {
      this.sounds.listener = null;
      document.removeEventListener('click', wake, true);
      document.removeEventListener('keydown', wake, true);
      document.removeEventListener('visibilitychange', onVisibility);
      this.stopBackground?.();
      void this.studio?.context.close();
    });

    effect(() => {
      const volume = VOLUMES[this.view.sound()];
      const { context, volume: node } = this.studio ?? {};
      // A short slide, because a jump would click.
      node?.gain.setTargetAtTime(volume, context!.currentTime, 0.05);
    });
    effect(() => {
      this.place();
      this.changeBackground();
    });
    let last: Fight | null = null;
    effect(() => {
      const fight = this.dreams.fight();
      for (const id of soundsOfFight(last, fight)) this.play(id);
      last = fight;
    });
  }

  /** Gets the sound going, or going again. Only works while the browser deals with a tap. */
  private wake(): void {
    if (VOLUMES[untracked(this.view.sound)] === 0 || typeof AudioContext === 'undefined') return;
    if (!this.studio) {
      // Lets the player's own music play on, where the browser can.
      const { audioSession } = navigator as { audioSession?: { type: string } };
      if (audioSession) audioSession.type = 'ambient';
      this.studio = this.build();
      untracked(() => this.changeBackground());
    }
    const { context } = this.studio;
    if (context.state !== 'running') context.resume().catch(() => undefined);
  }

  private build(): Studio {
    const context = new AudioContext();
    const volume = context.createGain();
    volume.gain.value = VOLUMES[untracked(this.view.sound)];
    // Keeps many sounds at once from getting too loud.
    const limit = context.createDynamicsCompressor();
    volume.connect(limit).connect(context.destination);
    const background = context.createGain();
    background.gain.value = BACKGROUND_VOLUME;
    background.connect(volume);
    return { context, noise: makeNoise(context), volume, background };
  }

  private changeBackground(): void {
    const place = this.place();
    if (!this.studio) return;
    this.stopBackground?.();
    const { context, noise, background } = this.studio;
    this.stopBackground = place && startBackground(context, noise, background, BACKGROUNDS[place]);
  }

  private play(id: SoundId): void {
    if (!this.studio || document.visibilityState !== 'visible') return;
    if (VOLUMES[untracked(this.view.sound)] === 0) return;
    const { context, noise, volume } = this.studio;
    const now = context.currentTime;
    const last = this.lastTimes.get(id) ?? -Infinity;
    if (now - last < (SHORTEST_GAP[id] ?? GAP)) return;
    this.lastTimes.set(id, now);
    // A little higher or lower each time, so that digging doesn't sound like a machine.
    const pitch = id === 'trowel' || id === 'pick' ? 0.9 + Math.random() * 0.2 : 1;
    playParts(context, noise, volume, SOUNDS[id], now + 0.01, pitch);
  }
}

/** What there is to hear between two looks at a fight. */
export function soundsOfFight(before: Fight | null, now: Fight | null): SoundId[] {
  if (!before || !now || before.dream !== now.dream || before.outcome) return [];
  const sounds: SoundId[] = [];
  if (now.rest > before.rest) sounds.push('cast');
  // The time to the next blow only goes up when one has just come.
  if (now.blow > before.blow) sounds.push(now.open > before.open ? 'block' : 'blow');
  else if (now.blow <= WARNING_SECONDS && before.blow > WARNING_SECONDS) sounds.push('warning');
  return sounds;
}
