import { Component, computed, inject } from '@angular/core';
import { MOST_LEADS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { AreaService } from './area.service';
import { DigSite } from './dig-site';
import { DreamService } from './dream.service';
import { DreamWatch } from './dream-watch';
import { DelveWatch } from './delve-watch';
import { FamiliarService } from './familiar.service';
import { FestivalGround } from './festival-ground';
import { FestivalPlanner } from './festival-planner.service';
import { GuildHall } from './guild-hall';
import { GuildPlanner } from './guild-planner.service';
import { QuestBoard } from './quest-board';
import { QuestPlanner } from './quest-planner.service';
import { QuietPlaceComponent } from './quiet-place';
import { Switch } from './switch';
import { ExploreArea, ViewState } from './view-state';
import { WayfaringPanel } from './wayfaring-panel';
import { WayfaringService } from './wayfaring.service';

/** The Explore tab: dig in the ruins, send familiars on trips, help the people of the valleys, join a guild, face the bad dreams, go down the Long Stair, or celebrate. */
@Component({
  imports: [
    DelveWatch,
    DigSite,
    DreamWatch,
    FestivalGround,
    GuildHall,
    QuestBoard,
    QuietPlaceComponent,
    Switch,
    WayfaringPanel,
  ],
  selector: 'app-explore',
  template: `
    <app-switch
      areas
      label="Dig, trips, quests, guilds, bad dreams, the Stair or the festival"
      [options]="areas()"
      [(value)]="view.exploreArea"
    />
    @if (view.exploreArea() === 'dig') {
      @defer (on immediate) {
        <app-dig-site />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'quests') {
      <!-- The browser fetches this part, with all its words, the first time that it is needed. -->
      @defer (on immediate) {
        <app-quest-board />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'guilds') {
      @defer (on immediate) {
        <app-guild-hall />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'dreams') {
      @defer (on immediate) {
        <app-dream-watch />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'stair') {
      @defer (on immediate) {
        <app-delve-watch />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (view.exploreArea() === 'festival') {
      @defer (on immediate) {
        <app-festival-ground />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else if (familiars.found().length > 0) {
      @defer (on immediate) {
        <app-wayfaring-panel />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    } @else {
      <app-quiet-place of="trips" />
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
  private readonly archaeology = inject(ArchaeologyService);
  private readonly planner = inject(QuestPlanner);
  private readonly dreams = inject(DreamService);
  private readonly guildPlanner = inject(GuildPlanner);
  private readonly festivals = inject(FestivalPlanner);
  private readonly later = inject(AreaService);
  /**
   * A dot marks the dig when there's no room for more leads, the trips when a familiar waits at the
   * door, the quests when one is ready, and the guilds when the player can join one or hand something
   * in. It marks a bad dream that is new, and the festival when something has turned up there or a
   * quest is ready.
   */
  protected readonly areas = computed(() =>
    this.later.shown<ExploreArea>(
      [
        { id: 'dig', name: this.archaeology.leads() >= MOST_LEADS ? 'Dig •' : 'Dig' },
        { id: 'trips', name: this.wayfaring.waiting().length > 0 ? 'Trips •' : 'Trips' },
        { id: 'quests', name: this.planner.ready().length > 0 ? 'Quests •' : 'Quests' },
        {
          id: 'guilds',
          name: this.guildPlanner.canJoin() || this.guildPlanner.isReady() ? 'Guilds •' : 'Guilds',
        },
        { id: 'dreams', name: this.dreams.hasNew() ? 'Dreams •' : 'Dreams' },
        { id: 'stair', name: 'The Stair' },
        { id: 'festival', name: this.festivals.hasNew() ? 'Festival •' : 'Festival' },
      ],
      this.view.exploreArea(),
    ),
  );
}
