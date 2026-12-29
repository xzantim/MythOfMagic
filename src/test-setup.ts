import { afterAll, vi } from 'vitest';

/**
 * Parts of the game load late, and a test file can be done before they are there. Vitest then stops
 * the loading and calls it an error, often in another file. So each file waits for them at its end.
 */
afterAll(() => vi.dynamicImportSettled());
