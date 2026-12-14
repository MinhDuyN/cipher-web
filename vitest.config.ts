import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  test: {
    environment: 'node',
    include: [
      'src/**/__tests__/**/*.test.ts',
    ],
  },
});
