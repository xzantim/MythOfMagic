import { defineConfig } from 'vitest/config';

// `ng test` reads this, because angular.json says so under "runnerConfig".
export default defineConfig({
  test: {
    // Some tests play hours of the game. That takes seconds here, but GitHub's computers can be five times as slow.
    testTimeout: 60_000,
  },
});
