/**
 * The four ways that the last ritual can end, from the worst to the best. Saves hold the ids, so don't
 * change those. Their words and paintings are in last-ending.data.ts, which loads with the scene.
 */
export const ENDING_IDS = ['disaster', 'moderate', 'good', 'utopian'] as const;
export type EndingId = (typeof ENDING_IDS)[number];
