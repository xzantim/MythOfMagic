import { Component, computed, inject } from '@angular/core';
import { AreaService } from './area.service';
import { DivinityService } from './divinity.service';
import { KeepsakeService } from './keepsake.service';
import { WakingService } from './waking.service';
import { GameService } from './game.service';
import { ListeningHouse } from './listening-house';
import { StoreCards } from './store-cards';
import { Switch } from './switch';
import { UpgradeCards } from './upgrade-cards';
import { ValleyView } from './valley-view';
import { BuildingArea, ViewState } from './view-state';
import { WorkCard } from './work-card';
import { WORKS } from './works.data';

/** The Buildings tab. It shows one line of buildings at a time, or the stores. */
@Component({
  imports: [ListeningHouse, StoreCards, Switch, UpgradeCards, ValleyView, WorkCard],
  selector: 'app-buildings',
  styles: `
    /* It keeps its height while the picture loads, so that the cards don't jump. */
    .valley {
      --scene-height: 6.25rem;
      max-width: var(--game-width);
      min-height: var(--scene-height);
      margin-bottom: 0.75rem;
      box-sizing: border-box;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--well);
      overflow: hidden;
    }
    /* The landscape is 1120 wide for every 100 high, so a wider picture has to be higher too. */
    @media (min-width: 1280px) {
      .valley {
        --scene-height: 8rem;
      }
    }
    @media (min-width: 1921px) {
      .valley {
        --scene-height: 10rem;
      }
    }
  `,
  template: `
    <app-switch areas label="Kind of building" [options]="shown()" [(value)]="view.buildingLine" />
    <div class="valley">
      @defer (on immediate) {
        <app-valley-view />
      }
    </div>
    @if (shrines(); as names) {
      <p class="hint">{{ names }}</p>
    }
    @if (tree(); as text) {
      <p class="hint">{{ text }}</p>
    }
    @if (view.buildingLine() === 'stores') {
      <app-store-cards />
    } @else if (view.buildingLine() === 'listening') {
      @defer (on immediate) {
        <app-listening-house />
      }
    } @else {
      @if (work(); as work) {
        <app-work-card [work]="work" />
      }
      <app-upgrade-cards [upgrades]="tiers()" />
    }
  `,
})
export class Buildings {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  private readonly opened = inject(AreaService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly waking = inject(WakingService);
  /** Whose shrines are at the front of the picture. */
  protected readonly shrines = computed(() => {
    const names = this.divinity.joined().map((seat) => this.divinity.nameOf(seat));
    if (names.length < 2) return names.length ? `The shrine by the road is for ${names[0]}.` : null;
    return `The shrines by the road are for ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`;
  });
  /** What has grown out of the keepsake in the two best endings. */
  protected readonly tree = computed(() => {
    if (!this.waking.hasLetGo()) return null;
    const { called } = this.keepsake;
    return this.waking.bestEnding() === 'utopian'
      ? `The great tree on the hill grew out of ${called()}. Visitors from all ten valleys come to see it, and each of them has a story about it.`
      : `The young tree on the hill grew out of ${called()}. It holds up the world.`;
  });
  // The three dots copy the lines of buildings into a new list, with the stores after them.
  private readonly areas: { id: BuildingArea; name: string }[] = [
    ...this.game.buildingLines,
    { id: 'stores', name: 'Stores' },
    { id: 'listening', name: 'The Temple' },
  ];
  protected readonly shown = computed(() =>
    this.opened.shown(this.areas, this.view.buildingLine()),
  );
  /** What the raw materials of this line are for once the stores are full. */
  protected readonly work = computed(
    () =>
      WORKS.find((each) => each.line === this.view.buildingLine() && this.game.knowsWork(each)) ??
      null,
  );
  protected readonly tiers = computed(
    () => this.game.buildingLines.find(({ id }) => id === this.view.buildingLine())?.tiers ?? [],
  );
}
