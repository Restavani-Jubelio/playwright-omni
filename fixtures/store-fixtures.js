const base = require('@playwright/test');
const { readStoreState } = require('../utils/store-state');
const { storeEnv } = require('../utils/store-env');

/** Auto-close the "Storefront & theme builder" promo popup whenever it shows up. */
async function autoDismissPromo(page) {
  const btnNantiSaja = page.getByRole('dialog').getByRole('button', { name: 'Nanti saja' });
  await page.addLocatorHandler(btnNantiSaja, async () => {
    await btnNantiSaja.click();
  });
}

/**
 * Same `test` as Playwright's, for Jubelio Store. Every page closes the promo popup automatically,
 * and every test is skipped when the Jubelio Store account is missing from .env.
 *
 * Extra fixture `storePath`: link of the store picked at login, e.g. /store/tmnhp1x2zlkqy
 */
const test = base.test.extend({
  page: async ({ page }, use) => {
    await autoDismissPromo(page);
    await use(page);
  },
  storePath: async ({}, use) => {
    await use(readStoreState().storePath);
  },
  // No Jubelio Store account in .env: skip instead of failing, with the reason in the report
  storeAccount: [async ({}, use, testInfo) => {
    testInfo.skip(!storeEnv.email || !storeEnv.password, 'Jubelio Store account not set: fill in STORE_EMAIL and STORE_PASSWORD in .env');
    await use();
  }, { auto: true }],
});

module.exports = { test, expect: base.expect };
