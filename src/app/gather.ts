import { Component, computed, inject } from '@angular/core';
import { WeatherSkill } from './divinity.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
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
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else {
      @if (divinity.has('weather')) {
        <app-switch label="Weather" [options]="weathers" [(value)]="divinity.weather" />
        <p class="hint">{{ weatherText() }}</p>
      }
      <app-task-list area="gather" />
      <app-mastery-panel />
    }
  `,
})
export class Gather {
  protected readonly garden = inject(GardenService);
  protected readonly view = inject(ViewState);
  protected readonly divinity = inject(DivinityService);
  private readonly game = inject(GameService);
  protected readonly weathers: { id: WeatherSkill; name: string }[] = [
    { id: 'foraging', name: 'Rain' },
    { id: 'woodcutting', name: 'Wind' },
    { id: 'mining', name: 'Frost' },
  ];
  protected readonly weatherText = computed(() => {
    const id = this.divinity.weather();
    const weather = this.weathers.find((each) => each.id === id)!;
    const skill = this.game.skills.find((each) => each.id === id)!;
    return `${weather.name} doubles the materials and XP from ${skill.name}.`;
  });
  protected readonly areas = computed<{ id: GatherArea; name: string }[]>(() => [
    { id: 'gather', name: 'Gather' },
    { id: 'garden', name: this.garden.hasNew() ? 'Garden •' : 'Garden' },
  ]);
}
