import { Component, computed, inject, input } from '@angular/core';
import type { Trophy } from './delve.data';
import { DelveService } from './delve.service';
import { PictureComponent } from './picture';
import { LAUREL_DRAWING, TROPHY_DRAWINGS } from './trophy-drawings.data';

/** What a plinth is made of, from the first time that the player wins a trophy. */
export const PLINTHS = ['Bronze', 'Silver', 'Gold', 'Crystal'];

/** A trophy on its plinth, with its laurel and its light. An empty place shows only a shadow. */
@Component({
  imports: [PictureComponent],
  selector: 'app-delve-trophy',
  styles: `
    :host {
      --metal: #6b4a30, #a87a50 30%, #4a3222;
      --shine: #ffd98a;
      position: relative;
      display: grid;
      justify-items: center;
      width: 100%;
    }
    :host(.tier1) {
      --metal: #7a4522, #e0a06a 28%, #9c5f34 60%, #5a3018;
    }
    :host(.tier2) {
      --metal: #6f7c8a, #f2f7fb 28%, #a3b1bf 60%, #586573;
      --shine: #dcecff;
    }
    :host(.tier3) {
      --metal: #9a6a1c, #fff0b8 28%, #e2ab3e 60%, #7d5212;
      --shine: #ffe08a;
    }
    :host(.tier4) {
      --metal: #4a8fb0, #f3ffff 28%, #a5e4ee 60%, #6d6fc0;
      --shine: #b8f4ff;
    }
    .rays,
    .halo,
    .laurel,
    .spark {
      position: absolute;
      left: 50%;
      translate: -50% 0;
    }
    .rays {
      top: -14%;
      width: 118%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: repeating-conic-gradient(
        color-mix(in srgb, var(--shine) 42%, transparent) 0 7deg,
        transparent 11deg 21deg,
        color-mix(in srgb, var(--shine) 22%, transparent) 25deg 27deg,
        transparent 32deg 40deg
      );
      mask: radial-gradient(circle, #000 15%, transparent 68%);
      animation: turn 60s linear infinite;
    }
    @keyframes turn {
      to {
        rotate: 360deg;
      }
    }
    .halo {
      top: 2%;
      width: 100%;
      aspect-ratio: 1;
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--shine) calc(22% + var(--tier) * 8%), transparent),
        transparent 66%
      );
    }
    .laurel {
      top: 4%;
      width: 100%;
      height: auto;
      aspect-ratio: 1;
    }
    .thing {
      position: relative;
      width: 82%;
      height: auto;
      aspect-ratio: 1;
      margin-block: 6% -3%;
      z-index: 1;
      filter: drop-shadow(0 3px 3px #000a);
    }
    :host(.laurels) .thing {
      width: 66%;
      margin-block: 14% -2%;
    }

    .thing.shadow {
      opacity: 0.22;
      filter: brightness(0) invert(1) blur(1px);
    }
    .plinth {
      position: relative;
      display: grid;
      place-items: center;
      width: 74%;
      min-height: 1.375rem;
      border-radius: 3px 3px 0 0;
      background: linear-gradient(100deg, var(--metal));
      box-shadow:
        inset 0 1px #fff8,
        inset 0 -3px 4px #0005,
        0 3px 6px #0009;
      color: #1c1208;
      font-size: 0.8125rem;
      font-weight: 700;
      line-height: 1;
    }
    /* The step under it. */
    .plinth::after {
      content: '';
      position: absolute;
      inset: 100% -9% auto;
      height: 0.4rem;
      border-radius: 2px;
      background: linear-gradient(100deg, var(--metal));
      box-shadow: inset 0 1px #fff6;
    }
    .shadow + .plinth {
      color: #e9d8bf;
    }
    .spark {
      top: calc(var(--at) * 1%);
      left: calc(var(--from) * 1%);
      width: 7%;
      aspect-ratio: 1;
      z-index: 2;
      background: #fff;
      clip-path: polygon(50% 0, 58% 42%, 100% 50%, 58% 58%, 50% 100%, 42% 58%, 0 50%, 42% 42%);
      animation: twinkle 3.2s ease-in-out calc(var(--at) * -0.09s) infinite;
    }
    @keyframes twinkle {
      0%,
      70%,
      100% {
        scale: 0;
        opacity: 0;
      }
      85% {
        scale: 1;
        opacity: 1;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .rays,
      .spark {
        animation: none;
      }
    }
  `,
  template: `
    @if (tier() > 0) {
      @if (isBig()) {
        <span class="rays"></span>
      }
      <span class="halo"></span>
      @if (hasLaurel()) {
        <app-picture class="laurel" [of]="laurel" />
      }
    }
    <app-picture class="thing" [class.shadow]="tier() === 0" [of]="drawing()" />
    <span class="plinth">{{ of().floor }}</span>
    @if (tier() > 0) {
      @for (spark of sparks(); track $index) {
        <span class="spark" [style.--from]="spark[0]" [style.--at]="spark[1]"></span>
      }
    }
  `,
  host: {
    '[class]': "'tier' + look() + (hasLaurel() ? ' laurels' : '')",
    '[style.--tier]': 'look()',
  },
})
export class DelveTrophy {
  private readonly delve = inject(DelveService);
  readonly of = input.required<Trophy>();
  /** In the middle of the room, or on a shelf. */
  readonly isBig = input(false);
  protected readonly laurel = LAUREL_DRAWING;
  protected readonly drawing = computed(() => TROPHY_DRAWINGS[this.of().floor]);
  protected readonly tier = computed(() => this.delve.tierOf(this.of()));
  /** After crystal, nothing is better. */
  protected readonly look = computed(() => Math.min(PLINTHS.length, this.tier()));
  protected readonly hasLaurel = computed(() => this.delve.hasLaurel(this.of()));
  /** Each tier has one more of them. */
  protected readonly sparks = computed(() =>
    [
      [22, 16],
      [74, 30],
      [64, 9],
      [30, 48],
      [82, 54],
    ].slice(0, this.look() + (this.isBig() ? 1 : 0)),
  );
}
