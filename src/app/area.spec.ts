import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameService } from './game.service';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';

describe('Areas that open later', () => {
  beforeEach(() => localStorage.clear());

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    /** The names of the areas on the screen now. */
    const names = async () => {
      await fixture.whenStable();
      return [...page.querySelectorAll('main .areas button')].map((each) =>
        each.textContent!.trim(),
      );
    };
    const tab = (name: string) =>
      page.querySelector(`nav [data-tour="tab.${name}"]`)!.textContent!.trim();
    const count = TestBed.inject(TotalsService);
    return { fixture, view, names, tab, count, game: TestBed.inject(GameService) };
  };

  it('should only show a new player what they can use', async () => {
    const { view, names } = await open();
    view.activeTab.set('Magic');
    expect(await names()).toEqual(['Make mana', 'Upgrades']);
    view.activeTab.set('Crafting');
    expect(await names()).toEqual(['Processing', 'Equipment']);
    view.activeTab.set('Explore');
    expect(await names()).toEqual([]); // with only the dig, there's nothing to choose
    view.activeTab.set('Equipment');
    expect(await names()).toEqual([]); // the outfits and the familiars come later
  });

  it('should mark an area that opens until the player has been there', async () => {
    const { view, names, tab, count, game } = await open();
    view.activeTab.set('Crafting');
    await names();
    count.count('refined');
    expect(await names()).toEqual(['Processing', 'Runecrafting •', 'Equipment']);
    expect(tab('Crafting')).toContain('New');
    expect(game.log()[0]).toBe('New on the Crafting tab: Runecrafting.');
    view.craftingArea.set('carve');
    await names();
    view.craftingArea.set('processing');
    expect(await names()).toEqual(['Processing', 'Runecrafting', 'Equipment']);
    expect(tab('Crafting')).not.toContain('New');

    // The areas inside another one have a dot there too, so that the player can follow them.
    count.count('crafted');
    expect(await names()).toEqual(['Processing', 'Runecrafting', 'Equipment •']);
    expect(game.log()[0]).toBe(
      'New on the Crafting tab, under Equipment: Improve, Enchant and Write.',
    );
    expect(tab('Crafting')).toContain('New');
    expect(tab('Equipment')).not.toContain('New');
    view.craftingArea.set('equipment');
    for (const area of ['improve', 'enchant', 'write'] as const) {
      view.benchArea.set(area);
      await names();
    }
    expect(tab('Crafting')).not.toContain('New');
  });

  it('should show everything after a rewrite, without calling it new in a loaded game', async () => {
    const { view, names, count, game } = await open();
    count.count('rewritten');
    const backup = game.backup();
    game.reset();
    view.resetTips();
    view.activeTab.set('Crafting');
    expect(await names()).toEqual(['Processing', 'Equipment']);
    expect(game.restore(backup)).toBe(true);
    expect(await names()).toEqual(['Processing', 'Alchemy', 'Runecrafting', 'Equipment']);
    expect(view.newAreas()).toEqual([]);
  });

  it('should keep the area that the player is at', async () => {
    const { fixture, view, names } = await open();
    view.showTips('potions');
    await names();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('main [data-tour="area.concentrate"]')).toBeTruthy();
    view.alchemyArea.set('brew');
    await names();
    expect(page.querySelector('main [data-tour="area.concentrate"]')).toBeNull();
  });
});
