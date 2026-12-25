import { Component, computed, input } from '@angular/core';
import { RUINS } from './archaeology.data';
import { DREAM_TEXTS } from './dream-texts.data';
import { Dream } from './dreams.data';
import { NightScene, Scene, dot } from './night-scene';
import { Painting, PaintingComponent } from './painting';
import { glow, maker, put } from './painting-props';
import { PictureComponent } from './picture';
import { RUIN_SCENES } from './ruin-scene';

/** The player at the edge of the picture, with one arm up. */
const YOU: Painting = {
  size: [40, 50],
  isClear: true,
  strokes: [glow('#ffe3a0', 20, 28, 24, 0.5), ...put(18, 48, 1, maker({ arms: 'up' }))],
  lights: [{ x: 38, y: 8, size: 22 }],
};

/** The place behind the tenth circle: the lodge with its lights on, and a fence with a gate in it. */
const HILL: Scene = {
  body: 'M-40 90C30 84 60 52 120 50h92c60 2 90 34 150 40v12H-40zM128 50V32l-7 1 41-22 41 22-7-1v18zM178 22V10h8v16z',
  shade:
    'M164 12l39 21-7-1v18h-34zM182 10h4v14h-4zM212 50c60 2 90 34 150 40v12H200c20-16 20-36 12-52z',
  rim: 'M122 32l40-21M58 74q22-22 62-24M129 50V34',
  lines:
    'M24 96V72M52 96V70M80 96V69M20 78h64M20 88h64M236 96V69M264 96V70M292 96V72M232 78h64M232 88h64M84 96l22-10M84 72l22-6M106 90V64M232 96l-22-10M232 72l-22-6M210 90V64M184 8q-7-6 0-12',
  light:
    'M136 38h8v8h-8zM150 38h8v8h-8zM170 38h8v8h-8zM184 38h8v8h-8z' +
    [24, 80, 158, 236, 292].map((x) => dot(x, 66, 3)).join(''),
};
const HILL_SKY = '#3c4680';

/** What the dream is doing: only there, about to hit, off balance, or gone. */
export type DreamMood = 'calm' | 'coming' | 'open' | 'gone';

/**
 * The place where the player faces a bad dream: its ruin at night, with the dream over it and the
 * player in front. The words beside it say the same, so it is only to look at.
 */
@Component({
  imports: [NightScene, PaintingComponent, PictureComponent],
  selector: 'app-dream-stage',
  styles: `
    :host {
      --scene-height: 9rem;
      position: relative;
      display: block;
      border-radius: 8px;
      box-shadow:
        inset 0 0 0 1px #ffffff1f,
        0 4px 14px #00000066;
      overflow: hidden;
      transition: box-shadow 0.3s;
    }
    app-night-scene {
      filter: saturate(0.7) brightness(0.8);
    }
    /* The night is another colour in a dream. */
    .haze {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(
          circle at 50% 42%,
          color-mix(in srgb, var(--dream) 42%, transparent),
          transparent 58%
        ),
        linear-gradient(#2a175c80, #0b0a2480);
    }
    .dream {
      position: absolute;
      top: 8%;
      left: 50%;
      height: 74%;
      width: auto;
      aspect-ratio: 1;
      translate: -50% 0;
      filter: drop-shadow(0 0 10px color-mix(in srgb, var(--dream) 70%, transparent))
        drop-shadow(0 6px 6px #00000099);
      animation: float 5s ease-in-out infinite alternate;
      transition:
        scale 0.3s,
        rotate 0.3s,
        opacity 0.6s;
    }
    @keyframes float {
      from {
        transform: translateY(3%);
      }
      to {
        transform: translateY(-4%) rotate(2deg);
      }
    }
    .you {
      position: absolute;
      bottom: 3%;
      left: 9%;
      width: auto;
      height: 46%;
    }
    /* A round wall of light in front of the player. */
    .shield {
      position: absolute;
      bottom: -4%;
      left: calc(9% - 1.25rem);
      height: 66%;
      aspect-ratio: 1;
      border: 2px solid #c9e4ff;
      border-radius: 50%;
      background: radial-gradient(circle, transparent 45%, #8fc4ff66 72%, #d9ecff99);
      box-shadow: 0 0 1rem #8fc4ffb3;
      opacity: 0;
      scale: 0.7;
      transition:
        opacity 0.2s,
        scale 0.2s;
    }
    .shield.up {
      opacity: 1;
      scale: 1;
    }
    :host(.coming) {
      --ring: var(--warning);
      box-shadow: 0 0 1.25rem #ffa08a66;
    }
    /* A ring inside the edge. It is an element of its own, so that it lies over the picture. */
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      border: 3px solid var(--ring, transparent);
      border-radius: inherit;
      transition: border-color 0.3s;
    }
    :host(.coming) .dream {
      scale: 1.2;
    }
    :host(.open) {
      --ring: var(--bonus);
      box-shadow: 0 0 1.25rem #8fe3c44d;
    }
    :host(.open) .dream {
      rotate: -14deg;
      scale: 0.92;
    }
    /* It is small now, and nearly gone. */
    :host(.gone) .dream {
      scale: 0.5;
      opacity: 0.55;
    }
    :host(.gone) .haze {
      background: linear-gradient(#4a5fa04d, #ffc58a4d);
    }
    @media (max-height: 760px) {
      :host {
        --scene-height: 7rem;
      }
    }
    @media (max-height: 680px) {
      :host {
        --scene-height: 5.25rem;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .dream {
        animation: none;
        transition: none;
      }
    }
  `,
  template: `
    <app-night-scene [scene]="scene()" [sky]="sky()" />
    <div class="haze"></div>
    <app-picture class="dream" [of]="look()" />
    <app-painting class="you" [of]="you" />
    <div class="shield" [class.up]="isShielded()"></div>
  `,
  host: { '[class]': 'mood()', '[style.--dream]': 'look().tint' },
})
export class DreamStage {
  readonly of = input.required<Dream>();
  readonly mood = input<DreamMood>('calm');
  readonly isShielded = input(false);
  protected readonly you = YOU;
  protected readonly look = computed(() => DREAM_TEXTS[this.of().id]);
  protected readonly scene = computed(() => {
    const { ruin } = this.of();
    return ruin ? RUIN_SCENES[ruin] : HILL;
  });
  protected readonly sky = computed(
    () => RUINS.find(({ id }) => id === this.of().ruin)?.earth ?? HILL_SKY,
  );
}
