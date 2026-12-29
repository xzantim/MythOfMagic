import { CHAPTER_TEXTS } from './chapter-texts.data';
import { ALL_GUILDS_STORY, GUILD_ANSWERS, GUILD_STORIES } from './guild-stories.data';
import * as KEEPSAKE from './keepsake-texts.data';
import { INTERLUDE_TEXTS } from './interlude-texts.data';
import { RELEASES } from './releases.data';
import { CHAPTERS, PROLOGUE } from './story.data';
import { TUTORIAL_TEXTS } from './tutorial-texts.data';
import { CIRCLES, GIFTS, OMENS, STANDINGS } from './waking.data';

/**
 * What the Waking does to the player is a surprise until they perform it. Before that, the story may
 * only hint at it. These words would say it out loud.
 */
const TOO_MUCH =
  /\bgods?\b|\bgoddess|divin|pantheon|\blodge\b|take over|taking over|tenth circle|in charge of the world/i;
/** One hint is allowed to use the word: the farmers write to the player as people wrote to the gods. */
const HINT = 'the way people used to write to the gods';

describe('the first run', () => {
  const beforeTheWaking = CHAPTERS.slice(
    0,
    CHAPTERS.findIndex(({ goal }) => goal.total === 'woken'),
  );

  it.each<[string, unknown]>([
    ['the prologue', PROLOGUE],
    ...beforeTheWaking.map(({ title }): [string, unknown] => [title, CHAPTER_TEXTS[title]]),
    ['the scenes', INTERLUDE_TEXTS],
    ['the tutorial', TUTORIAL_TEXTS],
    ['the circles, gifts and omens', [CIRCLES, GIFTS, OMENS, STANDINGS]],
    ['the guild stories', [GUILD_STORIES, ALL_GUILDS_STORY]],
    [
      'the answers in the guilds',
      Object.values(GUILD_ANSWERS).map((answers) => ({ ...answers, awake: '' })),
    ],
    ['the keepsake', [KEEPSAKE.FORMS, KEEPSAKE.MARKS, KEEPSAKE.STEP_NOTES]],
    ['the news', RELEASES],
  ])('should not give away in %s what the Waking does', (_, text) => {
    expect(JSON.stringify(text).replace(HINT, '')).not.toMatch(TOO_MUCH);
  });

  it('should show what is in the north, but leave its name to the Temple', () => {
    const story = JSON.stringify([PROLOGUE, CHAPTER_TEXTS, INTERLUDE_TEXTS]);
    expect(story).toContain('Don’t let it see');
    expect(story).not.toMatch(/onlooker/i);
  });

  it('should say it once the player has performed the Waking', () => {
    expect(CHAPTER_TEXTS['The Waking'].join()).toMatch(TOO_MUCH);
  });
});
