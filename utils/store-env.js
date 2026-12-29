require('dotenv').config();

/** Settings and test data for the Jubelio Store tests (override in .env if needed). */
const storeEnv = {
  url: process.env.STORE_URL || 'https://v2-stg.staging.jubelio.store',
  email: process.env.STORE_EMAIL || '',
  password: process.env.STORE_PASSWORD || '',
  // Store opened right after login, to get to STORE_NAME (see chooseStore in pages/store/StoreLoginPage.js)
  entryStore: process.env.STORE_ENTRY || 'Store Dua',
  storeName: process.env.STORE_NAME || 'Sweet Bite New',
  // Product
  category: process.env.STORE_CATEGORY || 'AKSESORIS',
  price: process.env.STORE_PRICE || '1000',
  packageSize: process.env.STORE_PACKAGE_SIZE || '100', // weight (gram), length, height and width (cm)
  // Stock filled in at every location
  stock: process.env.STORE_STOCK || '10',
  // Recipient of the order. The first name is unique for every order, so the order can be found in the list.
  phone: process.env.STORE_PHONE || '081200000000',
  recipientEmail: process.env.STORE_RECIPIENT_EMAIL || 'test1@example.com',
  areaKeyword: process.env.STORE_AREA_KEYWORD || 'jakarta',
  area: process.env.STORE_AREA || 'Pulau Kelapa, Kepulauan Seribu Utara',
  address: process.env.STORE_ADDRESS || 'pulau kelapa 2',
  shippingType: process.env.STORE_SHIPPING_TYPE || 'REGULER',
};

module.exports = { storeEnv };
