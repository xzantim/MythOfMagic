import { Injectable, computed, inject, signal } from '@angular/core';
import {
  ALL_ARTEFACTS,
  AncientLineId,
  Artefact,
  BlueprintId,
  COPIES_FOR_RANK,
  DEVICES,
  DEVICE_RANKS,
  Device,
  DeviceId,
  FIRST_LEADS,
  LEADS_PER_SCRAP,
  LEAD_SECONDS,
  LEAD_XP,
  MAX_ARCHAEOLOGY,
  MOST_LEADS,
  RARITIES,
  RUINS,
  Ruin,
  RuinId,
  SWEEP_BONUS,
  TRAIL_LUCK,
  WONDER_ODDS,
  XP_FOR_WORK,
  archaeologyLevel,
  artefactRank,
  digXp,
  luckFor,
  pickArtefact,
  potShards,
  ruinIndex,
  xpForArchaeology,
} from './archaeology.data';
import {
  Dig,
  DigPlan,
  Helper,
  Tool,
  createDig,
  createFirstDig,
  digByCrew,
  helpWith,
  isOver,
  isSwept,
  readDig,
  shareFound,
  showFinds,
  strike,
  unknownFinds,
  wholeFinds,
} from './dig';
import { LostTitle } from './lore.data';
import { LoreService } from './lore.service';
import { Effects } from './paths.data';
import { ViewState } from './view-state';
import { StoryService } from './story.service';
import { VoidService } from './void.service';

/** This old broom makes animated tools need less mana. */
const BROOM = 'broom';
const BROOM_SHARE = 0.92;
/** How much more likely a wonder is in a dig with the spade from the void. */
export const SPADE_LUCK = 50;

/** What one or more digs brought. GameService hands out the shards and what is in the caches. */
export interface Haul {
  digs: number;
  xp: number;
  shards: number;
  caches: number;
  leads: number;
  pages: number;
  /** Pages that the player uncovered, but has already. */
  sparePages: number;
  /** Pages and artefacts that the pickaxe ruined, so that they didn't come home. */
  ruinedPages: number;
  ruinedArtefacts: number;
  /** The ruins whose blueprint is complete with those pages. */
  blueprints: Ruin[];
  artefacts: Artefact[];
  wonders: Ruin[];
  texts: LostTitle[];
  swept: boolean;
}

/** What a save holds about Archaeology. */
export interface ArchaeologyData {
  xp: number;
  leads: number;
  ruins: number;
  sweeps: number;
  pages: Partial<Record<BlueprintId, number>>;
  copies: Record<string, number>;
  wonders: RuinId[];
  devices: Partial<Record<DeviceId, number>>;
  dig: Dig | null;
  scraps: number;
  lastRuin: RuinId | null;
  trail: Trail | null;
}

export type Trail = 'lost' | 'found';

/** What the player brings along to a dig, besides their tools. */
export type DigHelp = Pick<DigPlan, 'helper' | 'second' | 'lit' | 'shown' | 'trail'>;

/** The ruins and everything that came out of them. All of it stays when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class ArchaeologyService {
  private readonly lore = inject(LoreService);
  private readonly story = inject(StoryService);
  private readonly view = inject(ViewState);
  private readonly void = inject(VoidService);
  private readonly xp = signal(0);
  readonly level = computed(() => archaeologyLevel(this.xp()));
  /** How far the player is towards the next level, from 0 to 1. */
  readonly progress = computed(() => {
    const level = this.level();
    if (level === MAX_ARCHAEOLOGY) return 1;
    const start = xpForArchaeology(level);
    return (this.xp() - start) / (xpForArchaeology(level + 1) - start);
  });

  /** A part of a lead means that the next one is on its way. */
  private readonly leadsAndPart = signal(FIRST_LEADS);
  readonly leads = computed(() => Math.floor(this.leadsAndPart()));
  /** How many ruins the player has found. They find them in order. */
  private readonly ruinsFound = signal(1);
  readonly ruins = computed(() => RUINS.slice(0, this.ruinsFound()));
  /** The next ruin that is still hidden, or null once they are all found. */
  readonly hidden = computed(() => RUINS.at(this.ruinsFound()) ?? null);
  /** The chapter that has to come before that ruin, or null if nothing in the story is in the way. */
  readonly waitsForChapter = computed(() => {
    const chapter = this.hidden()?.chapter ?? 0;
    return this.story.finished() < chapter ? chapter : null;
  });
  /** The scraps of map to that ruin. Familiars bring them home from trips. */
  readonly scraps = signal(0);
  /** The leads that finding it takes now, which is fewer with scraps of map. */
  readonly leadsToHidden = computed(() =>
    Math.max(0, (this.hidden()?.leads ?? 0) - LEADS_PER_SCRAP * this.scraps()),
  );
  /** Where the player or the crew dug last. */
  readonly lastRuin = signal<RuinId | null>(null);

  /** The pages of each blueprint, the copies of each artefact and the ranks of each device. */
  readonly pages = signal<Partial<Record<BlueprintId, number>>>({});
  readonly copies = signal<Record<string, number>>({});
  readonly devices = signal<Partial<Record<DeviceId, number>>>({});
  /** The ruins whose wonder the player has. */
  readonly wonders = signal<RuinId[]>([]);
  readonly artefactCount = computed(
    () => ALL_ARTEFACTS.filter(({ id }) => this.copies()[id] > 0).length,
  );
  readonly blueprintCount = computed(() => RUINS.filter((ruin) => this.hasBlueprint(ruin)).length);

  /** The dig that the player is busy with, or the last one, so that they can still look at it. */
  readonly dig = signal<Dig | null>(null);
  readonly isDigging = computed(() => {
    const dig = this.dig();
    return dig !== null && !isOver(dig);
  });
  /** The familiars that are busy in the dig, if any. */
  readonly helperIds = computed(() =>
    this.isDigging()
      ? [this.dig()!.helper, this.dig()!.second].flatMap((each) => (each ? [each.id] : []))
      : [],
  );
  /** What the player's path does for their luck. GameService sets it. */
  readonly extraLuck = signal(1);
  /**
   * The trail of a wisp: 'lost' while nobody has followed it yet, and 'found' once a familiar has
   * seen where it goes. Then the next dig there is free.
   */
  readonly trail = signal<Trail | null>(null);
  /** How many digs in a row the player has found everything in. */
  readonly sweeps = signal(0);

  /** How long one lead takes. The old road makes it quicker. */
  private readonly leadSeconds = computed(() => {
    const road = DEVICES.find(({ id }) => id === 'road')!;
    return LEAD_SECONDS / (1 + road.step * this.rank(road));
  });
  /** How long until the next lead, or null while the player has as many as they can. */
  readonly secondsToLead = computed(() => {
    const leads = this.leadsAndPart();
    return leads < MOST_LEADS ? (1 - (leads % 1)) * this.leadSeconds() : null;
  });

  /** What the finds change for good, with names for the Character screen. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => [
    ...RUINS.filter((ruin) => this.artefactBonus(ruin) > 0).map((ruin) => ({
      name: `Artefacts from ${inText(ruin.name)}`,
      effects: { [ruin.effect]: 1 + this.artefactBonus(ruin) },
    })),
    ...DEVICES.filter((device) => device.effect && this.rank(device) > 0).map((device) => ({
      name: `${device.name} ${this.rank(device)}`,
      effects: { [device.effect!]: 1 + device.step * this.rank(device) },
    })),
    ...RUINS.filter(({ id }) => this.wonders().includes(id)).map(({ wonder }) => ({
      name: wonder.name,
      effects: { [wonder.effect]: wonder.factor },
    })),
    // It swept the floor of the first workshop, and it remembers how.
    ...(this.copies()[BROOM] ? [{ name: 'Worn broom', effects: { toolUpkeep: BROOM_SHARE } }] : []),
  ]);

  /** What the artefacts from a ruin add together: 0.01 is 1%. */
  artefactBonus({ artefacts }: Ruin): number {
    return artefacts.reduce(
      (sum, { id }, index) => sum + RARITIES[index].step * artefactRank(this.copies()[id] ?? 0),
      0,
    );
  }

  hasBlueprint({ blueprint, pages }: Ruin): boolean {
    return (this.pages()[blueprint] ?? 0) >= pages;
  }

  /** Whether the player can make this kind of ancient equipment. */
  knows(line: AncientLineId): boolean {
    return this.hasBlueprint(RUINS.find(({ blueprint }) => blueprint === line)!);
  }

  rank({ id }: Device): number {
    return this.devices()[id] ?? 0;
  }

  canMend(device: Device): boolean {
    const ruin = RUINS.find(({ blueprint }) => blueprint === device.id)!;
    return this.hasBlueprint(ruin) && this.rank(device) < DEVICE_RANKS;
  }

  mend(device: Device): void {
    if (!this.canMend(device)) return;
    this.devices.update((ranks) => ({ ...ranks, [device.id]: this.rank(device) + 1 }));
  }

  /**
   * How lucky the player's next dig is with this familiar. The crew's digs don't profit from the
   * player's streak, and no familiar goes with them.
   */
  luck(
    rich: boolean,
    byCrew = false,
    helper: Helper | null = null,
    second: Helper | null = null,
    trail = false,
  ): number {
    const luck = luckFor(this.level(), rich, byCrew ? 0 : this.sweeps());
    return (
      (trail ? TRAIL_LUCK : 1) *
      luck *
      this.extraLuck() *
      (1 + helpWith({ helper, second }, 'luck'))
    );
  }

  /** Follows leads to the next hidden ruin. Returns it, or null if the player can't yet. */
  search(): Ruin | null {
    const ruin = this.hidden();
    if (this.waitsForChapter()) return null;
    if (!ruin || this.level() < ruin.level || !this.takeLeads(this.leadsToHidden())) {
      return null;
    }
    this.scraps.set(0);
    this.ruinsFound.update((count) => count + 1);
    return ruin;
  }

  /** Starts a dig, unless one is still going on. A rich one takes a lead. */
  start(ruin: Ruin, rich: boolean, help: DigHelp = {}): boolean {
    if (!this.canStart(ruin, rich)) return false;
    if (rich) this.takeLeads(1);
    this.dig.set(this.plan(ruin, rich, this.luck(rich, false, help.helper, help.second), help));
    this.lastRuin.set(ruin.id);
    return true;
  }

  canStart(ruin: Ruin, rich: boolean): boolean {
    return !this.isDigging() && this.ruins().includes(ruin) && (!rich || this.leads() > 0);
  }

  /** Starts the dig where a wisp's trail ends. It's as good as one with a lead, but luckier. */
  startTrail(ruin: Ruin, help: DigHelp = {}): boolean {
    if (this.trail() !== 'found' || !this.canStart(ruin, false)) return false;
    this.trail.set(null);
    const luck = this.luck(true, false, help.helper, help.second, true);
    this.dig.set(this.plan(ruin, true, luck, { ...help, trail: true }));
    this.lastRuin.set(ruin.id);
    return true;
  }

  /** Whether the dig has something in it that the player doesn't know about yet. */
  hasUnknownFinds(): boolean {
    return this.isDigging() && unknownFinds(this.dig()!).length > 0;
  }

  /** Shows the player some tiles of the dig that have something in them. */
  showFinds(count: number): void {
    if (this.isDigging()) this.dig.update((dig) => showFinds(dig!, count));
  }

  /** Uses a tool on a tile. Returns what the dig brought if that ended it. */
  strike(tool: Tool, tile: number): Haul | null {
    const dig = this.dig();
    if (!dig || isOver(dig)) return null;
    const next = strike(dig, tool, tile);
    this.dig.set(next);
    if (!isOver(next)) return null;
    const luck = this.luck(next.rich, false, next.helper, next.second, next.trail);
    this.sweeps.update((sweeps) => (isSwept(next) ? sweeps + 1 : 0));
    return this.collect(next, luck);
  }

  /** Lets the crew follow every lead at once. Returns what they brought, or null without leads. */
  sendCrew(ruin: Ruin): Haul | null {
    const leads = this.leads();
    if (leads === 0 || !this.ruins().includes(ruin) || !this.takeLeads(leads)) return null;
    this.lastRuin.set(ruin.id);
    const luck = this.luck(true, true);
    const hauls: Haul[] = [];
    // One after another, so that a wonder or the last page can't turn up twice.
    for (let each = 0; each < leads; each++) {
      hauls.push(this.collect(digByCrew(this.plan(ruin, true, luck, {}, true)), luck));
    }
    return hauls.reduce((sum, haul) => ({
      digs: sum.digs + haul.digs,
      xp: sum.xp + haul.xp,
      shards: sum.shards + haul.shards,
      caches: sum.caches + haul.caches,
      leads: sum.leads + haul.leads,
      pages: sum.pages + haul.pages,
      sparePages: sum.sparePages + haul.sparePages,
      ruinedPages: sum.ruinedPages + haul.ruinedPages,
      ruinedArtefacts: sum.ruinedArtefacts + haul.ruinedArtefacts,
      blueprints: [...sum.blueprints, ...haul.blueprints],
      artefacts: [...sum.artefacts, ...haul.artefacts],
      wonders: [...sum.wonders, ...haul.wonders],
      texts: [...sum.texts, ...haul.texts],
      swept: false,
    }));
  }

  private takeLeads(count: number): boolean {
    if (this.leads() < count) return false;
    this.leadsAndPart.update((leads) => leads - count);
    return true;
  }

  private plan(ruin: Ruin, rich: boolean, luck: number, help: DigHelp = {}, byCrew = false): Dig {
    // The tutorial leads the way through the first dig, so it has to know what is down there.
    const isFirst = this.view.tutorialStep() === 'dig' && this.view.inTutorial();
    if (isFirst && !rich && this.xp() === 0) return createFirstDig();
    const isMissing = !this.wonders().includes(ruin.id);
    const spade = isMissing && !byCrew && this.void.spade() ? SPADE_LUCK : 1;
    if (spade > 1) this.void.spade.set(false);
    return createDig(ruin.id, {
      ...help,
      level: this.level(),
      rich,
      hasPages: !this.hasBlueprint(ruin),
      hasWonder: isMissing && Math.random() < (spade * luck) / WONDER_ODDS,
      luck,
    });
  }

  /** Takes home what a finished dig uncovered. */
  private collect(dig: Dig, luck: number): Haul {
    const haul: Haul = {
      digs: 1,
      xp: 0,
      shards: 0,
      caches: 0,
      leads: 0,
      pages: 0,
      sparePages: 0,
      ruinedPages: 0,
      ruinedArtefacts: 0,
      blueprints: [],
      artefacts: [],
      wonders: [],
      texts: [],
      swept: isSwept(dig),
    };
    const index = ruinIndex(dig.ruin);
    const ruin = RUINS[index];
    const sweep = isSwept(dig) ? SWEEP_BONUS : 1;
    const share = XP_FOR_WORK + (1 - XP_FOR_WORK) * shareFound(dig);
    haul.xp = digXp(index) * share * sweep * (dig.rich ? LEAD_XP : 1) * (1 + helpWith(dig, 'xp'));
    let pots = 0;
    let repairs = helpWith(dig, 'mend');
    for (const { kind, chipped: damaged, artefact: id } of wholeFinds(dig)) {
      const chipped = damaged && repairs-- <= 0;
      if (kind === 'wonder') {
        // The crew can have been quicker, while the player had a dig open.
        if (this.wonders().includes(ruin.id)) continue;
        this.wonders.update((ids) => [...ids, ruin.id]);
        haul.wonders.push(ruin);
      } else if (kind === 'map') {
        haul.leads++;
      } else if (kind === 'cache') {
        haul.caches += chipped ? 0.5 : 1;
      } else if (kind === 'shards') {
        pots += chipped ? 0.5 : 1;
      } else if (chipped || (kind === 'page' && this.hasBlueprint(ruin))) {
        pots += 0.5; // the bits that are left of it, or one page too many
        if (kind === 'artefact') haul.ruinedArtefacts++;
        else if (chipped) haul.ruinedPages++;
        else haul.sparePages++;
      } else if (kind === 'page') {
        const have = this.pages()[ruin.blueprint] ?? 0;
        this.pages.update((pages) => ({ ...pages, [ruin.blueprint]: have + 1 }));
        haul.pages++;
        if (this.hasBlueprint(ruin)) haul.blueprints.push(ruin);
      } else {
        const artefact =
          ruin.artefacts.find((each) => each.id === id) ?? pickArtefact(ruin, luck, Math.random());
        const have = this.copies()[artefact.id] ?? 0;
        this.copies.update((copies) => ({ ...copies, [artefact.id]: have + 1 }));
        haul.artefacts.push(artefact);
      }
    }
    haul.caches *= 1 + helpWith(dig, 'caches');
    haul.shards = Math.ceil(pots * potShards(index) * sweep * (1 + helpWith(dig, 'shards')));
    this.xp.update((xp) => xp + haul.xp);
    this.leadsAndPart.update((leads) => leads + haul.leads);
    const text = wholeFinds(dig).length > 0 ? this.lore.dig(ruin.id, this.ruins()) : null;
    if (text) haul.texts.push(text);
    return haul;
  }

  /** Gives the player a lead that they came across. Like the ones from a dig, it can go over the most. */
  bringLead(): void {
    this.leadsAndPart.update((leads) => leads + 1);
  }

  /** The oldest ruin whose blueprint still misses a page, or null. */
  nextPage(): Ruin | null {
    return this.ruins().find((ruin) => !this.hasBlueprint(ruin)) ?? null;
  }

  /** Gives the player a page of a blueprint that they didn't have to dig for. */
  bringPage({ blueprint, pages }: Ruin): void {
    this.pages.update((all) => ({
      ...all,
      [blueprint]: Math.min(pages, (all[blueprint] ?? 0) + 1),
    }));
  }

  /** The ruins that the player has found, but not the wonder in them. */
  missingWonders(): Ruin[] {
    return this.ruins().filter(({ id }) => !this.wonders().includes(id));
  }

  bringWonder({ id }: Ruin): void {
    if (!this.wonders().includes(id)) this.wonders.update((ids) => [...ids, id]);
  }

  /** The artefacts that the player has, but that more copies would still make better. */
  canRaise(): Artefact[] {
    return ALL_ARTEFACTS.filter(({ id }) => {
      const copies = this.copies()[id] ?? 0;
      return copies > 0 && copies < COPIES_FOR_RANK.at(-1)!;
    });
  }

  /** Raises one of those by a rank, the one with the lowest rank first. Returns it. */
  raiseArtefact(): Artefact | null {
    const rank = ({ id }: Artefact) => artefactRank(this.copies()[id] ?? 0);
    const [artefact] = this.canRaise().sort((a, b) => rank(a) - rank(b));
    if (!artefact) return null;
    const copies = COPIES_FOR_RANK[rank(artefact)];
    this.copies.update((all) => ({ ...all, [artefact.id]: copies }));
    return artefact;
  }

  /** Whether another scrap of map would make the next ruin easier to find. */
  canUseScrap(): boolean {
    return this.leadsToHidden() > 0;
  }

  bringScrap(): void {
    if (this.canUseScrap()) this.scraps.update((scraps) => scraps + 1);
  }

  /** Lets some time go by, which brings leads. */
  pass(seconds: number): void {
    if (this.leadsAndPart() >= MOST_LEADS) return;
    this.leadsAndPart.update((leads) => Math.min(MOST_LEADS, leads + seconds / this.leadSeconds()));
  }

  save(): ArchaeologyData {
    return {
      xp: this.xp(),
      leads: this.leadsAndPart(),
      ruins: this.ruinsFound(),
      sweeps: this.sweeps(),
      pages: this.pages(),
      copies: this.copies(),
      wonders: this.wonders(),
      devices: this.devices(),
      dig: this.isDigging() ? this.dig() : null,
      scraps: this.scraps(),
      lastRuin: this.lastRuin(),
      trail: this.trail(),
    };
  }

  /** Reads a save. Older ones have nothing here, so the player starts at the turf house. */
  load(saved: Partial<ArchaeologyData> | null | undefined): void {
    this.xp.set(readAmount(saved?.xp));
    this.leadsAndPart.set(readAmount(saved?.leads, FIRST_LEADS));
    this.ruinsFound.set(Math.min(Math.max(1, readCount(saved?.ruins)), RUINS.length));
    this.sweeps.set(readCount(saved?.sweeps));
    const most = Math.ceil((this.hidden()?.leads ?? 0) / LEADS_PER_SCRAP);
    this.scraps.set(Math.min(readCount(saved?.scraps), most));
    this.lastRuin.set(this.ruins().find(({ id }) => id === saved?.lastRuin)?.id ?? null);
    const trail = saved?.trail;
    this.trail.set(trail === 'lost' || trail === 'found' ? trail : null);
    this.pages.set(
      Object.fromEntries(
        RUINS.map(({ blueprint, pages }) => [
          blueprint,
          Math.min(readCount(saved?.pages?.[blueprint]), pages),
        ]),
      ),
    );
    this.copies.set(
      Object.fromEntries(ALL_ARTEFACTS.map(({ id }) => [id, readCount(saved?.copies?.[id])])),
    );
    const wonders: unknown = saved?.wonders;
    this.wonders.set(
      RUINS.map(({ id }) => id).filter((id) => Array.isArray(wonders) && wonders.includes(id)),
    );
    this.devices.set(
      Object.fromEntries(
        DEVICES.map(({ id }) => [id, Math.min(readCount(saved?.devices?.[id]), DEVICE_RANKS)]),
      ),
    );
    const dig = readDig(saved?.dig);
    this.dig.set(dig && !isOver(dig) ? dig : null);
  }
}

/** A name in the middle of a sentence. */
export const inText = (name: string): string =>
  name.replace(/^(The|A) /, (word) => word.toLowerCase());

function readAmount(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

const readCount = (value: unknown): number => Math.floor(readAmount(value));
