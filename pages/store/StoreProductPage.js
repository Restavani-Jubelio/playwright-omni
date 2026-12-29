const { expect } = require('@playwright/test');
const { click, sendKeys, typeKeys } = require('../../utils/element-helper');

/** Jubelio Store: Catalog > Unit */
class StoreProductPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} storePath
   */
  constructor(page, storePath) {
    this.page = page;
    this.storePath = storePath;

    // List page
    this.lblUnitProduct = page.getByRole('heading', { name: 'Unit Product' });
    this.btnAddNew = page.getByText('Add New', { exact: true });
    this.txtSearch = page.locator('xpath=//input[@name="keyword"]');
    this.productCheckboxes = page.locator('xpath=//main//button[@role="checkbox"]'); // one per product

    // Add Product Unit form
    this.lblAddProduct = page.getByRole('heading', { name: 'Add Product Unit' });
    this.btnSave = page.getByTestId('form-title-action-submit-button');

    // Tab Product Detail
    this.txtProductName = page.getByTestId('product-name-input');
    this.btnCategory = page.getByTestId('category-dropdown');
    this.dlgCategory = page.getByRole('dialog', { name: 'Select Category' });
    this.txtSku = page.getByTestId('sku-input');
    this.txtSellingPrice = page.getByTestId('selling-price-input');
    this.txtDescription = page.locator('xpath=//div[@contenteditable="true"]').first();

    // Tab Product Image and Variations
    this.tabImage = page.getByTestId('tab-product-image-variations');
    this.btnAddImage = page.getByTestId('add-image-button');
    this.dlgImages = page.getByRole('dialog', { name: 'Select Multiple Images' });
    this.lblImageCounter = page.getByTestId('product-image-counter');

    // Tab Shipping Information
    this.tabShipping = page.getByTestId('tab-shipping-information');
    this.txtWeight = page.getByTestId('package-weight-input');
    this.txtLength = page.getByTestId('package-length-input');
    this.txtHeight = page.getByTestId('package-height-input');
    this.txtWidth = page.getByTestId('package-width-input');

    // Tab SEO
    this.tabSeo = page.getByTestId('tab-seo');
    this.txtPageTitle = page.getByTestId('page-title-input');

    this.msgCreated = page.getByText('Product has been successfully created.').first();
  }

  async openList() {
    await this.page.goto(`${this.storePath}/product/unit`, { waitUntil: 'domcontentloaded' });
    await expect(this.lblUnitProduct).toBeVisible({ timeout: 60000 });
  }

  async startNewProduct() {
    await click(this.btnAddNew);
    await expect(this.lblAddProduct).toBeVisible({ timeout: 60000 });
  }

  /** The SKU is the same as the product name (as in the recording). */
  async fillDetail({ name, category, price }) {
    await sendKeys(this.txtProductName, name);
    await this.pickCategory(category);
    await sendKeys(this.txtSku, name);
    await sendKeys(this.txtSellingPrice, price);
    await typeKeys(this.txtDescription, `${name} dibuat oleh automation test`, 10);
  }

  async pickCategory(category) {
    const btnOption = this.dlgCategory.getByRole('button', { name: category, exact: true }).first();
    await click(this.btnCategory);
    // Choosing a category loads its subcategories. Confirm does nothing until that is done (the option is dimmed meanwhile).
    const subcategories = this.page.waitForResponse((r) => /\/product\/category\/parent\/[\w-]+/.test(r.url()));
    await click(btnOption);
    await subcategories;
    await expect(btnOption).toHaveCSS('opacity', '1');
    await click(this.dlgCategory.getByRole('button', { name: 'Confirm' }));
    await expect(this.btnCategory).toHaveText(category);
  }

  /** Pick the first image of the store's gallery */
  async pickFirstImage() {
    await click(this.tabImage);
    await click(this.btnAddImage);
    await click(this.dlgImages.locator('xpath=.//button[.//img]').first());
    await click(this.dlgImages.getByRole('button', { name: 'Confirm (1/9)' }));
    await expect(this.lblImageCounter).toHaveText('1 / 9');
  }

  async fillShipping(size) {
    await click(this.tabShipping);
    await sendKeys(this.txtWeight, size);
    await sendKeys(this.txtLength, size);
    await sendKeys(this.txtHeight, size);
    await sendKeys(this.txtWidth, size);
  }

  /** Jubelio Store fills in the SEO tab by itself from the product name and description */
  async checkSeo(name) {
    await click(this.tabSeo);
    await expect(this.txtPageTitle).toHaveValue(name);
  }

  async save() {
    await click(this.btnSave);
    await expect(this.msgCreated).toBeVisible({ timeout: 60000 });
    await expect(this.lblUnitProduct).toBeVisible({ timeout: 60000 });
  }

  async findInList(name) {
    await typeKeys(this.txtSearch, name);
    // Wait until the search is done: only our product is left
    await expect(this.productCheckboxes).toHaveCount(1, { timeout: 30000 });
    await expect(this.page.getByText(name, { exact: true }).first()).toBeVisible();
  }
}

module.exports = { StoreProductPage };
