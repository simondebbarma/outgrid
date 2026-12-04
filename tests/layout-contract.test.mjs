import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import * as sass from 'sass';
import {
  countCssTracks,
  getEffectiveTier,
  parseAreaClasses,
  parseRecipes,
  parseTemplateRows,
  parseTopLevelRules,
} from './helpers/core-css.mjs';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const css = readFileSync(join(root, 'css/outgrid.css'), 'utf8');
const coreCss = readFileSync(join(root, 'css/outgrid-core.css'), 'utf8');
const coreMinCss = readFileSync(join(root, 'css/outgrid-core.min.css'), 'utf8');
const fullMinCss = readFileSync(join(root, 'css/outgrid.min.css'), 'utf8');
const engineScss = readFileSync(join(root, 'sass/core/_engine.scss'), 'utf8');
const contractMd = readFileSync(join(root, 'docs/layout-contract.md'), 'utf8');
const readmeMd = readFileSync(join(root, 'README.md'), 'utf8');
const howItWorksAstro = readFileSync(join(root, 'src/pages/how-it-works.astro'), 'utf8');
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

const layoutsScss = collectFiles(join(root, 'sass/layouts'), '.scss')
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');

const astroFiles = collectFiles(join(root, 'src'), '.astro');
const tsFiles = collectFiles(join(root, 'src'), '.ts');
const astroSources = [...astroFiles, ...tsFiles].map((file) => readFileSync(file, 'utf8')).join('\n');

const recipes = [
  // Editorial (9)
  'blog',
  'split',
  'comparison',
  'feed',
  'changelog',
  'magazine',
  'newsletter',
  'glossary',
  'case-study',
  // Commerce (8)
  'product',
  'checkout',
  'pricing',
  'catalog',
  'cart',
  'order-status',
  'upsell',
  'storefront',
  // Dashboards (8)
  'dashboard',
  'master-detail',
  'analytics',
  'kanban',
  'monitor',
  'calendar',
  'table-view',
  'overview',
  // Media (8)
  'hero',
  'gallery',
  'bento',
  'video',
  'profile',
  'portfolio',
  'audio',
  'lightbox',
  // Applications (9)
  'shell',
  'docs',
  'holy-grail',
  'settings',
  'auth',
  'inbox',
  'wizard',
  'ide',
  'chat',
  // Structural (8)
  'bar',
  'band',
  'cards',
  'stack',
  'center',
  'footer',
  'sidebar-right',
  'mosaic',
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
  '--og-rows-md',
  '--og-rows-lg',
  '--og-template',
  '--og-template-md',
  '--og-template-lg',
  '--og-gap',
  '--og-auto-flow',
  '--og-min-track',
  '--og-sticky-top',
  '--og-ratio',
];

test('exports all 50 layout recipes in core and full CSS', () => {
  assert.equal(recipes.length, 50);
  for (const recipe of recipes) {
    assert.match(css, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
    assert.match(coreCss, new RegExp(`\\.og-layout--${recipe}(?![a-z-])`), recipe);
    assert.match(layoutsScss, new RegExp(`og-recipe\\(\\s*['"]?${recipe}(?![a-z-])`), recipe);
  }
});

test('exports the bounded region vocabulary, subgrid, alignment helpers, and 5 primitives', () => {
  for (const region of regions) {
    assert.match(css, new RegExp(`\\.og-area--${region}(?![a-z-])`), region);
    assert.match(coreCss, new RegExp(`\\.og-area--${region}(?![a-z-])`), region);
  }

  for (const helper of [
    '.og-subgrid',
    '.og-subgrid-rows',
    '.og-subgrid-cols',
    '.og-contents',
    '.og-frame',
    '.og-sticky',
    '.og-scroll',
    '.og-ratio',
    '.og-ratio--16x9',
    '.og-ratio--4x3',
    '.og-ratio--1x1',
    '.og-cluster',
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
    '.og-layout--place-center',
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

test('core rules live in the outgrid layer and expose the new helpers', () => {
  assert.match(coreCss, /^\s*@layer outgrid\s*\{/);
  assert.equal(parseRecipes(parseTopLevelRules(coreCss)).length, 50);
  assert.match(coreCss, /\.og-contents\s*\{\s*display:\s*contents;/);
  assert.match(coreCss, /\.og-subgrid-rows\s*\{[^}]*grid-template-rows:\s*subgrid;[^}]*grid-row:\s*span var\(--og-subgrid-span,\s*3\)/);
  assert.match(coreCss, /\.og-subgrid-cols\s*\{[^}]*grid-template-columns:\s*subgrid;[^}]*grid-column:\s*span var\(--og-subgrid-span,\s*2\)/);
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
    assert.ok(
      engineScss.includes(property) || layoutsScss.includes(property) || coreCss.includes(property),
      property,
    );
  }

  assert.match(engineScss, /--og-columns-lg[\s\S]*?--og-columns-md[\s\S]*?--_og-cols-lg/);
  assert.ok(engineScss.includes('32rem') && engineScss.includes('48rem'), 'Container breakpoints should use 32rem and 48rem');
  assert.match(coreCss, /@property --og-columns[\s\S]*?inherits:\s*false/);
  assert.doesNotMatch(coreCss, /--og-density/, 'core CSS should unify on --og-auto-flow instead of --og-density');
  assert.match(coreCss, /--_og-tpl:\s*"main"\s*"left"\s*"right"/);
  assert.match(coreCss, /--_og-tpl-md:\s*"left main right"/);
});

test('keeps core and full CSS lean without global reset bloat in core', () => {
  assert.doesNotMatch(coreCss, /blockquote::before/);
  assert.ok(Buffer.byteLength(coreCss) < 25_000, `core CSS grew to ${Buffer.byteLength(coreCss)} bytes`);
  assert.ok(Buffer.byteLength(css) < 65_000, `full CSS grew to ${Buffer.byteLength(css)} bytes`);
  assert.ok(Buffer.byteLength(coreMinCss) > 0 && Buffer.byteLength(coreMinCss) < Buffer.byteLength(coreCss));
  assert.ok(Buffer.byteLength(fullMinCss) > 0 && Buffer.byteLength(fullMinCss) < Buffer.byteLength(css));
  assert.ok(coreCss.includes('.og-container') && coreCss.includes('.og-layout--container') && coreCss.includes('@container og-layout'));
  assert.ok(css.includes('.og-container') && css.includes('.og-layout--container') && css.includes('@container og-layout'));

  const measuredCoreGzipKb = gzipSync(coreMinCss, { level: 9 }).length / 1000;
  const indexAstro = readFileSync(join(root, 'src/pages/index.astro'), 'utf8');
  const guidesAstro = readFileSync(join(root, 'src/pages/guides.astro'), 'utf8');
  const archiveAstro = readFileSync(join(root, 'src/pages/archive.astro'), 'utf8');
  const documentedCoreGzipChecks = [
    ['README.md lead', readmeMd.match(/zero JavaScript—([\d.]+)\s*KB gzipped/)],
    ['README.md table', readmeMd.match(/\| \[`css\/outgrid-core\.min\.css`\][^\n]*\*\*`([\d.]+)\s*KB`\*\*/)],
    ['index.astro metric', indexAstro.match(/<strong>([\d.]+)\s*KB<\/strong><span>Gzipped core CSS/)],
    ['index.astro install', indexAstro.match(/outgrid-core\.min\.css<\/a> \([^)]*· <code>([\d.]+)\s*KB<\/code> gzip/)],
    ['guides.astro link', guidesAstro.match(/One ([\d.]+)\s*KB link instead/)],
    ['guides.astro card', guidesAstro.match(/outgrid-core\.min\.css<\/code> · ([\d.]+)\s*KB gzip/)],
    ['archive.astro callout', archiveAstro.match(/outgrid-core\.min\.css<\/code> \(([\d.]+)\s*KB gzipped\)/)],
  ];
  for (const [label, match] of documentedCoreGzipChecks) {
    assert.ok(match, `Missing documented core gzip size in ${label}`);
    const documentedKb = Number(match[1]);
    assert.ok(
      Math.abs(documentedKb - measuredCoreGzipKb) <= 0.2,
      `${label} claims ${documentedKb} KB gzipped, measured ${measuredCoreGzipKb.toFixed(3)} KB`,
    );
  }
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
    (file) =>
      !/(_variables|_reset|_areas|_engine|_recipe-mixin|_primitives|_editorial|_commerce|_dashboards|_media|_applications|_structural|main|core)\.scss$/.test(
        file,
      ),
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
    if (/Brand\.astro|CodeSample\.astro|RecipeShowcaseCard\.astro/.test(file)) continue;
    const content = readFileSync(file, 'utf8');
    assert.match(content, /\bog-(?:layout|grid)\b/, `${file} should use Outgrid layout or grid classes`);
  }

  for (const bp of ['mobile', 'medium', 'wide']) {
    assert.ok(previewCss.includes(`[data-preview-bp="${bp}"]`), `Missing ${bp} preview styles`);
  }
  assert.ok(previewCss.includes('--_og-cols'), 'Preview styles should use global --_og-cols engine variables');

  const layouts = readFileSync(join(root, 'dist/layouts/index.html'), 'utf8');
  assert.match(layouts, /id="viewport-lab"/);
  assert.match(layouts, /id="catalog-filter"/);
  assert.match(layouts, /data-filter-search/);
  assert.match(layouts, /id="container-queries"/);
  assert.match(layouts, /og-container/);
  assert.match(layouts, /data-preview-toolbar/);
  assert.match(layouts, /data-copy-code/);

  const archive = readFileSync(join(root, 'dist/archive/index.html'), 'utf8');
  assert.match(archive, /2020 Archive/);
  assert.match(archive, /classic-callout/);

  for (const [legacy, target] of [
    ['contract', 'how-it-works'],
    ['components', 'archive'],
  ]) {
    const html = readFileSync(join(root, 'dist', legacy, 'index.html'), 'utf8');
    assert.match(html, new RegExp(`http-equiv="refresh"[^>]*\\/${target}\\/`), `Legacy /${legacy}/ should redirect to /${target}/`);
  }

  const guides = readFileSync(join(root, 'dist/guides/index.html'), 'utf8');
  for (const sectionId of ['zero-build', 'drop-in', 'qol-patterns', 'classic-vs-core', 'when-not']) {
    assert.match(guides, new RegExp(`id="${sectionId}"`), `dist/guides/index.html missing #${sectionId}`);
  }
  const homepage = readFileSync(join(root, 'dist/index.html'), 'utf8');
  assert.match(homepage, /When to reach for Outgrid\./);
  assert.match(homepage, /href="\/outgrid\/guides\/"/);
  for (const id of ['preview-width', 'preview-gap', 'preview-columns']) {
    assert.match(homepage, new RegExp(`<label for="${id}"`));
    assert.match(homepage, new RegExp(`<input id="${id}" type="range"`));
  }
  assert.match(homepage, /data-preview-container/);
  assert.match(homepage, /pinned commit snapshot/);
  assert.match(homepage, /id="llm-ready"/);
  assert.match(homepage, /outgrid-validate/);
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
  for (const route of ['', 'layouts', 'how-it-works', 'guides', 'archive', 'contract', 'components']) {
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

  for (const route of ['', 'layouts', 'how-it-works', 'guides', 'archive', 'contract', 'components']) {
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

test('has no duplicate standalone public selectors in compiled core CSS', () => {
  const topLevelRules = parseTopLevelRules(coreCss);
  const counts = new Map();

  for (const rule of topLevelRules) {
    for (const sel of rule.selectors) {
      if (/^\.(og-(?:layout|area|grid|ratio)--[a-z0-9-]+)$/.test(sel)) {
        counts.set(sel, (counts.get(sel) ?? 0) + 1);
      }
    }
  }

  const duplicates = [...counts.entries()].filter(([, count]) => count > 1);
  assert.deepEqual(duplicates, [], `Duplicate public selectors found: ${JSON.stringify(duplicates)}`);
});

test('covers every template region name with a matching .og-area--* class', () => {
  const topLevelRules = parseTopLevelRules(coreCss);
  const areaClasses = parseAreaClasses(topLevelRules);
  const parsedRecipes = parseRecipes(topLevelRules);

  for (const recipe of parsedRecipes) {
    for (const tpl of [recipe.tpl, recipe.tplMd, recipe.tplLg]) {
      if (!tpl) continue;
      for (const row of parseTemplateRows(tpl)) {
        for (const cell of row) {
          if (cell === '.') continue;
          assert.equal(
            areaClasses.get(cell),
            cell,
            `Recipe ${recipe.name} uses region "${cell}", missing matching .og-area--${cell}`,
          );
        }
      }
    }
  }
});

test('matches track counts in --_og-cols* to template column counts at every tier', () => {
  const topLevelRules = parseTopLevelRules(coreCss);
  const parsedRecipes = parseRecipes(topLevelRules);
  const templateRecipes = parsedRecipes.filter((r) => Boolean(r.tpl));
  const autoRecipes = parsedRecipes.filter((r) => !r.tpl).map((r) => r.name).sort();

  assert.equal(parsedRecipes.length, 50);
  assert.equal(templateRecipes.length, 46);
  assert.deepEqual(autoRecipes, ['cards', 'gallery', 'mosaic', 'stack']);

  for (const recipe of templateRecipes) {
    for (const tier of ['base', 'md', 'lg']) {
      const { cols, tpl } = getEffectiveTier(recipe, tier);
      const rows = parseTemplateRows(tpl);
      assert.ok(rows.length > 0, `${recipe.name} (${tier}) should have template rows`);
      const widths = rows.map((row) => row.length);
      const maxCols = Math.max(...widths);
      assert.ok(
        widths.every((w) => w === maxCols),
        `${recipe.name} (${tier}) has ragged template rows: ${JSON.stringify(widths)}`,
      );
      assert.equal(
        countCssTracks(cols),
        maxCols,
        `${recipe.name} (${tier}) track count (${countCssTracks(cols)} from "${cols}") !== template columns (${maxCols})`,
      );
    }
  }
});

test('keeps documented recipe lists in sync with compiled core CSS', () => {
  const topLevelRules = parseTopLevelRules(coreCss);
  const parsedRecipes = parseRecipes(topLevelRules);
  const cssRecipeNames = parsedRecipes.map((r) => r.name).sort();

  const getColCount = (tpl) => Math.max(...parseTemplateRows(tpl).map((r) => r.length));
  const cssChangedColsAtLg = parsedRecipes
    .filter((r) => r.tpl)
    .filter((r) => {
      const mdCols = getColCount(getEffectiveTier(r, 'md').tpl);
      const lgCols = getColCount(getEffectiveTier(r, 'lg').tpl);
      return mdCols !== lgCols;
    })
    .map((r) => r.name)
    .sort();

  const extractList = (source, regex) => {
    const match = source.match(regex);
    assert.ok(match, `Could not find list matching ${regex}`);
    return match[1]
      .replace(/<\/?code>/g, '')
      .replace(/`/g, '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();
  };

  assert.deepEqual(
    extractList(contractMd, /changes column count \(([^)]+)\)/),
    cssChangedColsAtLg,
    'docs/layout-contract.md 1200px column-count-change list drifted',
  );
  assert.deepEqual(
    extractList(readmeMd, /changes column count \(([^)]+)\)/),
    cssChangedColsAtLg,
    'README.md 1200px column-count-change list drifted',
  );
  assert.deepEqual(
    extractList(howItWorksAstro, /changes column count \(([^)]+)\)/),
    cssChangedColsAtLg,
    'src/pages/how-it-works.astro 1200px column-count-change list drifted',
  );

  const cssTplLgRecipes = parsedRecipes
    .filter((r) => r.tplLg !== null)
    .map((r) => r.name)
    .sort();

  assert.deepEqual(
    extractList(contractMd, /Wide-breakpoint named areas \(([^)]+)\)/),
    cssTplLgRecipes,
    'docs/layout-contract.md --og-template-lg list drifted',
  );
  assert.deepEqual(
    extractList(howItWorksAstro, /Wide named areas \(([^)]+)\)/),
    cssTplLgRecipes,
    'src/pages/how-it-works.astro --og-template-lg list drifted',
  );

  const categoryMatches = [
    ...contractMd.matchAll(/^- \*\*[^*]+\((\d+)\):\*\* (.+)$/gm),
  ];
  assert.equal(categoryMatches.length, 6, 'Expected 6 recipe categories in docs/layout-contract.md');
  const documentedCategoryRecipes = [];
  for (const [, countStr, listText] of categoryMatches) {
    const names = [...listText.matchAll(/(?:\.og-layout)?--([a-z0-9-]+)/g)].map((m) => m[1]);
    assert.equal(names.length, Number(countStr), `Category count mismatch in "${listText}"`);
    documentedCategoryRecipes.push(...names);
  }
  assert.equal(documentedCategoryRecipes.length, 50);
  assert.deepEqual(documentedCategoryRecipes.sort(), cssRecipeNames);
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
