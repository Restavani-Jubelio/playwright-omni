// One command for every test run:  npm test [module...] [mode]
//   npm test                   everything (Jubelio + Jubelio Store)
//   npm test sales             one module = one folder in tests/ (login, sales, store, ...)
//   npm test sales warehouse   several modules at once
//   npm test picking           one test: part of its file name
//   mode (optional): headed (default, the browser is visible), headless, demo
// A new folder in tests/ is a new module right away: nothing to add here or in package.json.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const MODES = ['headless', 'headed', 'demo'];
const args = process.argv.slice(2);
const mode = args.find((arg) => MODES.includes(arg)) || 'headed';
// Words starting with "-" (e.g. --list) go to Playwright as they are
const flags = args.filter((arg) => arg.startsWith('-'));
const names = args.filter((arg) => !MODES.includes(arg) && !arg.startsWith('-'));
// A module name becomes its folder; any other word filters on the test file name
const filters = names.map((name) => (existsSync(`tests/${name}`) ? `tests/${name}/` : name));

const playwrightArgs = [...filters, ...flags];
// The browser is visible unless the mode is headless (e.g. on a CI server without a screen)
if (mode !== 'headless') playwrightArgs.push('--headed');

// RUN_TARGET only labels the Allure report (playwright.config.js): all, jubelio or store
const listFiles = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? listFiles(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]));
const testFiles = listFiles('tests');
// Same matching as Playwright: each filter is a case-insensitive pattern on the file path
const covers = (inStore) => filters.length === 0 || filters.some((filter) => testFiles.some((file) => {
  try {
    return file.startsWith('tests/store/') === inStore && new RegExp(filter, 'i').test(file);
  } catch {
    return false;
  }
}));
const coversStore = covers(true);
const coversJubelio = covers(false);
let runTarget = 'all';
if (coversStore && !coversJubelio) runTarget = 'store';
else if (coversJubelio && !coversStore) runTarget = 'jubelio';

const env = { ...process.env, RUN_TARGET: runTarget };
// Demo: 1 second pause per action, red box on the element used, result of each test held for 3 seconds
if (mode === 'demo') Object.assign(env, { SLOWMO: '1000', HIGHLIGHT: '1' });

// Clear old Allure results, so the report shows this run only
rmSync('allure-results', { recursive: true, force: true });

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
const result = spawnSync(process.execPath, [cli, 'test', ...playwrightArgs], { stdio: 'inherit', env });
process.exit(result.status ?? 1);
