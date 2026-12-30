import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { GameService, describeAmounts } from './game.service';
import { PictureComponent } from './picture';
import { SoundService } from './sound.service';
import { COLOURS, VoidBoat, VoidPaints } from './void-boat';
import { CALLS_AT_ONCE, Kept, VoidCaller } from './void-caller.service';
import { VoidOdds } from './void-odds';
import { VoidWater } from './void-water';
import { BOATS, GOLD, MOST_DAILY_PAGES, PRIZE_BY_ID, Prize, Tier, tierFor } from './void.data';
import { Landed, VoidService } from './void.service';
import { ANSWERS, CALLS, MOODS, NO_PAGES, PLEAS, VOID_SCENES, VoidScene } from './void.text';

/** What the player is watching. In between they decide. */
type Phase = 'still' | 'rite' | 'run' | 'climb' | 'dawn' | 'push';

const BOAT_WIDTH = 160;
/**
 * How many boats there are past both ends of the run. They fill the water even on a very wide screen,
 * so the row never seems to end, and nobody can tell from it that the run is nearly over.
 */
const BOATS_BEYOND = 14;
/** Where the player's boat is in the run. More boats before it make the run faster. */
const WINNER = BOATS_BEYOND + 52;
const BOATS_IN_RUN = WINNER + 1 + BOATS_BEYOND;
const RITE_MS = 2_000;
const RUN_MS = 9_000;
/** The boats brake hardest at the start, and less and less after that, so that they come to rest gently. */
const GENTLE_STOP = 'cubic-bezier(.4,1,.6667,1)';
const CLIMB_MS = 420;
const PUSH_MS = 3_000;
const DAWN_MS = 3_000;
/** The boats knock against the step, but not so fast that it's a noise. */
const KNOCK_MS = 70;
/** How much of the sky each kind of boat lights up. */
const LIGHT = [0, 0.1, 0.2, 0.34, 0.5, 0.8];

/**
 * The step outside the player's door, at night. The player draws the ritual on a page of an almanac
 * and calls, and lit paper boats go by until one of them stops.
 */
@Component({
  imports: [PictureComponent, VoidBoat, VoidOdds, VoidPaints, VoidWater],
  selector: 'app-void-call',
  styleUrl: './void-call.css',
  templateUrl: './void-call.html',
})
export class VoidCall {
  private readonly caller = inject(VoidCaller);
  private readonly game = inject(GameService);
  private readonly sounds = inject(SoundService);
  protected readonly tide = inject(VoidService);
  private readonly injector = inject(Injector);
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly atOnce = CALLS_AT_ONCE;
  protected readonly mostDaily = MOST_DAILY_PAGES;
  protected readonly kinds = BOATS;
  protected readonly colours = COLOURS;
  protected readonly phase = signal<Phase>('still');
  protected readonly isBusy = computed(() => this.phase() !== 'still');
  /** The boats on the water, and which of them is in the middle. */
  protected readonly boats = signal<Prize[]>([]);
  protected readonly middle = signal(0);
  /** Whether those are only going by, and none of them is the player's. */
  private isDrifting = false;
  protected readonly shift = computed(() => `translateX(${this.shiftTo(this.middle())}px)`);
  protected readonly light = signal(0);
  protected readonly glow = signal('#8fb2ff');
  /** What came of the last boat, once the player has decided. */
  protected readonly outcome = signal<{ title: string; text: string; note: string } | null>(null);
  protected readonly kept = signal<Kept[]>([]);
  /** The colour that the player wants to dismiss, but hasn't agreed to yet. */
  protected readonly dismissing = signal<Tier | null>(null);
  /** A scene that the player is reading again. */
  private readonly again = signal<VoidScene | null>(null);

  protected readonly landed = computed(() => {
    const landed = this.tide.landed();
    if (!landed || this.isBusy()) return null;
    const { tier, prizes, answer } = landed;
    return {
      tier,
      kind: BOATS[tier],
      next: BOATS[tier + 1],
      prizes: prizes.map((id) => PRIZE_BY_ID.get(id)!),
      answer: answer === undefined ? '' : ANSWERS[answer % ANSWERS.length],
    };
  });
  /** A gold boat waits for a choice, so nothing else can happen before that. */
  protected readonly mustChoose = computed(() => this.landed()?.tier === GOLD);
  protected readonly scene = computed(() => {
    if (this.isBusy() || this.tide.landed()) return null;
    const next = this.caller.scene();
    return VOID_SCENES.find(({ id }) => id === next) ?? this.again();
  });
  protected readonly mood = computed(() =>
    this.tide.pages() > 0 ? MOODS[Math.min(this.tide.asked(), MOODS.length - 1)] : NO_PAGES,
  );
  protected readonly plea = computed(
    () => PLEAS[Math.min(Math.max(0, this.tide.asked() - 1), PLEAS.length - 1)],
  );
  protected readonly callText = computed(() =>
    this.tide.pages() > 0
      ? `${CALLS[Math.min(this.tide.asked(), CALLS.length - 1)]} (1 page)`
      : 'No pages left today',
  );
  /** The lamp is out from the ritual until a boat has come in, and the page has gone. */
  protected readonly isLampOut = computed(() => ['rite', 'run', 'climb'].includes(this.phase()));
  /** Whether one boat has stopped, so that the others can step back. */
  protected readonly isChosen = computed(
    () => ['climb', 'dawn', 'push'].includes(this.phase()) || !!this.landed(),
  );
  protected readonly scenesSeen = computed(() =>
    VOID_SCENES.filter(({ id }) => this.tide.scenesSeen().includes(id)),
  );
  protected readonly moored = computed(() => describeAmounts(this.tide.moored()));

  /** Ends the wait that is going on now. */
  private skipWait: (() => void) | null = null;
  /** The run of boats. The track has an endless sway as well, which can't be finished. */
  private gliding: Animation | null = null;
  private isGone = false;
  private readonly isCalm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.isGone = true;
      this.skipWait?.();
    });
    const landed = this.tide.landed();
    // A boat that came in before the player left is still there.
    if (landed) this.show(landed);
    else this.drift();
    // The game can go on in another tab, and then a different boat is here, or none.
    effect(() => {
      const now = this.tide.landed();
      if (this.isBusy()) return;
      untracked(() => {
        const shown = this.boats()[this.middle()];
        // One that goes by can have the same prize in it, so the prize alone doesn't tell.
        if (now && (this.isDrifting || shown?.id !== now.prizes[0])) this.show(now);
        else if (!now && !this.isDrifting) this.drift();
      });
    });
  }

  /** Boats that go by, such as any that could come, but never a gold one: those only come to stay. */
  private filler(): Prize {
    const tier = Math.min(tierFor(Math.random()), GOLD - 1);
    const pool = this.caller.pool().filter((prize) => prize.tier === tier);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private drift(): void {
    this.isDrifting = true;
    this.boats.set(Array.from({ length: 13 }, () => this.filler()));
    this.middle.set(6);
    this.light.set(0);
  }

  /** Shows a boat at the step at once. */
  private show({ tier, prizes }: Landed): void {
    this.isDrifting = false;
    this.boats.set([PRIZE_BY_ID.get(prizes[0])!]);
    this.middle.set(0);
    this.light.set(LIGHT[tier]);
    this.glow.set(COLOURS[tier]);
  }

  private shiftTo(index: number): number {
    return -(index + 0.5) * BOAT_WIDTH;
  }

  protected call(): void {
    if (this.isBusy() || this.mustChoose()) return;
    const landed = this.caller.call();
    if (landed) void this.run(landed);
  }

  protected callTen(): void {
    if (this.isBusy() || this.mustChoose()) return;
    this.outcome.set(null);
    const kept = this.caller.callTen();
    this.kept.set([...kept].sort((a, b) => b.prize.tier - a.prize.tier));
    const landed = this.tide.landed();
    if (landed) void this.run(landed, true, true);
    else this.drift();
  }

  protected choose(tier: Tier): void {
    if (this.isBusy() || this.mustChoose()) return;
    const landed = this.caller.choose(tier);
    if (landed) void this.run(landed);
  }

  protected dismiss(tier: Tier): void {
    this.caller.dismiss(tier);
    this.dismissing.set(null);
  }

  protected keep(id: string): void {
    if (this.isBusy()) return;
    const prize = PRIZE_BY_ID.get(id)!;
    const text = this.caller.keep(id);
    if (!text) return;
    this.outcome.set({
      title: prize.name,
      text,
      note:
        this.tide.pages() > 0
          ? 'You carry it inside. Behind you, something knocks against the step.'
          : 'You carry it inside, and shut the door behind you.',
    });
    this.drift();
  }

  protected async push(): Promise<void> {
    const from = this.landed();
    if (!from || from.tier === GOLD) return;
    this.phase.set('push');
    this.outcome.set(null);
    this.kept.set([]);
    const landed = this.caller.push();
    await this.wait(PUSH_MS);
    if (this.isGone) return;
    if (landed) {
      this.show({ ...landed, tier: from.tier });
      this.boats.set([PRIZE_BY_ID.get(landed.prizes[0])!]);
      await this.climb(from.tier, landed.tier);
      return;
    }
    this.settle();
    this.drift();
    this.outcome.set({
      title: 'It doesn’t come back',
      text: 'You wait on the step for longer than you’d like to admit.',
      note: 'The next one would have been a good one. You’re nearly sure of it.',
    });
  }

  /** Closes a scene. The first one is a call itself, so the boats come right after it. */
  protected closeScene({ id }: VoidScene): void {
    const isFirst = id === 'step' && !this.again();
    this.tide.markSeen(id);
    this.again.set(null);
    if (!isFirst) return;
    const landed = this.caller.call();
    if (landed) void this.run(landed, false);
  }

  protected read(scene: VoidScene): void {
    this.again.set(scene);
  }

  protected skip(): void {
    this.gliding?.finish();
    this.skipWait?.();
  }

  private async run(landed: Landed, withRite = true, keepList = false): Promise<void> {
    this.outcome.set(null);
    this.again.set(null);
    if (!keepList) this.kept.set([]);
    this.light.set(0);
    this.glow.set('#8fb2ff');
    if (withRite) {
      this.phase.set('rite');
      this.sounds.play('ritual');
      await this.wait(RITE_MS);
    }
    if (this.isGone) return;
    this.phase.set('run');
    this.isDrifting = false;
    const winner = PRIZE_BY_ID.get(landed.prizes[0])!;
    if (this.isCalm) {
      this.boats.set([winner]);
      this.middle.set(0);
    } else {
      this.boats.set(
        Array.from({ length: BOATS_IN_RUN }, (_, at) => (at === WINNER ? winner : this.filler())),
      );
      this.middle.set(WINNER);
      // After a scene the water isn't on the page yet.
      await this.nextRender();
      if (this.isGone) return;
      this.glide();
      await this.wait(RUN_MS);
    }
    if (!this.isGone) await this.climb(0, landed.tier);
  }

  /** Lets the boats go by, slower and slower, until the last one is at the step. */
  private glide(): void {
    const track = this.track()?.nativeElement;
    if (!track?.animate) return;
    const at = (index: number) => ({ transform: `translateX(${this.shiftTo(index)}px)` });
    this.gliding = track.animate([at(BOATS_BEYOND), at(WINNER)], {
      duration: RUN_MS,
      easing: GENTLE_STOP,
    });
    let last = BOATS_BEYOND;
    let knockedAt = 0;
    const listen = (now: number) => {
      if (this.isGone || this.phase() !== 'run') return;
      const box = track.getBoundingClientRect();
      const middle = track.parentElement!.getBoundingClientRect();
      const passed = Math.floor((middle.left + middle.width / 2 - box.left) / BOAT_WIDTH);
      if (passed !== last && now - knockedAt > KNOCK_MS) {
        this.sounds.play('tap');
        knockedAt = now;
      }
      last = passed;
      requestAnimationFrame(listen);
    };
    requestAnimationFrame(listen);
  }

  /** The light goes up through the colours, and stops at the one that the boat has. */
  private async climb(from: number, to: Tier): Promise<void> {
    this.phase.set('climb');
    for (let tier = from; tier <= to; tier++) {
      this.glow.set(COLOURS[tier]);
      this.light.set(LIGHT[tier]);
      if (tier < to) await this.wait(CLIMB_MS);
      if (this.isGone) return;
    }
    if (to === GOLD) {
      this.phase.set('dawn');
      this.sounds.play('chapter');
      await this.wait(DAWN_MS);
      if (this.isGone) return;
    } else if (to >= 3) this.sounds.play(to === 4 ? 'best' : 'good');
    this.settle();
  }

  /** Lets the player decide, and makes sure that they can see what about. */
  private settle(): void {
    this.phase.set('still');
    void this.nextRender().then(() =>
      this.panel()?.nativeElement.scrollIntoView?.({
        block: 'nearest',
        behavior: this.isCalm ? 'auto' : 'smooth',
      }),
    );
  }

  private nextRender(): Promise<void> {
    return new Promise((resolve) =>
      afterNextRender({ read: () => resolve() }, { injector: this.injector }),
    );
  }

  private wait(ms: number): Promise<void> {
    if (this.isCalm || this.isGone) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(done, ms);
      const end = () => {
        clearTimeout(timer);
        done();
      };
      this.skipWait = end;
      function done(): void {
        resolve();
      }
    });
  }
}
