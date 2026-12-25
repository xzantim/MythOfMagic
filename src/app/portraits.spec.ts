import { GUILDS } from './guilds.data';
import type { Painting } from './painting';
import { GUILD_PORTRAITS, PORTRAITS } from './portraits.data';
import { PEOPLE } from './quest-list.data';
import { QUIET_PAINTINGS } from './quiet-paintings.data';

describe('portraits and pictures for quiet screens', () => {
  it('has a face for everyone who asks for something, and nobody else', () => {
    expect(Object.keys(PORTRAITS).sort()).toEqual(PEOPLE.map(({ id }) => id).sort());
  });

  it('has a face for every guild', () => {
    expect(Object.keys(GUILD_PORTRAITS).sort()).toEqual(GUILDS.map(({ id }) => id).sort());
  });

  const all: [string, () => Painting][] = [
    ...Object.entries(PORTRAITS),
    ...Object.entries(GUILD_PORTRAITS),
    ...Object.entries(QUIET_PAINTINGS),
  ];
  it.each(all)('paints "%s" with numbers that a browser understands', (_, paint) => {
    const { strokes } = paint();
    expect(strokes.length).toBeGreaterThan(5);
    for (const { d, at } of strokes) expect(d + (at ?? '')).not.toMatch(/NaN|undefined|Infinity/);
  });
});
