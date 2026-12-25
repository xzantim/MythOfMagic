import { Component, computed, input } from '@angular/core';
import { Guild } from './guilds.data';
import { PictureComponent } from './picture';
import { pictureOf } from './pictures.data';

/** The coat of arms of a guild: its picture on a shield in its colour, with its ribbon below. */
@Component({
  imports: [PictureComponent],
  selector: 'app-guild-crest',
  styles: `
    :host {
      position: relative;
      display: block;
      flex: none;
      width: 4.25rem;
      height: 5rem;
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 3px 5px #00000080);
    }
    .field {
      fill: color-mix(in srgb, var(--colour) 42%, #101b27);
    }
    .half {
      fill: color-mix(in srgb, var(--colour) 26%, #0c1620);
    }
    .rays {
      fill: color-mix(in srgb, var(--colour) 60%, #16222e);
      opacity: 0.55;
    }
    .edge {
      fill: none;
      stroke: var(--accent);
      stroke-width: 2.5;
      stroke-linejoin: round;
    }
    .inner {
      fill: none;
      stroke: #fff3cf;
      stroke-width: 0.6;
      opacity: 0.5;
    }
    .ribbon {
      fill: color-mix(in srgb, var(--colour) 70%, #1d2935);
      stroke: #0a131c;
      stroke-width: 0.75;
    }
    .fold {
      fill: color-mix(in srgb, var(--colour) 38%, #0a131c);
    }
    app-picture {
      position: absolute;
      top: 1rem;
      left: 50%;
      width: 2.25rem;
      height: 2.25rem;
      translate: -50% 0;
    }
  `,
  template: `
    <svg viewBox="0 0 68 80" aria-hidden="true">
      <path class="field" [attr.d]="shield" />
      <path class="half" d="M34 5q12 6 26 5v26c0 18-12 28-26 35z" />
      <path
        class="rays"
        d="M34 34L20 9l7-2zM34 34L41 7l7 2zM34 34L8 22v-8zM34 34l26-12v-8zM34 34L9 46l3 7zM34 34l25 12-3 7z"
      />
      <path class="edge" [attr.d]="shield" />
      <path
        class="inner"
        d="M34 9.5q11 5 22.5 4.5v22c0 15-10 24-22.5 30.5C21.5 60 11.5 51 11.5 36V14Q23 14.5 34 9.5z"
      />
      <path class="fold" d="M14 66l-8-3v10l8 1zM54 66l8-3v10l-8 1z" />
      <path class="ribbon" d="M2 60q6 2 12 2v10q-6 0-12-2l4-5zM66 60q-6 2-12 2v10q6 0 12-2l-4-5z" />
      <path class="ribbon" d="M10 62q24 9 48 0v10q-24 9-48 0z" />
      <path
        fill="#f4bd58"
        d="M34 67.5l1.3 2.2 2.5.6-1.7 1.9.2 2.5-2.3-1-2.3 1 .2-2.5-1.7-1.9 2.5-.6z"
      />
    </svg>
    <app-picture [of]="guild().picture" />
  `,
  host: { '[style.--colour]': 'colour()' },
})
export class GuildCrest {
  readonly guild = input.required<Guild>();
  protected readonly shield = 'M34 5q12 6 26 5v26c0 18-12 28-26 35C20 64 8 54 8 36V10q14 1 26-5z';
  protected readonly colour = computed(() => pictureOf(this.guild().picture).tint);
}
