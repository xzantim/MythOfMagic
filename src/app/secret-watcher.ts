import { Component, DestroyRef, effect, inject } from '@angular/core';
import { LUCK_FOR_WONDERS } from './attributes.data';
import { AttributeService } from './attribute.service';
import { ArchaeologyService } from './archaeology.service';
import { DreamService } from './dream.service';
import { EggService } from './egg.service';
import { FamiliarService } from './familiar.service';
import { GameService } from './game.service';
import { WIDEST } from './garden.data';
import { GardenService } from './garden.service';
import { MomentService } from './moment.service';
import { PotionService } from './potion.service';
import { SecretService } from './secret.service';
import { SECRETS, Scene } from './secrets.data';
import { SpellService } from './spell.service';
import type { Tab } from './tab-icon';
import { totalOf } from './totals.service';
import { ViewState } from './view-state';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

const LOOK_MS = 1_000;
/** After a longer gap than this the player was away or the computer asleep, so nothing went on. */
const LONGEST_GAP = 5;
/** How long a visit to a tab counts for somebody who runs through all of them, in milliseconds. */
const TABS_MS = 15_000;
/** The tabs above the title have nothing to do with the house. */
const OTHER_TABS: Tab[] = ['Character', 'Log', 'Settings'];

/**
 * Looks once a second for something odd that has a secret. It shows nothing. It's a component so that
 * the page can load it late with @defer, together with all the words of the secrets.
 */
@Component({ selector: 'app-secret-watcher', template: '' })
export class SecretWatcher {
  private readonly game = inject(GameService);
  private readonly secrets = inject(SecretService);
  private readonly attributes = inject(AttributeService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly dreams = inject(DreamService);
  private readonly eggs = inject(EggService);
  private readonly familiars = inject(FamiliarService);
  private readonly garden = inject(GardenService);
  private readonly moments = inject(MomentService);
  private readonly potions = inject(PotionService);
  private readonly spells = inject(SpellService);
  private readonly view = inject(ViewState);
  private readonly wayfaring = inject(WayfaringService);
  private readonly wisps = inject(WispService);

  private lastLook = Date.now();
  /** For how many seconds each secret has been going on. */
  private readonly held = new Map<string, number>();
  /** When the player last opened each tab. */
  private readonly opened = new Map<Tab, number>();

  constructor() {
    effect(() => {
      this.opened.set(this.view.activeTab(), Date.now());
    });
    const timer = setInterval(() => this.look(), LOOK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Looks at what is going on, and tells the player about each secret that they have found. */
  look(): void {
    const last = this.lastLook;
    this.lastLook = Date.now();
    const seconds = (this.lastLook - last) / 1_000;
    if (document.visibilityState !== 'visible' || seconds < 0 || seconds > LONGEST_GAP) {
      this.held.clear();
      return;
    }
    const left = SECRETS.filter(({ id }) => !this.secrets.found().includes(id));
    if (left.length === 0) return;
    const scene = this.scene(new Date(last), new Date(this.lastLook));
    for (const secret of left) {
      if (!secret.when(scene)) {
        this.held.delete(secret.id);
        continue;
      }
      // The first look only starts the clock.
      const before = this.held.get(secret.id);
      const held = before === undefined ? 0 : before + seconds;
      this.held.set(secret.id, held);
      if (held < (secret.seconds ?? 0)) continue;
      this.secrets.find(secret.id);
      if (this.secrets.found().length === 1) this.attributes.bringLuck(LUCK_FOR_WONDERS);
      this.game.addLog(`You found a secret on the Story tab: “${secret.title}”`);
      this.game.celebrate(
        'secret',
        secret.title,
        'You found a secret. Read it on the Story tab.',
        true,
      );
    }
  }

  private scene(before: Date, now: Date): Scene {
    const { game } = this;
    const plots = this.garden.plots();
    const party = this.familiars.party().map(({ familiar }) => familiar.id);
    const fight = this.dreams.fight();
    const active = this.potions.active();
    const raws = game.resources.filter(({ id }) => totalOf(id) === 'gathered' && game.isMet(id));
    return {
      hour: now.getHours(),
      isNewDay: before.getDate() !== now.getDate(),
      tab: this.view.activeTab(),
      storyArea: this.view.storyArea(),
      tabsLately: [...this.opened].filter(
        ([tab, time]) => !OTHER_TABS.includes(tab) && now.getTime() - time <= TABS_MS,
      ).length,
      task: game.activeTaskId(),
      sideTasks: game.sideTasks().length,
      queue: game.queue().map(({ taskId }) => taskId),
      foragingLevel: game.levels().foraging.level,
      tier: game.knownTier(),
      worn: Object.fromEntries(
        game
          .wornIds()
          .map((id) => game.itemOf(id))
          .flatMap(({ slot, line, tier }) => (slot === 'finger' ? [] : [[slot, { line, tier }]])),
      ),
      rings: game.wornRings().map(({ line }) => line),
      met: this.familiars.found(),
      party,
      diggers: this.archaeology.helperIds(),
      ruin: this.archaeology.isDigging() ? this.archaeology.dig()!.ruin : null,
      trips: this.wayfaring.trips().map(({ place }) => place),
      eggs: this.eggs.nest().map(({ place }) => place),
      // A new player with one plant and little room would have this straight away.
      isFull: raws.length >= 6 && game.isFull('mana') && raws.every(({ id }) => game.isFull(id)),
      owned: Object.values(game.owned()),
      potions: [...new Set(active.map(({ potion }) => potion.family.id))],
      hasLamps: active.some(({ potion }) => potion.family.id === 'wood'),
      tried: this.spells.tried(),
      fight: fight && !fight.outcome ? fight.ratio : null,
      garden: Array.from({ length: WIDEST }, (_, row) =>
        Array.from({ length: WIDEST }, (_, column) => {
          const plot = row * WIDEST + column;
          return this.garden.isRipe(plot) ? plots[plot]!.plant : null;
        }),
      ),
      bare: this.garden
        .open()
        .filter((plot) => !plots[plot])
        .map((plot) => [Math.floor(plot / WIDEST), plot % WIDEST]),
      wisps: this.wisps.waiting(),
      hasMoment: this.moments.waiting() !== null,
    };
  }
}
