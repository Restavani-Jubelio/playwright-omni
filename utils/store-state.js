const fs = require('fs');
const path = require('path');

/**
 * The Jubelio Store suites hand data to each other through .state/store.json:
 * login saves the store's link, create-product saves the product, fill-stock marks it as stocked,
 * create-order uses it. That lets a single suite be re-run on its own.
 */
const STATE_FILE = path.join(__dirname, '..', '.state', 'store.json');

function readStoreState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveStoreState(update) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify({ ...readStoreState(), ...update }, null, 2));
}

module.exports = { readStoreState, saveStoreState };
