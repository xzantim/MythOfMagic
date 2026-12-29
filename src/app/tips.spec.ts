import { TestBed } from '@angular/core/testing';
import { AttributeService } from './attribute.service';
import { App } from './app';
import { createDig, findAt, hintAt, wholeFinds } from './dig';
import { GameService } from './game.service';
import { GuildPlanner } from './guild-planner.service';
import { InterludeService } from './interlude.service';
import { TipService } from './tip.service';
import { GUIDES } from './tips.data';
import { MasteryService } from './mastery.service';
import { LEVELS_PER_WISDOM } from './perks.data';
import { PrestigeService } from './prestige.service';
import { MomentService } from './moment.service';
import { QuestPlanner } from './quest-planner.service';
import { MOMENTS } from './moments.data';
import { TotalsService } from './totals.service';
import { TutorialService } from './tutorial.service';
import { GUIDE_IDS, ViewState } from './view-state';
import { DivinityService } from './divinity.service';
import { WakingService } from './waking.service';
import { WispService } from './wisp.service';
import { HOUSE_CHAPTER } from './listening.data';
import { SCENES } from './listening-texts.data';
import { ListeningService } from './listening.service';
import { StoryService } from './story.service';

describe('Tips', () => {
  beforeEach(() => localStorage.clear());

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    // The page loads the tips late, and on a busy computer that takes a moment longer.
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-tips'), 10_000);
    const view = TestBed.inject(ViewState);
    const tips = TestBed.inject(TipService);
    const page = fixture.nativeElement as HTMLElement;
    const game = TestBed.inject(GameService);
    const id = () => tips.tip()?.id;
    /** Reads every tip that comes up, and returns their ids. */
    const readAll = async () => {
      const seen: string[] = [];
      for (await fixture.whenStable(); tips.tip() && seen.length < 20; await fixture.whenStable()) {
        const target = tips.target()!;
        expect(page.querySelector(`[data-tour="${target}"]`), `${id()}: ${target}`).toBeTruthy();
        expect(tips.text().join(' ')).not.toContain('undefined');
        seen.push(id()!);
        tips.next();
      }
      return seen;
    };
    TestBed.inject(TutorialService).stop();
    return { fixture, page, view, tips, game, id, readAll };
  };

  it('should have short tips with ids of their own guide', () => {
    const ids = GUIDES.flatMap(({ id, groups }) =>
      groups.flatMap(({ tips }) => {
        for (const tip of tips) expect(tip.id.startsWith(`${id}.`), tip.id).toBe(true);
        return tips.map((tip) => tip.id);
      }),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should start on the first visit to a screen, but not during the tutorial', async () => {
    const { fixture, page, view, id } = await open();
    TestBed.inject(TutorialService).start();
    view.exploreArea.set('dig');
    view.activeTab.set('Explore');
    await fixture.whenStable();
    expect(id()).toBeUndefined();
    expect(view.guides.archaeology()).toBe('new');

    TestBed.inject(TutorialService).stop();
    await fixture.whenStable();
    expect(id()).toBe('archaeology.ruin');
    expect(page.querySelector('app-tips')!.textContent).toContain('A house under the grass');

    view.activeTab.set('Magic');
    await fixture.whenStable();
    expect(id()).toBeUndefined();
  });

  it('should explain a dig while the player digs', async () => {
    const { fixture, page, view, tips, game, id, readAll } = await open();
    view.exploreArea.set('dig');
    view.activeTab.set('Explore');
    expect(await readAll()).toEqual(['archaeology.ruin', 'archaeology.start']);

    // With a random number that is always 0, the ground is always the same.
    const plan = { level: 1, rich: false, hasPages: true, hasWonder: false, luck: 1 };
    const dig = createDig('house', plan, () => 0);
    game.dig.set(dig);
    expect(await readAll()).toEqual([
      'archaeology.ground',
      'archaeology.strokes',
      'archaeology.first',
    ]);
    const pot = dig.finds.find(({ tiles }) => tiles.length === 2)!;
    game.strikeAt('trowel', pot.tiles[0]);
    await fixture.whenStable();
    expect(id()).toBe('archaeology.part');
    expect(page.querySelector('app-tips')!.textContent).toContain('half of a pot of shards');
    // It goes once it's no longer true, and comes back another time.
    while (wholeFinds(game.dig()!).length === 0) game.strikeAt('trowel', pot.tiles[1]);
    // The page looks at the tip now and then, also before the next one has come.
    expect(id()).toBe('archaeology.part');
    expect(tips.target()).toBeNull();
    expect(tips.text()).toEqual([]);
    await fixture.whenStable();
    expect(id()).toBe('archaeology.whole');
    expect(view.seenTips()).not.toContain('archaeology.part');
    await readAll();

    const beside = Array.from({ length: 36 }, (_, tile) => tile).find(
      (tile) => !findAt(dig, tile) && hintAt(dig, tile) > 0 && !dig.slabs.includes(tile),
    )!;
    game.strikeAt('trowel', beside);
    await fixture.whenStable();
    expect(id()).toBe('archaeology.number');
    expect(tips.target()).toBe(`tile.${beside}`);
  });

  it('should tell what the first item still needs, and when the player can make it', async () => {
    const { fixture, view, tips, game, id, readAll } = await open();
    view.activeTab.set('Equipment');
    expect(await readAll()).toEqual(['equipment.worn', 'equipment.go']);
    view.activeTab.set('Crafting');
    view.craftingArea.set('equipment');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-workbench'), 10_000);
    await fixture.whenStable();
    expect(id()).toBe('equipment.first');
    tips.next();
    game.amounts.update((amounts) => ({ ...amounts, mana: 200, plank1: 3 }));
    await fixture.whenStable();
    expect(tips.text()[0]).toBe('You’re still short of 2 pine planks and 1 copper bar.');
    tips.next();
    game.amounts.update((amounts) => ({ ...amounts, plank1: 5, bar1: 1 }));
    await fixture.whenStable();
    expect(id()).toBe('equipment.make');
    game.craft(game.items.find(({ id: item }) => item === 'staff1')!);
    await fixture.whenStable();
    expect(id()).toBe('equipment.made');
    // What levels do, and what a rewrite does to them.
    expect(await readAll()).toEqual([
      'equipment.made',
      'equipment.level',
      'equipment.rewrite',
      'equipment.more',
    ]);
    for (const area of ['improve', 'enchant', 'write'] as const) {
      view.benchArea.set(area);
      expect((await readAll()).length, area).toBeGreaterThan(0);
    }
  });

  it('should explain the guilds before and after they open', async () => {
    const { view, game, readAll } = await open();
    view.exploreArea.set('guilds');
    view.activeTab.set('Explore');
    expect(await readAll()).toEqual(['guilds.what', 'guilds.closed']);
    game.xp.update(
      (xp) => Object.fromEntries(Object.keys(xp).map((id) => [id, 5_000])) as typeof xp,
    );
    expect(await readAll()).toEqual(['guilds.choose', 'guilds.bonuses', 'guilds.one']);
    TestBed.inject(GuildPlanner).join('farmers');
    expect(await readAll()).toEqual(['guilds.part', 'guilds.later', 'guilds.ask']);
  });

  it('should explain what the tutorial leaves for later, on the first visit there', async () => {
    const { fixture, view, tips, readAll } = await open();
    expect(await readAll()).toEqual([]); // the story tab, before the first chapter
    TestBed.inject(TotalsService).count('gathered', 100);
    expect(await readAll()).toEqual(['story.areas']);
    // A scene in the first telling brings the rituals.
    TestBed.inject(InterludeService).notice(6, 200);
    expect(await readAll()).toEqual(['story.rituals']);
    view.storyArea.set('rewrite');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-rewrite'), 10_000);
    expect(await readAll()).toEqual(['story.rewrite']);

    view.craftingArea.set('alchemy');
    view.activeTab.set('Crafting');
    expect(await readAll()).toEqual(['brewing.potions']);
    view.craftingArea.set('carve');
    expect(await readAll()).toEqual(['brewing.runes']);

    view.craftingArea.set('alchemy');
    view.alchemyArea.set('concentrate');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-concentrate'), 10_000);
    expect(await readAll()).toEqual(['potions.concentrate', 'potions.tiers']);
    view.step.set('3');
    expect(await readAll()).toEqual(['potions.drawbacks']);
    view.activeTab.set('Magic');
    view.magicArea.set('potions');
    await fixture.whenStable();
    expect(tips.text()[0]).toContain('One tonic, one oil and one tincture');
    TestBed.inject(PrestigeService).path.set('alchemist');
    expect(tips.text()[0]).toContain('Two tonics, two oils and two tinctures');
    expect(await readAll()).toEqual(['potions.use']);

    view.activeTab.set('Character');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-character'), 10_000);
    expect(await readAll()).toEqual(['character.book']);

    // Mastery only has something to do once there's some wisdom to spend.
    view.activeTab.set('Gather');
    expect(await readAll()).toEqual([]);
    const mastery = TestBed.inject(MasteryService);
    while (mastery.total() < LEVELS_PER_WISDOM) mastery.practise('plant1', 600);
    expect(await readAll()).toEqual(['mastery.wisdom']);
  });

  it('should explain the lodge after the Waking, and the pantheon once somebody sits there', async () => {
    const { fixture, view, readAll } = await open();
    TestBed.inject(WakingService).wakings.set(1);
    view.guides.basics.set('off');
    view.storyArea.set('lodge');
    view.activeTab.set('Story');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-lodge h2'), 10_000);
    expect(await readAll()).toEqual(['lodge.strength', 'lodge.pantheon']);
    const { past } = TestBed.inject(DivinityService);
    past.set([{ name: '', score: 65, seat: 'hearth' }]);
    expect(await readAll()).toEqual(['lodge.together', 'lodge.around']);
  });

  it('should show the tips of every screen again from Settings', async () => {
    const { fixture, view, tips } = await open();
    TestBed.inject(TotalsService).count('gathered', 100);
    TestBed.inject(WakingService).wakings.set(1); // the lodge is only there after the Waking
    TestBed.inject(AttributeService).isOpen.set(true); // and the Stair once the player has the map
    for (const guide of GUIDE_IDS) {
      view.guides[guide].set('off');
      view.showTips(guide);
      await fixture.whenStable();
      expect(tips.guides().map(({ id }) => id)).toContain(guide);
      expect(view.guides[guide]()).toBe('on');
    }
  });

  it('should explain the Temple once it’s open, and not to somebody who knows it', async () => {
    const { fixture, view, id, readAll } = await open();
    const temple = TestBed.inject(ListeningService);
    view.buildingLine.set('listening');
    view.activeTab.set('Buildings');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-listening-house'), 10_000);
    await fixture.whenStable();
    // Until then there's only a heap of stones.
    expect(id()?.startsWith('temple.') ?? false).toBe(false);
    TestBed.inject(StoryService).load(HOUSE_CHAPTER);
    const ofTemple = async () => (await readAll()).filter((each) => each.startsWith('temple.'));
    expect(await ofTemple()).toEqual(['temple.stages']);
    temple.hear(SCENES[0].id);
    temple.finishStage();
    expect(await ofTemple()).toEqual(['temple.jobs']);
    while (temple.finished() < 30) temple.finishStage();
    expect(await ofTemple()).toEqual(['temple.rooms']);
    temple.hear('hob');
    expect(await ofTemple()).toEqual(['temple.papers']);

    view.guides.temple.set('new');
    await fixture.whenStable();
    expect(view.guides.temple()).toBe('off');
  });

  it('should explain what the shorter tutorial leaves out, each at its own moment', async () => {
    const { fixture, view, game, readAll } = await open();
    game.owned.update((owned) => ({ ...owned, garden1: 1 }));
    view.activeTab.set('Buildings');
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-buildings'), 10_000);
    expect(await readAll()).toEqual(['basics.inventory']);

    view.activeTab.set('Gather');
    expect(await readAll()).toEqual([]);
    game.xp.update((xp) => ({ ...xp, foraging: 100 }));
    game.toggleTask(game.tasks[0]);
    expect(await readAll()).toEqual(['basics.levels', 'basics.lineUp']);
    game.toggleTask(game.tasks.find(({ id: task }) => task === 'gather.ore1')!);
    expect(await readAll()).toEqual(['basics.chance']);

    game.amounts.update((amounts) => ({ ...amounts, mana: 150, plant1: 10 }));
    expect(await readAll()).toEqual(['basics.research']);

    const planner = TestBed.inject(QuestPlanner);
    planner.update();
    view.exploreArea.set('quests');
    view.activeTab.set('Explore');
    expect(await readAll()).toEqual(['basics.quests']);
    planner.accept(planner.offers()[0].quest.id);
    expect(await readAll()).toEqual(['basics.yourQuest']);
  });

  it('should leave players alone who know the screen or don’t want tips', async () => {
    const { fixture, view, tips, id } = await open();
    view.activeTab.set('Equipment');
    await fixture.whenStable();
    tips.stop();
    await fixture.whenStable();
    expect(id()).toBeUndefined();
    view.showTips('equipment');
    await fixture.whenStable();
    expect(id()).toBe('equipment.worn');
  });

  it('should not explain a screen to someone who has used it a lot', async () => {
    const { fixture, view, game, id } = await open();
    game.amounts.update((amounts) => ({ ...amounts, mana: 900, plank1: 90, bar1: 90 }));
    for (const item of ['staff1', 'tools1', 'ring1', 'band1']) {
      game.craft(game.items.find((each) => each.id === item)!);
    }
    view.activeTab.set('Equipment');
    await fixture.whenStable();
    expect(id()).toBeUndefined();
    expect(view.guides.equipment()).toBe('off');
  });

  it('should explain wisps, events, the queue and stores when they first matter', async () => {
    const { fixture, page, view, tips, game, id } = await open();
    const wisps = TestBed.inject(WispService);
    view.activeTab.set('Gather');
    await fixture.whenStable();
    expect(id()).toBeUndefined();
    wisps.call();
    await fixture.whenStable();
    expect(id()).toBe('basics.wisp');
    expect(page.querySelector('[data-tour="wandering-wisp"]')).toBeTruthy();
    game.catchWisp();
    await fixture.whenStable();
    expect(view.seenTips()).toContain('basics.wisp');
    wisps.call();
    await fixture.whenStable();
    expect(id()).toBeUndefined(); // one time is enough

    TestBed.inject(MomentService).load({ waiting: MOMENTS[0].id });
    await fixture.whenStable();
    expect(id()).toBe('basics.event');
    expect(page.querySelector('[data-tour="moment"]')).toBeTruthy();
    game.chooseMoment(0);
    await fixture.whenStable();
    expect(id()).toBeUndefined();

    game.toggleTask(game.tasks[0]);
    game.queue.set([{ taskId: 'gather.log1', loops: 10, untilFull: false }]);
    view.queueOpen.set(true);
    await fixture.whenStable();
    expect(id()).toBe('basics.queue');
    tips.next();
    game.toggleTask(game.tasks.find(({ id: task }) => task === 'gather.ore1')!);
    await fixture.whenStable();
    expect(id()).toBe('basics.pause');
    expect(page.querySelector('[data-tour="queue"]')!.textContent).toContain('Carry on');
    game.startQueue();
    await fixture.whenStable();
    expect(id()).toBe('basics.chance'); // mining can go wrong
    tips.next();

    game.amounts.update((amounts) => ({ ...amounts, log1: game.caps().log1 }));
    await fixture.whenStable();
    expect(id()).toBe('basics.stores');
    expect(tips.text().join()).toContain('any more pine logs. ');
    expect(tips.text().join()).toContain('make your Timber yard bigger');
  });

  it('should explain empowering and refining where the player does them', async () => {
    const { fixture, page, view, tips, game, id, readAll } = await open();
    view.magicArea.set('upgrades');
    view.activeTab.set('Magic');
    game.owned.update((owned) => ({ ...owned, wisp: 9 }));
    expect(await readAll()).toEqual([]);
    game.owned.update((owned) => ({ ...owned, wisp: 10 }));
    await fixture.whenStable();
    expect(id()).toBe('basics.empower');
    expect(tips.text()[0]).toContain('You have 10 Wisps');
    game.amounts.update((amounts) => ({ ...amounts, mana: 900 }));
    game.empower(game.upgrades[0]);
    await fixture.whenStable();
    expect(id()).toBeUndefined();

    view.processingArea.set('refine');
    view.activeTab.set('Crafting');
    expect(await readAll()).toEqual(['basics.refine']);

    // These come from one guide, which the player can switch off anywhere.
    TestBed.inject(WispService).call();
    await fixture.whenStable();
    [...page.querySelectorAll<HTMLButtonElement>('app-tips button')]
      .find((each) => each.textContent!.includes('No more of these tips'))!
      .click();
    expect(view.guides.basics()).toBe('off');
  });
});
