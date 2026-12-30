import { vi } from 'vitest';

/**
 * Makes everything that goes by chance the same in each run. Otherwise a test fails now and then,
 * such as when a boat comes in that only 1 call in 1,000 brings.
 */
export function fixChance(seed = 1): void {
  let state = seed;
  vi.spyOn(Math, 'random').mockImplementation(() => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 4_294_967_296;
  });
}
