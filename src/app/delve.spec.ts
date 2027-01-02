import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReadinessService } from './readiness.service';
import { PERKS } from './perks.data';
import { OutfitService } from './outfit.service';
import { GUILDS } from './guilds.data';
import { QuestPlanner } from './quest-planner.service';
import { CIRCLES } from './waking.data';
import { WORDS } from './game.data';
import { SHAPINGS } from './shaping.data';
import { PLANT_BY_ID } from './garden.data';
import { GardenData, GardenService } from './garden.service';
import { PerkService } from './perk.service';
import { ALL_TITLES } from './titles.data';
import { DEEDS, NEWER_DEEDS } from './deeds.data';
import { combineEffects } from './paths.data';
import { SpellService } from './spell.service';
import { ShapingService } from './shaping.service';
import { TROPHY_DRAWINGS } from './trophy-drawings.data';
import { MARGIN_NOTES, TROPHY_TEXTS, lampblackOn, notePrice, noteText } from './delve-margins.data';
import { RUINS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { AttributeService } from './attribute.service';
import { ATTRIBUTE_IDS, attributeXp, ATTRIBUTE_FROM, OTHER_POINTS } from './attributes.data';
import {
  COMBAT_SPELLS,
  CombatSpell,
  CombatSpellId,
  MONSTERS,
  NAMES_NEEDED,
  Move,
  Quirk,
  WIPED,
  WIPED_FLOOR,
  monstersOn,
  variantOf,
  SPELL_PLACES,
  TYPE_NAMES,
  floorStrength,
  ranksOn,
  twistOn,
} from './delve-fight.data';
import { DelveFighter } from './delve-fighter.service';
import { MONSTER_TEXTS, STAIR_NOTES } from './delve-texts.data';
import { DelveWatch } from './delve-watch';
import { MAP_CHAPTER, TROPHIES, NOTE_STEPS } from './delve.data';
import { DelveService, StairFight } from './delve.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { SPELLS } from './spells.data';
import { WaitingService } from './waiting.service';
import { PLACES as WAY_PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';
import { WakingService } from './waking.service';
import { GameService } from './game.service';
import { MONSTER_DRAWINGS } from './monster-drawings.data';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';

interface Play {
  play?: () => void;
  isAuto?: boolean;
  from?: number;
  until?: number;
  seed?: number;
}

/** Without this, the first move of each kind waits for the player. */
const ALL_MOVES: Move[] = ['heavy', 'quick', 'fear', 'mending'];

describe('The Long Stair', () => {
  let game: GameService;
  let delve: DelveService;
  let fighter: DelveFighter;
  let attributes: AttributeService;

  /** The highest level that the player can train to, and the strength of what they wear. */
  const limit = signal(20);
  const worn = signal(0);
  /** Every attribute at the same level. */
  const reach = (level: number) => {
    limit.set(level);
    attributes.load({
      isOpen: true,
      xp: Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, attributeXp(level)])),
    });
  };
  const spell = (id: CombatSpellId): CombatSpell => COMBAT_SPELLS.find((each) => each.id === id)!;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    TestBed.configureTestingModule({ imports: [DelveWatch] });
    game = TestBed.inject(GameService);
    delve = TestBed.inject(DelveService);
    fighter = TestBed.inject(DelveFighter);
    attributes = TestBed.inject(AttributeService);
    Object.assign(attributes, { limit, wornStrength: worn });
    worn.set(0);
    reach(20);
    delve.taught.set(ALL_MOVES);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Plays as somebody who knows the game: answers first, the best attack after that, and never out of breath. */
  const playWell = () => {
    const fight = delve.descent()!.fight!;
    const ready = fighter.prepared().filter((each) => fighter.canCast(each));
    const worth = ({ type, force = 1 }: CombatSpell) =>
      force * (type === fight.monster.weak ? 1.5 : 1);
    const strongest = ready
      .filter(({ type }) => type && type !== fight.monster.resists)
      .sort((a, b) => worth(b) - worth(a));
    const hasBreath = fighter.staminaPoints() >= 12;
    const best =
      ready.find((each) => fighter.answers(each, fight)) ??
      (attributes.health() < 0.5 ? ready.find(({ id }) => id === 'secondWind') : undefined) ??
      (hasBreath ? strongest[0] : undefined);
    if (best) fighter.cast(best);
  };
  /** Goes on until the floor is clear or the player has lost. Returns the seconds that it took. */
  const playFloor = (play: () => void = () => {}): number => {
    for (let seconds = 0; seconds < 900; seconds += 0.1) {
      if (!delve.isFighting()) return seconds;
      fighter.letGo();
      play();
      fighter.pass(0.1);
    }
    throw new Error('This fight never ends');
  };

  it('should have words, a drawing and a possible weakness for every monster', () => {
    const types = COMBAT_SPELLS.map(({ type }) => type);
    for (const { id, weak, resists, moves } of MONSTERS) {
      expect(MONSTER_TEXTS[id], id).toBeTruthy();
      expect(MONSTER_DRAWINGS[id].parts.length, id).toBeGreaterThan(5);
      expect(types, id).toContain(weak);
      expect(weak, id).not.toBe(resists);
      expect(moves.length, id).toBeGreaterThan(0);
    }
    expect(Object.keys(TYPE_NAMES).every((type) => types.includes(type as never))).toBe(true);
    const texts = [...Object.values(MONSTER_TEXTS), ...STAIR_NOTES.flatMap(({ lines }) => lines)];
    expect(texts.filter((text) => /['"]/.test(text))).toEqual([]);
  });

  it('should get harder with every floor', () => {
    for (let floor = 1; floor < 300; floor++) {
      expect(floorStrength(floor + 1)).toBeGreaterThan(floorStrength(floor));
    }
    expect(ranksOn(1)).toEqual(['usual', 'usual', 'usual']);
    expect(ranksOn(5)).toEqual(['usual', 'large']);
    expect(ranksOn(10)).toEqual(['boss']);
  });

  it('should stop each move with its own spell', () => {
    const face = (id: string, next = 0.05) => {
      attributes.health.set(1);
      attributes.stamina.set(1);
      delve.leave();
      delve.preparedIds.set(['ward', 'snare', 'steady', 'spark']);
      fighter.start(1);
      const monster = MONSTERS.find((each) => each.id === id)!;
      delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, monster, next } }));
    };
    delve.load({ best: 9 });

    face('crab');
    fighter.pass(0.1);
    expect(delve.descent()!.fight!.happened).toBe('hurt');
    expect(attributes.health()).toBeLessThan(1);

    face('crab');
    fighter.cast(spell('ward'));
    fighter.pass(0.1);
    expect(delve.descent()!.fight!.happened).toBe('stopped');
    expect(attributes.health()).toBe(1);

    for (const [id, answer] of [
      ['eel', 'snare'],
      ['echo', 'steady'],
    ] as const) {
      face(id);
      expect(fighter.answers(spell(answer), delve.descent()!.fight!), id).toBe(true);
      fighter.cast(spell(answer));
      fighter.pass(0.1);
      expect(delve.descent()!.fight!.happened, id).toBe('stopped');
      expect(attributes.health(), id).toBe(1);
    }

    face('hound');
    delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, turn: 1 } }));
    fighter.cast(spell('spark'));
    expect(delve.descent()!.fight!.happened).toBe('interrupted');
  });

  it('should do more with the right type of spell, and remember it', () => {
    const hit = (id: CombatSpellId) => {
      attributes.stamina.set(1);
      delve.leave();
      fighter.start(1);
      const crab = MONSTERS[0];
      delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, monster: crab } }));
      const before = delve.descent()!.fight!.life;
      fighter.cast(spell(id));
      return before - delve.descent()!.fight!.life;
    };
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBeNull();
    expect(hit('pebble') / hit('spark')).toBeCloseTo(1.5);
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBe('weak');
    expect(fighter.verdict(MONSTERS[0], 'light')).toBe('usual');
  });

  it('should teach a spell and give a few things after a floor', () => {
    const { shards } = game.amounts();
    fighter.start(1);
    playFloor(playWell);
    expect(delve.descent()!.phase).toBe('stairs');
    expect(delve.best()).toBe(1);
    expect(delve.descent()!.learned?.id).toBe('cinder');
    expect(fighter.prepared().map(({ id }) => id)).toContain('cinder');
    expect(delve.descent()!.drops).toContain('shards');
    expect(game.amounts().shards).toBe(shards + 6);

    // The same floor again holds much less.
    delve.leave();
    fighter.start(1);
    playFloor(playWell);
    expect(game.amounts().shards).toBe(shards + 7);
  });

  it('should take nothing from a player who loses', () => {
    reach(1);
    delve.load({ best: 9 });
    fighter.start(6);
    playFloor();
    expect(delve.descent()!.phase).toBe('lost');
    expect(delve.best()).toBe(9);
    expect(attributes.health()).toBeGreaterThan(0);
    delve.leave();
    expect(delve.descent()).toBeNull();
  });

  it('should give a trophy for the tenth floor that works everywhere', () => {
    const before = TestBed.inject(PrestigeService).effects().gathering;
    delve.load({ best: 10 });
    expect(delve.trophies()).toEqual([TROPHIES[0]]);
    expect(TestBed.inject(PrestigeService).effects().gathering / before).toBeCloseTo(1.1);
    expect(delve.starts()).toEqual([1, 6, 11]);
  });

  it('should use one bottle of each kind at most', () => {
    game.receive({ tonic1: 5 });
    fighter.start(1);
    attributes.health.set(0.3);
    fighter.drink('plants');
    fighter.drink('plants');
    expect(game.amounts().tonic1).toBe(4);
    expect(attributes.health()).toBeCloseTo(0.65);
    expect(fighter.canDrink('wood')).toBe(false); // they have no oil
  });

  it('should only let the player bring four spells that they know', () => {
    delve.load({ best: 3, prepared: ['spark', 'callIt', 'nonsense'] as never });
    expect(fighter.prepared().map(({ id }) => id)).toEqual(['spark']);
    for (const each of COMBAT_SPELLS) if (each.id !== 'spark') fighter.togglePrepared(each);
    expect(fighter.prepared().length).toBeLessThanOrEqual(SPELL_PLACES);
    expect(fighter.prepared().every(({ floor }) => floor! <= 3)).toBe(true);
  });

  it('should bring the player back to the stairs after a reload', () => {
    delve.load({ best: 3 });
    fighter.start(1);
    expect(delve.save().down).toBeNull();
    playFloor(playWell);
    fighter.goDown();
    const saved = JSON.parse(JSON.stringify(delve.save()));
    expect(saved.down.floor).toBe(1);
    delve.load(saved);
    expect(delve.descent()).toMatchObject({ floor: 1, phase: 'stairs' });
    expect(fighter.goDown()).toBe(true);
    expect(delve.descent()!.power.hands).toBeGreaterThan(0);
    for (const broken of [null, {}, { best: 'x', known: { crab: null }, down: { floor: 99 } }]) {
      delve.load(broken as never);
      expect(delve.descent()).toBeNull();
    }
  });

  it('should turn up the map on a dig, once the story is far enough', () => {
    const story = TestBed.inject(StoryService);
    const archaeology = TestBed.inject(ArchaeologyService);
    /** Digs somewhere and goes home with whatever is there. */
    const dig = () => {
      game.receive({ mana: 1e6 });
      game.startDig(RUINS[0], false);
      expect(archaeology.isDigging()).toBe(true);
      for (let tile = 0; tile < 36 * 4 && archaeology.isDigging(); tile++) {
        game.strikeAt('trowel', tile % 36);
      }
      expect(archaeology.isDigging()).toBe(false);
    };
    attributes.load(null);
    story.load(MAP_CHAPTER - 1);
    dig();
    expect(attributes.isOpen()).toBe(false);
    story.load(MAP_CHAPTER);
    dig();
    expect(attributes.isOpen()).toBe(true);
    expect(game.log().some((line) => line.includes('an old map'))).toBe(true);
    expect(JSON.parse(game.backup()).attributes.isOpen).toBe(true);
  });

  /** The same numbers every time, but all kinds of them. */
  const mixUp = (seed = 7) =>
    vi
      .spyOn(Math, 'random')
      .mockImplementation(() => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647);
  /** Goes down until the player loses, with spells that work in each place if they choose well. */
  const goDown = (
    level: number,
    { play = () => {}, isAuto = false, from = 1, until = 999, seed = 7 }: Play = {},
  ) => {
    mixUp(seed);
    reach(level);
    delve.load({ best: from - 1, isAuto, taught: ALL_MOVES });
    let floors = from - 1;
    let seconds = 0;
    fighter.start(from);
    while (true) {
      seconds += playFloor(play);
      const { floor, phase } = delve.descent()!;
      if (phase === 'lost' || floor >= until)
        return { floors: floor - (phase === 'lost' ? 1 : 0), seconds };
      if (floor > floors) floors = floor;
      if (floor >= 10) prepareFor(floor + 1);
      fighter.goDown();
    }
  };
  /** A ward, and the three attacks that most of what comes next is weak to. */
  const prepareFor = (floor: number) => {
    const rank = floor % 10 === 0 ? 'boss' : 'usual';
    const count = (type?: string) =>
      monstersOn(floor, rank).filter(({ weak }) => weak === type).length;
    const attacks = fighter
      .spells()
      .filter(({ type }) => type)
      .sort((x, y) => count(y.type) - count(x.type));
    delve.preparedIds.set(['ward', ...attacks.slice(0, 3).map(({ id }) => id)]);
  };

  it('should be a fair fight', () => {
    // Without equipment: a beginner gets a taste, and somebody who trained all day beats the first boss.
    const until = 10;
    const table = [1, 10, 20].map((level) => ({
      well: goDown(level, { play: playWell, until }),
      auto: goDown(level, { isAuto: true, until }),
      idle: goDown(level, { until }),
    }));
    const [beginner, trained, strong] = table;
    expect(beginner.well.floors).toBeGreaterThanOrEqual(1);
    expect(beginner.well.floors).toBeLessThanOrEqual(3);
    expect(trained.well.floors).toBeGreaterThanOrEqual(5);
    expect(trained.well.floors).toBeLessThan(10);
    expect(strong.well.floors).toBe(10);
    for (const { well, auto, idle } of table) {
      expect(auto.floors).toBeLessThanOrEqual(well.floors);
      expect(idle.floors).toBeLessThan(well.floors);
      expect(well.seconds).toBeLessThan(8 * 60);
    }
  });

  it('should let the player get further with every level', () => {
    let before = 0;
    for (const level of [20, 30, 50, 75]) {
      const well = goDown(level, { play: playWell }).floors;
      const auto = goDown(level, { isAuto: true }).floors;
      expect(well, `level ${level}`).toBeGreaterThan(before);
      expect(auto, `level ${level}`).toBeLessThan(well);
      // About as deep as their level, before equipment, bottles and familiars.
      expect(well / level).toBeGreaterThan(0.7);
      expect(well / level).toBeLessThan(1.4);
      before = well;
    }
  });

  it('should go on for ever, with every type of spell useful somewhere', () => {
    for (let floor = 1; floor <= 400; floor++) {
      for (const rank of ranksOn(floor)) {
        const here = monstersOn(floor, rank);
        expect(here.length, `${floor}`).toBeGreaterThan(0);
        expect(here.every(({ isBoss }) => !!isBoss === (rank === 'boss'))).toBe(true);
      }
    }
    expect(MONSTERS).toHaveLength(30);
    for (const type of Object.keys(TYPE_NAMES)) {
      expect(
        MONSTERS.filter(({ weak }) => weak === type),
        type,
      ).toHaveLength(5);
    }
    expect(variantOf(1).name).toBe('');
    expect(variantOf(51).name).toBe('Old');
    expect(variantOf(201).name).toBe('');

    // Floor 200, as somebody who has everything would find it.
    mixUp();
    reach(500);
    delve.load({ best: 199 });
    fighter.start(196);
    for (let floor = 196; floor <= 200; floor++) {
      playFloor(playWell);
      expect(delve.descent()).toMatchObject({ phase: 'stairs', floor });
      fighter.goDown();
    }
    expect(delve.best()).toBe(200);
  });

  it('should teach the strong spells in different ways', () => {
    const knows = (id: CombatSpellId) => fighter.spells().some((each) => each.id === id);
    delve.load({ best: 11 });
    expect(knows('kiln')).toBe(true);
    expect(knows('noon') || knows('hedge') || knows('wholeName')).toBe(false);
    expect(fighter.wiped()).toEqual([]);

    TestBed.inject(WakingService).drawn.set(2);
    fighter.learnStrong();
    expect(knows('noon')).toBe(true);

    delve.load({ best: WIPED_FLOOR, learned: delve.learned() });
    expect(fighter.wiped()).toHaveLength(2);
    expect(fighter.tryRunes('PPPP', {})).toBe(false);
    expect(delve.triedRunes()).toEqual(['PPPP']);
    for (const { id, runes } of WIPED) {
      expect(
        SPELLS.some((each) => each.runes === runes),
        id,
      ).toBe(false);
      expect(fighter.wrongIn(runes)).toBe(0);
      expect(fighter.tryRunes(runes, {})).toBe(true);
      expect(knows(id), id).toBe(true);
    }

    const met = MONSTERS.slice(0, NAMES_NEEDED).map(({ id, weak, resists }) => [
      id,
      { beaten: 1, tried: [weak, resists] },
    ]);
    delve.known.set(Object.fromEntries(met));
    fighter.learnStrong();
    expect(knows('wholeName')).toBe(true);
    // None of them gets lost.
    delve.load(JSON.parse(JSON.stringify(delve.save())));
    expect(fighter.unknown().map(({ id }) => id)).toEqual(['pour']);
  });

  it('should give monsters something extra further down', () => {
    reach(1);
    delve.load({ best: 60 });
    fighter.start(51);
    const change = (fight: Partial<StairFight>) =>
      delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, ...fight } }));
    change({ quirk: 'twinned', hasTwin: true, life: 0.0001 });
    fighter.pass(0.1);
    expect(delve.descent()!.fight).toMatchObject({ hasTwin: false, happened: 'twin' });
    expect(delve.descent()!.fight!.life).toBe(delve.descent()!.fight!.mostLife);

    const hands = (quirk: Quirk | null) => {
      change({ quirk, life: 50, open: 0 });
      fighter.pass(0.1);
      return 50 - delve.descent()!.fight!.life;
    };
    expect(hands('armoured')).toBeLessThan(hands(null) / 2);
  });

  it('should let a frightened monster go, which is lucky the first time', () => {
    fighter.start(1);
    const scare = () =>
      delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, isScared: true } }));
    scare();
    const { life } = delve.descent()!.fight!;
    fighter.pass(1);
    expect(delve.descent()!.fight!.life).toBe(life); // it waits for the player
    fighter.letGo();
    expect(attributes.luck()).toBeGreaterThan(1);
    expect(delve.descent()!.coming).toHaveLength(1);
    expect(delve.known()).toEqual({});
    scare();
    fighter.fightAnyway();
    fighter.pass(1);
    expect(delve.descent()!.fight!.life).toBeLessThan(life);
  });

  it('should let the familiar that travels along help', () => {
    const familiars = TestBed.inject(FamiliarService);
    expect(fighter.helper()).toBeNull();
    for (const { id } of FAMILIARS) {
      familiars.load({ found: [id], companion: id } as never);
      expect(fighter.helper()?.familiar.id, id).toBe(id);
    }
    familiars.load({ found: ['owl'], companion: 'owl' } as never);
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBe('weak');
    expect(fighter.verdict(MONSTERS[0], 'thorn')).toBeNull();
    const before = fighter.signSeconds();
    familiars.load({ found: ['bat'], companion: 'bat' } as never);
    expect(fighter.signSeconds()).toBeGreaterThan(before);
    delve.isSlow.set(true);
    expect(fighter.signSeconds()).toBe(6);
  });

  it('should know something by heart after beating it often', () => {
    delve.load({ best: 1, known: { crab: { beaten: 2, tried: [] } } });
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBeNull();
    delve.load({ best: 1, known: { crab: { beaten: 10, tried: [] } } });
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBe('weak');
    expect(fighter.isKnown(MONSTERS[0])).toBe(true);
  });

  it('should leave lampblack, and less when nobody is watching', () => {
    reach(30);
    const clear = (floor: number, isAuto: boolean) => {
      delve.isAuto.set(isAuto);
      const had = delve.lampblack();
      expect(fighter.start(floor)).toBe(true);
      playFloor(playWell);
      expect(delve.descent()!.phase).toBe('stairs');
      expect(delve.descent()!.drops).toContain('lampblack');
      delve.leave();
      attributes.health.set(1);
      attributes.stamina.set(1);
      return delve.lampblack() - had;
    };
    delve.load({ best: 5 });
    expect(clear(6, false)).toBe(Math.round(3 * lampblackOn(6)));
    expect(clear(6, false)).toBe(Math.round(lampblackOn(6)));
    expect(clear(6, true)).toBe(Math.round(0.6 * lampblackOn(6)));
  });

  it('should let every note in the margins do what it says', () => {
    const prestige = TestBed.inject(PrestigeService);
    const shaping = TestBed.inject(ShapingService);
    const spells = TestBed.inject(SpellService);
    worn.set(0);
    attributes.worn = signal({ might: 50, grit: 0, wits: 0, will: 0, grace: 0 });
    const look = () => ({
      chalk: spells.restLength(),
      wicks: prestige.ritualLength(),
      star: shaping.strength(),
      labels: prestige.effects().potions,
      trail: prestige.effects().trips * prestige.effects().leads,
      trench: prestige.effects().digLuck,
      skin: attributes.gear().might,
    });
    const before = look();
    delve.lampblack.set(notePrice(0));
    expect(delve.improve('chalk', notePrice(0))).toBe(true);
    expect(delve.improve('chalk', notePrice(1))).toBe(false); // there's nothing left
    expect(spells.restLength()).toBeCloseTo(before.chalk * 0.98);
    delve.ranks.set(Object.fromEntries(MARGIN_NOTES.map(({ id }) => [id, 10])));
    const after = look();
    expect(after.chalk).toBeCloseTo(before.chalk * 0.8);
    expect(after.wicks).toBe(before.wicks + 150);
    expect(after.star).toBeCloseTo(1.1);
    expect(after.labels).toBeCloseTo(before.labels * 1.1);
    expect(after.trail).toBeCloseTo(before.trail * 1.1 ** 2);
    expect(after.trench).toBeCloseTo(before.trench * 1.2);
    expect(after.skin).toBe(60);

    // Training goes 30% faster.
    const trained = () => {
      attributes.load({ isOpen: true });
      attributes.train(600);
      return attributes.save().xp.might!;
    };
    const quick = trained();
    delve.ranks.set({});
    expect(quick / trained()).toBeCloseTo(1.3);

    // Every note says what its numbers are, and its price grows.
    expect(MARGIN_NOTES.map(({ id }) => id).sort()).toEqual(Object.keys(NOTE_STEPS).sort());
    for (const note of MARGIN_NOTES) {
      expect(noteText(note, delve.noteWith(note.id, 1))).toMatch(/\d/);
      expect(noteText(note, delve.noteWith(note.id, 1))).not.toContain('#');
      expect(`${note.name}${note.text}${note.gives}`).not.toMatch(/['"]/);
    }
    // However many there are, a spell always needs some rest.
    expect(delve.noteWith('chalk', 10_000)).toBeLessThan(1);
  });

  it('should make trophies better every hundred floors, up to a point', () => {
    const [link] = TROPHIES;
    const tiers = [9, 10, 109, 110, 510].map((best) => {
      delve.load({ best });
      return delve.tierOf(link);
    });
    expect(tiers).toEqual([0, 1, 1, 2, 6]);
    expect(delve.trophyWith(link, 1)).toBeCloseTo(0.1);
    expect(delve.trophyWith(link, 1, true)).toBeCloseTo(0.15);
    expect(delve.trophyWith(link, 3)).toBeCloseTo(0.2);
    expect(delve.trophyWith(link, 50)).toBeLessThan(0.75); // floor 5,000
    for (const trophy of TROPHIES) {
      expect(TROPHY_TEXTS[trophy.floor]?.text, trophy.name).toBeTruthy();
      expect(TROPHY_DRAWINGS[trophy.floor], trophy.name).toBeTruthy();
    }
    delve.load({ best: 100 });
    expect(delve.trophyFactor('training')).toBeCloseTo(1.25);
    expect(attributes.totals().might).toBe(Math.round(20 * 1.1));
  });

  it('should help everything else a little, and never more than that', () => {
    /** What the Stair, its notes and the attributes multiply something by, all together. */
    const helpFrom = (level: number, gear: number, best: number, ranks: number) => {
      reach(level);
      attributes.worn = signal({ might: gear, grit: gear, wits: gear, will: gear, grace: gear });
      const laurels = TROPHIES.map(({ floor }) => floor);
      delve.load({
        best,
        laurels,
        ranks: Object.fromEntries(MARGIN_NOTES.map(({ id }) => [id, ranks])),
      });
      const all = combineEffects(
        [...attributes.effectSources(), ...delve.effectSources()].map(({ effects }) => effects),
      );
      // What is less of something, such as a price, counts the other way round.
      return Object.entries(all).map(([id, factor]) => ({
        id,
        help: factor < 1 ? 1 / factor : factor,
      }));
    };
    // The end of the first book, and somebody who has played for months, with Depth on everything.
    for (const { id, help } of helpFrom(75, 15, 50, 2.5)) {
      expect(help, id).toBeLessThanOrEqual(1.35);
    }
    for (const { id, help } of helpFrom(90, 58, 300, 6)) {
      expect(help, id).toBeLessThanOrEqual(1.6);
    }
  });

  it('should keep the lampblack and the notes in a save', () => {
    delve.load({ best: 12, lampblack: 34, ranks: { star: 3 } });
    delve.load(JSON.parse(JSON.stringify(delve.save())));
    expect(delve.lampblack()).toBe(34);
    expect(delve.ranks()).toEqual({ star: 3 });
    delve.load({ best: 12, lampblack: -5, ranks: { star: 'x', nothing: 3 } as never });
    expect(delve.lampblack()).toBe(0);
    expect(delve.ranks()).toEqual({});
  });

  it('should let the lamp beetle, the deeds and the title come from the Stair', () => {
    const game = TestBed.inject(GameService);
    const deed = (id: string) => DEEDS.find((each) => each.id === id)!;
    const beetle = FAMILIARS.find(({ id }) => id === 'beetle')!;
    delve.load({ best: 24, wellKnown: 29 });
    expect(beetle.comes!(game.deedState())).toBe(false);
    expect(deed('stairKnown').have(game.deedState())).toBe(29);
    delve.load({ best: 25, hasCleanLanding: true });
    expect(beetle.comes!(game.deedState())).toBe(true);
    expect(deed('stair10').have(game.deedState())).toBeGreaterThanOrEqual(10);
    expect(deed('stairClean').have(game.deedState())).toBe(1);

    // The last page: only on floor 100, only once, and it stays.
    expect(fighter.finishPage('you’ve had some soup')).toBe(false);
    delve.load({ best: 100 });
    expect(fighter.finishPage('   ')).toBe(false);
    expect(fighter.finishPage(' you’ve had some soup ')).toBe(true);
    expect(fighter.finishPage('something else')).toBe(false);
    delve.load(JSON.parse(JSON.stringify(delve.save())));
    expect(delve.ending()).toBe('you’ve had some soup');
    const title = ALL_TITLES.find(({ id }) => id === 'strongEnough')!;
    expect(game.deedState().stairEnded).toBe(1);
    expect(title.have({ ...game.deedState(), endings: [] } as never)).toBe(1);
  });

  it('should notice whether anything hit the player before a landing', () => {
    reach(100);
    delve.load({ best: 9 });
    const last = () => {
      fighter.start(6);
      delve.descent.update((at) => ({ ...at!, floor: 10, coming: [] }));
      playFloor(playWell);
    };
    fighter.start(6);
    fighter.pass(0.1);
    expect(delve.descent()!.isHit).toBe(false);
    delve.descent.update((at) => ({
      ...at!,
      fight: {
        ...at!.fight!,
        isScared: false,
        next: 0.05,
        monster: MONSTERS[0],
        turn: 0,
        life: 1e9,
      },
    }));
    vi.spyOn(Math, 'random').mockReturnValue(0.99); // no dodging
    fighter.pass(0.1);
    expect(delve.descent()!.isHit).toBe(true);
    delve.leave();
    // They are far too strong for the first boss, so it never gets to hit them.
    last();
    expect(delve.best()).toBe(10);
    expect(delve.hasCleanLanding()).toBe(true);
  });

  it('should make room for a fifth spell, tea and what the Third eye sees', () => {
    delve.load({ best: 20 });
    expect(fighter.places()).toBe(SPELL_PLACES);
    TestBed.inject(PerkService).learned.set(['fifthSpell']);
    expect(fighter.places()).toBe(SPELL_PLACES + 1);
    delve.preparedIds.set([]);
    for (const spell of fighter.spells()) fighter.togglePrepared(spell);
    expect(fighter.prepared()).toHaveLength(SPELL_PLACES + 1);

    expect(fighter.verdict(MONSTERS[0], 'stone')).toBeNull();
    TestBed.inject(PrestigeService).ritualSeconds.update((all) => ({ ...all, thirdEye: 60 }));
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBe('weak');

    expect(fighter.hasTea()).toBe(false);
    const garden = TestBed.inject(GardenService);
    garden.load({ known: ['nettle'], clock: 0, plots: [] });
    const plot = garden.open()[0];
    const plots: GardenData['plots'] = [];
    plots[plot] = { plant: 'nettle' as const, ripeAt: 0 };
    garden.load({ known: ['nettle'], clock: 10, plots });
    garden.pass(PLANT_BY_ID.get('nettle')!.minutes * 60, false);
    expect(fighter.hasTea()).toBe(true);
  });

  it('should add points for words, circles and a shaping, and only ask for a floor that is there', () => {
    const waking = TestBed.inject(WakingService);
    const before = attributes.totals();
    waking.drawn.set(9);
    expect(
      attributes
        .others()
        .map(({ id }) => id)
        .sort(),
    ).toEqual(['grace', 'grit', 'will']);
    expect(attributes.totals().grit).toBe(before.grit + OTHER_POINTS);
    waking.drawn.set(0);
    const shaping = TestBed.inject(ShapingService);
    shaping.active.set({ shaping: SHAPINGS.find(({ id }) => id === 'back')!, rounds: 10 });
    expect(attributes.totals().might).toBe(Math.round(before.might * 1.2));

    // The words really exist, or nobody would notice that they do nothing.
    const names = [...WORDS, ...CIRCLES].map(({ name }) => name);
    for (const name of Object.keys(ATTRIBUTE_FROM)) expect(names).toContain(name);

    const planner = TestBed.inject(QuestPlanner);
    expect(planner.canDo({ kind: 'floors', count: 3 })).toBe(true);
    attributes.isOpen.set(false);
    expect(planner.canDo({ kind: 'floors', count: 3 })).toBe(false);
    // A guild never asks for the Stair without something else to do instead.
    for (const { need, instead } of GUILDS.flatMap(({ parts }) =>
      parts.flatMap((part) => part.needs),
    )) {
      if (need.kind === 'floors') expect(instead).toBeTruthy();
    }
  });

  it('should count what clothes the player chose for the Stair only while they are there', () => {
    const game = TestBed.inject(GameService);
    const outfits = TestBed.inject(OutfitService);
    game.crafted.set(['apron1', 'robe1']);
    game.equipped.update((worn) => ({ ...worn, body: 'robe1' }));
    outfits.add(['apron1']);
    outfits.wearOnStair(outfits.outfits()[0].id);
    expect(outfits.save().forStair).toBe(outfits.outfits()[0].id);

    // At home the robe helps Wits. On the Stair they wear the apron, which helps Grit.
    const { grit, wits } = attributes.gear();
    expect(wits).toBeGreaterThan(0);
    fighter.start(1);
    expect(attributes.gear().grit).toBeGreaterThan(grit);
    expect(attributes.gear().wits).toBeLessThan(wits);
    delve.leave();
    expect(attributes.gear()).toMatchObject({ grit, wits });
  });

  it('should not ask for anything from the Stair before the tenth circle', () => {
    const goals = () => TestBed.inject(ReadinessService).lasting();
    const goalOf = (name: string) => goals().find((each) => each.name === name)!.goal;
    expect(goalOf('Deeds')).toBe(DEEDS.length - 8 - NEWER_DEEDS.length); // two are for the tools
    expect(goalOf('Perks')).toBe(PERKS.length - 2); // and the one for the tools
    expect(goalOf('Familiars')).toBe(FAMILIARS.length - 1);
    expect(goalOf('Rare colours')).toBe(FAMILIARS.length - 1);
    // Whoever has done one on the Stair may leave out another.
    TestBed.inject(PrestigeService).deedsDone.set(DEEDS.map(({ id }) => id));
    const deeds = goals().find(({ name }) => name === 'Deeds')!;
    expect(deeds.have).toBe(deeds.goal);
  });

  /** Puts the player in front of a monster that is about to do something. */
  const meet = (id: string, floor = 1, next = 2) => {
    delve.leave();
    fighter.start(1);
    const monster = MONSTERS.find((each) => each.id === id)!;
    delve.descent.update((at) => ({
      ...at!,
      floor,
      fight: { ...at!.fight!, monster, next, isScared: false },
    }));
  };

  it('should wait for a new player the first time that a monster shows a move', () => {
    delve.taught.set([]);
    meet('crab');
    const { next } = delve.descent()!.fight!;
    for (let turn = 0; turn < 100; turn++) fighter.pass(0.1);
    expect(delve.descent()!.fight!.next).toBe(next);
    expect(fighter.lesson()?.id).toBe('ward');
    fighter.cast(spell('ward'));
    expect(delve.taught()).toEqual(['heavy']);
    fighter.pass(0.1);
    expect(delve.descent()!.fight!.next).toBeLessThan(next);
    // Only the first time, and not when it fights by itself.
    meet('crab');
    expect(fighter.lesson()).toBeNull();
    delve.taught.set([]);
    delve.isAuto.set(true);
    expect(fighter.lesson()).toBeNull();
    // Nobody waits for a spell that they don't have.
    delve.isAuto.set(false);
    meet('eel');
    expect(fighter.lesson()).toBeNull();
    delve.load({ best: 0 });
    expect(delve.taught()).toEqual([]);
    delve.load({ best: 3 }); // from before there were lessons
    expect(delve.taught()).toHaveLength(4);
  });

  it('should give more lampblack to a player who plays well', () => {
    const after = (change: object) => {
      delve.leave();
      delve.load({ best: 9 });
      fighter.start(1);
      delve.lampblack.set(0);
      delve.descent.update((at) => ({ ...at!, coming: [], ...change }));
      delve.descent.update((at) => ({
        ...at!,
        fight: { ...at!.fight!, life: 0.001, isScared: false },
      }));
      fighter.pass(0.1);
      return { lampblack: delve.lampblack(), praise: delve.descent()!.praise };
    };
    const plain = after({ isHit: true, floor: 9 });
    const clean = after({ floor: 9 });
    const best = after({ floor: 9, stopped: 20 });
    const byItself = after({ floor: 9, stopped: 20, isByHand: false });
    expect(plain.praise).toBe('');
    expect(clean.praise).toContain('You weren’t hit once');
    expect(clean.lampblack).toBeGreaterThan(plain.lampblack);
    expect(best.lampblack / plain.lampblack).toBeCloseTo(2.1, 0);
    expect(byItself.praise).toBe('');
    expect(byItself.lampblack).toBeLessThan(plain.lampblack);
  });

  it('should give some floors a rule of their own', () => {
    const floors = Array.from({ length: 60 }, (_, index) => index + 1).filter(twistOn);
    expect(floors.slice(0, 5)).toEqual([13, 18, 23, 28, 33]);
    expect(new Set(floors.map((floor) => twistOn(floor)!.id)).size).toBe(5);
    expect(floors.some((floor) => floor % 5 === 0)).toBe(false); // never a boss
    const floorOf = (id: string) => floors.find((floor) => twistOn(floor)!.id === id)!;

    delve.load({ best: 59 });
    game.receive({ tonic1: 5 });
    meet('crab', floorOf('dry'));
    expect(fighter.canDrink('plants')).toBe(false);
    meet('crab', 14);
    expect(fighter.canDrink('plants')).toBe(true);

    fighter.cast(spell('pebble'));
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBe('weak');
    meet('crab', floorOf('dark'));
    expect(fighter.verdict(MONSTERS[0], 'stone')).toBeNull();

    const arriveOn = (floor: number) => {
      delve.leave();
      fighter.start(1);
      delve.descent.update((at) => ({ ...at!, floor: floor - 1, phase: 'stairs' }));
      fighter.goDown();
      return delve.descent()!;
    };
    expect(arriveOn(floorOf('crowd')).coming).toHaveLength(3);
    expect(arriveOn(14).coming).toHaveLength(2);
    const { fight } = arriveOn(floorOf('rush'));
    expect(fight!.next).toBeCloseTo(fight!.monster.every * 0.75);

    const blow = (floor: number) => {
      meet('crab', floor, 9);
      const { life } = delve.descent()!.fight!;
      fighter.pass(0.1);
      return life - delve.descent()!.fight!.life;
    };
    expect(blow(floorOf('soft')) / blow(14)).toBeCloseTo(0.35);
  });

  it('should put a laurel on a trophy that the player wins with empty hands', () => {
    reach(100);
    game.crafted.set(['apron1']);
    game.equipped.update((all) => ({ ...all, body: 'apron1' }));
    game.receive({ tonic1: 5 });
    delve.load({ best: 10 });
    const before = delve.trophyValue(TROPHIES[0]);
    delve.isBare.set(true);
    expect(attributes.gear().grit).toBeGreaterThan(0); // at home they still wear it
    fighter.start(6);
    expect(attributes.gear().grit).toBe(0);
    expect(fighter.canDrink('plants')).toBe(false);
    expect(fighter.helper()).toBeNull();
    delve.descent.update((at) => ({ ...at!, floor: 10, coming: [] }));
    playFloor(playWell);
    expect(delve.laurels()).toEqual([10]);
    expect(delve.trophyValue(TROPHIES[0])).toBeCloseTo(before * 1.5);
    expect(game.deedState().laurels).toBe(1);
    delve.load(JSON.parse(JSON.stringify(delve.save())));
    expect(delve.laurels()).toEqual([10]);
    delve.load({ best: 15, laurels: [10, 20, 'x', 7] } as never);
    expect(delve.laurels()).toEqual([10]);
  });

  it('should give something extra for a full shelf', () => {
    const speed = () => combineEffects(delve.effectSources().map(({ effects }) => effects));
    delve.load({ best: 49 });
    expect(delve.fullShelves()).toEqual([]);
    delve.load({ best: 50 });
    expect(speed().taskSpeed).toBeCloseTo(1.05);
    delve.load({ best: 100 });
    expect(speed().xp).toBeCloseTo(1.1);
  });

  it('should let a familiar look ahead, once the player has been down', () => {
    const place = WAY_PLACES.find(({ id }) => id === 'stair')!;
    expect(game.canVisit(place)).toBe(false);
    delve.load({ best: 1 });
    expect(game.canVisit(place)).toBe(true);
    const familiars = TestBed.inject(FamiliarService);
    familiars.found.set(['squirrel', 'bat']);
    const wayfaring = TestBed.inject(WayfaringService);
    const squirrel = wayfaring.atHome()[0];
    game.sendOnTrip(squirrel, place, 8);
    wayfaring.pass(8 * 3_600);
    game.welcomeHome(wayfaring.trips()[0]);
    expect(game.lastTrip()!.finds).toContain('lampblack');
    expect(delve.lampblack()).toBeGreaterThan(0);
    expect(delve.scouts()).toBe(3);
    fighter.hearScouts();
    expect(fighter.scouted()).toHaveLength(3);
    expect(delve.scouts()).toBe(0);
    expect(new Set(fighter.scouted()).size).toBe(3);
    // There's nothing left to find out at some point.
    delve.scouts.set(30);
    fighter.hearScouts();
    expect(delve.scouts()).toBe(0);
  });

  it('should tell the player news from a familiar even if a ritual shows the weakness anyway', () => {
    delve.load({ best: 5, scouts: 3 });
    Object.assign(fighter, { seesAll: () => true });
    fighter.hearScouts();
    expect(new Set(fighter.scouted()).size).toBe(3);
  });

  it('should keep the news from a familiar until the player is at home', () => {
    delve.load({ best: 25, scouts: 2 });
    fighter.start(16);
    delve.descent.update((at) => ({ ...at!, floor: 18 })); // where the lamp has gone out
    const fixture = TestBed.createComponent(DelveWatch);
    fixture.detectChanges();
    expect(delve.scouts()).toBe(2);
    delve.leave();
    fixture.detectChanges();
    expect(delve.scouts()).toBe(0);
    expect(new Set(fighter.scouted()).size).toBe(2);
    // A familiar can also come home while the player is looking.
    delve.scouts.set(1);
    fixture.detectChanges();
    expect(fighter.scouted()).toHaveLength(3);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Your familiar has news');
  });

  it('should pay hardly anything for floors far above the deepest one', () => {
    const clear = (best: number, floor: number, change: object = {}) => {
      delve.leave();
      delve.load({ best });
      fighter.start(1);
      delve.lampblack.set(0);
      game.amounts.update((amounts) => ({ ...amounts, shards: 0 }));
      delve.descent.update((at) => ({ ...at!, floor, coming: [], isHit: true, ...change }));
      delve.descent.update((at) => ({
        ...at!,
        fight: { ...at!.fight!, life: 0.0001, isScared: false },
      }));
      fighter.pass(0.1);
      expect(delve.descent()!.drops).not.toMatch(/^ |\b0 |undefined/);
      return { lampblack: delve.lampblack(), shards: game.amounts().shards };
    };
    expect(clear(90, 1)).toEqual({ lampblack: 0, shards: 0 });
    expect(clear(90, 81)).toEqual({ lampblack: Math.round(lampblackOn(81)), shards: 1 });
    // Whoever is stuck on floor 5 gets everything for the floors before it.
    expect(clear(4, 1)).toEqual({ lampblack: Math.round(lampblackOn(1)), shards: 1 });
    // It doesn't matter whether they take over at the last moment.
    const swept = clear(90, 84, { isByHand: false });
    expect(swept.lampblack).toBe(Math.round(lampblackOn(84) * 0.6));
  });

  it('should only show a trophy when the player has just won it', () => {
    const fixture = TestBed.createComponent(DelveWatch);
    const shows = (best: number, floor: number) => {
      delve.leave();
      delve.load({ best });
      fighter.start(floor - 4);
      delve.descent.update((at) => ({ ...at!, floor, coming: [] }));
      delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, life: 0.0001 } }));
      fighter.pass(0.1);
      expect(delve.descent()!.phase).toBe('stairs');
      fixture.detectChanges();
      return !!(fixture.nativeElement as HTMLElement).querySelector('.won');
    };
    expect(shows(9, 10)).toBe(true);
    expect(shows(10, 10)).toBe(false);
    delve.isBare.set(true);
    delve.load({ best: 20, isBare: true });
    delve.leave();
    fighter.start(6);
    delve.descent.update((at) => ({ ...at!, floor: 10, coming: [] }));
    delve.descent.update((at) => ({ ...at!, fight: { ...at!.fight!, life: 0.0001 } }));
    fighter.pass(0.1);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.won')).toBeTruthy();
  });

  it('should survive any nonsense in a save', () => {
    const nonsense = [null, 0, -5, 1e9, NaN, Infinity, 'x', [], [null, 1, {}], { a: null }, true];
    for (const key of Object.keys(delve.save())) {
      for (const value of nonsense) {
        delve.load({ best: 20, [key]: value } as never);
        fighter.learnStrong();
        fighter.hearScouts();
        delve.leave();
        expect(fighter.start(delve.starts().at(-1)!), key).toBe(true);
        fighter.pass(0.1);
        expect(delve.descent()!.fight!.life, `${key}: ${value}`).toBeLessThan(Infinity);
      }
    }
    delve.load({ best: 60, prepared: COMBAT_SPELLS.map(({ id }) => id) });
    expect(fighter.prepared()).toHaveLength(SPELL_PLACES);
    for (const key of Object.keys(attributes.save())) {
      for (const value of nonsense) {
        attributes.load({ isOpen: true, [key]: value } as never);
        attributes.train(10);
        expect(Object.values(attributes.totals()).every(Number.isFinite), key).toBe(true);
        expect(attributes.luck()).toBeLessThanOrEqual(1.05);
      }
    }
  });

  it('should have an enchantment that makes an item better for its attribute', () => {
    game.crafted.set(['apron20']);
    game.equipped.update((all) => ({ ...all, body: 'apron20' }));
    const { grit } = attributes.gear();
    game.enchanted.set({ apron20: { id: 'depth', level: 20 } });
    expect(attributes.gear().grit).toBeGreaterThan(grit * 1.5);
    expect(attributes.gear().grit).toBeLessThan(grit * 3);
    expect(attributes.gear().wits).toBe(0);
    // The other enchantments get stronger with the attributes, so they must not count for them in turn.
    const other = game.enchantments.find(({ bonus }) => bonus.id === 'xp')!;
    game.enchanted.set({ apron20: { id: other.id, level: 20 } });
    expect(attributes.gear().grit).toBe(grit);
    expect(
      game.enchantmentBonus(game.items.find(({ id }) => id === 'apron20')!)!.amount,
    ).toBeGreaterThan(0);
  });

  it('should tell the player where to go, before and after they find the map', () => {
    const waiting = () =>
      TestBed.inject(WaitingService)
        .things()
        .map(({ id }) => id);
    attributes.load(null);
    delve.load(null);
    TestBed.inject(StoryService).load(MAP_CHAPTER - 1);
    expect(waiting()).not.toContain('map');
    TestBed.inject(StoryService).load(MAP_CHAPTER);
    expect(waiting()).toContain('map');
    attributes.isOpen.set(true);
    expect(waiting()).not.toContain('map');
    expect(waiting()).toContain('stair');
    TestBed.createComponent(DelveWatch).detectChanges();
    expect(waiting()).not.toContain('stair');
  });

  it('should say what would have helped after the player loses', () => {
    delve.load({ best: 9 });
    reach(1);
    delve.preparedIds.set(['ward']);
    meet('crab', 9);
    const fixture = TestBed.createComponent(DelveWatch);
    playFloor();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).querySelector('.advice')!.textContent!;
    expect(delve.descent()!.phase).toBe('lost');
    expect(text).toContain('is weak to');
    expect(text).toContain('Your health comes back');
  });

  it('should show the way down, a fight and what comes after it', async () => {
    const fixture = TestBed.createComponent(DelveWatch);
    const page = fixture.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent!.includes(text))!;
    fixture.detectChanges();
    expect(page.textContent).toContain('The Long Stair');
    // At first there's only the way down.
    expect(page.querySelector('app-switch')).toBeNull();
    button('Go down to floor 1').click();
    fixture.detectChanges();
    expect(page.querySelector('app-delve-stage .monster')).not.toBeNull();
    button('Pebble').click();
    fixture.detectChanges();
    // Still a button that can have the focus, for whoever plays with the keyboard.
    expect(button('Pebble').getAttribute('aria-disabled')).toBe('true');
    expect(button('Pebble').disabled).toBe(false);
    const { stamina } = attributes;
    const left = stamina();
    button('Pebble').click();
    expect(stamina()).toBe(left);
    playFloor(playWell);
    fixture.detectChanges();
    expect(page.textContent).toContain('floor 1 is clear');
    expect(page.textContent).toContain('There’s a spell chalked on the wall');
    button('Go home').click();
    fixture.detectChanges();
    // The trophy room opens with the first trophy.
    expect(button('Trophies')).toBeUndefined();
    delve.best.set(10);
    fixture.detectChanges();
    button('Margins').click();
    fixture.detectChanges();
    expect(page.querySelectorAll('app-delve-margins li').length).toBe(MARGIN_NOTES.length);
    button('Trophies').click();
    fixture.detectChanges();
    expect(page.textContent).toContain('The trophy room');
    button('What you’ve met').click();
    fixture.detectChanges();
    expect(page.querySelectorAll('app-delve-bestiary li').length).toBeGreaterThan(0);
    button('Her writing').click();
    fixture.detectChanges();
    expect(page.textContent).toContain('On the wall of floor 1');
  });
});
