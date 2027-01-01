import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEEP_BACK, MOST_TOOLS, canAnimate } from './animation.data';
import { AnimationService } from './animation.service';
import { ArchaeologyService } from './archaeology.service';
import { CHALLENGES } from './challenges.data';
import { DEVICES } from './archaeology.data';
import { FestivalPlanner } from './festival-planner.service';
import { FESTIVALS } from './festivals.data';
import { FAMILIARS } from './familiars.data';
import { FamiliarService } from './familiar.service';
import {
  BUILDING_LINES,
  ENCHANTMENTS,
  MAGIC_ACTIONS,
  MAGIC_UPGRADES,
  RESOURCES,
  SKILLS,
  TASKS,
  TIERS,
  UPGRADES,
  WORDS,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { ListeningSite } from './listening-site.service';
import { ListeningService } from './listening.service';
import { MATERIALS } from './mastery.service';
import { MomentService } from './moment.service';
import { PATHS } from './paths.data';
import { PerkService } from './perk.service';
import { PERKS } from './perks.data';
import { PotionService } from './potion.service';
import { CONCENTRATIONS, MOST_BOTTLES, POTIONS } from './potions.data';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { QuestService } from './quest.service';
import { RITUALS } from './rituals.data';
import { SAVE_KEY } from './save.service';
import { STORES } from './storage.data';
import { StorageService } from './storage.service';
import { SCHOOLS, STUDIES } from './studies.data';
import { ApprenticeWorker } from './apprentice-worker.service';
import { JOBS, SHARES } from './apprentice.data';
import { ApprenticeService } from './apprentice.service';
import { EggService } from './egg.service';
import { GardenService } from './garden.service';
import { SecretService } from './secret.service';
import { OutfitService } from './outfit.service';
import { AttributeService } from './attribute.service';
import { ATTRIBUTE_IDS } from './attributes.data';
import { DelveFighter } from './delve-fighter.service';
import { NOTE_STEPS, NoteId } from './delve.data';
import { DelveService } from './delve.service';
import { DreamFighter } from './dream-fighter.service';
import { DreamService } from './dream.service';
import { SpellCaster } from './spell-caster.service';
import { SpellService } from './spell.service';
import { SPELLS } from './spells.data';
import { PEOPLE } from './quest-list.data';
import { WORKS } from './works.data';
import { WorksService } from './works.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { VoidCaller } from './void-caller.service';
import { GOLD } from './void.data';
import { VoidService } from './void.service';
import { GIFTS } from './waking.data';
import { PLACES, TRIP_HOURS } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

/** How long a slow test may take. The usual 5 seconds can be too short on a busy computer. */
const SLOW_TEST_MS = 60_000;

/**
 * Plays the real game by pressing anything at random, and checks after every step that nothing
 * impossible has happened. The other tests look at one system at a time. This one finds the trouble
 * between them. The "random" numbers come from a seed, so the same test always plays the same game.
 */
describe('Random play', () => {
  const START = Date.UTC(2026, 0, 1);

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.setSystemTime(START);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Returns a function like Math.random() that gives the same numbers each time for one seed. */
  function randomFrom(seed: number): () => number {
    let state = seed;
    return () => {
      state = (state * 48_271) % 2_147_483_647;
      return state / 2_147_483_647;
    };
  }

  /** Starts from a save at this level, with some of everything. */
  function startAt(level: number, seals: number): GameService {
    const game = TestBed.inject(GameService);
    const save = JSON.parse(game.backup());
    for (const { id } of SKILLS) save.xp[id] = xpForLevel(level);
    for (const { id } of RESOURCES)
      save.amounts[id] = id === 'mana' ? 10 ** (3 + level / 11) : 3_000;
    for (const id of MATERIALS) save.mastery[id] = 1_500 * level;
    save.storage = {
      levels: Object.fromEntries(STORES.map(({ id }) => [id, Math.floor(level / 8)])),
      wardSeconds: 0,
    };
    save.chaptersFinished = Math.min(30, Math.floor(level / 5));
    Object.assign(save.prestige, { rewrites: seals, seals });
    Object.assign(save.prestige, { foliosEarned: seals * 20, footnotesEarned: seals * 60 });
    save.familiars.found = FAMILIARS.slice(0, Math.floor(level / 13)).map(({ id }) => id);
    save.wayfaring.seconds = level * 5_000;
    save.archaeology.xp = level * 900;
    expect(game.restore(JSON.stringify(save))).toBe(true);
    return game;
  }

  it('should not freeze when something in the queue waits the whole time', () => {
    const game = startAt(200, 7);
    game.toggleTask(TASKS.find(({ id }) => id === 'gather.log1')!);
    game.amounts.update((amounts) => ({ ...amounts, ore1: 0 }));
    game.addToQueue(
      TASKS.find(({ id }) => id === 'process.ore1')!,
      10,
    );
    const before = game.deedState().totals.gathered;
    vi.setSystemTime(Date.now() + 8 * 3_600_000);
    vi.advanceTimersByTime(100);
    expect(game.linedUp().length).toBe(1);
    expect(game.deedState().totals.gathered).toBeGreaterThan(before + 1_000);
  });

  it('should not freeze after a night away with a short queue that repeats', () => {
    const game = startAt(120, 2);
    game.repeatQueue.set(true);
    for (const id of ['gather.log1', 'process.log1']) {
      game.addToQueue(
        TASKS.find((task) => task.id === id)!,
        10,
      );
    }
    const before = game.deedState().totals.processed;
    const publish = vi.spyOn(game.amounts, 'set');
    vi.setSystemTime(Date.now() + 8 * 3_600_000);
    vi.advanceTimersByTime(100);
    expect(game.deedState().totals.processed).toBeGreaterThan(before + 5_000);
    // Copying every amount for every loop is what takes so long.
    expect(publish.mock.calls.length).toBeLessThan(50);
  });

  it.each([false, true])(
    'should give the same for a long time away in one go and in many ticks (carts: %s)',
    (hasCarts) => {
      const playAway = (isSlow: boolean) => {
        TestBed.resetTestingModule();
        localStorage.clear();
        vi.setSystemTime(START);
        vi.spyOn(Math, 'random').mockImplementation(randomFrom(5));
        const game = startAt(120, 2);
        game.repeatQueue.set(true);
        // Without the processing, nothing but a cart makes room for more.
        for (const id of ['gather.log1', hasCarts ? 'gather.plant1' : 'process.log1']) {
          game.addToQueue(
            TASKS.find((task) => task.id === id)!,
            10,
          );
        }
        if (hasCarts) {
          const perks = TestBed.inject(PerkService);
          perks.offer(2, 1_000, false);
          game.choosePerk('cartWisp');
          TestBed.inject(WorksService).hasGiven.set(true);
          game.amounts.update((all) => ({ ...all, log1: game.caps().log1 }));
        }
        game.save();
        const save = localStorage.getItem(SAVE_KEY);
        // On a slow computer, every look at the clock is a while later than the last.
        let clock = 0;
        vi.spyOn(performance, 'now').mockImplementation(() => (clock += isSlow ? 1 : 0));
        vi.setSystemTime(START + 72 * 3_600_000);
        vi.advanceTimersByTime(100);
        let ticks = 1;
        for (; game.catchUp(); ticks++) {
          // Closing the page now must not keep half of it.
          expect(game.awayReport()).toBeNull();
          game.save();
          expect(localStorage.getItem(SAVE_KEY)).toBe(save);
          vi.advanceTimersByTime(100);
        }
        // The ticks after the first belong to the time after that.
        const { totals } = game.deedState();
        return { ticks, totals: { ...totals }, away: game.awayReport() };
      };
      const fast = playAway(false);
      const slow = playAway(true);
      expect(fast.ticks).toBe(1);
      expect(slow.ticks).toBeGreaterThan(3);
      expect(slow.totals).toEqual(fast.totals);
      expect(slow.away).toEqual(fast.away);
      expect(fast.away!.cartLoads > 0).toBe(hasCarts);
    },
  );

  it.each([
    { level: 1, seals: 0, seed: 11 },
    { level: 45, seals: 1, seed: 12 },
    { level: 120, seals: 2, seed: 13 },
    { level: 200, seals: 7, seed: 14 },
  ])(
    'should never reach an impossible state from level $level',
    ({ level, seals, seed }) => {
      const random = randomFrom(seed);
      vi.spyOn(Math, 'random').mockImplementation(randomFrom(seed + 1_000));
      const game = startAt(level, seals);
      const animation = TestBed.inject(AnimationService);
      const archaeology = TestBed.inject(ArchaeologyService);
      const familiars = TestBed.inject(FamiliarService);
      const moments = TestBed.inject(MomentService);
      const perks = TestBed.inject(PerkService);
      const planner = TestBed.inject(QuestPlanner);
      const caster = TestBed.inject(SpellCaster);
      const dreams = TestBed.inject(DreamService);
      const apprentice = TestBed.inject(ApprenticeService);
      const worker = TestBed.inject(ApprenticeWorker);
      const outfits = TestBed.inject(OutfitService);
      const garden = TestBed.inject(GardenService);
      const eggs = TestBed.inject(EggService);
      const fighter = TestBed.inject(DreamFighter);
      const attributes = TestBed.inject(AttributeService);
      const delve = TestBed.inject(DelveService);
      const stairs = TestBed.inject(DelveFighter);
      attributes.isOpen.set(true);
      const spells = TestBed.inject(SpellService);
      const prestige = TestBed.inject(PrestigeService);
      const quests = TestBed.inject(QuestService);
      const story = TestBed.inject(StoryService);
      const wayfaring = TestBed.inject(WayfaringService);

      const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];
      /** Does something with a random one from the list, if there is one. */
      const withAny = <T>(list: readonly T[], act: (each: T) => unknown) => {
        if (list.length > 0) act(pick(list));
      };
      /** Plays on as if the page had been asleep, which is much quicker than running every timer. */
      const pass = (seconds: number) => {
        vi.setSystemTime(Date.now() + seconds * 1_000);
        vi.advanceTimersByTime(500);
      };

      const oils = POTIONS.filter(({ family }) => family.id === 'wood');
      const tonics = POTIONS.filter(({ family }) => family.id === 'plants');
      const steps: (() => unknown)[] = [
        () =>
          withAny(
            TASKS.filter((task) => game.canStart(task)),
            (task) => game.toggleTask(task),
          ),
        () =>
          withAny(
            TASKS.filter((task) => game.isUnlocked(task)),
            (task) => game.toggleSideTask(task),
          ),
        () =>
          withAny(
            TASKS.filter((task) => game.canQueue(task)),
            (task) => game.addToQueue(task, pick([10, 100, null]), random() < 0.3),
          ),
        () => game.repeatQueue.set(random() < 0.7),
        () => {
          // One that a tool can't do changes nothing.
          game.toggleTool(pick(TASKS));
          game.toggleTool(pick(TASKS.filter(({ skill }) => skill === 'processing')));
          withAny(animation.tools(), ({ id }) =>
            animation.change(id, {
              keep: pick(KEEP_BACK).id,
              waitsWhenFull: random() < 0.5,
              isResting: random() < 0.2,
            }),
          );
        },
        () => game.do(pick(MAGIC_ACTIONS), pick([1, 10, Infinity])),
        () => game.buy(pick(UPGRADES), pick([1, 10, Infinity])),
        () => game.buyAll(pick([MAGIC_UPGRADES, ...BUILDING_LINES.map(({ tiers }) => tiers)])),
        () => game.empowerAll(UPGRADES),
        () => game.learnAll(),
        () => game.craftAll(),
        () => game.improveAll(),
        () =>
          withAny(game.usefulItems(), (item) =>
            game.enchant(item, pick(ENCHANTMENTS), pick([1, Infinity])),
          ),
        () =>
          withAny(game.usefulItems(), (item) =>
            game.write(item, pick(WORDS), pick([null, ...TIERS])),
          ),
        () => spells.tier.set(pick([null, ...TIERS])),
        () => withAny(game.usefulItems(), (item) => game.toggleEquipped(item)),
        () => game.expand(pick(STORES)),
        () => game.wardStores(),
        () => {
          const { step } = pick(CONCENTRATIONS);
          return game.usePotion(pick(POTIONS), step, pick([1, Infinity]));
        },
        () => {
          const { step } = pick(CONCENTRATIONS);
          game.concentrate(pick(POTIONS), step, pick([1, Infinity]));
        },
        () => game.catchWisp(),
        () => moments.waiting() && game.chooseMoment(random() < 0.5 ? 0 : 1),
        () =>
          withAny(wayfaring.atHome(), (familiar) =>
            game.sendOnTrip(familiar, pick(PLACES), pick(TRIP_HOURS), pick([null, ...tonics])),
          ),
        () =>
          withAny(archaeology.ruins(), (ruin) =>
            game.startDig(ruin, random() < 0.5, pick([null, ...FAMILIARS]), pick([null, ...oils])),
          ),
        () => {
          for (let hits = 0; hits < 12; hits++) {
            game.strikeAt(pick(['trowel', 'pick'] as const), Math.floor(random() * 36));
          }
        },
        () => withAny(game.usefulItems(), (item) => game.push(item)),
        () => withAny(wayfaring.waiting(), (trip) => game.welcomeHome(trip)),
        () =>
          withAny(
            FAMILIARS.filter(({ id }) => !wayfaring.isAway(id)),
            (each) => familiars.toggle(each),
          ),
        () => game.sendCrew(pick(archaeology.ruins())),
        () => game.findRuin(),
        () => game.mend(pick(DEVICES)),
        () => game.drawCircle(),
        () => game.give(pick(GIFTS)),
        () => game.perform(pick(RITUALS)),
        () => caster.attempt(pick(SPELLS).runes),
        () => caster.attempt(pick(['PPP', 'WWWW', 'MMMMM'])),
        () => withAny(spells.known(), (spell) => caster.cast(spell)),
        () => {
          dreams.leave();
          withAny(dreams.open(), (dream) => fighter.face(dream, dream.weakness));
        },
        () => {
          dreams.cast(pick(['shield', 'strike', 'calm']));
          // A fight only goes on while the game is open.
          for (let second = 0; second < 5; second++) vi.advanceTimersByTime(1_000);
        },
        () => attributes.choose(pick(ATTRIBUTE_IDS)),
        () => game.pushTraining(),
        () => {
          delve.isAuto.set(random() < 0.7);
          if (delve.descent()?.phase === 'lost' || random() < 0.2) delve.leave();
          if (!stairs.goDown()) stairs.start(pick(delve.starts()));
          for (let second = 0; second < 30; second++) {
            withAny(stairs.prepared(), (spell) => stairs.cast(spell));
            vi.advanceTimersByTime(1_000);
          }
          stairs.drink(pick(['plants', 'wood', 'metals'] as const));
          stairs.letGo();
          delve.isBare.set(random() < 0.2);
          stairs.hearScouts();
          delve.improve(pick(Object.keys(NOTE_STEPS) as NoteId[]), 5);
          stairs.tryRunes(pick(['PWPM', 'MMWW', 'PPPP', 'WWWW']), {});
          stairs.finishPage('it’s time for supper');
        },
        () => {
          apprentice.toggle(pick(JOBS).id);
          apprentice.share.set(pick(SHARES));
          worker.work();
        },
        () => outfits.add(game.wornIds()),
        () => TestBed.inject(SecretService).find(pick(['lawn', 'seat', 'mirror'])),
        () => {
          const festivals = TestBed.inject(FestivalPlanner);
          festivals.light(pick(FESTIVALS));
          festivals.update();
          festivals.ready().forEach((isReady, index) => isReady && festivals.finish(index));
          if (random() < 0.2) festivals.putOut();
        },
        () => {
          eggs.add(pick(PLACES).id);
          withAny(eggs.nest(), (egg) => game.hatchEgg(egg));
        },
        () =>
          withAny(garden.open(), (plot) => {
            if (!garden.isFree(plot)) garden.move(plot, pick(garden.open()));
            else withAny(garden.known(), ({ id }) => garden.sow(plot, id));
            if (random() < 0.1) garden.digUp(plot);
          }),
        () =>
          withAny(outfits.outfits(), (outfit) => {
            game.wearOutfit(outfit);
            outfits.toggleSkill(outfit, pick(SKILLS).id);
            outfits.wearInDreams(outfit.id);
            if (random() < 0.2) outfits.remove(outfit);
          }),
        () => withAny(spells.known(), ({ id }) => spells.chooseSelf(id)),
        () => withAny(quests.board(), (id) => planner.accept(id)),
        () => withAny(planner.ready(), (id) => planner.finish(id)),
        () => random() < 0.3 && withAny(quests.board(), (id) => planner.turnAway(id)),
        () => random() < 0.1 && withAny(quests.active(), ({ id }) => planner.giveUp(id)),
        () => {
          // At the Listening Temple. What doesn't fit the job does nothing.
          const site = TestBed.inject(ListeningSite);
          site.update();
          const scene = site.scene();
          if (scene) site.close(scene);
          for (const index of [0, 1, 2, 3]) {
            site.bring(index);
            site.clear(index);
            if (random() < 0.5) site.ask(index);
            else site.attend(index);
            site.place(index, 'last');
          }
          site.finish();
        },
        () => {
          // Out at the void. A gold boat waits for a choice, and any other can go back out.
          const dark = TestBed.inject(VoidService);
          const caller = TestBed.inject(VoidCaller);
          if (random() < 0.3) dark.addPages(pick([1, 3, 10]));
          const landed = dark.landed();
          if (landed && random() < 0.5) caller.keep(pick(landed.prizes));
          else if (landed && landed.tier !== GOLD) caller.push();
          else if (random() < 0.3) caller.callTen();
          else caller.call();
        },
        () => prestige.raise(pick(STUDIES)),
        () => prestige.makePact(pick(SCHOOLS).id),
        () => perks.learn(pick(PERKS)),
        () => random() < 0.3 && perks.forget(),
        () => perks.choice() && game.choosePerk(pick(perks.choice()!.perks)),
        () =>
          perks.set({
            store: pick([null, 'plants', 'wood', 'metals'] as const),
            teacher: pick(SKILLS).id,
            pupil: pick(SKILLS).id,
            guest: pick(PEOPLE).id,
          }),
        () => game.changeTurn(),
        () => prestige.canTurn(game.lowestLevel()) && game.takeTurn(pick([0, 1])),
        // Full stores, and the three ways out of them.
        () => {
          const { id } = pick(RESOURCES.filter((each) => each.id in game.caps()));
          if (Number.isFinite(game.caps()[id])) {
            game.amounts.update((all) => ({ ...all, [id]: Math.max(all[id], game.caps()[id]) }));
          }
          withAny(
            TASKS.filter((task) => task.produces === id && game.canStart(task)),
            (task) => game.activeTaskId() !== task.id && game.toggleTask(task),
          );
        },
        () => game.sendToValley(pick(RESOURCES).id),
        () => game.bringHalf(pick(WORKS)),
        () => TestBed.inject(WorksService).toggleCarts(pick(WORKS).id),
        () => {
          const { id } = pick(RESOURCES);
          withAny(game.swapsOf(id), (to) => game.swap(id, to));
        },
        () =>
          random() < 0.2 &&
          game.rewrite(
            pick([null, ...PATHS.map(({ id }) => id)]),
            pick([null, ...CHALLENGES.map(({ id }) => id)]),
            null,
          ),
        () => pass(1),
        () => pass(60),
        () => pass(600),
        () => random() < 0.3 && pass(8 * 3_600),
      ];

      let totals = game.deedState().totals;
      let chapters = story.finished();
      let amounts = game.amounts();
      const overfull: string[] = [];
      // Nothing brings more than fits. What was over the cap already may stay, but it can't grow.
      const checkCaps = () => {
        const caps = game.caps();
        const amountsNow = game.amounts();
        for (const { id } of RESOURCES) {
          const most = Math.max(caps[id], amounts[id]);
          if (amountsNow[id] > most + 1e-6 * most) {
            overfull.push(`${amountsNow[id]} of ${id} is over the cap of ${caps[id]}`);
          }
        }
        // A copy, because the game changes the amounts in place while it plays through some time.
        amounts = { ...amountsNow };
      };
      // A ward can end in the middle of a step, and what it made room for stays. So this looks just
      // before any time comes off the ward too, while the caps are still the ones that counted.
      const storage = TestBed.inject(StorageService);
      const passStorage = storage.pass.bind(storage);
      vi.spyOn(storage, 'pass').mockImplementation((seconds) => {
        checkCaps();
        passStorage(seconds);
      });
      for (let step = 0; step < 400; step++) {
        pick(steps)();

        const wrong: string[] = [];
        const check = (isRight: boolean, what: string) => isRight || wrong.push(what);
        for (const [id, amount] of Object.entries(game.amounts())) {
          check(Number.isFinite(amount) && amount > -1e-6, `${id} is ${amount}`);
        }
        for (const { amount, done } of TestBed.inject(ListeningService).work()?.goals ?? []) {
          check(amount > 0 && done >= 0 && done <= amount, `the Temple has ${done} of ${amount}`);
        }
        for (const [key, count] of Object.entries(TestBed.inject(PotionService).bottles())) {
          check(count >= 1 && count <= MOST_BOTTLES, `${count} bottles of ${key}`);
        }
        checkCaps();
        wrong.push(...overfull.splice(0));
        const totalsNow = game.deedState().totals;
        for (const id of Object.keys(totals) as (keyof typeof totals)[]) {
          check(totalsNow[id] >= totals[id], `the total of ${id} went down`);
        }
        totals = totalsNow;
        check(story.finished() >= chapters, 'a chapter is gone');
        chapters = story.finished();
        const purses = [
          perks.wisdom(),
          prestige.folios(),
          prestige.footnotes(),
          archaeology.leads(),
        ];
        check(
          purses.every((amount) => amount >= 0),
          `spent too much: ${purses.join()}`,
        );
        check(new Set(game.rings()).size === game.rings().length, 'a ring is on two fingers');
        check(game.rings().length <= 10, 'too many rings');
        // The rest of a task that the player stopped goes back in, also when every place is taken.
        check(game.linedUp().length <= game.queuePlaces() + 1, 'too many tasks in the queue');
        check(game.queue().length <= game.linedUp().length + 1, 'two endless tasks in the queue');
        for (const { familiar } of familiars.party()) {
          check(!wayfaring.isAway(familiar.id), `${familiar.name} is in two places`);
        }
        for (const helper of archaeology.helperIds()) {
          check(!wayfaring.isAway(helper), `${helper} digs and travels at once`);
        }
        check(animation.tools().length <= MOST_TOOLS, 'too many tools');
        check(animation.upkeep() * animation.places() <= 1 + 1e-6, 'the tools take all the mana');
        for (const { id, task } of animation.tools()) {
          const elapsed = animation.elapsed()[id] ?? 0;
          check(canAnimate(task), `a tool does ${task.id}`);
          check(elapsed >= 0 && elapsed <= task.seconds, `a tool is at ${elapsed}`);
        }
        check(quests.active().length <= 3, 'too many quests');
        for (const { id, goals } of quests.active()) {
          const isRight = goals.every(({ amount, done }) => amount >= 0 && done <= amount);
          check(isRight && !quests.board().includes(id), `the quest ${id} is wrong`);
        }
        const dig = archaeology.dig();
        check(!dig || dig.strokesLeft <= dig.strokes, 'more strokes than at the start');
        check(!/NaN|undefined|Infinity/.test(game.log().join()), `odd text: ${game.log()[0]}`);
        expect(wrong, `after step ${step}`).toEqual([]);
      }

      // Whatever happened, a backup must bring back the same game.
      pass(1);
      const before = JSON.parse(game.backup());
      expect(game.restore(JSON.stringify(before))).toBe(true);
      const after = JSON.parse(game.backup());
      for (const part of [
        'amounts',
        'animation',
        'totals',
        'titles',
        'owned',
        'xp',
        'mastery',
        'familiars',
        'wayfaring',
        'archaeology',
        'spells',
        'dreams',
        'attributes',
        'delve',
        'apprentice',
        'outfits',
        'garden',
        'eggs',
        'secrets',
        'book',
        'festivals',
        'void',
        'storage',
        'waking',
      ]) {
        expect(after[part], part).toEqual(before[part]);
      }
      // Loading puts these lists in the order of the game's own.
      const sorted = (data: object) =>
        Object.entries(data).map(([key, value]) => [
          key,
          Array.isArray(value) ? [...value].sort() : value,
        ]);
      for (const part of ['perks', 'works']) {
        expect(sorted(after[part]), part).toEqual(sorted(before[part]));
      }
      expect(after.prestige.pacts).toEqual(before.prestige.pacts);
      expect(after.queue).toEqual(before.queue);
      expect(after.pushed).toEqual(before.pushed);
    },
    SLOW_TEST_MS,
  );
});
