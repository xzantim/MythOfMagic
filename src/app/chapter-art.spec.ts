import { CHAPTER_ART } from './chapter-art';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { INTERLUDES } from './interludes.data';
import { CHAPTERS } from './story.data';

describe('chapter art', () => {
  // The titles are the keys, so a new title without a picture would go unnoticed.
  const titles = [
    'The last lit window',
    'The book in the crate',
    ...CHAPTERS.flatMap(({ title }, index) => [
      ...INTERLUDES.filter(({ before }) => before === index + 1).map((each) => each.title),
      title,
    ]),
  ];

  it('has words for every chapter, and none too many', () => {
    expect(Object.keys(CHAPTER_TEXTS)).toEqual(CHAPTERS.map(({ title }) => title));
    for (const text of Object.values(CHAPTER_TEXTS)) expect(text.length).toBeGreaterThan(0);
  });

  it('has a picture for every chapter and scene, and none too many', () => {
    expect(Object.keys(CHAPTER_ART)).toEqual(titles);
  });

  it('has an illustration for every chapter and scene, and none too many', () => {
    expect(Object.keys(CHAPTER_PAINTINGS)).toEqual(titles);
  });

  it.each(titles)('paints "%s" with numbers that a browser understands', (title) => {
    const { strokes, lights } = CHAPTER_PAINTINGS[title]();
    expect(strokes.length).toBeGreaterThan(5);
    for (const { d, at } of strokes) expect(d + (at ?? '')).not.toMatch(/NaN|undefined|Infinity/);
    for (const { x, y } of lights ?? []) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(320);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(160);
    }
  });
});
