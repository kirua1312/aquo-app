import { defineConfig } from 'vitest/config'

// Tests unitaires uniquement (les tests e2e Playwright sont dans e2e/ et lancés via npm run test:e2e).
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
})
