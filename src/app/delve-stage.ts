import { Component, computed, input } from '@angular/core';
import { Monster, Rank, placeOf, variantOf, roundOf } from './delve-fight.data';
import { MONSTER_DRAWINGS } from './monster-drawings.data';
import { NightScene } from './night-scene';
import { Painting, PaintingComponent } from './painting';
import { glow, maker, put } from './painting-props';
import { PictureComponent } from './picture';
import { Drawing, mix } from './picture-paint';
import { RUIN_SCENES } from './ruin-scene';

/** The player at the edge of the picture, with one arm up. */
const YOU: Painting = {
  size: [40, 50],
  isClear: true,
  strokes: [glow('#ffe3a0', 20, 28, 24, 0.5), ...put(18, 48, 1, maker({ arms: 'up' }))],
  lights: [{ x: 38, y: 8, size: 22 }],
};

/** How high each kind stands, as a share of the picture. */
const SIZES: Record<Rank, number> = { usual: 60, large: 76, boss: 88 };
/** A large one has more of this in its colour. */
const LARGE_COLOUR = '#a8324a';

/** Every time round, they are a little bigger, up to this. */
const GROWTH = 3;
const MOST_SIZE = 96;

/** What a monster looks like. A larger one, and one from further down, has another colour. */
export function lookOf({ id }: Monster, rank: Rank, floor = 1): Drawing {
  const drawing = MONSTER_DRAWINGS[id];
  const { colour, share } = variantOf(floor);
  const tint = mix(drawing.tint, colour, share);
  return { ...drawing, tint: rank === 'large' ? mix(tint, LARGE_COLOUR, 0.45) : tint };
}

/** The stairs, with a monster on them and the player in front. The words beside it say the same. */
@Component({
  imports: [NightScene, PaintingComponent, PictureComponent],
  selector: 'app-delve-stage',
  styles: `
    :host {
      --scene-height: 10rem;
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
      filter: saturate(0.6) brightness(0.65);
    }
    .haze {
      position: absolute;
      inset: 0;
      background: radial-gradient(
        circle at 58% 55%,
        color-mix(in srgb, var(--monster) 40%, transparent),
        #0b0a2466 60%
      );
    }
    .monster {
      position: absolute;
      bottom: 4%;
      left: 58%;
      width: auto;
      aspect-ratio: 1;
      translate: -50% 0;
      transform-origin: 50% 100%;
      filter: drop-shadow(0 0 8px color-mix(in srgb, var(--monster) 60%, transparent))
        drop-shadow(0 6px 6px #00000099);
      animation: breathe 3s ease-in-out infinite alternate;
      transition:
        scale 0.3s,
        rotate 0.3s;
    }
    .monster.glows {
      filter: drop-shadow(0 0 5px var(--monster)) drop-shadow(0 0 16px var(--monster));
    }
    @keyframes breathe {
      to {
        transform: scaleY(1.04);
      }
    }
    .you {
      position: absolute;
      bottom: 3%;
      left: 9%;
      width: auto;
      height: 46%;
    }
    .ward {
      position: absolute;
      bottom: -4%;
      left: calc(9% - 1.25rem);
      height: 66%;
      aspect-ratio: 1;
      border: 2px solid #c9e4ff;
      border-radius: 50%;
      background: radial-gradient(circle, transparent 45%, #8fc4ff66 72%, #d9ecff99);
      opacity: 0;
      transition: opacity 0.2s;
    }
    .ward.up {
      opacity: 1;
    }
    /* A ring inside the edge, over the picture. */
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      border: 3px solid var(--ring, transparent);
      border-radius: inherit;
      transition: border-color 0.3s;
    }
    :host(.coming) {
      --ring: var(--warning);
    }
    :host(.coming) .monster {
      scale: 1.1;
    }
    :host(.open) {
      --ring: var(--bonus);
    }
    :host(.open) .monster {
      rotate: -10deg;
    }
    @media (max-height: 760px) {
      :host {
        --scene-height: 7rem;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .monster {
        animation: none;
        transition: none;
      }
    }
  `,
  template: `
    <app-night-scene [scene]="scene()" [sky]="place().sky" />
    <div class="haze"></div>
    @if (look(); as look) {
      <app-picture class="monster" [class.glows]="glows()" [of]="look" [style.height.%]="size()" />
    }
    <app-painting class="you" [of]="you" />
    <div class="ward" [class.up]="isWarded()"></div>
  `,
  host: { '[class]': 'mood()', '[style.--monster]': "look()?.tint ?? '#46587a'" },
})
export class DelveStage {
  readonly of = input<Monster | null>(null);
  readonly rank = input<Rank>('usual');
  readonly mood = input<'' | 'coming' | 'open'>('');
  readonly isWarded = input(false);
  readonly floor = input(1);
  protected readonly place = computed(() => placeOf(this.floor()));
  protected readonly you = YOU;
  protected readonly scene = computed(() => RUIN_SCENES[this.place().scene]);
  protected readonly glows = computed(() => !!variantOf(this.floor()).glow);
  protected readonly look = computed(() => {
    const monster = this.of();
    return monster && lookOf(monster, this.rank(), this.floor());
  });
  protected readonly size = computed(() =>
    Math.min(MOST_SIZE, SIZES[this.rank()] + GROWTH * roundOf(this.floor())),
  );
}
