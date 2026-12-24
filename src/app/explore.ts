import { Component, computed, inject } from '@angular/core';
import { DigSite } from './dig-site';
import { DreamService } from './dream.service';
import { DreamWatch } from './dream-watch';
import { FamiliarService } from './familiar.service';
import { GuildHall } from './guild-hall';
import { GuildPlanner } from './guild-planner.service';
import { QuestBoard } from './quest-board';
import { QuestPlanner } from './quest-planner.service';
import { Switch } from './switch';
import { ExploreArea, ViewState } from './view-state';
import { WayfaringPanel } from './wayfaring-panel';
import { WayfaringService } from './wayfaring.service';

/** The Explore tab: dig in the ruins, send familiars on trips, help the people of the valleys, join a guild, or face the bad dreams. */
@Component({
  imports: [DigSite, DreamWatch, GuildHall, QuestBoard, Switch, WayfaringPanel],
  selector: 'app-explore',
  template: `
    <app-switch
      areas
      label="Dig, trips, quests, guilds or bad dreams"
      [options]="areas()"
      [(value)]="view.exploreArea"
    />
    @if (view.exploreArea() === 'dig') {
      <app-dig-site />
    } @else if (view.exploreArea() === 'quests') {
      <!-- The browser fetches this part, with all its words, the first time that it is needed. -->
      @defer (on immediate) {
        <app-quest-board />
      } @placeholder {
        <p class="hint">You unfold the letters.</p>
      } @error {
        <p class="hint">The letters didn’t arrive. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'guilds') {
      @defer (on immediate) {
        <app-guild-hall />
      } @placeholder {
        <p class="hint">You knock at the guildhall.</p>
      } @error {
        <p class="hint">Nobody came to the door. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'dreams') {
      @defer (on immediate) {
        <app-dream-watch />
      } @placeholder {
        <p class="hint">You wait for it to get dark.</p>
      } @error {
        <p class="hint">The bad dreams didn’t turn up. Reload the page and try again.</p>
      }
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
  private readonly planner = inject(QuestPlanner);
  private readonly dreams = inject(DreamService);
  private readonly guildPlanner = inject(GuildPlanner);
  /**
   * A dot marks the trips when a familiar waits at the door, the quests when one is ready, and the
   * guilds when the player can join one or hand something in. It marks a bad dream that is new.
   */
  protected readonly areas = computed<{ id: ExploreArea; name: string }[]>(() => [
    { id: 'dig', name: 'Dig' },
    { id: 'trips', name: this.wayfaring.waiting().length > 0 ? 'Trips •' : 'Trips' },
    { id: 'quests', name: this.planner.ready().length > 0 ? 'Quests •' : 'Quests' },
    {
      id: 'guilds',
      name: this.guildPlanner.canJoin() || this.guildPlanner.isReady() ? 'Guilds •' : 'Guilds',
    },
    { id: 'dreams', name: this.dreams.hasNew() ? 'Dreams •' : 'Dreams' },
  ]);
}
