import { defineConfig } from 'vitest/config'

const shared = {
  testTimeout: 120_000,
  hookTimeout: 60_000,
  setupFiles: ['test/contractGate.setup.ts'],
}

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...shared,
          name: 'unit',
          // .tsx for the component tests, which declare `@vitest-environment
          // jsdom` per file
          include: ['src/**/*.test.{ts,tsx}'],
          sequence: { groupOrder: 0 },
        },
      },
      {
        test: {
          ...shared,
          name: 'e2e',
          include: ['test/**/*.test.ts'],
          // The puppeteer suites each start `serve` on the same fixed port and
          // drive their own Chrome, so running the files in parallel makes them
          // fight over 9876 -- the loser gets a random port and fails with
          // "Server started on wrong port".
          fileParallelism: false,
          // After the unit tests, whose workers would starve Chrome of the CPU
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
})
