import { ANCIENT_LINES, DEVICES } from './archaeology.data';
import { BONUS_NAMES, BonusId, ITEMS, RESOURCES, TIERS, UPGRADES } from './game.data';
import { FAMILIARS } from './familiars.data';
import { UNLOCKS } from './index.data';
import { LATER_DRAWINGS, LaterShape } from './later-pictures.data';
import { PERKS } from './perks.data';
import { PictureId, Shape, partsOf, pictureOf } from './pictures.data';
import { BOOSTS } from './prestige.data';
import { RITUALS } from './rituals.data';
import { STORES } from './storage.data';
import { STUDIES } from './studies.data';

const drawingOf = (shape: Shape) => partsOf(shape) ?? LATER_DRAWINGS[shape as LaterShape];

describe('pictures', () => {
  // The ids are put together from names and tiers, so TypeScript can't check that they all work.
  it('has a drawing and a colour for everything', () => {
    const ids: PictureId[] = [
      ...[...RESOURCES, ...UPGRADES, ...ITEMS, ...STORES, ...RITUALS, ...FAMILIARS].map(
        ({ id }) => id,
      ),
      ...[...ANCIENT_LINES, ...DEVICES].map(({ id }) => id),
      ...(Object.keys(BONUS_NAMES) as BonusId[]),
      ...STUDIES.map(({ effect }) => effect),
      ...[...PERKS, ...UNLOCKS, ...BOOSTS].map(({ picture }) => picture),
    ];
    for (const id of ids) {
      const { shape, tint } = pictureOf(id);
      expect(drawingOf(shape)?.length, id).toBeGreaterThan(0);
      expect(tint, id).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('gives each tier of a material its own colour', () => {
    for (const start of ['plant', 'berry', 'log', 'timber', 'ore', 'stone']) {
      const tints = RESOURCES.filter(({ id }) => new RegExp(`^${start}\\d`).test(id)).map(
        ({ id }) => pictureOf(id).tint,
      );
      expect(new Set(tints).size, start).toBe(TIERS.length);
    }
  });

  // Their notes say what is carved on each rune and what each tower looks like.
  it('draws every rune and every tower differently', () => {
    for (const start of ['plantRune', 'woodRune', 'metalRune', 'tower']) {
      const drawings = [...RESOURCES, ...UPGRADES]
        .filter(({ id }) => new RegExp(`^${start}\\d`).test(id))
        .map(({ id }) => JSON.stringify(drawingOf(pictureOf(id as PictureId).shape)));
      expect(drawings.length, start).toBe(TIERS.length);
      expect(new Set(drawings).size, start).toBe(TIERS.length);
    }
  });
});
