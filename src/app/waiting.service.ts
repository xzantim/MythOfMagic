import { Injectable, computed, inject } from '@angular/core';
import { ApprenticeService } from './apprentice.service';
import { MOST_LEADS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { BookService } from './book.service';
import { DivinityService } from './divinity.service';
import { EggService } from './egg.service';
import { FestivalPlanner } from './festival-planner.service';
import { FestivalService } from './festival.service';
import { GameService } from './game.service';
import { GardenService } from './garden.service';
import { GuildPlanner } from './guild-planner.service';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import type { Tab } from './tab-icon';
import { ViewState } from './view-state';
import { GIFTS } from './waking.data';
import { WakingService } from './waking.service';
import { WayfaringService } from './wayfaring.service';

/** One thing that waits for the player, and where they find it. */
export interface Waiting {
  id: string;
  text: string;
  tab: Tab;
  /** Opens the right area of that tab. */
  open: () => void;
}

/** Puts a number in front of a word, or "A" if there's only one. */
const some = (count: number, one: string, more: string): string =>
  count === 1 ? one : `${count} ${more}`;

/**
 * Everything on the tabs that is finished or full, and only goes on once the player comes. Things to
 * read have a dot on their tab instead, because nothing stops while they wait.
 */
@Injectable({ providedIn: 'root' })
export class WaitingService {
  private readonly game = inject(GameService);
  private readonly apprentice = inject(ApprenticeService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly book = inject(BookService);
  private readonly divinity = inject(DivinityService);
  private readonly eggs = inject(EggService);
  private readonly festivals = inject(FestivalService);
  private readonly festivalPlanner = inject(FestivalPlanner);
  private readonly garden = inject(GardenService);
  private readonly guildPlanner = inject(GuildPlanner);
  private readonly prestige = inject(PrestigeService);
  private readonly quests = inject(QuestPlanner);
  private readonly view = inject(ViewState);
  private readonly waking = inject(WakingService);
  private readonly wayfaring = inject(WayfaringService);

  /** What matters most comes first. `equal` leaves the page alone until the words change. */
  readonly things = computed<Waiting[]>(
    () => [...this.story(), ...this.home(), ...this.valleys()],
    {
      equal: (a, b) =>
        a.length === b.length && a.every(({ text }, index) => text === b[index].text),
    },
  );

  /** Whether something waits on a tab. */
  isOn(tab: Tab): boolean {
    return this.things().some((each) => each.tab === tab);
  }

  goTo({ tab, open }: Waiting): void {
    open();
    this.view.activeTab.set(tab);
  }

  private story(): Waiting[] {
    const { game, view } = this;
    const things: Waiting[] = [];
    const add = (id: string, text: string, area: 'waking' | 'rewrite' | 'lodge') =>
      things.push({ id, text, tab: 'Story', open: () => view.storyArea.set(area) });
    if (game.canWake()) add('wake', 'You can perform the Waking', 'waking');
    if (game.canDraw()) add('circle', `You can draw the ${game.toDraw()!.name}`, 'waking');
    if (GIFTS.some((gift) => game.canGive(gift))) {
      add('gift', 'You can give a gift for the Waking', 'waking');
    }
    if (this.divinity.standing()) add('seat', 'Another you is waiting for a seat', 'lodge');
    if (this.divinity.offer().length > 0) add('sealGift', 'A seal has a gift for you', 'lodge');
    if (this.book.isComplete() && !this.book.ended()) {
      things.push({
        id: 'lastPage',
        text: 'Your collection book has one more page',
        tab: 'Character',
        open: () => view.characterArea.set('book'),
      });
    }
    if (this.prestige.canTurn(game.lowestLevel())) add('turn', 'Your path splits', 'rewrite');
    return things;
  }

  /** The animals, the garden and the apprentice. */
  private home(): Waiting[] {
    const { view } = this;
    const things: Waiting[] = [];
    const back = this.wayfaring.waiting().length;
    if (back > 0) {
      things.push({
        id: 'trips',
        text: some(back, 'A familiar is back from a trip', 'familiars are back from their trips'),
        tab: 'Explore',
        open: () => view.exploreArea.set('trips'),
      });
    }
    const eggs = this.eggs.ready();
    if (eggs > 0) {
      things.push({
        id: 'eggs',
        text: some(eggs, 'An egg is ready to open', 'eggs are ready to open'),
        tab: 'Equipment',
        open: () => view.equipmentArea.set('familiars'),
      });
    }
    if (this.garden.hasNew()) {
      things.push({
        id: 'garden',
        text: 'There’s something new in your garden',
        tab: 'Gather',
        open: () => view.gatherArea.set('garden'),
      });
    }
    if (this.apprentice.hasTime()) {
      things.push({
        id: 'apprentice',
        text: 'Your apprentice has time for another job',
        tab: 'Research',
        open: () => view.researchArea.set('apprentice'),
      });
    }
    return things;
  }

  /** What the people of the valleys wait for, and the leads to their ruins. */
  private valleys(): Waiting[] {
    const { view } = this;
    const things: Waiting[] = [];
    const add = (id: string, text: string, area: 'quests' | 'guilds' | 'festival' | 'dig') =>
      things.push({ id, text, tab: 'Explore', open: () => view.exploreArea.set(area) });
    const quests = this.quests.ready().length;
    if (quests > 0) {
      add('quests', some(quests, 'A quest is ready', 'quests are ready'), 'quests');
    }
    if (this.guildPlanner.isReady()) add('guild', 'Your guild quest is ready', 'guilds');
    if (this.guildPlanner.canJoin()) add('join', 'You can join a guild', 'guilds');
    if (this.festivalPlanner.ready().includes(true)) {
      add('festival', 'A festival quest is ready', 'festival');
    }
    if (this.festivals.fresh().length > 0) {
      add('finds', 'Something has turned up at the festival', 'festival');
    }
    if (this.archaeology.leads() >= MOST_LEADS) {
      add('leads', `You have ${MOST_LEADS} leads for digs, and no room for more`, 'dig');
    }
    return things;
  }
}
