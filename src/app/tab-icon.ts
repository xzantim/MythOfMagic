import { Component, computed, input } from '@angular/core';

export type Tab =
  | 'Magic'
  | 'Gather'
  | 'Processing'
  | 'Explore'
  | 'Buildings'
  | 'Equipment'
  | 'Research'
  | 'Story'
  | 'Character'
  | 'Log'
  | 'Settings';

/** The lines of each icon, drawn on a 24 by 24 grid. */
const PATHS: Record<Tab, string> = {
  // A four-pointed star with a small one beside it.
  Magic: 'M11 3l2.2 6.8L20 12l-6.8 2.2L11 21l-2.2-6.8L2 12l6.8-2.2zM19 3v4M17 5h4',
  // A leaf.
  Gather: 'M5 19C4 9 10 4 20 4c0 10-5 16-13 14M5 21c1-6 4-9 9-11',
  // A cauldron with steam over it.
  Processing:
    'M3 10h18M5 10c-2 6 1 10 7 10s9-4 7-10M7 19l-1 2M17 19l1 2M9 7c-1.5-1.5 1.5-2.5 0-4M15 7c-1.5-1.5 1.5-2.5 0-4',
  // A compass.
  Explore: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM16 8l-2.5 5.5L8 16l2.5-5.5z',
  // A tower.
  Buildings: 'M6 21V10l-1-1V4h3v2h3V4h2v2h3V4h3v5l-1 1v11zM10 21v-5a2 2 0 0 1 4 0v5',
  // A shield.
  Equipment: 'M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6zM12 7v10M8 11h8',
  // An open book.
  Research: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  // A quill and the line it writes.
  Story: 'M20 3C11 4 7 9 6 17l-2 4M6 17c7 0 11-4 14-14M12 21h8',
  // A head and shoulders.
  Character: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3-6 8-6s8 2 8 6',
  // A list.
  Log: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  // Three sliders.
  Settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4v6M9 14v6M4 12h16',
};

/** The picture on a tab. The tab also has its name, so screen readers can skip this. */
@Component({
  selector: 'app-tab-icon',
  styles: `
    svg {
      display: block;
      width: 1.375rem;
      height: 1.375rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="path()" /></svg>`,
})
export class TabIcon {
  readonly tab = input.required<Tab>();
  protected readonly path = computed(() => PATHS[this.tab()]);
}
