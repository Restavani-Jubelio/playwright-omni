/**
 * Every test starts with an empty browser, so without this each test downloads all Jubelio app files again
 * (a dozen .js files; on VPN or slow office WiFi one file can take 15-20s). A normal Chrome keeps them in its cache.
 * This keeps the app files in memory for the whole run, so each one is downloaded only once, like in a normal Chrome.
 */
const APP_FILES = /^https:\/\/(v2\.jubelio\.com|dev-storage\.jubelio\.io)\/.+\.js(\?.*)?$/;

// Ads/analytics trackers: not needed for testing, and with request interception on, their beacon
// requests can stay "pending" forever so the page never reaches networkidle. Tests also shouldn't count as visits.
const TRACKERS = /^https:\/\/([\w-]+\.)*(doubleclick\.net|google-analytics\.com|googletagmanager\.com|googleadservices\.com)\//;

const cache = new Map(); // url -> { status, headers, body }

async function useBundleCache(context) {
  await context.route(TRACKERS, (route) => route.abort());
  await context.route(APP_FILES, async (route) => {
    const url = route.request().url();
    if (route.request().method() !== 'GET') return route.continue();
    let hit = cache.get(url);
    if (!hit) {
      const response = await route.fetch();
      if (response.status() !== 200) return route.fulfill({ response });
      hit = { status: 200, headers: response.headers(), body: await response.body() };
      cache.set(url, hit);
    }
    await route.fulfill(hit);
  });
}

module.exports = { useBundleCache, cachedFiles: () => cache.size };
