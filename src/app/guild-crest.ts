import { Component, computed, input } from '@angular/core';
import { Guild } from './guilds.data';
import { Drawing, PictureComponent } from './picture';
import { mix } from './picture-paint';
import { disc, leaf } from './picture-shapes';
import { pictureOf } from './pictures.data';

/** A wreath of laurel, from the bottom of the shield up both of its sides. */
const LAUREL = Array.from({ length: 9 }, (_, index) => {
  const [out, y] = [2 + Math.sin(index * 0.35) * 3.5, 58 - index * 5.2];
  return (
    leaf(7.5 - out, y, 6.5, 1.9, -38) +
    leaf(7.5 - out, y, 6.5, 1.9, 22) +
    leaf(60.5 + out, y, 6.5, 1.9, 38) +
    leaf(60.5 + out, y, 6.5, 1.9, -22)
  );
}).join('');

/** The shield that every guild has. Only its colour is their own. */
const SHIELD: Omit<Drawing, 'tint'> = {
  finish: 'cloth',
  isLarge: true,
  parts: [
    ['leaf', LAUREL],
    ['gold', 'M34 2q14 8 29 6v29c0 20-14 32-29 40C19 69 5 57 5 37V8q15 2 29-6z'],
    [
      'bark',
      'M34 6.5q12 6.5 25.5 5v25.5c0 17.5-12 28-25.5 35.5C20.5 65 8.5 54.5 8.5 37V11.5Q22 13 34 6.5z',
    ],
    ['tint', 'M34 8q12 6 24 5v24c0 16.5-11.5 27-24 34C21.5 64 10 53.5 10 37V13q12 1 24-5z'],
    ['dark', 'M34 8q12 6 24 5v24c0 16.5-11.5 27-24 34z'],
    [
      'light faint',
      'M34 36L22 11.5l6-1.5zM34 36l12-24.5-6-1.5zM34 36L10 24v-8zM34 36l24-12v-8zM34 36L11 46l4 7zM34 36l23 10-4 7z',
    ],
    [
      'gold hair',
      'M34 11q10 4.7 21 4.3V37c0 14.5-9.5 24-21 30.5C22.5 61 13 51.5 13 37V15.3Q24 15.7 34 11z',
    ],
    [
      'gold',
      [
        [9, 14],
        [59, 14],
        [7.3, 34],
        [60.7, 34],
        [15, 54],
        [53, 54],
      ]
        .map(([x, y]) => disc(x, y, 1.3))
        .join(''),
    ],
    ['dark', 'M12 64l-8-3v11l8 2zM56 64l8-3v11l-8 2z'],
    ['tint', 'M1 60q6 3 12 3v10q-6 0-12-2l4-5.5zM67 60q-6 3-12 3v10q6 0 12-2l-4-5.5z'],
    ['tint', 'M9 62q25 9.5 50 0v10.5q-25 9.5-50 0z'],
    ['gold hair', 'M9.5 64q24.5 9 49 0M9.5 71q24.5 9 49 0'],
    ['gold', 'M34 67l1.6 2.8 3.2.7-2.2 2.4.3 3.2-2.9-1.3-2.9 1.3.3-3.2-2.2-2.4 3.2-.7z'],
  ],
};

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
    .shield {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 3px 5px #00000080);
    }
    .sign {
      position: absolute;
      top: 1rem;
      left: 50%;
      width: 2.25rem;
      height: 2.25rem;
      translate: -50% 0;
    }
  `,
  template: `
    <app-picture class="shield" box="0 0 68 80" [of]="shield()" />
    <app-picture class="sign" [of]="guild().picture" />
  `,
})
export class GuildCrest {
  readonly guild = input.required<Guild>();
  protected readonly shield = computed<Drawing>(() => ({
    ...SHIELD,
    // Darker than the picture on it, so that the picture stands out.
    tint: mix(pictureOf(this.guild().picture).tint, '#101b27', 0.42),
  }));
}
