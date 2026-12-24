import { Component, computed, inject } from '@angular/core';
import { DigSite } from './dig-site';
import { FamiliarService } from './familiar.service';
import { Switch } from './switch';
import { ExploreArea, ViewState } from './view-state';
import { WayfaringPanel } from './wayfaring-panel';
import { WayfaringService } from './wayfaring.service';

/** The Explore tab: dig in the ruins, or send familiars on trips. */
@Component({
  imports: [DigSite, Switch, WayfaringPanel],
  selector: 'app-explore',
  template: `
    <app-switch areas label="Dig or trips" [options]="areas()" [(value)]="view.exploreArea" />
    @if (view.exploreArea() === 'dig') {
      <app-dig-site />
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
  /** A dot marks the trips when a familiar waits at the door. */
  protected readonly areas = computed<{ id: ExploreArea; name: string }[]>(() => [
    { id: 'dig', name: 'Dig' },
    { id: 'trips', name: this.wayfaring.waiting().length > 0 ? 'Trips •' : 'Trips' },
  ]);
}
