import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node', // Use jsdom if testing react components, but node is fine for logic
    globals: true,
  },
});
