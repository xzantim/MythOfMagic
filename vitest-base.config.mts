import { defineConfig } from 'vitest/config';

// `ng test` reads this, because angular.json says so under "runnerConfig".
export default defineConfig({
  test: {
    // Some tests play hours of the game. On a busy computer they need more than the usual 5 seconds.
    testTimeout: 20_000,
  },
});
