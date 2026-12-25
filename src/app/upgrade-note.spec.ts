import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { BUILDING_LINES, ENCHANTMENTS, MAGIC_UPGRADES, RESEARCH } from './game.data';
import { GameService } from './game.service';
import { UPGRADE_NOTES } from './upgrade-note';
import { UpgradeCards } from './upgrade-cards';

describe('What the player sees in the things that they buy', () => {
  beforeEach(() => localStorage.clear());

  it('should have a line of its own for every Magic upgrade and building', () => {
    const ids = [...MAGIC_UPGRADES, ...BUILDING_LINES.flatMap(({ tiers }) => tiers)].map(
      ({ id }) => id,
    );
    for (const id of ids) expect(UPGRADE_NOTES[id], id).toBeTruthy();
    expect(Object.keys(UPGRADE_NOTES).sort()).toEqual([...ids].sort());
    expect(new Set(Object.values(UPGRADE_NOTES)).size).toBe(ids.length);
  });

  it('should use curly quotes, and stay short enough for a phone', () => {
    const short = [...RESEARCH, ...ENCHANTMENTS].map(({ text }) => text);
    for (const text of [...short, ...Object.values(UPGRADE_NOTES)]) {
      expect(text).not.toMatch(/['"]|\s$| {2}/);
      expect(text.length, text).toBeLessThanOrEqual(140);
    }
    for (const text of short) expect(text.length, text).toBeLessThanOrEqual(80);
  });

  it('should tell the player about the newest thing that they have', async () => {
    const game = TestBed.inject(GameService);
    const fixture = TestBed.createComponent(UpgradeCards);
    fixture.componentRef.setInput('upgrades', game.upgrades);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('app-upgrade-note')).toBeNull();

    game.owned.update((owned) => ({ ...owned, wisp: 3, lantern: 1 }));
    await fixture.whenStable();
    const note = page.querySelector('app-upgrade-note')!.textContent;
    expect(note).toContain('Spirit lantern.');
    expect(note).toContain(UPGRADE_NOTES['lantern']);
  });
});
