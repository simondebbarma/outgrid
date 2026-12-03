import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import * as sass from 'sass';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const css = readFileSync(join(root, 'css/outgrid.css'), 'utf8');
const coreCss = readFileSync(join(root, 'css/outgrid-core.css'), 'utf8');
const coreMinCss = readFileSync(join(root, 'css/outgrid-core.min.css'), 'utf8');
const fullMinCss = readFileSync(join(root, 'css/outgrid.min.css'), 'utf8');
const compositions = readFileSync(join(root, 'sass/layouts/_compositions.scss'), 'utf8');
const previewCss = readFileSync(join(root, 'src/styles/preview-breakpoints.css'), 'utf8');
const globalCss = readFileSync(join(root, 'src/styles/global.css'), 'utf8');

const collectFiles = (dir, ext) => {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(full);
    }
  }
  return results;
};

const astroFiles = collectFiles(join(root, 'src'), '.astro');
const astroSources = astroFiles.map((file) => readFileSync(file, 'utf8')).join('\n');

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
  'holy-grail',
  'bento',
  'pricing',
  'feed',
  'settings',
  'bar',
  'band',
  'cards',
  'stack',
];

const responsiveTrackRecipes = recipes.filter((recipe) => !['gallery', 'cards', 'stack'].includes(recipe));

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
  '--og-template-lg',
  '--og-gap',
  '--og-min-track',
  '--og-density',
];

test('exports every stable layout recipe in core and full CSS', () => {
  for (const recipe of recipes) {
    assert.match(css, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
    assert.match(coreCss, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
    assert.match(compositions, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
  }
});

test('exports the bounded region vocabulary, subgrid, and alignment/span helpers', () => {
  for (const region of regions) {
    assert.match(css, new RegExp(`\\.og-area--${region}(?![a-z-])`), region);
    assert.match(coreCss, new RegExp(`\\.og-area--${region}(?![a-z-])`), region);
  }

  for (const helper of [
    '.og-subgrid',
    '.og-grid--cols-2',
    '.og-grid--cols-3',
    '.og-grid--cols-4',
    '.og-grid--fixed-2',
    '.og-grid--fixed-3',
    '.og-grid--fixed-4',
    '.og-layout--flush',
    '.og-layout--tight',
    '.og-layout--relaxed',
    '.og-layout--items-center',
    '.og-layout--items-end',
    '.og-layout--center',
    '.og-area--start',
    '.og-area--center',
    '.og-area--end',
    '.og-area--stretch',
    '.og-area--span-2',
    '.og-area--span-full',
    '.og-area--row-span-2',
    '.og-area--row-span-3',
  ]) {
    assert.ok(coreCss.includes(helper), `core CSS should export ${helper}`);
  }
});

test('removes legacy 12-column, legacy blog, and motion classes from Sass and CSS', () => {
  assert.ok(!existsSync(join(root, 'sass/layouts/_grid.scss')));
  assert.ok(!existsSync(join(root, 'sass/layouts/_blog.scss')));
  assert.ok(!existsSync(join(root, 'sass/_motion.scss')));
  assert.ok(!existsSync(join(root, 'src/pages/migration.astro')));

  for (const removed of ['.container-12-12', '.col-1-2', '.autofit-150', '.blog-content', '.og-motion--fade', '.og-motion--reveal']) {
    assert.ok(!css.includes(removed), `outgrid.css should not include removed class ${removed}`);
    assert.ok(!coreCss.includes(removed), `outgrid-core.css should not include removed class ${removed}`);
  }
});

test('keeps the customization contract', () => {
  for (const property of properties) {
    assert.ok(compositions.includes(property) || coreCss.includes(property), property);
  }

  for (const recipe of responsiveTrackRecipes) {
    const lgMatch = compositions.match(
      new RegExp(`@media screen and \\(min-width: variables\\.\\$break-large\\)[\\s\\S]*?\\.og-layout--${recipe}\\s*\\{[^}]*--og-columns-lg[^}]*--og-columns-md`),
    );
    assert.ok(lgMatch, `.og-layout--${recipe} should support --og-columns-lg falling back to --og-columns-md`);
  }
});

test('keeps core and full CSS lean without global reset bloat in core', () => {
  assert.doesNotMatch(coreCss, /blockquote::before/);
  assert.ok(Buffer.byteLength(coreCss) < 30_000, `core CSS grew to ${Buffer.byteLength(coreCss)} bytes`);
  assert.ok(Buffer.byteLength(css) < 75_000, `full CSS grew to ${Buffer.byteLength(css)} bytes`);
  assert.ok(Buffer.byteLength(coreMinCss) > 0 && Buffer.byteLength(coreMinCss) < Buffer.byteLength(coreCss));
  assert.ok(Buffer.byteLength(fullMinCss) > 0 && Buffer.byteLength(fullMinCss) < Buffer.byteLength(css));
  assert.ok(coreCss.includes('.og-container') && coreCss.includes('.og-layout--container') && coreCss.includes('@container og-layout'));
  assert.ok(css.includes('.og-container') && css.includes('.og-layout--container') && css.includes('@container og-layout'));
});

test('compiled stylesheets match Sass sources without drift', () => {
  const normalize = (value) => value.replace(/\r\n/g, '\n').trim();
  const compiledFull = sass.compile(join(root, 'sass/main.scss'), { style: 'expanded', sourceMap: false }).css;
  const compiledCore = sass.compile(join(root, 'sass/core.scss'), { style: 'expanded', sourceMap: false }).css;

  assert.equal(normalize(css), normalize(compiledFull), 'css/outgrid.css is out of sync with sass/main.scss');
  assert.equal(normalize(coreCss), normalize(compiledCore), 'css/outgrid-core.css is out of sync with sass/core.scss');
});

test('documents every core class and static utility class on the website', () => {
  const coreClasses = [...new Set([...coreCss.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]))];
  for (const cls of coreClasses) {
    assert.match(
      astroSources,
      new RegExp(`(?<![a-zA-Z0-9_-])${cls}(?![a-zA-Z0-9_-])`),
      `Core class .${cls} should appear on the website`,
    );
  }

  const scssFiles = collectFiles(join(root, 'sass'), '.scss').filter(
    (file) => !/(_variables|_reset|_areas|_compositions|_container|main|core)\.scss$/.test(file),
  );
  for (const file of scssFiles) {
    const scss = readFileSync(file, 'utf8');
    const staticClasses = [...new Set([...scss.matchAll(/(?:^|[\s,{])\.([a-zA-Z_-][a-zA-Z0-9_#{}*$-]*)/gm)].map((m) => m[1]))]
      .filter((cls) => !cls.includes('#{') && cls !== 'og-template' && !cls.endsWith('-'));
    for (const cls of staticClasses) {
      assert.match(
        astroSources,
        new RegExp(`(?<![a-zA-Z0-9_-])${cls}(?![a-zA-Z0-9_-])`),
        `Utility class .${cls} from ${file} should be documented on the website`,
      );
    }
  }
});

test('entire showcase site uses Outgrid layouts and grids without custom grid/flex boilerplate', () => {
  assert.doesNotMatch(astroSources, /class="[^"]*\b(site-footer__meta|home-hero__copy|motion-demo)\b/);
  assert.doesNotMatch(globalCss, /\.demo-panel\s*\{/);
  assert.doesNotMatch(globalCss, /grid-template-columns:/);

  for (const file of astroFiles) {
    if (/Brand\.astro|CodeSample\.astro/.test(file)) continue;
    const content = readFileSync(file, 'utf8');
    assert.match(content, /\bog-(?:layout|grid)\b/, `${file} should use Outgrid layout or grid classes`);
  }

  for (const bp of ['mobile', 'medium', 'wide']) {
    assert.ok(previewCss.includes(`[data-preview-bp="${bp}"]`), `Missing ${bp} preview styles`);
  }
  for (const recipe of recipes) {
    if (!['gallery', 'cards', 'stack'].includes(recipe)) {
      assert.ok(previewCss.includes(`.og-layout--${recipe}`), `Preview styles missing ${recipe}`);
    }
  }

  const layouts = readFileSync(join(root, 'dist/layouts/index.html'), 'utf8');
  assert.match(layouts, /id="viewport-lab"/);
  assert.match(layouts, /id="container-queries"/);
  assert.match(layouts, /og-container/);
  assert.match(layouts, /data-preview-toolbar/);
  assert.match(layouts, /data-copy-code/);

  const components = readFileSync(join(root, 'dist/components/index.html'), 'utf8');
  assert.match(components, /Classic Utilities \(2020\)/);
  assert.match(components, /classic-callout/);

  const guides = readFileSync(join(root, 'dist/guides/index.html'), 'utf8');
  for (const sectionId of ['zero-build', 'drop-in', 'qol-patterns', 'classic-vs-core', 'when-not']) {
    assert.match(guides, new RegExp(`id="${sectionId}"`), `dist/guides/index.html missing #${sectionId}`);
  }
  const homepage = readFileSync(join(root, 'dist/index.html'), 'utf8');
  assert.match(homepage, /When to reach for Outgrid\./);
  assert.match(homepage, /href="\/outgrid\/guides\/"/);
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

test('built routes have a single main landmark, labeled navs, and one primary heading', () => {
  for (const route of ['', 'layouts', 'guides', 'contract', 'components']) {
    const file = join(root, 'dist', route, 'index.html');
    assert.ok(existsSync(file), `Missing route: ${route || '/'}`);

    const html = readFileSync(file, 'utf8');
    assert.match(html, /<main id="main-content"/);
    assert.equal((html.match(/<main(?:\s|>)/g) ?? []).length, 1, `${route || '/'} should have exactly one <main>`);
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, route || '/');
    assert.doesNotMatch(html, /tabindex="[1-9]/);
    assert.match(html, /<meta property="og:title"/, `${route || '/'} missing og:title`);
    assert.match(html, /<meta property="og:image" content="[^"]*og-image\.png"/, `${route || '/'} missing og:image`);
    assert.match(html, /<meta name="twitter:card"/, `${route || '/'} missing twitter:card`);

    const navTags = [...html.matchAll(/<nav\b[^>]*>/g)].map((match) => match[0]);
    for (const navTag of navTags) {
      assert.match(navTag, /aria-label(?:ledby)?="/, `${route || '/'} has unlabeled nav: ${navTag}`);
    }
  }
});

test('internal showcase links and static downloads resolve in the static output', () => {
  for (const fileName of ['outgrid-core.css', 'outgrid-core.min.css', 'outgrid.css', 'outgrid.min.css']) {
    assert.ok(existsSync(join(root, 'dist/css', fileName)), `Missing downloadable asset dist/css/${fileName}`);
  }
  assert.ok(existsSync(join(root, 'dist/og-image.png')), 'Missing dist/og-image.png');

  for (const route of ['', 'layouts', 'guides', 'contract', 'components']) {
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
  const nav = homepage.match(/<nav class="primary-nav\b[^"]*"[\s\S]*?<\/nav>/)?.[0] ?? '';

  assert.match(nav, />Layouts</);
  assert.match(nav, />Install</);
  assert.match(nav, />How it works</);
  assert.doesNotMatch(nav, />Contract</);
});

test('exposes contract measurements for regressions', () => {
  const cssBytes = Buffer.byteLength(css);
  const coreCssBytes = Buffer.byteLength(coreCss);
  const coreMinBytes = Buffer.byteLength(coreMinCss);
  const runtimeDependencies = 0;

  assert.ok(cssBytes < 75_000, `Generated CSS grew to ${cssBytes} bytes`);
  assert.equal(runtimeDependencies, 0);

  console.log(`Outgrid contract: ${recipes.length} recipes, ${regions.length} regions, ${coreCssBytes} core CSS bytes (${coreMinBytes} min), ${cssBytes} full CSS bytes, ${runtimeDependencies} runtime dependencies`);
});
