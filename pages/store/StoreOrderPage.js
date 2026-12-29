const { expect } = require('@playwright/test');
const { click, sendKeys, typeKeys, getText } = require('../../utils/element-helper');

/** Jubelio Store: Orders */
class StoreOrderPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} storePath
   */
  constructor(page, storePath) {
    this.page = page;
    this.storePath = storePath;

    // List page
    this.lblOrders = page.getByRole('heading', { name: 'Orders', exact: true });
    this.btnCreateOrders = page.getByText('Create Orders', { exact: true });

    // Create Order form
    this.lblCreateOrder = page.getByRole('heading', { name: 'Create Order' });
    this.btnSave = page.getByTestId('form-title-action-submit-button');

    // Product
    this.btnChooseProduct = page.getByRole('button', { name: 'Choose Product' });
    this.dlgProduct = page.getByRole('dialog', { name: 'Select Product Variant' });
    this.txtSearchProduct = this.dlgProduct.locator('xpath=.//input[@name="keyword"]');

    // Recipient
    this.btnAddRecipient = page.getByRole('button', { name: 'Add Recipient' });
    this.dlgRecipient = page.getByRole('dialog', { name: 'Recipient Address' });
    this.txtFirstName = page.locator('xpath=//input[@name="first_name"]');
    this.txtPhone = page.locator('xpath=//input[@name="phone"]');
    this.txtEmail = page.locator('xpath=//input[@name="email"]');
    this.txtArea = page.locator('xpath=//input[@placeholder="Search area"]');
    this.txtAddress = page.locator('xpath=//textarea[@name="address"]');

    // Method Shipping: the pencil icon next to the title
    this.btnEditShipping = page.locator('xpath=(//*[normalize-space(text())="Method Shipping"]/following::button)[1]');
    this.dlgShipping = page.getByRole('dialog', { name: 'Select Shipping' });

    this.msgCreated = page.getByText('Order has been created').first();
  }

  async openList() {
    await this.page.goto(`${this.storePath}/order`, { waitUntil: 'domcontentloaded' });
    await expect(this.lblOrders).toBeVisible({ timeout: 60000 });
  }

  async startNewOrder() {
    await click(this.btnCreateOrders);
    await expect(this.lblCreateOrder).toBeVisible({ timeout: 60000 });
  }

  async chooseProduct(sku) {
    await click(this.btnChooseProduct);
    await typeKeys(this.txtSearchProduct, sku);
    // Wait until the search is done: only our product is left
    await expect(this.dlgProduct.getByTitle(sku, { exact: true }).first()).toBeVisible({ timeout: 30000 });
    const checkbox = this.dlgProduct.getByRole('checkbox', { name: 'Select' });
    await expect(checkbox).toHaveCount(1, { timeout: 30000 });
    // The checkbox can't be ticked when the order's location has no stock
    await click(checkbox);
    await click(this.dlgProduct.getByRole('button', { name: 'Save' }));
    await expect(this.dlgProduct).toBeHidden();
    await expect(this.page.locator('xpath=//table/tbody/tr').filter({ hasText: sku })).toBeVisible();
  }

  async addRecipient({ name, phone, email, areaKeyword, area, address }) {
    await click(this.btnAddRecipient);
    await sendKeys(this.txtFirstName, name);
    await sendKeys(this.txtPhone, phone);
    await sendKeys(this.txtEmail, email);
    await typeKeys(this.txtArea, areaKeyword);
    await click(this.dlgRecipient.getByText(area).first());
    await sendKeys(this.txtAddress, address);
    await click(this.dlgRecipient.getByRole('button', { name: 'Save' }));
    await expect(this.dlgRecipient).toBeHidden();
  }

  /**
   * Pick the first courier of the shipping type and return its name.
   * The list comes from the couriers themselves and changes from day to day (TIKI, JNE, ...), so no fixed courier.
   */
  async chooseFirstCourier(shippingType) {
    await click(this.btnEditShipping);
    await click(this.dlgShipping.getByText(shippingType, { exact: true }));
    const courier = this.dlgShipping.locator('xpath=.//label[contains(., "Estimate")]').first();
    await expect(this.dlgShipping.getByText('Back')).toBeVisible({ timeout: 60000 });
    const courierName = await getText(courier.locator('xpath=.//p').first());
    await click(courier);
    await expect(this.dlgShipping).toBeHidden();
    await expect(this.page.getByText(courierName).first()).toBeVisible();
    return courierName;
  }

  async save() {
    await click(this.btnSave);
    await expect(this.msgCreated).toBeVisible({ timeout: 60000 });
    await expect(this.lblOrders).toBeVisible({ timeout: 60000 });
  }

  /** Find the order in the list by its receiver and return the order number */
  async findOrderNo(receiver) {
    const orderRow = this.page.locator('xpath=//table/tbody/tr').filter({ hasText: receiver });
    await expect(orderRow).toBeVisible({ timeout: 30000 });
    return getText(orderRow.locator('xpath=./td[1]//a'));
  }
}

module.exports = { StoreOrderPage };
