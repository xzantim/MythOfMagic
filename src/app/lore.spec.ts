import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { ALL_ARTEFACTS, RUINS } from './archaeology.data';
import { EXAMINE_NOTES } from './examine.data';
import { ExamineService } from './examine.service';
import { RESOURCES } from './game.data';
import { GameService } from './game.service';
import { GuildPlanner } from './guild-planner.service';
import { ALL_GUILDS_STORY, GUILD_ANSWERS, GUILD_STORIES } from './guild-stories.data';
import { GuildStories } from './guild-stories';
import { GuildService } from './guild.service';
import { ALL_GUILDS_CHAPTER, GUILDS, GuildId, PARTS } from './guilds.data';
import { RUIN_TEXTS, RUNE_TEXTS, STRAY_TEXTS, TOOL_TEXTS } from './lore.data';
import { ENDINGS, withWords } from './lore-words.data';
import { LoreService } from './lore.service';
import { CHAPTERS } from './story.data';
import { MAKERS } from './makers.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { useOf } from './uses.data';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

const ALL_TEXTS = [
  ...RUIN_TEXTS.flatMap(({ texts }) => texts),
  ...RUNE_TEXTS,
  ...STRAY_TEXTS,
  ...TOOL_TEXTS,
  ...MAKERS.map(({ page }) => page),
].map(withWords);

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

  it('should have words for every text and every ruin', () => {
    // The words are in a file of their own, so a new text could be left without them.
    for (const { id, lines } of ALL_TEXTS) expect(lines?.length, id).toBeGreaterThan(0);
    for (const { ruin } of RUIN_TEXTS) expect(ENDINGS[ruin], ruin).toBeTruthy();
  });

  it('should use curly quotes everywhere, like the rest of the game', () => {
    const words = ALL_TEXTS.flatMap(({ title, lines, note }) => [title, ...lines, note ?? '']);
    for (const text of [...words, ...Object.values(EXAMINE_NOTES)]) {
      expect(text).not.toMatch(/['"]|\.\.\.\.|\s$| {2}/);
    }
  });
});

describe('The stories of the guilds', () => {
  let lore: LoreService;
  let guilds: GuildService;

  beforeEach(() => {
    localStorage.clear();
    lore = TestBed.inject(LoreService);
    guilds = TestBed.inject(GuildService);
  });

  /** Lets the player finish so many parts of some quest lines. */
  const finish = (parts: number, ids: GuildId[]) =>
    guilds.load({
      ranks: Object.fromEntries(
        ids.map((id) => [id, Array.from({ length: PARTS }, (_, index) => (index < parts ? 1 : 0))]),
      ) as Record<GuildId, number[]>,
      lines: Object.fromEntries(ids.map((id) => [id, parts === PARTS ? 1 : 0])) as Record<
        GuildId,
        number
      >,
    });

  it('should have one for every part, and an answer to every question', () => {
    const titles = new Set([ALL_GUILDS_STORY.title]);
    for (const { id, parts, topics } of GUILDS) {
      expect(GUILD_STORIES[id].length, id).toBe(parts.length);
      expect(Object.keys(GUILD_ANSWERS[id]).sort()).toEqual(topics.map((each) => each.id).sort());
      for (const { title } of GUILD_STORIES[id]) titles.add(title);
      for (const { after, stories } of topics) {
        expect(stories).toBeLessThanOrEqual(PARTS);
        if (after === 'woken' || !('chapter' in after)) continue;
        expect(CHAPTERS.map(({ title }) => title)).toContain(after.chapter);
      }
    }
    expect(titles.size).toBe(GUILDS.length * PARTS + 1);
  });

  it('should use curly quotes and never name the Unwriter', () => {
    const stories = [ALL_GUILDS_STORY, ...Object.values(GUILD_STORIES).flat()];
    const words = [
      ...stories.flatMap(({ title, lines, note }) => [title, ...lines, note ?? '']),
      ...Object.values(GUILD_ANSWERS).flatMap((answers) => Object.values(answers)),
    ];
    for (const text of words) {
      expect(text).not.toMatch(/['"]|\.\.\.\.|\s$| {2}/);
      expect(text).not.toContain('Unwriter');
    }
  });

  it('should come with the parts, stay read in a save, and end with all five guilds', () => {
    expect(lore.count()).toBe(0);
    finish(2, ['farmers']);
    expect(lore.guildStories()).toEqual(['guild.farmers.0', 'guild.farmers.1']);
    expect(lore.hasNew()).toBe(true);
    for (const id of lore.guildStories()) lore.markRead({ id });
    expect(lore.hasNew()).toBe(false);
    const saved = JSON.parse(JSON.stringify(lore.save()));
    lore.load(null);
    expect(lore.hasNew()).toBe(true);
    lore.load(saved);
    expect(lore.hasNew()).toBe(false);

    const ids = GUILDS.map(({ id }) => id);
    finish(PARTS, ids.slice(1));
    expect(lore.guildStories()).not.toContain('guild.all');
    finish(PARTS, ids);
    // It says who is getting tired, so it can't come before the chapter about them.
    const story = TestBed.inject(StoryService);
    expect(CHAPTERS[ALL_GUILDS_CHAPTER - 1].title).toBe('Whose dream it is');
    story.load(ALL_GUILDS_CHAPTER - 1);
    expect(lore.guildStories()).not.toContain('guild.all');
    lore.markRead({ id: 'guild.all' });
    expect(lore.guildStories()).toContain('guild.all'); // somebody who has read it keeps it
    lore.load(saved);
    story.load(ALL_GUILDS_CHAPTER);
    expect(lore.guildStories()).toContain('guild.all');
    expect(lore.count()).toBe(ids.length * PARTS + 1);
  });

  it('should be there to read again, also without any other lost text', async () => {
    finish(1, ['rangers']);
    const fixture = TestBed.createComponent(GuildStories);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent).toContain('The first map of the boundary');
    expect(page.textContent).not.toContain('The rule for coming home');
    expect(page.textContent).not.toContain(ALL_GUILDS_STORY.title);
    TestBed.inject(StoryService).load(ALL_GUILDS_CHAPTER);
    finish(
      PARTS,
      GUILDS.map(({ id }) => id),
    );
    await fixture.whenStable();
    expect(page.textContent).toContain(ALL_GUILDS_STORY.title);
  });

  it('should only let the player ask about what they have found out', () => {
    const planner = TestBed.inject(GuildPlanner);
    const waking = TestBed.inject(WakingService);
    const asked = () => planner.topics().map(({ id }) => id);
    expect(asked()).toEqual([]);
    guilds.join('farmers');
    expect(asked()).toEqual([]);
    lore.load({ dug: { house: 2 } });
    expect(asked()).toEqual([]);
    lore.load({ dug: { house: 3 } });
    // Marge’s answer has the jar in it, and that comes with the second part.
    expect(asked()).toEqual([]);
    finish(2, ['farmers']);
    guilds.join('farmers');
    expect(asked()).toEqual(['aldery']);
    waking.drawn.set(5);
    expect(asked()).toEqual(['aldery', 'weather']);
    waking.woken.set(true);
    expect(asked()).toEqual(['aldery', 'weather', 'awake']);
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

  it('should finish the older ruins after the first text of a new one', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const ruins = RUINS.slice(0, 2);
    const found = Array.from({ length: 7 }, () => lore.dig('mill', ruins)?.id);
    expect(found).toEqual(['mill1', 'house1', 'house2', 'house3', 'mill2', 'mill3', undefined]);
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

  it('should let the player keep a rune text that they read before they knew its maker', () => {
    TestBed.inject(TotalsService).count('carved', 1_000);
    expect(lore.strays()).toEqual([]);
    lore.load({ dug: {}, read: ['wright'] });
    expect(lore.strays().map(({ id }) => id)).toEqual(['wright']);
  });

  it('should say what every resource is for, but not an artefact', () => {
    for (const { id } of RESOURCES) expect(useOf(id), id).toBeTruthy();
    expect(useOf(RUINS[0].artefacts[0].id)).toBeNull();
  });

  it('should turn up while carving, and tell the player once', () => {
    vi.useFakeTimers({ now: MORNING });
    const game = TestBed.inject(GameService);
    TestBed.inject(TotalsService).count('carved', 10);
    vi.advanceTimersByTime(1_000);
    expect(lore.strays()).toEqual([]); // nobody knows of a beekeeper yet
    lore.dig('house', RUINS.slice(0, 1));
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
