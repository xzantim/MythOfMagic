import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CharacterService } from './character.service';
import { RESEARCH, ResearchId, SKILLS, STUDIED_EFFECTS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { Journal } from './journal';
import { journalSheet } from './journal-painting.data';
import { JOURNAL_TEXTS } from './journal-texts.data';
import { JOURNAL_PAGES } from './journal.data';
import { JournalService } from './journal.service';
import { FIRST_MAX_TIER, SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { ResearchTab } from './research';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';

type Ranks = Record<ResearchId, number>;
/** The same rank in every subject. */
const all = (rank: number) => Object.fromEntries(RESEARCH.map(({ id }) => [id, rank])) as Ranks;

/** Really rewrites the myth, which takes skill and a good part of the story. */
function rewrite(game: GameService): void {
  const xp = SKILLS.map(({ id }) => [id, xpForLevel(100)]);
  game.xp.set(Object.fromEntries(xp) as Record<SkillId, number>);
  TestBed.inject(StoryService).load(15);
  const before = TestBed.inject(PrestigeService).rewrites();
  game.rewrite();
  expect(TestBed.inject(PrestigeService).rewrites()).toBe(before + 1);
}

const wordsOf = ({ notes, table, more, scene }: (typeof JOURNAL_TEXTS)['known']): string =>
  [...notes, ...(table ?? []).flat(), ...(more ?? []), ...scene].join(' ');

describe('the research journal', () => {
  let game: GameService;
  let journal: JournalService;
  let story: StoryService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    journal = TestBed.inject(JournalService);
    story = TestBed.inject(StoryService);
  });
  afterEach(() => vi.useRealTimers());

  it('should have words for every page, in order', () => {
    expect(Object.keys(JOURNAL_TEXTS)).toEqual(JOURNAL_PAGES.map(({ id }) => id));
    for (const key of ['percent', 'after'] as const) {
      const steps = JOURNAL_PAGES.map((page) => page[key]);
      expect([...steps].sort((a, b) => a - b)).toEqual(steps);
    }
    expect(JOURNAL_PAGES.at(-1)!.percent).toBe(100);
    for (const { id } of JOURNAL_PAGES) {
      expect(JOURNAL_TEXTS[id].notes.length).toBeGreaterThan(1);
      expect(wordsOf(JOURNAL_TEXTS[id]).length, id).toBeGreaterThan(900);
      expect(wordsOf(JOURNAL_TEXTS[id]), id).not.toMatch(/['"]|\.\.\.|undefined/);
    }
  });

  it('should tell nobody what the story hasn’t told them yet', () => {
    for (const { id, after } of JOURNAL_PAGES) {
      const words = wordsOf(JOURNAL_TEXTS[id]);
      expect(words, id).not.toMatch(
        /onlooker|Listening Temple|\bEl\b|First Dream|\bgods?\b|lodge/i,
      );
      if (after < 25) expect(words, id).not.toMatch(/Arden|Nell/);
      // The others only hear of it in chapter 29.
      if (after < 29) expect(words, id).not.toMatch(/old maker/);
      if (after < 9) expect(words, id).not.toMatch(/Unwriter/);
      if (after < 4) expect(words, id).not.toMatch(/Hester|Wilf|Linnet/);
      if (after >= 25) expect(words, id).not.toMatch(/Unwriter/);
    }
  });

  it('should never have to wait for a chapter that comes after the seal the page needs', () => {
    const limits = [FIRST_MAX_TIER, ...SEALS.map(({ maxTier }) => maxTier)];
    const chapters = [0, ...SEALS.map(({ chapter }) => chapter)];
    for (const { id, percent, after } of JOURNAL_PAGES) {
      const seal = limits.findIndex((tier) => Math.floor((100 * tier) / 27) >= percent);
      // One seal later the player is past it for certain.
      expect(chapters[seal + 1] ?? CHAPTERS.length, id).toBeGreaterThanOrEqual(after);
    }
  });

  it('should open its pages with the research, once the story is far enough', () => {
    expect(journal.isOpen()).toBe(false);
    journal.note(all(27));
    expect(journal.percent()).toBe(100);
    expect(journal.pages()).toEqual([]);
    story.load(9);
    expect(journal.pages().map(({ id }) => id)).toEqual([
      'questions',
      'lamps',
      'earth',
      'nine',
      'sums',
    ]);
    story.load(CHAPTERS.length);
    expect(journal.isWhole()).toBe(true);
    journal.load(null);
    journal.note({ ...all(0), herbLore: 1 });
    expect(journal.isOpen()).toBe(true);
    expect(journal.percent()).toBe(0);
    expect(journal.next()?.percent).toBe(5);
  });

  it('should keep the best of every telling', () => {
    story.load(CHAPTERS.length);
    journal.note({ ...all(9), herbLore: 3 });
    const pages = journal.pages().length;
    journal.note({ ...all(0), herbLore: 9 });
    expect(journal.save().best).toEqual(all(9));
    expect(journal.pages().length).toBeGreaterThanOrEqual(pages);

    const before = journal.percent();
    game.ranks.set(all(9));
    rewrite(game);
    expect(game.ranks().herbLore).toBe(0);
    expect(journal.percent()).toBe(before);
    const backup = game.backup();
    game.restore(backup);
    expect(journal.percent()).toBe(before);
  });

  it('should never take a page back when more research comes to the game', () => {
    story.load(CHAPTERS.length);
    // Everything that there was to learn, before the last four subjects came.
    const older = Object.fromEntries(RESEARCH.slice(0, -4).map(({ id }) => [id, 27]));
    journal.load({ best: older, read: [], pages: JOURNAL_PAGES.length });
    expect(journal.percent()).toBeLessThan(100);
    expect(journal.isWhole()).toBe(true);
    journal.load(JSON.parse(JSON.stringify(journal.save())));
    expect(journal.isWhole()).toBe(true);
    for (const pages of [-3, 'x', NaN, null]) {
      journal.load({ best: {}, read: [], pages } as never);
      expect(journal.pages()).toEqual([]);
    }
    journal.load({ best: {}, read: [], pages: 999 });
    expect(journal.pages()).toHaveLength(JOURNAL_PAGES.length);
    journal.load(null);
    expect(journal.pages()).toEqual([]);
  });

  it('should say so while some of the research is still hidden', () => {
    journal.note({ ...all(0), herbLore: 1 });
    const fixture = TestBed.createComponent(Journal);
    const hint = () => {
      fixture.detectChanges();
      return fixture.nativeElement.textContent.includes('haven’t come across yet');
    };
    expect(hint()).toBe(true);
    story.load(CHAPTERS.length);
    journal.note(all(27));
    expect(hint()).toBe(false);
  });

  it('should count what the player learns, and say so once', () => {
    story.load(CHAPTERS.length);
    game['tick']();
    journal.note({ ...all(2), herbLore: 0 });
    game['tick']();
    const lines = () => game.log().filter((text) => text.includes('page in your research'));
    expect(lines()).toHaveLength(1);
    game['tick']();
    expect(lines()).toHaveLength(1);
    game.amounts.update((amounts) => ({ ...amounts, mana: 1e6, plants1: 1e4, herb1: 1e4 }));
    for (const id of Object.keys(game.researchCost(RESEARCH[0])!)) {
      game.amounts.update((amounts) => ({ ...amounts, [id]: 1e6 }));
    }
    game.learn(RESEARCH[0]);
    expect(game.ranks().herbLore).toBe(1);
    expect(journal.save().best.herbLore).toBe(1);
  });

  it('should start an older save with the ranks in it, and survive a broken one', () => {
    const save = JSON.parse(game.backup());
    delete save.journal;
    save.research = Object.fromEntries(
      Object.keys(save.research)
        .slice(0, 17)
        .map((id) => [id, 10]),
    );
    save.chaptersFinished = 15;
    expect(game.restore(JSON.stringify(save))).toBe(true);
    expect(journal.percent()).toBe(Math.floor((100 * 170) / (27 * RESEARCH.length)));
    expect(journal.pages().length).toBeGreaterThan(2);
    expect(journal.hasNew()).toBe(true);
    expect(game.log().some((text) => text.includes('See Journal on the Research tab'))).toBe(true);
    expect(game.ranks().wayfinding).toBe(0);

    for (const bad of [
      { best: { herbLore: -4, masonry: 'x', geology: 999 }, read: 3 },
      { best: null, read: ['nothing', 'earth'] },
      7,
    ]) {
      journal.load(bad as never);
      for (const { id, costs } of RESEARCH) {
        expect(journal.save().best[id]).toBeGreaterThanOrEqual(0);
        expect(journal.save().best[id]).toBeLessThanOrEqual(costs.length);
      }
      expect(journal.save().read.every((id) => id === 'earth')).toBe(true);
    }
  });

  it('should show the pages, the newest first, and mark only what the player opens', () => {
    story.load(CHAPTERS.length);
    journal.note(all(3));
    const fixture = TestBed.createComponent(Journal);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const pages = () => [...page.querySelectorAll('details')];
    expect(pages()).toHaveLength(2);
    expect(page.textContent).toContain('Your next page comes at 20%.');
    expect(pages()[0].textContent).toContain('When to light the lamps');
    pages()[0].open = true;
    pages()[0].dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(journal.isNew('lamps')).toBe(false);
    expect(journal.isNew('questions')).toBe(true);
    expect(journal.hasNew()).toBe(true);
  });

  it('should have an area of its own on the Research tab after the first rank', () => {
    const fixture = TestBed.createComponent(ResearchTab);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(page.textContent).not.toContain('Journal');
    journal.note({ ...all(0), herbLore: 1 });
    fixture.detectChanges();
    expect(page.textContent).toContain('Journal');
    expect(page.textContent).not.toContain('Apprentice');
  });

  it('should only ever show a small piece of the dark', () => {
    for (const sheet of [journalSheet(), journalSheet(true)]) {
      expect(JSON.stringify(sheet)).not.toMatch(/NaN|undefined/);
    }
    expect(JSON.stringify(journalSheet(true)).length).toBeGreaterThan(
      JSON.stringify(journalSheet()).length,
    );
  });
});

describe('the newer research', () => {
  beforeEach(() => localStorage.clear());

  it('should wait until the player has what it helps with', () => {
    const game = TestBed.inject(GameService);
    const open = () => game.openResearch().map(({ id }) => id);
    expect(open()).toContain('noteTaking');
    expect(open()).not.toContain('fieldwork');
    expect(open()).not.toContain('wayfinding');
    expect(open()).not.toContain('fireside');
    expect(open()).not.toContain('chandlery');
    const save = JSON.parse(game.backup());
    save.totals.dug = 1;
    save.familiars.found = ['bat'];
    game.restore(JSON.stringify(save));
    expect(open()).toEqual(expect.arrayContaining(['fieldwork', 'wayfinding', 'fireside']));
    // The candles come with the first rewriting, at the latest.
    rewrite(game);
    expect(open()).toEqual(expect.arrayContaining(['chandlery', 'fireside', 'fieldwork']));
  });

  it('should make trips faster', () => {
    const game = TestBed.inject(GameService);
    const before = game.tripSpeed();
    game.ranks.update((ranks) => ({ ...ranks, wayfinding: 10 }));
    expect(game.tripSpeed()).toBeCloseTo(before * 1.2);
  });

  it('should make potions, words, candles and learning better, and say so on the Character screen', () => {
    const game = TestBed.inject(GameService);
    const prestige = TestBed.inject(PrestigeService);
    const character = TestBed.inject(CharacterService);
    const studied = RESEARCH.filter(({ bonus }) =>
      (STUDIED_EFFECTS as readonly string[]).includes(bonus.id),
    );
    expect(studied.map(({ bonus }) => bonus.id).sort()).toEqual([...STUDIED_EFFECTS].sort());
    for (const { id, name, bonus } of studied) {
      const effect = bonus.id as (typeof STUDIED_EFFECTS)[number];
      const before = prestige.effects()[effect];
      expect(prestige.effectSources().some((each) => each.name.startsWith(name))).toBe(false);
      game.ranks.update((ranks) => ({ ...ranks, [id]: 10 }));
      expect(prestige.effects()[effect]).toBeCloseTo(before * (1 + 10 * bonus.amount));
      expect(prestige.effectSources().filter((each) => each.name === `${name} 10`)).toHaveLength(1);
      expect(JSON.stringify(character.groups())).toContain(`${name} 10`);
    }
    rewrite(game);
    expect(prestige.effectSources().some(({ name }) => name === 'Penmanship 10')).toBe(false);
  });

  it('should make nothing more than twice as good, where time is all that it costs', () => {
    for (const { bonus, costs } of RESEARCH) {
      if (![...STUDIED_EFFECTS, 'trips', 'digLuck'].some((id) => id === bonus.id)) continue;
      expect(bonus.amount * costs.length, bonus.id).toBeLessThan(0.6);
    }
  });
});
