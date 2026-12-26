import { TestBed } from '@angular/core/testing';
import { ExamineCard } from './examine-card';
import { ExamineText } from './examine-text';
import { ExamineService } from './examine.service';
import { GainText } from './gain-text';
import { TaskList } from './task-list';
import { REWARDS } from './uses.data';
import { ViewState } from './view-state';

describe('Seeing what something is for before you have it', () => {
  async function show(text: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(GainText);
    fixture.componentRef.setInput('text', text);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  async function read(id: string): Promise<string> {
    const fixture = TestBed.createComponent(ExamineText);
    fixture.componentRef.setInput('of', id);
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  const namesIn = (page: HTMLElement) =>
    [...page.querySelectorAll('button')].map(({ textContent }) => textContent);

  it('should make every name in a text a button, and leave the text as it was', async () => {
    const text = '12 Pine logs, 1 Pine log and 3 leads. +5 ancient shards';
    const page = await show(text);
    expect(page.textContent!.trim()).toBe(text);
    expect(namesIn(page)).toEqual(['Pine logs', 'Pine log', 'leads', 'ancient shards']);

    page.querySelector('button')!.click();
    expect(TestBed.inject(ExamineService).shown()).toMatchObject({ id: 'log1', name: 'Pine logs' });
  });

  it('should leave other words alone', async () => {
    expect(namesIn(await show('+2% materials gathered, misleading'))).toEqual([]);
  });

  it('should say how strong a potion is, and which words a rune can write', async () => {
    const oil = await read('oil1');
    expect(oil).toContain('+5% task speed (on your tools)');
    expect(oil).toContain('+14% mana from Magic, herbs and essence (in your lamps)');
    expect(oil).toContain('see into 4 tiles');
    expect(await read('tonic1')).toContain('+6.5% skill XP');
    expect(await read('tincture1')).toContain('+14% building output');
    expect(await read('woodRune1')).toContain('Wend: +5% task speed, +1% storage');
  });

  it('should say what every reward is for', async () => {
    for (const { id, use } of REWARDS) expect(await read(id)).toContain(use);
  });

  it('should say which tier a resource has, if it has one', async () => {
    const examine = TestBed.inject(ExamineService);
    const fixture = TestBed.createComponent(ExamineCard);
    const header = async (id: string, name: string) => {
      examine.show({ id, name });
      await fixture.whenStable();
      return fixture.nativeElement.querySelector('header').textContent;
    };
    expect(await header('plant4', 'Frostferns')).toContain('Tier 4');
    expect(await header('berry4', 'Winterberries')).toContain('Tier 4');
    expect(await header('mana', 'Mana')).not.toContain('Tier');
  });

  it('should have a button on every task card, also on one that is still locked', async () => {
    TestBed.inject(ViewState).processingArea.set('brew');
    const fixture = TestBed.createComponent(TaskList);
    fixture.componentRef.setInput('area', 'brew');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const buttons = page.querySelectorAll<HTMLButtonElement>('app-info-button button');
    expect(buttons.length).toBe(page.querySelectorAll('.card').length);
    expect(page.querySelector('.card:disabled')).toBeTruthy();
    buttons[0].click();
    expect(TestBed.inject(ExamineService).shown()?.id).toBe('tonic1');
  });
});
