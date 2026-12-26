// Smoke tests against the static export: run `npm run build` first
const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.E2E_PORT) || 4317;

module.exports = defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    reporter: 'list',
    use: {
        ...devices['Desktop Chrome'],
        // Installed Chrome locally; CI uses Playwright's bundled Chromium
        channel: process.env.CI ? undefined : 'chrome',
        baseURL: `http://localhost:${PORT}`,
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'node tests/e2e/static-server.js',
        env: { PORT: String(PORT) },
        url: `http://localhost:${PORT}`,
        reuseExistingServer: false,
    },
});
