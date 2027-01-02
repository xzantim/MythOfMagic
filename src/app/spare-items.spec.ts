import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ATTRIBUTE_OF } from './attributes.data';
import { CharacterService } from './character.service';
import { DreamFighter } from './dream-fighter.service';
import { FamiliarService } from './familiar.service';
import { ITEMS, ItemId, MAX_DISCOUNT, SLOTS, SPARE_LINES } from './game.data';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';

describe('the spare lines and the back slot', () => {
  let game: GameService;
  const item = (id: ItemId) => ITEMS.find((each) => each.id === id)!;
  const lines = () => game.nextItems().map(({ line }) => line);
  const meet = () =>
    TestBed.inject(FamiliarService).load({
      found: ['hedgehog'],
      companion: 'hedgehog',
      seen: 1,
    });
  const wear = (...ids: ItemId[]) => {
    game.crafted.update((all) => [...all, ...ids]);
    for (const id of ids) game.toggleEquipped(item(id));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    game = TestBed.inject(GameService);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should have a new kind for each slot and three for the back, all with two traits', () => {
    expect(SPARE_LINES).toHaveLength(8);
    for (const { id } of SLOTS) {
      const kinds = SPARE_LINES.filter((line) => item(`${line}1`).slot === id);
      expect(kinds, id).toHaveLength(id === 'back' ? 3 : 1);
    }
    for (const line of SPARE_LINES) {
      const tiers = ITEMS.filter((each) => each.line === line);
      const seconds = tiers.map(({ secondBonus }) => secondBonus!.amount);
      expect(new Set(seconds).size, line).toBe(tiers.length);
      expect(seconds, line).toEqual([...seconds].sort((a, b) => a - b));
      expect(tiers.every(({ bonus, secondBonus }) => bonus.id !== secondBonus!.id)).toBe(true);
    }
    for (const id of ['coat27', 'spectacles27'] as const) {
      expect(item(id).bonus.amount).toBeLessThan(MAX_DISCOUNT / 2);
    }
  });

  it('should show what only helps familiars once the player has met one', () => {
    expect(lines()).toContain('cape');
    expect(lines()).not.toContain('bell');
    expect(lines()).not.toContain('shoes');
    meet();
    expect(lines()).toContain('bell');
    expect(lines()).toContain('shoes');
  });

  it('should add both traits, and keep what is on the back in a save', () => {
    const before = game.multipliers();
    wear('cape5');
    expect(game.multipliers().taskSpeed).toBeCloseTo(before.taskSpeed + 0.18);
    expect(game.multipliers().xp).toBeCloseTo(before.xp + 0.075);
    game.save();
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    expect(game.equipped().back).toBe('cape5');
  });

  it('should load a save from before the back slot', () => {
    wear('staff1');
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete save.equipped.back;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    expect(game.equipped()).toMatchObject({ hand: 'staff1', back: null });
  });

  it('should let a bell teach the familiars that travel along, and say so', () => {
    const stat = () =>
      TestBed.inject(CharacterService)
        .groups()
        .flatMap(({ stats }) => stats)
        .find(({ name }) => name === 'How fast familiars learn')!;
    expect(stat().total).toBeCloseTo(0);
    wear('bell5');
    expect(stat().total).toBeCloseTo(0.18);
    const travel = vi.spyOn(TestBed.inject(FamiliarService), 'travel');
    game.toggleTask(game.tasks.find(({ id }) => id === 'gather.plant1')!);
    vi.advanceTimersByTime(30_000);
    const task = game.activeTask()!;
    expect(travel.mock.calls[0][0]).toBeCloseTo(task.seconds * 1.18, 0);
  });

  it('should count learning from research once', () => {
    game.ranks.update((ranks) => ({ ...ranks, fireside: 5 }));
    expect(game.multipliers().learning).toBe(1);
    const all = TestBed.inject(CharacterService).groups();
    const stat = all.flatMap(({ stats }) => stats).find(({ name }) => name.includes('learn'))!;
    expect(stat.total).toBeCloseTo(0.1);
  });

  it('should count the back in fights and for a full outfit', () => {
    wear('staff5', 'hood5', 'robe5', 'boots5', 'amulet5');
    const strength = () => TestBed.inject(DreamFighter)['equipment']();
    const stair = () => game['attributes'].wornStrength();
    const before = { strength: strength(), stair: stair() };
    expect(game.deedState()).toMatchObject({ slotsFilled: 5, outfitTier: 0 });
    wear('cloak5');
    expect(strength()).toBeCloseTo((before.strength * 6) / 5);
    expect(stair()).toBeCloseTo((before.stair * 6) / 5);
    expect(game.deedState()).toMatchObject({ slotsFilled: 6, outfitTier: 5 });
    for (const line of SPARE_LINES) expect(ATTRIBUTE_OF[line], line).toBeDefined();
  });
});
