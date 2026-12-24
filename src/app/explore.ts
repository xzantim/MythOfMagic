import { Component, computed, inject } from '@angular/core';
import { DigSite } from './dig-site';
import { FamiliarService } from './familiar.service';
import { GameService } from './game.service';
import { RequestBoard } from './request-board';
import { Switch } from './switch';
import { ExploreArea, ViewState } from './view-state';
import { WayfaringPanel } from './wayfaring-panel';
import { WayfaringService } from './wayfaring.service';

/** The Explore tab: dig in the ruins, send familiars on trips, or help the people of the valleys. */
@Component({
  imports: [DigSite, RequestBoard, Switch, WayfaringPanel],
  selector: 'app-explore',
  template: `
    <app-switch
      areas
      label="Dig, trips or requests"
      [options]="areas()"
      [(value)]="view.exploreArea"
    />
    @if (view.exploreArea() === 'dig') {
      <app-dig-site />
    } @else if (view.exploreArea() === 'requests') {
      <app-request-board />
    } @else if (familiars.found().length > 0) {
      <app-wayfaring-panel />
    } @else {
      <p class="hint">
        Familiars can go on trips for you and bring things home. You haven’t found one yet. There
        are clues under Familiars on the Equipment tab.
      </p>
    }
  `,
})
export class Explore {
  protected readonly view = inject(ViewState);
  protected readonly familiars = inject(FamiliarService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly game = inject(GameService);
  /** A dot marks the trips when a familiar waits at the door, and requests that are ready. */
  protected readonly areas = computed<{ id: ExploreArea; name: string }[]>(() => [
    { id: 'dig', name: 'Dig' },
    { id: 'trips', name: this.wayfaring.waiting().length > 0 ? 'Trips •' : 'Trips' },
    {
      id: 'requests',
      name: this.game.readyRequests() ? 'Requests •' : 'Requests',
    },
  ]);
}
