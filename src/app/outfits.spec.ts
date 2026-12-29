import { TestBed } from '@angular/core/testing';
import { DreamFighter } from './dream-fighter.service';
import { ENCHANTMENTS, ItemId, ResourceId, SKILLS, TASKS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { OutfitList } from './outfit-list';
import { MOST_OUTFITS, OutfitService, kindOf } from './outfit.service';
import { MORNING } from './test-time';

describe('Saved outfits', () => {
  let game: GameService;
  let outfits: OutfitService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [OutfitList] });
    game = TestBed.inject(GameService);
    outfits = TestBed.inject(OutfitService);
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(60)])) as ReturnType<
        typeof game.xp
      >,
    );
    giveEverything();
  };
  const giveEverything = () =>
    game.amounts.set(
      Object.fromEntries(game.resources.map(({ id }) => [id, 1e9])) as Record<ResourceId, number>,
    );
  const make = (...ids: ItemId[]) => {
    for (const id of ids) game.craft(game.itemOf(id));
  };
  const wear = (...ids: ItemId[]) => {
    for (const id of ids)
      if (!game.isEquipped(game.itemOf(id))) game.toggleEquipped(game.itemOf(id));
  };
  const task = (skill: string) => TASKS.find((each) => each.skill === skill)!;
  const rewrite = () => {
    vi.spyOn(game, 'canRewrite').mockReturnValue(true);
    game.rewrite();
    giveEverything();
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should put everything back on with one tap, rings included', () => {
    make('staff1', 'hood1', 'ring1', 'ring2', 'tools1', 'circlet1');
    outfits.add(game.wornIds());
    const before = [...game.wornIds()];
    expect(before).toContain('ring1');
    wear('tools1', 'circlet1');
    game.toggleEquipped(game.itemOf('ring1'));
    const [outfit] = outfits.outfits();
    expect(game.isOutfitOn(outfit)).toBe(false);
    game.wearOutfit(outfit);
    expect([...game.wornIds()].sort()).toEqual(before.sort());
    expect(game.isOutfitOn(outfit)).toBe(true);
    expect(game.log()[0]).toBe('Changed into: Outfit 1.');
  });

  it('should use a better item of the same kind, unless the player enchanted the old one', () => {
    make('staff1', 'hood1');
    game.enchant(game.itemOf('hood1'), ENCHANTMENTS[0]);
    outfits.add(game.wornIds());
    make('staff3', 'hood3');
    const items = game.outfitItems(outfits.outfits()[0]).map(({ id }) => id);
    expect(items).toEqual(expect.arrayContaining(['staff3', 'hood1']));
    expect(items).toHaveLength(2);
  });

  it('should leave a slot alone that the outfit has nothing for', () => {
    make('staff1');
    outfits.add(game.wornIds());
    make('hood1', 'tools1');
    wear('tools1');
    game.wearOutfit(outfits.outfits()[0]);
    expect(game.equipped().hand).toBe('staff1');
    expect(game.equipped().head).toBe('hood1');
  });

  it('should keep other rings on free fingers, but not one with a drawback', () => {
    make('ring1');
    outfits.add(game.wornIds());
    make('ring2', 'signet1');
    expect(game.rings()).toEqual(['ring1', 'ring2', 'signet1']);
    const [outfit] = outfits.outfits();
    expect(game.isOutfitOn(outfit)).toBe(false);
    game.wearOutfit(outfit);
    expect([...game.rings()].sort()).toEqual(['ring1', 'ring2']);
    expect(game.isOutfitOn(outfit)).toBe(true);
  });

  it('should go on by itself for the tasks that it is linked to, and only for those', () => {
    make('staff1', 'tools1');
    outfits.add(game.wornIds());
    wear('tools1');
    outfits.add(game.wornIds());
    const [magic, work] = outfits.outfits();
    outfits.toggleSkill(work, 'mining');
    outfits.toggleSkill(magic, 'foraging');
    game.toggleTask(task('foraging'));
    expect(game.equipped().hand).toBe('staff1');
    game.toggleTask(task('mining'));
    expect(game.equipped().hand).toBe('tools1');
    game.toggleTask(task('woodcutting'));
    expect(game.equipped().hand).toBe('tools1');
    // A kind of task can only have one outfit.
    outfits.toggleSkill(magic, 'mining');
    expect(outfits.forSkill('mining')!.id).toBe(magic.id);
    expect(outfits.outfits()[1].skills).toEqual([]);
  });

  it('should not change anything when the outfit is already on', () => {
    make('staff1', 'ring1');
    outfits.add(game.wornIds());
    outfits.toggleSkill(outfits.outfits()[0], 'mining');
    const equipped = game.equipped();
    const rings = game.rings();
    game.toggleTask(task('mining'));
    expect(game.equipped()).toBe(equipped);
    expect(game.rings()).toBe(rings);
  });

  it('should remember the kinds of items after a rewrite', () => {
    make('staff4', 'hood4', 'ring4');
    outfits.add(game.wornIds());
    rewrite();
    const [outfit] = outfits.outfits();
    expect(outfit.isFresh).toBe(false);
    expect(game.outfitItems(outfit)).toEqual([]);
    expect(game.isOutfitOn(outfit)).toBe(false);
    game.wearOutfit(outfit);
    expect(game.wornIds()).toEqual([]);
    make('staff1', 'tools1');
    wear('tools1');
    game.wearOutfit(outfit);
    expect(game.equipped().hand).toBe('staff1');
  });

  it('should tell rings apart by what they do', () => {
    const rings = game.items.filter(({ slot }) => slot === 'finger');
    expect(new Set(rings.map(kindOf)).size).toBeGreaterThan(5);
    for (const ring of rings) {
      for (const same of rings.filter((each) => kindOf(each) === kindOf(ring))) {
        expect(same.bonus.id).toBe(ring.bonus.id);
        expect(same.drawback?.id).toBe(ring.drawback?.id);
      }
    }
  });

  it('should count the outfit for bad dreams, without changing clothes', () => {
    make('staff1');
    outfits.add(game.wornIds());
    make('staff5');
    game.toggleEquipped(game.itemOf(game.equipped().hand!));
    const fighter = TestBed.inject(DreamFighter);
    const strength = () => fighter.parts(undefined)[1].amount;
    expect(strength()).toBe(0);
    outfits.wearInDreams(outfits.outfits()[0].id);
    expect(strength()).toBeGreaterThan(0);
    expect(game.equipped().hand).toBeNull();
    outfits.remove(outfits.outfits()[0]);
    expect(strength()).toBe(0);
  });

  it('should not link a new outfit to the bad dreams or the Stair in place of a deleted one', () => {
    make('staff1');
    outfits.add(game.wornIds());
    outfits.add(game.wornIds());
    const last = outfits.outfits()[1];
    outfits.wearInDreams(last.id);
    outfits.wearOnStair(last.id);
    outfits.remove(last);
    outfits.add(game.wornIds());
    expect(outfits.forDreams()).toBeNull();
    expect(outfits.forStair()).toBeNull();
  });

  it('should save the outfits, and survive a bad save', () => {
    make('staff1', 'ring1');
    for (let count = 0; count < MOST_OUTFITS + 2; count++) outfits.add(game.wornIds());
    expect(outfits.outfits()).toHaveLength(MOST_OUTFITS);
    outfits.toggleSkill(outfits.outfits()[1], 'mining');
    outfits.wearInDreams(outfits.outfits()[2].id);
    const saved = JSON.parse(JSON.stringify(outfits.save()));
    start();
    outfits.load(saved);
    expect(outfits.save()).toEqual(saved);
    const good = { id: 1, name: 'A', items: ['staff1', 'x'], skills: ['mining', 'y'] };
    const bad = [
      null,
      3,
      { id: 'x' },
      good,
      good,
      { ...good, id: 2 },
      { ...good, id: 3, items: 4 },
    ];
    outfits.load({ outfits: bad, forDreams: 9 } as never);
    expect(outfits.save()).toEqual({
      outfits: [
        { id: 1, name: 'A', items: ['staff1'], skills: ['mining'], isFresh: false },
        { id: 2, name: 'A', items: ['staff1'], skills: [], isFresh: false },
      ],
      forDreams: null,
      forStair: null,
    });
  });

  it('should save, rename, link and delete outfits on the screen', () => {
    make('staff1', 'hood1', 'ring1');
    const fixture = TestBed.createComponent(OutfitList);
    const page = fixture.nativeElement as HTMLElement;
    const tap = (name: string) => {
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent!.includes(name))!.click();
      fixture.detectChanges();
    };
    fixture.detectChanges();
    tap('Save what you’re wearing');
    expect(page.textContent).toContain('Pine staff');
    expect(page.textContent).toContain('1 ring');
    expect(page.textContent).toContain('You’re wearing this');
    const field = page.querySelector('input')!;
    const type = (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    type('  For mining  ');
    expect(outfits.outfits()[0].name).toBe('For mining');
    type(' ');
    expect(field.value).toBe('For mining');
    tap('Mining');
    expect(page.textContent).toContain('Goes on for Mining');
    tap('Delete');
    expect(outfits.outfits()).toEqual([]);
  });
});
