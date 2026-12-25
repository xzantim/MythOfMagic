import { CHAPTER_ART } from './chapter-art';
import { CHAPTERS } from './story.data';

describe('chapter art', () => {
  // The titles are the keys, so a new title without a picture would go unnoticed.
  it('has a picture for every chapter, and none too many', () => {
    const titles = ['The book in the crate', ...CHAPTERS.map(({ title }) => title)];
    expect(Object.keys(CHAPTER_ART)).toEqual(titles);
  });
});
