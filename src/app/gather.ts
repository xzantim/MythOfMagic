import { Component, computed, inject } from '@angular/core';
import { GardenBed } from './garden-bed';
import { GardenService } from './garden.service';
import { MasteryPanel } from './mastery-panel';
import { Switch } from './switch';
import { TaskList } from './task-list';
import { GatherArea, ViewState } from './view-state';

/**
 * The Gather tab: collect plants, wood and metals. Mastery is below, because it is about those too.
 * Once the player has found some seeds, their garden is here as well.
 */
@Component({
  imports: [GardenBed, MasteryPanel, Switch, TaskList],
  selector: 'app-gather',
  template: `
    @if (garden.isOpen()) {
      <app-switch areas label="Gather or garden" [options]="areas()" [(value)]="view.gatherArea" />
    }
    @if (garden.isOpen() && view.gatherArea() === 'garden') {
      @defer (on immediate) {
        <app-garden-bed />
      } @placeholder {
        <p class="hint">You fetch the watering can.</p>
      } @error {
        <p class="hint">The garden gate is stuck. Reload the page and try again.</p>
      }
    } @else {
      <app-task-list area="gather" />
      <app-mastery-panel />
    }
  `,
})
export class Gather {
  protected readonly garden = inject(GardenService);
  protected readonly view = inject(ViewState);
  protected readonly areas = computed<{ id: GatherArea; name: string }[]>(() => [
    { id: 'gather', name: 'Gather' },
    { id: 'garden', name: this.garden.hasNew() ? 'Garden •' : 'Garden' },
  ]);
}
