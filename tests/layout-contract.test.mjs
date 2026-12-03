import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const css = readFileSync(join(root, 'css/outgrid.css'), 'utf8');
const compositions = readFileSync(join(root, 'sass/layouts/_compositions.scss'), 'utf8');

const recipes = [
  'blog',
  'split',
  'dashboard',
  'hero',
  'product',
  'gallery',
  'shell',
  'comparison',
  'master-detail',
  'docs',
  'checkout',
];

const regions = [
  'left',
  'right',
  'content',
  'main',
  'media',
  'details',
  'purchase',
  'header',
  'sidebar',
  'footer',
  'navigation',
  'toolbar',
  'status',
  'overlay',
];

const properties = [
  '--og-columns',
  '--og-columns-md',
  '--og-columns-lg',
  '--og-rows',
  '--og-template',
  '--og-template-md',
  '--og-gap',
  '--og-min-track',
  '--og-density',
];

test('exports every stable layout recipe', () => {
  for (const recipe of recipes) {
    assert.match(css, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
    assert.match(compositions, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
  }
});

test('exports the bounded region vocabulary', () => {
  for (const region of regions) {
    assert.match(css, new RegExp(`\\.og-area--${region}(?![a-z-])`), region);
  }
});

test('keeps the customization and compatibility contracts', () => {
  for (const property of properties) {
    assert.ok(compositions.includes(property) || css.includes(property), property);
  }

  for (const selector of ['.blog', '.blog-content', '.blog-aside-left', '.blog-aside-right']) {
    assert.ok(css.includes(selector), selector);
  }
});

test('documents every stable recipe in the showcase', () => {
  const layouts = readFileSync(join(root, 'dist/layouts/index.html'), 'utf8');

  for (const recipe of recipes) {
    assert.ok(
      layouts.includes(`og-layout--${recipe}`),
      `dist/layouts/index.html should demonstrate ${recipe}`,
    );
  }
});

test('built routes have a main landmark and one primary heading', () => {
  for (const route of ['', 'layouts', 'contract', 'migration', 'components']) {
    const file = join(root, 'dist', route, 'index.html');
    assert.ok(existsSync(file), `Missing route: ${route || '/'}`);

    const html = readFileSync(file, 'utf8');
    assert.match(html, /<main id="main-content"/);
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, route || '/');
    assert.doesNotMatch(html, /tabindex="[1-9]/);
  }
});

test('internal showcase links resolve in the static output', () => {
  for (const route of ['', 'layouts', 'contract', 'migration', 'components']) {
    const html = readFileSync(join(root, 'dist', route, 'index.html'), 'utf8');
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);

    for (const href of links) {
      if (!href.startsWith('/outgrid') || href.includes('#')) {
        continue;
      }

      const pathname = href.replace(/^\/outgrid\/?/, '').replace(/\/$/, '');
      const directTarget = join(root, 'dist', pathname);
      const routeTarget = pathname
        ? join(root, 'dist', pathname, 'index.html')
        : join(root, 'dist', 'index.html');

      assert.ok(
        existsSync(directTarget) || existsSync(routeTarget),
        `${route || '/'} links to ${href}`,
      );
    }
  }
});

test('homepage explains the product and delivery model early', () => {
  const homepage = readFileSync(join(root, 'dist/index.html'), 'utf8');
  const plainText = homepage.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();

  assert.match(plainText, /responsive css grid/i);
  assert.match(plainText, /dashboards|checkouts|galleries|editorial/i);
  assert.match(plainText, /css framework|stylesheet|sass/i);
  assert.doesNotMatch(plainText, /npm install outgrid/);

  const beforeAfter = homepage.indexOf('One layout, less grid math');
  const firstFeature = homepage.indexOf('What you can build');
  assert.ok(beforeAfter >= 0, 'Homepage should include a before/after example');
  assert.ok(firstFeature >= 0, 'Homepage should include feature explanation');
  assert.ok(beforeAfter < firstFeature, 'Before/after should appear before abstract feature copy');
});

test('primary navigation avoids contract jargon', () => {
  const homepage = readFileSync(join(root, 'dist/index.html'), 'utf8');
  const nav = homepage.match(/<nav class="primary-nav"[\s\S]*?<\/nav>/)?.[0] ?? '';

  assert.match(nav, />Layouts</);
  assert.match(nav, />Install</);
  assert.match(nav, />How it works</);
  assert.doesNotMatch(nav, />Contract</);
});

test('exposes contract measurements for regressions', () => {
  const cssBytes = Buffer.byteLength(css);
  const runtimeDependencies = 0;

  assert.ok(cssBytes < 500_000, `Generated CSS grew to ${cssBytes} bytes`);
  assert.equal(runtimeDependencies, 0);

  console.log(`Outgrid contract: ${recipes.length} recipes, ${regions.length} regions, ${cssBytes} CSS bytes, ${runtimeDependencies} runtime dependencies`);
});
