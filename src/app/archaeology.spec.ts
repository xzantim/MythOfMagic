import { ARTEFACT_DRAWINGS } from './artefact-drawings.data';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import {
  ALL_ARTEFACTS,
  ANCIENT_LINES,
  DEVICES,
  LEAD_SECONDS,
  MAX_ARCHAEOLOGY,
  MOST_LEADS,
  RARITIES,
  RUINS,
  WONDER_ODDS,
  archaeologyLevel,
  artefactRank,
  deviceCost,
  luckFor,
  pickArtefact,
  xpForArchaeology,
} from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { CharacterService } from './character.service';
import {
  Dig,
  FIND_KINDS,
  canStrike,
  createDig,
  digByCrew,
  findAt,
  glimmerAt,
  hintAt,
  isOver,
  isSwept,
  readDig,
  shapeOf,
  shareFound,
  strike,
  strokesFor,
  turnsOf,
  wholeFinds,
} from './dig';
import { DigSite } from './dig-site';
import { FIND_PAINTS } from './find-paints.data';
import { FindPicture } from './find-picture';
import { ITEMS, ITEM_LINES, TIERS } from './game.data';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';

/** Random numbers that are the same each time, so that a test can't fail by bad luck. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
}
const plan = { level: 1, rich: false, hasPages: true, hasWonder: false, luck: 1 };

describe('The digging game', () => {
  /** A pot in the top left corner, with a slab on its second tile. */
  const small: Dig = {
    ruin: 'house',
    rich: false,
    strokes: 10,
    strokesLeft: 10,
    finds: [
      { kind: 'shards', tiles: [0, 1], chipped: false },
      { kind: 'map', tiles: [35], chipped: false },
    ],
    slabs: [1],
    open: [],
    known: [],
    helper: null,
    lightPicks: 0,
  };

  it('should bury finds that never overlap, in every ruin', () => {
    const random = seeded(7);
    for (let each = 0; each < 500; each++) {
      const ruin = RUINS[each % RUINS.length];
      const rich = each % 2 === 0;
      const dig = createDig(ruin.id, { ...plan, rich, hasWonder: each % 3 === 0 }, random);
      const tiles = dig.finds.flatMap((find) => find.tiles);
      expect(new Set(tiles).size).toBe(tiles.length);
      expect(tiles.every((tile) => tile >= 0 && tile < 36)).toBe(true);
      expect(glimmerAt(dig) !== null).toBe(each % 3 === 0);
      expect(dig.finds.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('should know which way round a find lies, so that its drawing fits', () => {
    const lies = (artefact: string, tiles: number[]) =>
      turnsOf({ kind: 'artefact', artefact, tiles, chipped: false });
    // The rim of the pot is the first tile. The rest turns around it.
    expect(lies('thumb', [0, 6, 7])).toBe(0);
    expect(lies('thumb', [1, 0, 6])).toBe(1);
    expect(lies('thumb', [7, 1, 0])).toBe(2);
    expect(lies('thumb', [6, 7, 1])).toBe(3);
    expect(lies('stick', [0, 1, 2, 3, 4])).toBe(0);
    expect(lies('stick', [1, 7, 13, 19, 25])).toBe(1);
    // In older saves, every artefact lay round a corner.
    expect(lies('stick', [0, 6, 7])).toBeNull();
    const random = seeded(4);
    for (let each = 0; each < 300; each++) {
      const { finds } = createDig(RUINS[each % 10].id, { ...plan, rich: true }, random);
      expect(finds.every((find) => turnsOf(find) !== null)).toBe(true);
    }
  });

  it('should give artefacts many shapes, of two to five tiles', () => {
    for (const { artefacts } of RUINS) {
      const shapes = artefacts.map(({ id }) => shapeOf('artefact', id));
      for (const shape of shapes) {
        expect(shape.length).toBeGreaterThanOrEqual(2);
        expect(shape.length).toBeLessThanOrEqual(5);
        // It's all in one piece.
        const reached = [shape[0]];
        for (const [row, column] of reached) {
          reached.push(
            ...shape.filter(
              (spot) =>
                !reached.includes(spot) &&
                Math.abs(spot[0] - row) + Math.abs(spot[1] - column) === 1,
            ),
          );
        }
        expect(new Set(reached).size).toBe(shape.length);
      }
      expect(new Set(shapes.map(({ length }) => length)).size).toBeGreaterThanOrEqual(2);
    }
    const all = ALL_ARTEFACTS.map(({ shape }) => shape);
    expect(new Set(all).size).toBeGreaterThanOrEqual(15);
    for (const shape of all) {
      expect(all.filter((each) => each === shape).length).toBeLessThanOrEqual(8);
    }
  });

  it('should bury big artefacts as often as small ones, with one more stroke for them', () => {
    const random = seeded(6);
    const counts: Record<string, number> = { shears: 0, dye: 0 };
    for (let each = 0; each < 4_000; each++) {
      const dig = createDig('hall', { ...plan, rich: true, luck: 1 }, random);
      const big = dig.finds.filter((find) => find.artefact && find.tiles.length === 5);
      expect(dig.strokes).toBe(strokesFor(1, true) + big.length);
      expect(dig.finds.length).toBe(6);
      for (const { artefact } of dig.finds) if (artefact! in counts) counts[artefact!]++;
    }
    // The shears take up five tiles and the dye only two. Their weights are 29 and 9.
    expect(counts['shears'] / counts['dye']).toBeGreaterThan(2.6);
    expect(counts['shears'] / counts['dye']).toBeLessThan(3.9);
  });

  it('should count the tiles with something in them, and take two strokes for a slab', () => {
    expect(hintAt(small, 7)).toBe(2);
    expect(hintAt(small, 14)).toBe(0);
    const once = strike(small, 'trowel', 0);
    expect(once.strokesLeft).toBe(9);
    expect(wholeFinds(once)).toEqual([]);
    const twice = strike(once, 'trowel', 1);
    expect(twice.strokesLeft).toBe(7);
    expect(wholeFinds(twice).length).toBe(1);
    expect(shareFound(twice)).toBeCloseTo(2 / 3);
    expect(strike(twice, 'trowel', 1)).toBe(twice); // it is open already
    const all = strike(twice, 'trowel', 35);
    expect(isSwept(all)).toBe(true);
    expect(isOver(all)).toBe(true);
  });

  it('should chip only what the point of the pickaxe hits', () => {
    const hit = strike(small, 'pick', 0);
    expect(hit.open.sort((a, b) => a - b)).toEqual([0, 1, 6]);
    expect(hit.strokesLeft).toBe(7);
    expect(hit.finds[0].chipped).toBe(true);
    const beside = strike(small, 'pick', 7);
    expect(beside.open).toContain(1);
    expect(beside.finds[0].chipped).toBe(false);
    // On open ground it is safe, but it needs something left to open.
    const open = strike(strike(small, 'trowel', 0), 'pick', 0);
    expect(open.finds[0].chipped).toBe(false);
    expect(canStrike(open, 'pick', 0)).toBe(false);
  });

  it('should end when the strokes are too few for what is left', () => {
    const slabsLeft = { ...small, strokesLeft: 1, open: [0, ...range(2, 36)] };
    expect(isOver(slabsLeft)).toBe(true);
    expect(isOver({ ...slabsLeft, strokesLeft: 2 })).toBe(false);
  });

  it('should always give a wonder up whole, also to the crew', () => {
    const random = seeded(3);
    for (let each = 0; each < 100; each++) {
      const dig = createDig(RUINS[each % 10].id, { ...plan, hasWonder: true }, random);
      const done = digByCrew(dig, random);
      expect(isOver(done)).toBe(true);
      expect(wholeFinds(done).some(({ kind }) => kind === 'wonder')).toBe(true);
    }
  });

  it('should not read a broken dig from a save', () => {
    expect(readDig(small)).toEqual({ ...small, second: null });
    expect(readDig(null)).toBeNull();
    expect(readDig({ ...small, ruin: 'castle' })).toBeNull();
    expect(readDig({ ...small, open: [99] })).toBeNull();
    expect(readDig({ ...small, finds: [] })).toBeNull();
    expect(readDig({ ...small, strokesLeft: 'many' })).toBeNull();
  });
});

const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, index) => from + index);

describe('Archaeology', () => {
  let game: GameService;
  let archaeology: ArchaeologyService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    archaeology = TestBed.inject(ArchaeologyService);
  };
  /** Uncovers everything that is in the ground, and nothing else. */
  const digItAllUp = () => {
    const { finds } = game.dig()!;
    game.dig.update((dig) => ({ ...dig!, strokesLeft: 99 }));
    for (const tile of finds.flatMap(({ tiles }) => tiles)) game.strikeAt('trowel', tile);
  };
  const allPages = Object.fromEntries(RUINS.map(({ blueprint, pages }) => [blueprint, pages]));

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockImplementation(seeded(11));
    open();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should have a blueprint, four artefacts and a wonder in each ruin', () => {
    const blueprints = [...ANCIENT_LINES, ...DEVICES].map(({ id }) => id);
    expect(RUINS.map(({ blueprint }) => blueprint).sort()).toEqual(blueprints.sort());
    expect(new Set(ALL_ARTEFACTS.map(({ id }) => id)).size).toBe(40);
    for (const { artefacts, wonder } of RUINS) {
      expect(artefacts.length).toBe(RARITIES.length);
      expect(wonder.factor).toBeGreaterThanOrEqual(1.5);
    }
    for (const { id } of ANCIENT_LINES) {
      expect(ITEMS.filter(({ line }) => line === id).length).toBe(TIERS.length);
      expect(ITEM_LINES).toContain(id);
    }
  });

  it('should level up to the highest level', () => {
    for (let level = 2; level <= MAX_ARCHAEOLOGY; level++) {
      expect(archaeologyLevel(xpForArchaeology(level))).toBe(level);
      expect(archaeologyLevel(xpForArchaeology(level) - 1)).toBe(level - 1);
    }
    expect(archaeologyLevel(1e15)).toBe(MAX_ARCHAEOLOGY);
  });

  it('should make rare things likelier with luck, and leave wonders very rare', () => {
    const share = (luck: number, index: number) => {
      const random = seeded(5);
      const finds = range(0, 5_000).map(() => pickArtefact(RUINS[0], luck, random()));
      return finds.filter((each) => each === RUINS[0].artefacts[index]).length / 5_000;
    };
    expect(share(1, 0)).toBeCloseTo(0.6, 1);
    expect(share(1, 3)).toBeLessThan(0.03);
    expect(share(6, 3)).toBeGreaterThan(share(1, 3) * 2);
    expect(luckFor(1, false, 0)).toBe(1);
    expect(luckFor(MAX_ARCHAEOLOGY, true, 99)).toBeCloseTo(12);
    expect(WONDER_ODDS / 12).toBeGreaterThan(80);
  });

  it('should pay out a dig that found everything, and count the streak', () => {
    game.startDig(RUINS[0], false);
    expect(archaeology.isDigging()).toBe(true);
    game.startDig(RUINS[0], true); // one at a time
    expect(game.dig()!.rich).toBe(false);
    digItAllUp();
    expect(archaeology.isDigging()).toBe(false);
    expect(game.lastHaul()!.haul.swept).toBe(true);
    expect(game.lastHaul()!.haul.xp).toBeCloseTo(150);
    expect(archaeology.sweeps()).toBe(1);
    expect(archaeology.luck(false)).toBeCloseTo(1.1);
    expect(game.deedState().totals.dug).toBe(1);

    game.startDig(RUINS[0], false);
    while (archaeology.isDigging()) {
      const dig = game.dig()!;
      const empty = range(0, 36).find(
        (tile) => canStrike(dig, 'trowel', tile) && !findAt(dig, tile),
      );
      if (empty === undefined) break;
      game.strikeAt('trowel', empty);
    }
    expect(archaeology.sweeps()).toBe(0);
  });

  it('should bring leads with time, up to a limit, and spend them on the crew', () => {
    expect(archaeology.leads()).toBe(3);
    archaeology.pass(LEAD_SECONDS);
    expect(archaeology.leads()).toBe(4);
    archaeology.pass(LEAD_SECONDS * 100);
    expect(archaeology.leads()).toBe(MOST_LEADS);
    expect(archaeology.secondsToLead()).toBeNull();
    archaeology.bringLead(); // a gift is never lost, even when there are as many as time brings
    expect(archaeology.leads()).toBe(MOST_LEADS + 1);
    game.sendCrew(RUINS[0]);
    const { haul, byCrew } = game.lastHaul()!;
    expect(byCrew).toBe(true);
    expect(haul.digs).toBe(MOST_LEADS + 1);
    expect(haul.xp).toBeGreaterThan(0);
    expect(archaeology.leads()).toBe(haul.leads);
    expect(game.amounts().shards).toBe(haul.shards);
    game.startDig(RUINS[1], false); // still hidden
    expect(game.dig()).toBeNull();
  });

  it('should find the next ruin with the level and the leads for it', () => {
    game.findRuin();
    expect(archaeology.ruins().length).toBe(1);
    archaeology.load({ xp: xpForArchaeology(8), leads: 2 });
    game.findRuin();
    expect(archaeology.ruins().map(({ id }) => id)).toEqual(['house', 'mill']);
    expect(archaeology.leads()).toBe(0);
  });

  it('should only find the last ruin once the story has got down to it', () => {
    const story = TestBed.inject(StoryService);
    const last = RUINS.at(-1)!;
    expect(CHAPTERS[last.chapter! - 1].title).toBe('The bottom of the trench');
    const before = { xp: xpForArchaeology(last.level), leads: last.leads, ruins: RUINS.length - 1 };
    archaeology.load(before);
    story.load(last.chapter! - 1);
    expect(archaeology.waitsForChapter()).toBe(last.chapter);
    game.findRuin();
    expect(archaeology.hidden()).toBe(last);
    expect(archaeology.leads()).toBe(last.leads); // it doesn't cost anything to try
    const fixture = TestBed.createComponent(DigSite);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent).toContain('Needs chapter 30');
    expect(page.textContent).not.toContain(last.name);

    story.load(last.chapter);
    expect(archaeology.waitsForChapter()).toBeNull();
    game.findRuin();
    expect(archaeology.hidden()).toBeNull();

    // Somebody who found it before it had to wait still has it.
    story.load(0);
    archaeology.load({ ...before, ruins: RUINS.length });
    expect(archaeology.ruins()).toContain(last);
  });

  it('should open ancient equipment with a blueprint, with two traits', () => {
    const lines = () => game.nextItems().map(({ line }) => line);
    game.amounts.update((amounts) => ({ ...amounts, mana: 1e9, plank1: 99, shards: 99 }));
    const crook = ITEMS.find(({ id }) => id === 'crook1')!;
    game.craft(crook);
    expect(game.isCrafted(crook)).toBe(false);
    expect(lines()).not.toContain('crook');
    archaeology.load({ pages: { crook: 4 } });
    expect(lines()).toContain('crook');
    expect(lines()).not.toContain('crown');
    game.craft(crook);
    expect(game.isEquipped(crook)).toBe(true);
    expect(game.multipliers().magic).toBeCloseTo(1.2);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.1);
    game.improvements.update((all) => ({ ...all, crook1: 10 }));
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.2);
  });

  it('should mend devices with shards, also past the size of any store', () => {
    const clock = DEVICES.find(({ id }) => id === 'clock')!;
    game.amounts.update((amounts) => ({ ...amounts, shards: 5_000 }));
    expect(game.isFull('shards')).toBe(false);
    game.mend(clock);
    expect(archaeology.rank(clock)).toBe(0);
    archaeology.load({ pages: allPages });
    for (let each = 0; each < 12; each++) game.mend(clock);
    expect(archaeology.rank(clock)).toBe(10);
    expect(game.amounts().shards).toBe(
      5_000 - range(0, 10).reduce((sum, rank) => sum + deviceCost(rank), 0),
    );
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.1);
  });

  it('should give small bonuses for artefacts and a massive one for a wonder', () => {
    archaeology.load({ copies: { spoon: 6, comb: 1 }, wonders: ['archive'] });
    expect(archaeology.artefactBonus(RUINS[0])).toBeCloseTo(0.006 + 0.015);
    expect([0, 1, 2, 3, 5, 6, 50].map(artefactRank)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect(game.multipliers().magic).toBeCloseTo(5);
    const stats = TestBed.inject(CharacterService)
      .groups()
      .flatMap((group) => group.stats);
    expect(stats.find(({ name }) => name === 'Magic upgrades')!.total).toBeCloseTo(4);
  });

  it('should find a wonder when luck says so, and only once', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    game.startDig(RUINS[0], false);
    game.strikeAt('trowel', glimmerAt(game.dig()!)!);
    vi.spyOn(Math, 'random').mockImplementation(seeded(2));
    digItAllUp();
    expect(archaeology.wonders()).toEqual(['house']);
    expect(game.log().join()).toContain('A wonder!');
    vi.spyOn(Math, 'random').mockReturnValue(0);
    game.startDig(RUINS[0], false);
    expect(glimmerAt(game.dig()!)).toBeNull();
  });

  it('should keep everything through a rewrite and a reload, but not a new game', () => {
    const story = TestBed.inject(StoryService);
    archaeology.load({ xp: 5_000, leads: 7, ruins: 3, pages: allPages, copies: { spoon: 2 } });
    game.startDig(RUINS[2], true);
    game.strikeAt('trowel', 0);
    game.amounts.update((amounts) => ({ ...amounts, shards: 1_234, mana: 50 }));
    vi.spyOn(story, 'finished').mockReturnValue(CHAPTERS.length);
    game.xp.update((xp) => {
      const next = { ...xp };
      for (const id of Object.keys(next) as (keyof typeof next)[]) next[id] = 1e9;
      return next;
    });
    game.rewrite();
    expect(game.amounts()).toMatchObject({ shards: 1_234, mana: 0 });
    const before = archaeology.save();
    open();
    expect(archaeology.save()).toEqual({ ...before, leads: expect.closeTo(before.leads, 2) });
    expect(game.dig()!.open.length).toBeGreaterThan(0);
    expect(game.amounts().shards).toBe(1_234);
    game.reset();
    expect(archaeology.level()).toBe(1);
    expect(archaeology.ruins().length).toBe(1);
    expect(game.amounts().shards).toBe(0);
  });

  it('should leave ancient equipment on when the best items go on by themselves', () => {
    archaeology.load({ pages: allPages });
    game.crafted.set(['crook1', 'tools2']);
    game.equipped.update((worn) => ({ ...worn, hand: 'crook1' }));
    game.toggleTask(game.tasks[0]);
    expect(game.equipped().hand).toBe('crook1');
  });

  it('should keep the place of an older save in the story, and tell the player about the skill', () => {
    const totals = {
      mana: 1e9,
      gathered: 5e5,
      processed: 1e4,
      refined: 3_000,
      brewed: 500,
      carved: 1_000,
      bought: 500,
      crafted: 100,
    };
    const waking = { drawn: 4, given: [], woken: false, omens: 5 };
    open({ version: 3, savedAt: Date.now(), amounts: {}, totals, waking, chaptersRead: 13 });
    const story = TestBed.inject(StoryService);
    expect(story.finished()).toBe(15); // thirteen, and the two about digging that come before them
    expect(story.hasNew()).toBe(false);
    expect(game.deedState().totals.dug).toBe(60);
    expect(game.log().join()).toContain('Archaeology');
    game.save();
    open();
    expect(story.finished()).toBe(15);
    expect(game.log().join()).not.toContain('Archaeology');
  });

  it('should show the ground, the blueprints and the finds', async () => {
    vi.useRealTimers();
    open();
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    const text = () => page.querySelector('app-dig-site')!.textContent!;
    const button = (name: string) =>
      [...page.querySelectorAll<HTMLButtonElement>('app-dig-site button')].find((each) =>
        each.textContent!.includes(name),
      )!;
    view.activeTab.set('Explore');
    view.exploreArea.set('dig');
    await fixture.whenStable();
    expect(text()).toContain('Archaeology: level 1');
    expect(text()).toContain('1 in 1,000');
    button('Dig with a lead').click();
    await fixture.whenStable();
    const tiles = page.querySelectorAll<HTMLButtonElement>('.tile');
    expect(tiles.length).toBe(36);
    // A tile must not tell what is in it before it is open.
    expect(
      [...tiles].every((tile) =>
        /covered|slab/.test(tile.ariaLabel ?? tile.getAttribute('aria-label')!),
      ),
    ).toBe(true);
    expect([...tiles].every((tile) => tile.textContent!.trim() === '')).toBe(true);
    expect(page.querySelector('.tile app-find-picture')).toBeNull();
    expect(text()).not.toContain('ruins a blueprint page');
    button('Pickaxe').click();
    await fixture.whenStable();
    expect(text()).toContain('ruins a blueprint page');
    button('Trowel').click();
    await fixture.whenStable();
    const buried = TestBed.inject(GameService).dig()!.finds[0].tiles[0];
    tiles[buried].click();
    await fixture.whenStable();
    expect(tiles[buried].querySelector('app-find-picture')).not.toBeNull();
    digItAllUp();
    await fixture.whenStable();
    expect(text()).toContain('You found everything');

    view.digArea.set('blueprints');
    await fixture.whenStable();
    expect(text()).toContain('/ 4');
    view.digArea.set('finds');
    await fixture.whenStable();
    expect(text()).toContain('The turf house');
    expect(text()).toContain('Legendary');
  });

  it('should not show what the player missed, and only hint at it', async () => {
    vi.useRealTimers();
    open();
    const page = TestBed.createComponent(App);
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Explore');
    view.exploreArea.set('dig');
    game.startDig(archaeology.ruins()[0], false);
    const buried = new Set(game.dig()!.finds.flatMap(({ tiles }) => tiles));
    // Opens the empty ground first, until the strokes run out.
    for (let tile = 0; tile < 36; tile++) if (!buried.has(tile)) game.strikeAt('trowel', tile);
    for (let tile = 0; tile < 36; tile++) game.strikeAt('trowel', tile);
    expect(archaeology.isDigging()).toBe(false);
    await page.whenStable();
    const ground = page.nativeElement as HTMLElement;
    const { open: opened } = game.dig()!;
    const shown = ground.querySelectorAll('.tile app-find-picture').length;
    expect(shown).toBe([...buried].filter((tile) => opened.includes(tile)).length);
    expect(shown).toBeLessThan(buried.size);
    expect(ground.querySelector('app-dig-haul .missed')!.textContent!.trim()).not.toBe('');
  });

  it('should have a picture for every artefact, and show the one that comes home', () => {
    expect(Object.keys(ARTEFACT_DRAWINGS).sort()).toEqual(ALL_ARTEFACTS.map(({ id }) => id).sort());
    vi.spyOn(Math, 'random').mockImplementation(seeded(5));
    let seen = 0;
    for (let each = 0; each < 30; each++) {
      game.startDig(RUINS[0], false);
      const buried = game.dig()!.finds.flatMap(({ artefact }) => artefact ?? []);
      expect(buried.length).toBe(
        game.dig()!.finds.filter(({ kind }) => kind === 'artefact').length,
      );
      const count = (id: string) => archaeology.copies()[id] ?? 0;
      const before = Object.fromEntries(buried.map((id) => [id, count(id)]));
      digItAllUp();
      for (const id of new Set(buried)) {
        expect(count(id) - before[id]).toBe(buried.filter((other) => other === id).length);
      }
      seen += buried.length;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('should use the blue of a blueprint for nothing else in the ground', () => {
    const draw = (kind: (typeof FIND_KINDS)[number]['id'], artefact: string | null = null) => {
      const picture = TestBed.createComponent(FindPicture);
      picture.componentRef.setInput('kind', kind);
      picture.componentRef.setInput('artefact', artefact);
      picture.detectChanges();
      return decodeURIComponent((picture.nativeElement as HTMLElement).querySelector('img')!.src);
    };
    const [blue] = FIND_PAINTS.plan;
    expect(draw('page')).toContain(blue);
    for (const { id } of FIND_KINDS.filter(({ id }) => id !== 'page')) {
      expect(draw(id)).toContain('<path');
      expect(draw(id)).not.toContain(blue);
    }
    const drawn = ALL_ARTEFACTS.map(({ id }) => draw('artefact', id));
    expect(drawn.join()).not.toContain(blue);
    // And no other paint is a blue of its own.
    for (const [name, [colour]] of Object.entries(FIND_PAINTS)) {
      const [red, green, blueness] = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
      if (!name.startsWith('plan')) {
        expect(blueness).toBeLessThanOrEqual(Math.max(red, green));
      }
    }
    // Every artefact has a picture of its own.
    const shapes = new Set(drawn.map((each) => each.match(/ d="[^"]*"/g)!.join()));
    expect(shapes.size).toBe(ALL_ARTEFACTS.length);
  });

  it('should say what the pickaxe ruined, and which pages the player has already', async () => {
    vi.useRealTimers();
    open();
    const page = TestBed.createComponent(App);
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Explore');
    view.exploreArea.set('dig');
    const text = async (finds: Dig['finds']) => {
      game.startDig(RUINS[0], false);
      archaeology.dig.update((dig) => ({
        ...dig!,
        finds,
        slabs: [],
        open: [],
        strokes: 40,
        strokesLeft: 40,
        helper: null,
        second: null,
      }));
      digItAllUp();
      await page.whenStable();
      return (page.nativeElement as HTMLElement).querySelector('app-dig-haul')!.textContent!;
    };
    const blueprint = { kind: 'page' as const, tiles: [0, 1, 6, 7], chipped: false };
    const spoon = { kind: 'artefact' as const, tiles: [20, 26, 27], chipped: true };
    const broken = await text([{ ...blueprint, chipped: true }, spoon]);
    expect(broken).toContain('You uncovered everything');
    expect(broken).toContain('1 blueprint page ruined by your pickaxe');
    expect(broken).toContain('1 artefact ruined by your pickaxe');
    expect(archaeology.pages()[RUINS[0].blueprint] ?? 0).toBe(0);

    const whole = await text([blueprint]);
    expect(whole).toContain('You found everything');
    expect(whole).toContain('1 blueprint page');
    expect(whole).not.toContain('ruined');
    expect(archaeology.pages()[RUINS[0].blueprint]).toBe(1);

    archaeology.pages.set({ [RUINS[0].blueprint]: RUINS[0].pages });
    expect(await text([blueprint])).toContain('1 blueprint page you already have');
  });
});
