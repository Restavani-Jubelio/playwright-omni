// Catalog > Stock > Location Stock: fill in the stock of the new product at every location, then check it was saved.
const { test } = require('../../fixtures/store-fixtures');
const { StoreStockPage } = require('../../pages/store/StoreStockPage');
const { storeEnv } = require('../../utils/store-env');
const { readStoreState, saveStoreState } = require('../../utils/store-state');
const allure = require('allure-js-commons');
const { attachScreenshot } = require('../../utils/report-helper');

test('Store - fill in the stock at every location', async ({ page, storePath }) => {
  await allure.epic('Jubelio Store');
  await allure.feature('Catalog');
  await allure.story('Isi stok');
  await allure.severity('critical');

  const { product } = readStoreState();
  test.skip(!product, 'No product yet: run 1-create-product first');
  test.skip(product?.stocked, `Product ${product?.name} already has stock: run 1-create-product first`);
  await allure.parameter('Produk', product.name);

  const stockPage = new StoreStockPage(page, storePath);
  let locations;

  await test.step(`Location Stock: fill in ${storeEnv.stock} at every location`, async () => {
    await stockPage.openProduct(product.name);
    locations = await stockPage.fillAllLocations(storeEnv.stock);
    await attachScreenshot(page, 'Stok semua lokasi terisi');
  });

  await test.step('Open the page again and check the stock', async () => {
    await stockPage.openProduct(product.name);
    await stockPage.checkAllLocations(locations, storeEnv.stock);
    saveStoreState({ product: { ...product, stocked: true } });
    await attachScreenshot(page, 'Stok tersimpan');
  });
});
