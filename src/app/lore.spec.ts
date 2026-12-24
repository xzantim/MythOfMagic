import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { ALL_ARTEFACTS, RUINS } from './archaeology.data';
import { EXAMINE_NOTES } from './examine.data';
import { ExamineService } from './examine.service';
import { RESOURCES } from './game.data';
import { GameService } from './game.service';
import { RUIN_TEXTS, RUNE_TEXTS, STRAY_TEXTS } from './lore.data';
import { LoreService } from './lore.service';
import { TotalsService } from './totals.service';
import { useOf } from './uses.data';
import { ViewState } from './view-state';

const ALL_TEXTS = [...RUIN_TEXTS.flatMap(({ texts }) => texts), ...RUNE_TEXTS, ...STRAY_TEXTS];

describe('The words of the lore', () => {
  it('should have something of its own to say about every resource and artefact', () => {
    const ids = [...RESOURCES, ...ALL_ARTEFACTS].map(({ id }) => id);
    for (const id of ids) expect(EXAMINE_NOTES[id], id).toBeTruthy();
    expect(Object.keys(EXAMINE_NOTES).sort()).toEqual([...ids].sort());
    expect(new Set(Object.values(EXAMINE_NOTES)).size).toBe(ids.length);
  });

  it('should have texts for every ruin, each with its own id', () => {
    expect(RUIN_TEXTS.map(({ ruin }) => ruin)).toEqual(RUINS.map(({ id }) => id));
    expect(new Set(ALL_TEXTS.map(({ id }) => id)).size).toBe(ALL_TEXTS.length);
  });

  it('should use curly quotes everywhere, like the rest of the game', () => {
    const words = ALL_TEXTS.flatMap(({ title, lines, note }) => [title, ...lines, note ?? '']);
    for (const text of [...words, ...Object.values(EXAMINE_NOTES)]) {
      expect(text).not.toMatch(/['"]|\.\.\.\.|\s$| {2}/);
    }
  });
});

describe('Lost texts', () => {
  let lore: LoreService;

  beforeEach(() => {
    localStorage.clear();
    lore = TestBed.inject(LoreService);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should always find the first text of a ruin, and the others now and then', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    expect(lore.dig('house', RUINS.slice(0, 1))?.id).toBe('house1');
    expect(lore.dig('house', RUINS.slice(0, 1))).toBeNull();
    vi.mocked(Math.random).mockReturnValue(0.1);
    expect(lore.dig('house', RUINS.slice(0, 1))?.id).toBe('house2');
    expect(lore.dig('house', RUINS.slice(0, 1))?.id).toBe('house3');
    expect(lore.dig('house', RUINS.slice(0, 1))).toBeNull();
    expect(lore.missing('house')).toBe(0);
  });

  it('should go back over the older ruins once the new one is empty', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const ruins = RUINS.slice(0, 2);
    const found = Array.from({ length: 7 }, () => lore.dig('mill', ruins)?.id);
    expect(found).toEqual(['mill1', 'mill2', 'mill3', 'house1', 'house2', 'house3', undefined]);
  });

  it('should keep what was found and read in a save, and survive a damaged one', () => {
    lore.dig('house', RUINS.slice(0, 1));
    expect(lore.hasNew()).toBe(true);
    lore.markRead(lore.from('house')[0]);
    expect(lore.hasNew()).toBe(false);
    const saved = JSON.parse(JSON.stringify(lore.save()));
    lore.load(null);
    expect(lore.found()).toEqual([]);
    lore.load(saved);
    expect(lore.found().map(({ id }) => id)).toEqual(['house1']);
    expect(lore.hasNew()).toBe(false);
    lore.load({ dug: { house: 99, mill: 'x' }, read: 5 } as never);
    expect(lore.found().length).toBe(3);
  });

  it('should say what every resource is for, but not an artefact', () => {
    for (const { id } of RESOURCES) expect(useOf(id), id).toBeTruthy();
    expect(useOf(RUINS[0].artefacts[0].id)).toBeNull();
  });

  it('should turn up while carving, and tell the player once', () => {
    vi.useFakeTimers();
    const game = TestBed.inject(GameService);
    TestBed.inject(TotalsService).count('carved', 10);
    vi.advanceTimersByTime(1_000);
    const lines = () => game.log().filter((text) => text.includes('Glow, in the beekeeper’s hand'));
    expect(lore.strays().map(({ id }) => id)).toEqual(['glow']);
    expect(lines().length).toBe(1);
    game.reset();
    expect(lore.found()).toEqual([]);
  });

  it('should show them on the Story tab, and open the card of a resource', async () => {
    TestBed.inject(ViewState).tutorial.set('off');
    const fixture = TestBed.createComponent(App);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.textContent).not.toContain('Lost texts');
    lore.dig('house', RUINS.slice(0, 1));
    TestBed.inject(ViewState).storyArea.set('lore');
    await fixture.whenStable();
    expect(page.textContent).toContain('Inside a cupboard door');
    expect(page.textContent).toContain('2 more to find by digging in the turf house');

    page.querySelector<HTMLButtonElement>('app-inventory button[title=Examine]')!.click();
    await fixture.whenStable();
    expect(TestBed.inject(ExamineService).shown()?.id).toBe('mana');
    expect(page.querySelector('app-examine-card')!.textContent).toContain('You have');
  });
});
