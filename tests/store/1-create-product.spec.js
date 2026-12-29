// Catalog > Unit > Add New: detail, image, shipping, SEO -> Save -> find the product in the list.
const { test } = require('../../fixtures/store-fixtures');
const { StoreProductPage } = require('../../pages/store/StoreProductPage');
const { storeEnv } = require('../../utils/store-env');
const { saveStoreState } = require('../../utils/store-state');
const allure = require('allure-js-commons');
const { attachScreenshot } = require('../../utils/report-helper');

/** Unique name for every run, e.g. Vani20261221093015 */
function newProductName() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return `Vani${local.toISOString().replace(/\D/g, '').slice(0, 14)}`;
}

test('Store - create a product in the catalog', async ({ page, storePath }) => {
  await allure.epic('Jubelio Store');
  await allure.feature('Catalog');
  await allure.story('Buat produk');
  await allure.severity('critical');

  const productPage = new StoreProductPage(page, storePath);
  const name = newProductName();
  await allure.parameter('Produk', name);

  await test.step('Catalog > Unit > Add New: product detail', async () => {
    await productPage.openList();
    await productPage.startNewProduct();
    await productPage.fillDetail({ name, category: storeEnv.category, price: storeEnv.price });
    await attachScreenshot(page, 'Product Detail terisi');
  });

  await test.step('Product image', async () => {
    await productPage.pickFirstImage();
    await attachScreenshot(page, 'Gambar produk terpilih');
  });

  await test.step('Shipping information and SEO', async () => {
    await productPage.fillShipping(storeEnv.packageSize);
    await attachScreenshot(page, 'Shipping Information terisi');
    await productPage.checkSeo(name);
  });

  await test.step('Save and find the product in the list', async () => {
    await productPage.save();
    saveStoreState({ product: { name, stocked: false } });
    console.log(`>> Product: ${name}`);
    await productPage.findInList(name);
    await attachScreenshot(page, `Produk ${name} di daftar`);
  });
});
