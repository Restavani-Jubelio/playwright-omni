// Orders > Create Orders: product, recipient, shipping -> Save -> find the order in the list.
const { test, expect } = require('../../fixtures/store-fixtures');
const { StoreOrderPage } = require('../../pages/store/StoreOrderPage');
const { storeEnv } = require('../../utils/store-env');
const { readStoreState } = require('../../utils/store-state');
const allure = require('allure-js-commons');
const { attachScreenshot, pauseForDemo } = require('../../utils/report-helper');

test('Store - create an order', async ({ page, storePath }) => {
  await allure.epic('Jubelio Store');
  await allure.feature('Orders');
  await allure.story('Buat order');
  await allure.severity('critical');

  const { product } = readStoreState();
  test.skip(!product?.stocked, 'No product with stock yet: run 1-create-product and 2-fill-stock first');

  const orderPage = new StoreOrderPage(page, storePath);
  // Unique receiver for every order, so the order can be found in the list
  const receiver = `Test ${Date.now()}`;

  await test.step('Create Orders: choose the product', async () => {
    await orderPage.openList();
    await orderPage.startNewOrder();
    await orderPage.chooseProduct(product.name);
    await attachScreenshot(page, 'Produk terpilih');
  });

  await test.step('Recipient', async () => {
    await orderPage.addRecipient({
      name: receiver,
      phone: storeEnv.phone,
      email: storeEnv.recipientEmail,
      areaKeyword: storeEnv.areaKeyword,
      area: storeEnv.area,
      address: storeEnv.address,
    });
    await attachScreenshot(page, 'Penerima terisi');
  });

  await test.step('Method Shipping', async () => {
    const courier = await orderPage.chooseFirstCourier(storeEnv.shippingType);
    console.log(`>> Courier: ${courier}`);
    await allure.parameter('Kurir', courier);
    await attachScreenshot(page, 'Kurir terpilih');
  });

  await test.step('Save and find the order in the list', async () => {
    await orderPage.save();
    const orderNo = await orderPage.findOrderNo(receiver);
    expect(orderNo).toMatch(/^\d+$/);
    console.log(`>> Order no: ${orderNo}`);
    await allure.parameter('Order Number', orderNo);
    await attachScreenshot(page, `Order ${orderNo} di daftar`);
    await pauseForDemo(page);
  });
});
