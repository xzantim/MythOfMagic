import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { TapGuard } from './tap-guard';
import { TotalsService } from './totals.service';
import { VIEW_KEY, ViewState } from './view-state';

describe('App', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Myth of Magic');
  });

  it('should open Story when the player taps the title', async () => {
    const fixture = TestBed.createComponent(App);
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Gather');
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('h1 button')!.click();
    await fixture.whenStable();
    expect(view.activeTab()).toBe('Story');
    expect(compiled.querySelector('app-story')).not.toBeNull();
  });

  it('should show the active task on every tab', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const activeTask = () => compiled.querySelector('.active-task')?.textContent;
    expect(activeTask()).toContain('No active task');

    const game = TestBed.inject(GameService);
    game.toggleTask(game.tasks[0]);
    const tabs = compiled.querySelectorAll<HTMLButtonElement>('.tab');
    expect(tabs.length).toBe(11);
    for (const tab of tabs) {
      tab.click();
      await fixture.whenStable();
      expect(activeTask()).toContain('Forage herbs');
    }
  });

  it('should craft an item on the Crafting tab and equip it on the Equipment tab', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // an ordinary staff, not a fine one
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.amounts.update((amounts) => ({ ...amounts, mana: 150, plank1: 5, bar1: 1 }));
    const compiled = fixture.nativeElement as HTMLElement;
    const text = () => compiled.querySelector('main')?.textContent;
    const click = async (name: string, within = 'main') => {
      const buttons = [...compiled.querySelectorAll<HTMLButtonElement>(`${within} button`)];
      buttons.find((button) => button.textContent?.includes(name))!.click();
      await fixture.whenStable();
    };
    await fixture.whenStable();
    await click('Equipment', 'nav');
    expect(text()).toContain('Hand: empty');

    await click('Make something for this slot');
    await vi.waitUntil(() => text()?.includes('Pine staff'), 10_000);
    await click('Pine staff');
    await click('Magic', 'nav');
    await click('Crafting', 'nav');
    expect(text()).toContain('Improve'); // still at Equipment after leaving the tab

    await click('See what you’re wearing');
    expect(text()).toContain('Hand: Pine staff');
    await click('Pine staff');
    expect(text()).toContain('Hand: empty');
  });

  it('should show the reached tiers and only the next one', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.xp.update((xp) => ({ ...xp, foraging: 400 })); // level 5
    const compiled = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    [...compiled.querySelectorAll<HTMLButtonElement>('nav .tab')][2].click();
    await fixture.whenStable();
    const names = [...compiled.querySelectorAll('app-task-list .card-name')].map((name) =>
      name.textContent?.trim(),
    );
    expect(names).toEqual([
      'Forage herbs',
      'Forage fieldcaps',
      'Forage moonpetals',
      'Forage dewberries',
    ]);
    expect(compiled.querySelector('app-gather')?.textContent).toContain('Needs level 8');
  });

  it('should mark a new chapter until the player opens the Story tab', async () => {
    // Without this, a slow computer lets the game finish a deed meanwhile, and that is news as well.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const fixture = TestBed.createComponent(App);
    const compiled = fixture.nativeElement as HTMLElement;
    const nav = () => compiled.querySelector('nav')?.textContent;
    const tabs = () => compiled.querySelectorAll<HTMLButtonElement>('nav .tab');
    await fixture.whenStable();
    expect(compiled.querySelector('main')?.textContent).toContain('The book in the crate');
    tabs()[1].click();
    await fixture.whenStable();
    expect(nav()).not.toContain('New');

    TestBed.inject(TotalsService).count('gathered', 100);
    await fixture.whenStable();
    expect(nav()).toContain('New');

    tabs()[0].click();
    await fixture.whenStable();
    expect(compiled.querySelector('main')?.textContent).toContain('Chapter 1: The first word');
    expect(nav()).not.toContain('New');
  });

  it('should show every unlocked resource, even at 0, with the newest tier first', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.xp.update((xp) => ({ ...xp, foraging: 2_000 })); // level 14, so tiers 1 to 3
    const view = TestBed.inject(ViewState);
    view.openGroups.set(['plants', 'wood', 'metals', 'rare']);
    view.showEmpty.set(true);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const names = [...page.querySelectorAll('app-inventory app-resource-line')].map((line) =>
      line.textContent?.trim(),
    );
    const place = (name: string) => names.findIndex((text) => text?.startsWith(name));
    expect(place('Emberroots')).toBeGreaterThan(-1);
    expect(place('Moonpetals')).toBeGreaterThan(place('Emberroots'));
    for (const name of ['Herbs', 'Fieldcaps', 'Herb cloth', 'Herb essence', 'Pine logs', 'Amber']) {
      expect(place(name), name).toBeGreaterThan(0);
    }
    expect(place('Moonpetal cloth')).toBe(-1); // needs a higher Processing level
    expect(page.querySelector('app-inventory')?.textContent).not.toContain('Older');
  });

  it('should show every tier of the actions, with consuming herbs under its own heading', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.xp.update((xp) => ({ ...xp, foraging: 100_000 }));
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Magic');
    view.magicArea.set('actions');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('app-action-cards h2')?.textContent).toBe('Consume plants');
    const names = [...page.querySelectorAll('app-action-cards .card-name')].map((name) =>
      name.textContent?.trim(),
    );
    expect(names.length).toBeGreaterThan(6);
    expect(names).toContain('Consume herbs');
    expect(names).toContain('Channel herb essence');
  });

  it('should let the player consume a plant that they can’t forage yet', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Magic');
    view.magicArea.set('actions');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const card = (id: string) => page.querySelector<HTMLButtonElement>(`[data-tour="${id}"]`);
    expect(card('consume.plant4')).toBeNull();

    game.amounts.update((amounts) => ({ ...amounts, plant4: 1 })); // such as from a dig
    await fixture.whenStable();
    expect(card('consume.plant3')).toBeNull();
    expect(card('channel.plantEssence4')).toBeNull();
    card('consume.plant4')!.click();
    await fixture.whenStable();
    expect(game.amounts().plant4).toBe(0);
    expect(game.amounts().mana).toBeGreaterThan(0);
    // It stays while the player is here, so that no other card moves under their finger.
    expect(card('consume.plant4')?.disabled).toBe(true);

    view.magicArea.set('upgrades');
    await fixture.whenStable();
    view.magicArea.set('actions');
    await fixture.whenStable();
    expect(card('consume.plant4')).toBeNull();
    expect(card('consume.plant1')).not.toBeNull();
  });

  it('should always open on the story, and remember what the player chose on the other tabs', async () => {
    let fixture = TestBed.createComponent(App);
    const main = () => (fixture.nativeElement as HTMLElement).querySelector('main')?.textContent;
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Crafting');
    view.processingArea.set('refine');
    await fixture.whenStable();
    expect(main()).toContain('Refining: level 1');

    TestBed.resetTestingModule();
    fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(main()).toContain('The Waking: 0 of 9 circles drawn');
    TestBed.inject(ViewState).activeTab.set('Crafting');
    await fixture.whenStable();
    expect(main()).toContain('Refining: level 1');
  });

  it('should show what happened while the player was away until they close it', async () => {
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    const dialog = () => page.querySelector('app-welcome-back dialog')!;
    TestBed.inject(GameService).awayReport.set({
      hasStopped: false,
      seconds: 3_600,
      chapters: 0,
      familiars: [],
      plants: [],
      eggs: 2,
      travellers: ['Hedgehog'],
      levels: [],
      mana: 0,
      manaFull: false,
      materials: [],
      visit: null,
      hadSideTask: false,
      tools: [],
      cartLoads: 2,
      waited: { id: 'log1', seconds: 7_800 },
      task: null,
    });
    await fixture.whenStable();
    expect(dialog().textContent).toContain('Hedgehog is back from a trip');
    expect(dialog().textContent).toContain('Your carts took 2 loads to the valley');
    expect(dialog().textContent).toContain('waited for 2h 10m');
    dialog().querySelector<HTMLButtonElement>('.end button')!.click();
    await fixture.whenStable();
    expect(dialog().textContent!.trim()).toBe('');
  });

  it('should not let a double tap undo itself', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    const page = fixture.nativeElement as HTMLElement;
    TestBed.inject(ViewState).activeTab.set('Gather');
    await fixture.whenStable();
    const card = page.querySelector<HTMLButtonElement>('[data-tour="gather.plant1"]')!;
    card.click();
    card.click();
    expect(game.activeTask()?.id).toBe('gather.plant1');
    await fixture.whenStable();
    // Stop turns into a button that starts the task again, in the same place.
    const button = () => page.querySelector<HTMLButtonElement>('app-active-task button')!;
    button().click();
    await fixture.whenStable();
    expect(button().textContent).toContain('again');
    button().click();
    expect(game.activeTask()).toBe(null);
  });

  it('should tell a double tap from two taps', () => {
    const guard = new TapGuard();
    const at = (timeStamp: number) => ({ timeStamp }) as Event;
    expect(guard.isDouble(at(0), 'a')).toBe(false);
    expect(guard.isDouble(at(200), 'a')).toBe(true);
    expect(guard.isDouble(at(250), 'b')).toBe(false); // something else
    expect(guard.isDouble(at(1_000), 'b')).toBe(false);
  });

  it('should only put one task on the side, and then start tasks as usual', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    const view = TestBed.inject(ViewState);
    const page = fixture.nativeElement as HTMLElement;
    TestBed.inject(PrestigeService).seals.set(1);
    view.activeTab.set('Gather');
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('[data-tour="side"]')!.click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('[data-tour="gather.plant1"]')!.click();
    expect(game.sideTasks().map(({ id }) => id)).toEqual(['gather.plant1']);
    expect(game.activeTask()).toBe(null);
    view.family.set('wood');
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('[data-tour="gather.log1"]')!.click();
    expect(game.activeTask()?.id).toBe('gather.log1');
    expect(game.sideTasks().map(({ id }) => id)).toEqual(['gather.plant1']);
  });

  it('should ignore a damaged view', async () => {
    localStorage.setItem(VIEW_KEY, '{"family":"Nowhere","batch":7}');
    expect(TestBed.inject(ViewState).family()).toBe('plants');
    TestBed.resetTestingModule();
    localStorage.setItem(VIEW_KEY, 'null');
    expect(TestBed.inject(ViewState).batch()).toBe('1');
  });
});
