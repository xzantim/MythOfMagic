import { TestBed } from '@angular/core/testing';
import { ArchaeologyService } from './archaeology.service';
import { FULL_SCORE } from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { DREAMS } from './dreams.data';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { SKILLS, SkillId, TASKS, Task, UPGRADES, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { Lodge } from './lodge';
import { MomentumService } from './momentum.service';
import { PATHS } from './paths.data';
import { PotionService } from './potion.service';
import { POTIONS, POTION_USES } from './potions.data';
import { SEALS } from './prestige.data';
import { LODGE_OFFERS } from './lodge-things.data';
import { PrestigeService } from './prestige.service';
import { RITUALS } from './rituals.data';
import { SAVE_KEY } from './save.service';
import { SEAL_GIFT_DRAWINGS } from './seal-gift-drawings.data';
import { SEAL_GIFTS } from './seal-gift-texts.data';
import { SEAL_GIFT_IDS, SealGiftId, TREATS } from './seal-gifts.data';
import { SpellService } from './spell.service';
import { SPELL_REST } from './spells.data';
import { STORES } from './storage.data';
import { StorageService } from './storage.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { WaitingService } from './waiting.service';
import { PLACES } from './wayfaring.data';
import { WispService } from './wisp.service';

describe('Gifts from the seals', () => {
  let game: GameService;
  let divinity: DivinityService;
  let prestige: PrestigeService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    divinity = TestBed.inject(DivinityService);
    prestige = TestBed.inject(PrestigeService);
  };
  const saved = () => {
    game.save();
    return JSON.parse(localStorage.getItem(SAVE_KEY)!);
  };
  const setLevels = (level: number, others: Partial<Record<SkillId, number>> = {}) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(others[id] ?? level)])) as Record<
        SkillId,
        number
      >,
    );
  const laterBook = () => divinity.past.set([{ name: 'Wren', score: FULL_SCORE }]);
  /** Rewrites with every skill at the level that a seal asks for. */
  const openSeal = (seal: number) => {
    TestBed.inject(StoryService).load(SEALS[seal - 1].chapter);
    if (seal > 1) prestige.seals.set(seal - 1);
    setLevels(SEALS[seal - 1].level);
    game.rewrite();
  };
  const give = (id: SealGiftId) => divinity.gifts.set([id]);
  /** Compares something without a gift and with it. */
  const compare = (id: SealGiftId, look: () => number) => {
    const before = look();
    give(id);
    return look() / before;
  };
  const task = (skill: SkillId): Task => TASKS.find((each) => each.skill === skill)!;
  const seconds = (count: number) => vi.advanceTimersByTime(1000 * count);

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    open();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should have a text for every gift, and enough of them for every seal', () => {
    expect(SEAL_GIFTS.map(({ id }) => id)).toEqual([...SEAL_GIFT_IDS]);
    expect(new Set(SEAL_GIFTS.map(({ name }) => name)).size).toBe(SEAL_GIFTS.length);
    const drawings = Object.values(SEAL_GIFT_DRAWINGS).map((drawing) => JSON.stringify(drawing));
    expect(new Set(drawings).size).toBe(SEAL_GIFTS.length);
    expect(SEAL_GIFTS.length).toBeGreaterThanOrEqual(SEALS.length + 4);
  });

  it('should bring nothing in a first book', () => {
    openSeal(1);
    expect(prestige.seals()).toBe(1);
    expect(divinity.offer()).toEqual([]);
    expect(saved().divinity.offer).toEqual([]);
  });

  it('should let the player choose one of three at every seal', () => {
    laterBook();
    openSeal(1);
    const offer = divinity.offer();
    expect(new Set(offer).size).toBe(3);
    const waiting = TestBed.inject(WaitingService);
    expect(waiting.things().map(({ id }) => id)).toContain('sealGift');

    const wrong = SEAL_GIFT_IDS.find((id) => !offer.includes(id))!;
    game.chooseGift(wrong, '', '');
    expect(divinity.gifts()).toEqual([]);
    game.chooseGift(offer[1], '', '');
    expect(divinity.gifts()).toEqual([offer[1]]);
    expect(divinity.offer()).toEqual([]);
    expect(waiting.things().map(({ id }) => id)).not.toContain('sealGift');

    openSeal(2);
    expect(divinity.offer().length).toBe(3);
    expect(divinity.offer()).not.toContain(offer[1]);
  });

  it('should give one gift for each of several seals', () => {
    laterBook();
    prestige.seals.set(2);
    openSeal(3); // the first two still have their gifts
    expect(prestige.seals()).toBe(3);
    for (let count = 1; count <= 3; count++) {
      expect(divinity.offer().length).toBe(3);
      game.chooseGift(divinity.offer()[0], '', '');
      expect(divinity.gifts().length).toBe(count);
    }
    expect(divinity.offer()).toEqual([]);
  });

  it('should offer the same gifts after loading again', () => {
    laterBook();
    openSeal(1);
    const offer = divinity.offer();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    open(saved());
    expect(divinity.offer()).toEqual(offer);
    game.chooseGift(offer[2], '', '');
    open(saved());
    expect(divinity.gifts()).toEqual([offer[2]]);
    expect(divinity.offer()).toEqual([]);
  });

  it('should have gifts for whoever was in a later book before there were any', () => {
    laterBook();
    prestige.seals.set(4);
    const save = saved();
    delete save.divinity.gifts;
    delete save.divinity.offer;
    open(save);
    expect(divinity.offer().length).toBe(3);
    save.divinity.gifts = ['clamp', 'clamp', 'nonsense', 7];
    save.divinity.offer = 'nonsense';
    open(save);
    expect(divinity.gifts()).toEqual(['clamp']);
    expect(divinity.offer().length).toBe(3);
  });

  it('should put a fourth gift on the wider table, and keep the three', () => {
    laterBook();
    openSeal(1);
    const offer = divinity.offer();
    game.buyFromLodge(LODGE_OFFERS.find(({ id }) => id === 'table')!);
    expect(divinity.offer().length).toBe(4);
    expect(divinity.offer().slice(0, 3)).toEqual(offer);
  });

  it('should take the gifts back with the book', () => {
    give('clamp');
    divinity.offer.set(['tea', 'chalk', 'gloves']);
    divinity.passOn({ name: '', score: 50 }, divinity.start());
    expect(divinity.gifts()).toEqual([]);
    expect(divinity.offer()).toEqual([]);
  });

  it('should show the gifts in the lodge', () => {
    laterBook();
    openSeal(1);
    const fixture = TestBed.createComponent(Lodge);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const cards = () => [...page.querySelectorAll<HTMLButtonElement>('app-seal-gift-choice .card')];
    expect(cards().length).toBe(3);
    const { name } = SEAL_GIFTS.find(({ id }) => id === divinity.offer()[0])!;
    expect(cards()[0].textContent).toContain(name);
    cards()[0].click();
    fixture.detectChanges();
    expect(cards().length).toBe(0);
    expect(page.querySelector('app-seal-gifts li')!.textContent).toContain(name);
    expect(game.logEntries()[0].text).toContain(name);
  });

  describe('each by itself', () => {
    beforeEach(() => laterBook());

    it('Candle ends', () => {
      prestige.candles.set(0);
      give('candleEnds');
      game.addXp('mining', xpForLevel(6));
      expect(prestige.candles()).toBeCloseTo(5 / 25);
      game.addXp('mining', xpForLevel(90));
      expect(prestige.candles()).toBe(prestige.maxCandles());
    });

    it('A lamp for the window', () => {
      const { isAway } = TestBed.inject(MomentumService);
      expect(compare('nightLamp', () => prestige.effects().taskSpeed)).toBe(1);
      isAway.set(true);
      expect(prestige.effects().taskSpeed).toBeCloseTo(1.25);
    });

    it('A spare key', () => {
      const levels = TestBed.inject(StorageService).levels;
      game.amounts.update((amounts) => ({ ...amounts, mana: 1e6 }));
      const store = STORES.find(({ id }) => id === 'mana')!;
      game.expand(store);
      expect(levels().mana).toBe(1);
      give('cellar');
      const room = game.space(store, game.storeStep());
      game.expand(store);
      expect(levels().mana).toBe(4);
      expect(game.space(store)).toBe(room);
    });

    it('A saucer of milk', () => {
      const wisps = TestBed.inject(WispService);
      give('wispPairs');
      wisps.pass(90);
      expect(wisps.waiting()).toBe(3);
      wisps.pass(3600);
      expect(wisps.waiting()).toBe(3);
    });

    it('Tight stoppers', () => {
      const potions = TestBed.inject(PotionService);
      const use = POTION_USES[0];
      const potion = POTIONS.find(({ family }) => family.id === use.family)!;
      const passAway = () => {
        potions.drink(potion, use, 6);
        const before = potions.secondsLeft()[use.family]!;
        vi.setSystemTime(Date.now() + 1800_000);
        vi.advanceTimersByTime(1000);
        return before - (potions.secondsLeft()[use.family] ?? 0);
      };
      expect(passAway()).toBeGreaterThan(1800);
      give('stoppers');
      expect(passAway()).toBeLessThan(2);
      const left = potions.secondsLeft()[use.family]!;
      seconds(60);
      expect(left - potions.secondsLeft()[use.family]!).toBeCloseTo(60, 0);
    });

    it('Plaited wicks', () => {
      prestige.rewrites.set(1);
      prestige.candles.set(3);
      give('wicks');
      const [one, two, three] = RITUALS;
      prestige.perform(one);
      prestige.perform(two);
      const left = prestige.ritualSeconds();
      expect(left[one.id]).toBe(prestige.ritualLength() + 300);
      expect(left[two.id]).toBe(prestige.ritualLength());
      expect(left[three.id]).toBe(0);
    });

    it('A third hand', () => {
      const failing = TASKS.find(
        ({ skill, successChance }) => skill !== 'refining' && successChance !== undefined,
      )!;
      const refine = task('refining');
      const before = game.successChance(refine);
      expect(game.successChance(failing)).toBeLessThan(1);
      expect(compare('clamp', () => prestige.effects().taskSpeed)).toBeCloseTo(1.15);
      expect(game.successChance(failing)).toBe(1);
      expect(game.successChance(refine)).toBe(before);
    });

    it('A patient note', () => {
      setLevels(20, { mining: 15 });
      const [mine, chop] = [task('mining'), task('woodcutting')];
      const other = game.taskXp(chop);
      expect(compare('patience', () => game.taskXp(mine))).toBeCloseTo(1.5);
      expect(game.taskXp(chop)).toBe(other);
    });

    it('Calling cards', () => {
      const titles = TestBed.inject(TitleService);
      titles.load({ earned: ['spellbook'] });
      const count = titles.earned().length;
      expect(count).toBe(1);
      expect(compare('callingCards', () => prestige.effects().xp)).toBeCloseTo(1.01);
    });

    it('A dreamcatcher', () => {
      const dreams = TestBed.inject(DreamService);
      dreams.wins.set({ [DREAMS[0].id]: 2, [DREAMS[1].id]: 1 });
      divinity.start.update((start) => ({ ...start, dreams: { [DREAMS[1].id]: 1 } }));
      // Only the first one was in this book.
      expect(compare('dreamcatcher', () => prestige.effects().taskSpeed)).toBeCloseTo(1.05);
    });

    it('A nose for old stones', () => {
      const [familiar] = FAMILIARS;
      expect(game.leadChance(familiar, PLACES[0], 1)).toBeLessThan(0.5);
      give('oldStones');
      expect(game.leadChance(familiar, PLACES[0], 1)).toBe(1);
      expect(game.leadChance(familiar, PLACES[0], 0.5)).toBeLessThan(0.5);
    });

    it('A bag of treats', () => {
      const familiars = TestBed.inject(FamiliarService);
      const [familiar] = FAMILIARS;
      familiars.load({ found: [familiar.id], companion: familiar.id });
      const { effect } = familiar.traits[0];
      const before = familiars.effects()[effect]! - 1;
      expect(before).not.toBe(0);
      give('treats');
      expect(familiars.effects()[effect]! - 1).toBeCloseTo(TREATS * before);
    });

    it('Blotting paper', () => {
      const before = game.wordUses();
      give('blottingPaper');
      expect(game.wordUses()).toBe(before + 1);
    });

    it('A sharp pencil', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0); // the worst luck there is
      game.receive({ mana: 1e9 });
      const [item, next] = game.nextItems();
      const make = (each: typeof item) => {
        game.receive(game.craftCost(each));
        game.craft(each);
        return game.itemQuality(each)?.id;
      };
      expect(make(item)).toBeUndefined();
      give('pencil');
      expect(make(next)).toBe('superb');
    });

    it('An old favour', () => {
      const [upgrade] = UPGRADES;
      game.owned.update((owned) => ({ ...owned, [upgrade.id]: 10 }));
      game.empower(upgrade);
      expect(game.empowered()[upgrade.id]).toBe(0);
      give('oldFavour');
      game.empower(upgrade);
      expect(game.empowered()[upgrade.id]).toBe(1);
      game.empower(upgrade); // the next one needs more of them, free or not
      expect(game.empowered()[upgrade.id]).toBe(1);
    });

    it('Matching gloves', () => {
      setLevels(40);
      prestige.seals.set(1);
      const [one, two] = TASKS.filter(({ skill }) => skill === 'mining');
      const other = task('woodcutting');
      give('gloves');
      game.toggleTask(one);
      game.toggleSideTask(other);
      const alone = game.loopSeconds(one);
      game.toggleSideTask(two);
      expect(alone / game.loopSeconds(one)).toBeCloseTo(1.25);
      expect(game.loopSeconds(two)).toBeLessThan(two.seconds / 1.2);
      expect(game.loopSeconds(other)).toBe(other.seconds / (one.seconds / alone));
    });

    it('A flask of tea', () => {
      const momentum = TestBed.inject(MomentumService);
      momentum.add('wisp');
      expect(compare('tea', () => momentum.bonus())).toBeCloseTo(3);
      for (const id of ['moment', 'dig', 'trip', 'ritual', 'request', 'spell'] as const) {
        momentum.add(id);
      }
      expect(momentum.bonus()).toBeCloseTo(0.3);
    });

    it('An open door', () => {
      const wisps = TestBed.inject(WispService);
      game.thankWithWisp();
      expect(wisps.waiting()).toBe(0);
      give('openDoor');
      for (let each = 0; each < 5; each++) game.thankWithWisp();
      expect(wisps.waiting()).toBe(3);
    });

    it('A signpost', () => {
      prestige.path.set(PATHS[0].id);
      expect(prestige.canTurn(1)).toBe(false);
      expect(compare('signpost', () => prestige.effects().xp)).toBe(1);
      expect(prestige.canTurn(1)).toBe(true);
      const { xp } = prestige.effects();
      prestige.turn.set(0);
      expect(prestige.effects().xp).toBeCloseTo(xp * 1.15);
    });

    it('A magpie’s address', () => {
      const rare = TASKS.find((each) => each.rare && !each.cost)!;
      // The dice are as high as they go, so this finds something rare every time.
      give('magpie');
      setLevels(rare.level);
      game.toggleTask(rare);
      const { id } = rare.rare!;
      seconds(rare.seconds + 1);
      expect(game.amounts()[id]).toBe(5);
    });

    it('Chalk on your cuff', () => {
      const spells = TestBed.inject(SpellService);
      spells.startRest();
      expect(spells.rest()).toBe(SPELL_REST);
      give('chalk');
      spells.startRest();
      expect(spells.rest()).toBe(SPELL_REST / 2);
    });
  });
});
