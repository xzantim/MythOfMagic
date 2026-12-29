import { CHAPTER_TEXTS } from './chapter-texts.data';
import { CHAPTER_MENTIONS } from './listening-world.data';
import { SIDE_MENTIONS, withSideStories } from './side-stories.data';

describe('the side stories in the chapters', () => {
  it.each(SIDE_MENTIONS)('should mention $story in “$chapter” once it is finished', (mention) => {
    const { story, chapter, at, text } = mention;
    const old = CHAPTER_TEXTS[chapter];
    expect(at).toBeLessThanOrEqual(old.length);
    expect(withSideStories(chapter, old, [])).toBe(old);

    const now = withSideStories(chapter, old, [story]);
    expect(now[at]).toBe(text);
    expect(now.filter((paragraph) => paragraph !== text)).toEqual(old);
  });

  it('should keep the places when several are finished', () => {
    const old = CHAPTER_TEXTS['Practice'];
    const now = withSideStories('Practice', old, ['blanket', 'club']);
    expect(now).toHaveLength(old.length + 2);
    expect(now[1]).toContain('Edda');
    expect(now[4]).toContain('Sorrel');
  });

  it('should not move the place of a paragraph about the Temple', () => {
    for (const { chapter } of SIDE_MENTIONS) {
      expect(CHAPTER_MENTIONS[chapter]?.at).toBeUndefined();
    }
  });
});
