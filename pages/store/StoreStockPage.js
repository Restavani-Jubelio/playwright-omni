const { expect } = require('@playwright/test');
const { click, sendKeys, typeKeys } = require('../../utils/element-helper');

/** Jubelio Store: Catalog > Stock > Location Stock */
class StoreStockPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} storePath
   */
  constructor(page, storePath) {
    this.page = page;
    this.storePath = storePath;
    this.tabLocationStock = page.getByRole('tab', { name: 'Location Stock' });
    this.txtSearch = page.locator('xpath=//input[@name="keyword"]');
    this.rows = page.locator('xpath=//table/tbody/tr');
    // One column per location, after the Product column
    this.locationNames = page.locator('xpath=//table/thead//th[position() > 1]');
  }

  /** Open Location Stock and search the product, so only that product is listed */
  async openProduct(sku) {
    await this.page.goto(`${this.storePath}/product/stock`, { waitUntil: 'domcontentloaded' });
    await click(this.tabLocationStock);
    await expect(this.rows.first()).toBeVisible({ timeout: 60000 });
    await typeKeys(this.txtSearch, sku);
    await expect(this.rows).toHaveCount(1, { timeout: 30000 });
    await expect(this.rows.getByText(sku, { exact: true }).first()).toBeVisible();
  }

  /** Stock field of the n-th location (0 = the first location) */
  stockField(n) {
    return this.rows.locator(`xpath=./td[${n + 2}]//input`);
  }

  /** Fill in the same stock at every location. Each field is saved when the cursor leaves it. */
  async fillAllLocations(stock) {
    const isStockRequest = (r, methods) => /\/product\/stocks/.test(r.url()) && methods.includes(r.request().method());
    const locations = (await this.locationNames.allInnerTexts()).map((s) => s.trim());

    for (let n = 0; n < locations.length; n++) {
      const field = this.stockField(n);
      // Already filled in by an earlier run: nothing to save
      if ((await field.inputValue()) === stock) continue;

      // First stock at a location (POST): the table reloads after the save, and a number typed before that is done is lost.
      // So wait for the reload too. A location that already has stock data (PUT) is saved without a reload.
      const saving = this.page.waitForResponse((r) => isStockRequest(r, ['POST', 'PUT']));
      await sendKeys(field, stock);
      const reloading = this.page.waitForResponse((r) => isStockRequest(r, ['GET'])).catch(() => null);
      await field.press('Tab');
      const saved = await saving;
      expect(saved.ok(), `stock saved at ${locations[n]}`).toBe(true);
      if (saved.request().method() === 'POST') expect(await reloading, 'stock table reloaded').not.toBeNull();
      await expect(field, `stock at ${locations[n]}`).toHaveValue(stock);
    }
    return locations;
  }

  /** Check the stock of every location (after opening the page again, so it is what Jubelio really saved) */
  async checkAllLocations(locations, stock) {
    for (let n = 0; n < locations.length; n++) {
      await expect(this.stockField(n), `stock at ${locations[n]}`).toHaveValue(stock);
    }
  }
}

module.exports = { StoreStockPage };
