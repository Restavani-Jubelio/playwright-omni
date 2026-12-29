const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();
const { storeEnv } = require('./utils/store-env');

// What this run covers, set by scripts/run.mjs: all (default), jubelio or store. Only labels the Allure report.
const runTarget = process.env.RUN_TARGET || 'all';
const jubelioUrl = process.env.BASE_URL || 'https://v2.jubelio.com';

module.exports = defineConfig({
  testDir: './tests',
  // Suites hand data to each other (see utils/state.js), so run them one by one, in order, without retries.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 5 * 60 * 1000,
  expect: { timeout: 15000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Allure: `npm run allure:serve` after a run (needs Java)
    ['allure-playwright', {
      resultsDir: 'allure-results',
      // Show only the business steps (test.step), not every internal Playwright call
      detail: false,
      suiteTitle: false,
      environmentInfo: {
        Application: { all: 'Jubelio + Jubelio Store', jubelio: 'Jubelio', store: 'Jubelio Store' }[runTarget],
        URL: { all: `${jubelioUrl}, ${storeEnv.url}`, jubelio: jubelioUrl, store: storeEnv.url }[runTarget],
        Browser: 'Chromium',
      },
    }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://v2.jubelio.com',
    storageState: '.auth/user.json',
    viewport: { width: 1440, height: 900 },
    // SLOWMO=300 slows every action down (ms), handy when watching a headed run
    launchOptions: { slowMo: Number(process.env.SLOWMO || 0) },
    actionTimeout: 15000,
    navigationTimeout: 30000,
    // Screenshot at the end of every test (passed or failed); steps add their own (utils/report-helper.js)
    screenshot: 'on',
    // Video of every test (passed or failed) -> attached to the Allure report
    video: 'on',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /login\.setup\.js/, use: { storageState: { cookies: [], origins: [] } } },
    {
      name: 'chromium',
      testMatch: /.*\.spec\.js/,
      testIgnore: /tests[\\/]store[\\/]/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    // Jubelio Store: another website, so it has its own link, account and login session
    { name: 'store-setup', testMatch: /store\.setup\.js/, use: { baseURL: storeEnv.url, storageState: { cookies: [], origins: [] } } },
    {
      name: 'store',
      testMatch: /tests[\\/]store[\\/].*\.spec\.js/,
      dependencies: ['store-setup'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, baseURL: storeEnv.url, storageState: '.auth/store.json' },
    },
  ],
});
