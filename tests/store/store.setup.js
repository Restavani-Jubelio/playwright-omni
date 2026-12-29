// Login Jubelio Store: log in with STORE_EMAIL/STORE_PASSWORD from .env, choose the store, save the session for every store test.
const { expect } = require('@playwright/test');
const { test: setup } = require('../../fixtures/store-fixtures');
const { StoreLoginPage } = require('../../pages/store/StoreLoginPage');
const { storeEnv } = require('../../utils/store-env');
const { saveStoreState } = require('../../utils/store-state');
const allure = require('allure-js-commons');
const { attachScreenshot } = require('../../utils/report-helper');

setup('login Jubelio Store', async ({ page }) => {
  await allure.epic('Jubelio Store');
  await allure.feature('Login');
  await allure.severity('blocker');

  expect(storeEnv.email && storeEnv.password, 'Isi STORE_EMAIL & STORE_PASSWORD di .env').toBeTruthy();
  const loginPage = new StoreLoginPage(page);

  await setup.step('Login lewat SSO Jubelio', async () => {
    await loginPage.login(storeEnv.url, storeEnv.email, storeEnv.password);
    await attachScreenshot(page, 'Berhasil login');
  });

  await setup.step(`Pilih toko ${storeEnv.storeName}`, async () => {
    const storePath = await loginPage.chooseStore(storeEnv.entryStore, storeEnv.storeName);
    saveStoreState({ storePath });
    await attachScreenshot(page, `Toko ${storeEnv.storeName}`);
  });

  await page.context().storageState({ path: '.auth/store.json' });
});
