const { expect } = require('@playwright/test');
const { click, sendKeys, typeKeys } = require('../../utils/element-helper');

/** Jubelio Store: login through SSO Jubelio, then choose the store */
class StoreLoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.btnSignInSso = page.getByRole('button', { name: 'Sign In with SSO Jubelio' });

    // SSO Jubelio page
    this.txtInputEmail = page.locator('xpath=//input[@name="email"]');
    this.txtInputPassword = page.locator('xpath=//input[@name="password"]');
    this.btnMasuk = page.locator('xpath=//button[@type="submit" and normalize-space()="Masuk"]');

    // "Welcome back" page: list of stores
    this.lblWelcomeBack = page.getByText('Welcome back');

    // Store switcher in the top bar
    this.lblOrders = page.getByRole('heading', { name: 'Orders' });
    this.btnSwitchStore = page.locator('xpath=//header//button[@role="combobox"]');
    this.txtSearchStore = page.locator('xpath=//input[contains(@placeholder, "Search akun")]');
  }

  async login(url, email, password) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await click(this.btnSignInSso);
    await sendKeys(this.txtInputEmail, email);
    await sendKeys(this.txtInputPassword, password);
    await click(this.btnMasuk);
    // SSO counts down before it sends the browser back to Jubelio Store
    await expect(this.lblWelcomeBack).toBeVisible({ timeout: 90000 });
  }

  /**
   * The list after login shows only 10 stores, without Sweet Bite New. So, as in the recording:
   * open `entryStore` from the list, then switch to `storeName` in the top bar.
   * Returns the link of the store, e.g. /store/tmnhp1x2zlkqy
   */
  async chooseStore(entryStore, storeName) {
    await click(this.page.getByRole('heading', { name: entryStore, exact: true }));
    await expect(this.lblOrders).toBeVisible({ timeout: 60000 });

    if ((await this.btnSwitchStore.innerText()).trim() !== storeName) {
      await click(this.btnSwitchStore);
      await typeKeys(this.txtSearchStore, storeName);
      await click(this.page.getByRole('option', { name: storeName, exact: true }));
    }
    await expect(this.btnSwitchStore).toHaveText(storeName, { timeout: 60000 });
    await expect(this.lblOrders).toBeVisible({ timeout: 60000 });
    return new URL(this.page.url()).pathname.match(/^\/store\/[^/]+/)[0];
  }
}

module.exports = { StoreLoginPage };
