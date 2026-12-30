import type { PictureId } from './pictures.data';
import type { ShapingId } from './shaping.data';

/** What only the Mana shaping area shows, so that it isn't in the first download. */
export const SHAPING_CARDS: Record<ShapingId, { about: string; picture: PictureId }> = {
  hand: { about: 'Every task goes faster', picture: 'taskSpeed' },
  mind: { about: 'Every skill learns faster', picture: 'xp' },
  basket: { about: 'More from every plant, tree and vein', picture: 'gathering' },
  flame: { about: 'More essence from refining', picture: 'refining' },
  loom: { about: 'More cloth, planks and bars', picture: 'processing' },
  touch: { about: 'You get to know materials faster', picture: 'learning' },
  hearth: { about: 'Every building makes more', picture: 'buildings' },
  valley: { about: 'More for every quest you hand in', picture: 'goose' },
  page: { about: 'Research is cheaper', picture: 'researchCost' },
  ink: { about: 'All your research does more, apart from storage', picture: 'words' },
  road: { about: 'Familiars come home sooner', picture: 'trips' },
  wick: { about: 'New candles come faster', picture: 'candles' },
  back: { about: 'You’re better at everything on the Stair', picture: 'tools1' },
  helper: { about: 'Tools that need less of your mana', picture: 'toolUpkeep' },
};

/** How long a section stays lit while the chart shows the pattern, and how long it's dark, in ms. */
export function paceOf(round: number): { lit: number; dark: number } {
  // Never more than about two and a half flashes a second, which is safe for everybody's eyes.
  return {
    lit: Math.max(290, 620 - 35 * (round - 1)),
    dark: Math.max(110, 220 - 12 * (round - 1)),
  };
}
