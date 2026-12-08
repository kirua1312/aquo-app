import { defineConfig, devices } from '@playwright/test'

/** Vérification QA iOS : WebKit en émulation iPhone 15, sur le build de preview. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    ...devices['iPhone 15'],
    baseURL: 'http://localhost:4173',
    colorScheme: 'light',
  },
  projects: [{ name: 'iphone-15-webkit', use: { ...devices['iPhone 15'] } }],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
