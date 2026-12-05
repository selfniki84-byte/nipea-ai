import path from 'path';
import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration for the Canada PR calculator.
 *
 * Calculator modules (src/lib/calculator) are pure TypeScript logic with no DOM or
 * React dependencies, so the Node environment is sufficient and keeps test runs fast.
 */
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    globals: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
