import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { buildManifest, CURATED_CORE } from '../scripts/build-manifest.mjs';
import { parseRecipes, parseTopLevelRules } from '../scripts/lib/core-css.mjs';
import { isDirectExecution, validateHtml } from '../scripts/validate-html.mjs';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const manifest = JSON.parse(readFileSync(join(root, 'layouts.json'), 'utf8'));
const publicManifest = JSON.parse(readFileSync(join(root, 'public/layouts.json'), 'utf8'));
const llmsTxt = readFileSync(join(root, 'llms.txt'), 'utf8');
const publicLlmsTxt = readFileSync(join(root, 'public/llms.txt'), 'utf8');
const agentsMd = readFileSync(join(root, 'AGENTS.md'), 'utf8');
const coreCss = readFileSync(join(root, 'css/outgrid-core.css'), 'utf8');

test('layouts.json is in sync with buildManifest() and compiled CSS', () => {
  const generated = buildManifest();
  assert.deepEqual(manifest, generated, 'layouts.json is out of sync — run npm run build:manifest');
  assert.deepEqual(publicManifest, generated, 'public/layouts.json is out of sync — run npm run build:manifest');

  const cssRecipes = parseRecipes(parseTopLevelRules(coreCss)).map((r) => r.name);
  assert.equal(manifest.totalRecipes, 50);
  assert.deepEqual(
    manifest.layouts.map((l) => l.name),
    cssRecipes,
  );
  assert.equal(manifest.curatedCore.length, 12);
  for (const coreName of manifest.curatedCore) {
    assert.ok(cssRecipes.includes(coreName), `Curated core recipe "${coreName}" missing from CSS`);
  }
  for (const layout of manifest.layouts) {
    assert.ok(layout.whenToUse.length > 10, `Missing whenToUse for ${layout.name}`);
    assert.ok(layout.category.length > 0, `Missing category for ${layout.name}`);
  }
});

test('llms.txt and AGENTS.md cover the curated core, region vocabulary, variables, and rules', () => {
  assert.equal(llmsTxt, publicLlmsTxt, 'public/llms.txt should match root llms.txt');

  for (const doc of [llmsTxt, agentsMd]) {
    for (const name of CURATED_CORE) {
      assert.match(doc, new RegExp(`\\b${name}\\b`), `Missing curated recipe "${name}"`);
    }
    for (const region of [...manifest.regions, ...Object.keys(manifest.regionAliases)]) {
      assert.match(doc, new RegExp(`\\b${region}\\b`), `Missing region "${region}"`);
    }
    for (const variable of manifest.variables) {
      assert.match(doc, new RegExp(variable.replace('--', '--')), `Missing variable ${variable}`);
    }
    assert.match(doc, /direct child/i);
  }
});

test('validateHtml catches hallucinated recipes, invalid regions, nesting violations, and missing base classes', () => {
  const badCases = [
    [
      'unknown-recipe',
      '<div class="og-layout og-layout--hero-banner"><div class="og-area og-area--main">Hi</div></div>',
    ],
    [
      'unknown-region',
      '<div class="og-layout og-layout--dashboard"><nav class="og-area og-area--nav">Nav</nav></div>',
    ],
    [
      'invalid-region-for-recipe',
      '<section class="og-layout og-layout--checkout"><footer class="og-area og-area--footer">Nope</footer></section>',
    ],
    [
      'named-region-in-auto-layout',
      '<div class="og-layout og-layout--cards"><div class="og-area og-area--main">Card</div></div>',
    ],
    [
      'area-not-direct-child',
      '<div class="og-layout og-layout--dashboard"><div class="wrapper"><main class="og-area og-area--main">Body</main></div></div>',
    ],
    [
      'area-not-direct-child',
      '<div class="og-grid"><div class="og-area">Item</div></div>',
    ],
    [
      'unnamed-area-in-template-layout',
      '<section class="og-layout og-layout--checkout"><div class="og-area">Unplaced</div></section>',
    ],
    [
      'unnamed-area-in-template-layout',
      '<section class="og-layout og-layout--checkout"><div class="og-area og-area--span-2">Span only</div></section>',
    ],
    [
      'multiple-recipes',
      '<div class="og-layout og-layout--split og-layout--blog"><div class="og-area og-area--left">A</div></div>',
    ],
    [
      'missing-og-layout',
      '<div class="og-layout--split"><div class="og-area og-area--left">A</div></div>',
    ],
    [
      'container-on-layout',
      '<div class="og-layout og-layout--container og-layout--product"><div class="og-area og-area--media">M</div></div>',
    ],
    [
      'container-on-layout',
      '<div class="og-container og-layout og-layout--product"><div class="og-area og-area--media">M</div></div>',
    ],
    [
      'missing-og-area',
      '<div class="og-layout og-layout--split"><div class="og-area--left">A</div></div>',
    ],
  ];

  for (const [expectedCode, html] of badCases) {
    const result = validateHtml(html, manifest);
    assert.equal(result.valid, false, `Expected failure (${expectedCode}) for: ${html}`);
    assert.ok(
      result.errors.some((e) => e.code === expectedCode),
      `Expected error code "${expectedCode}", got: ${JSON.stringify(result.errors)}`,
    );
  }
});

test('validateHtml passes canonical examples, nested recipes, and documented HTML snippets', () => {
  const markdownSamples = [
    ...llmsTxt.matchAll(/```html\r?\n([\s\S]*?)```/g),
    ...agentsMd.matchAll(/```html\r?\n([\s\S]*?)```/g),
    ...readFileSync(join(root, 'docs/layout-contract.md'), 'utf8').matchAll(/```html\r?\n([\s\S]*?)```/g),
  ].map((m) => m[1]);

  assert.ok(markdownSamples.length >= 6);
  for (const html of markdownSamples) {
    const result = validateHtml(html, manifest);
    assert.equal(result.valid, true, `Sample failed validation:\n${html}\nErrors: ${JSON.stringify(result.errors)}`);
  }

  const layoutsTs = readFileSync(join(root, 'src/data/layouts.ts'), 'utf8');
  const tsCodeBlocks = [...layoutsTs.matchAll(/code:\s*`([\s\S]*?)`/g)].map((m) => m[1]);
  assert.equal(tsCodeBlocks.length, 30);
  for (const html of tsCodeBlocks) {
    const result = validateHtml(html, manifest);
    assert.equal(result.valid, true, `layouts.ts code failed validation:\n${html}\nErrors: ${JSON.stringify(result.errors)}`);
  }

  const validNestedWithVoid = `
    <main class="og-layout og-layout--shell">
      <nav class="og-area og-area--navigation">Nav</nav>
      <aside class="og-area og-area--toolbar">Tools</aside>
      <section class="og-area og-area--main og-layout og-layout--product">
        <img class="og-area og-area--media" src="x.png" alt="Product">
        <div class="og-area og-area--details">Specs</div>
        <button class="og-area og-area--purchase" type="button">Buy</button>
      </section>
      <footer class="og-area og-area--status">OK</footer>
    </main>
  `;
  const nestedResult = validateHtml(validNestedWithVoid, manifest);
  assert.equal(nestedResult.valid, true, JSON.stringify(nestedResult.errors));

  const displayContentsResult = validateHtml(
    '<section class="og-layout og-layout--split"><div class="og-contents"><article class="og-area og-area--left">Left</article></div><aside class="og-area og-area--right">Right</aside></section>',
    manifest,
  );
  assert.equal(displayContentsResult.valid, true, JSON.stringify(displayContentsResult.errors));
});

test('validateHtml respects HTML implied end tags and implicit tbody browser semantics', () => {
  const validOmittedEndTags = [
    '<ul class="og-layout og-layout--cards"><li class="og-area">A<li class="og-area">B</ul>',
    '<ul class="og-layout og-layout--cards"><li class="og-area"><p>Intro<li class="og-area">B</ul>',
    '<dl class="og-layout og-layout--stack"><dt class="og-area">One<dd class="og-area">Desc<dt class="og-area">Two<dd class="og-area">Desc 2</dl>',
    '<div class="og-layout og-layout--stack"><p class="og-area">First<p class="og-area">Second</div>',
    '<table><tbody class="og-layout og-layout--stack"><tr class="og-area"><td>A<td>B<tr class="og-area"><td>C<td>D</tbody></table>',
  ];

  for (const html of validOmittedEndTags) {
    const result = validateHtml(html, manifest);
    assert.equal(result.valid, true, `Omitted end-tag HTML failed:\n${html}\nErrors: ${JSON.stringify(result.errors)}`);
  }

  const invalidImplicitTbody = validateHtml(
    '<table class="og-layout og-layout--stack"><tr class="og-area"><td>A<td>B</table>',
    manifest,
  );
  assert.equal(invalidImplicitTbody.valid, false);
  assert.equal(invalidImplicitTbody.errors[0].code, 'area-not-direct-child');

  const invalidNestedInLi = validateHtml(
    '<ul class="og-layout og-layout--cards"><li><div class="og-area">Bad</div></ul>',
    manifest,
  );
  assert.equal(invalidNestedInLi.valid, false);
  assert.equal(invalidNestedInLi.errors[0].code, 'area-not-direct-child');
});

test('validateHtml CLI entrypoint resolves symlinks and relative paths', () => {
  const scriptPath = join(root, 'scripts/validate-html.mjs');
  const scriptUrl = new URL('../scripts/validate-html.mjs', import.meta.url).href;

  assert.equal(isDirectExecution(scriptPath, scriptUrl), true);
  assert.equal(isDirectExecution(join(root, 'scripts/../scripts/validate-html.mjs'), scriptUrl), true);
  assert.equal(isDirectExecution(join(root, 'scripts/build-manifest.mjs'), scriptUrl), false);
  assert.equal(isDirectExecution(undefined, scriptUrl), false);

  const tempDir = mkdtempSync(join(tmpdir(), 'outgrid-cli-'));
  try {
    const linkPath = join(tempDir, 'outgrid-validate.mjs');
    let symlinkCreated = false;
    try {
      symlinkSync(scriptPath, linkPath, 'file');
      symlinkCreated = true;
    } catch {
      // Windows without Developer Mode may forbid file symlinks for non-admin users.
    }

    if (symlinkCreated) {
      assert.equal(isDirectExecution(linkPath, scriptUrl), true);
      const res = spawnSync(process.execPath, [linkPath, '--stdin'], {
        input: '<div class="og-layout og-layout--checkout"><footer class="og-area og-area--footer">X</footer></div>',
        encoding: 'utf8',
      });
      assert.equal(res.status, 1);
      assert.match(res.stderr, /invalid-region-for-recipe/);
    } else {
      const res = spawnSync(process.execPath, [scriptPath, '--stdin'], {
        input: '<div class="og-layout og-layout--checkout"><footer class="og-area og-area--footer">X</footer></div>',
        encoding: 'utf8',
      });
      assert.equal(res.status, 1);
      assert.match(res.stderr, /invalid-region-for-recipe/);
    }
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('validateHtml accepts container wrappers on a parent of .og-layout', () => {
  for (const wrapper of manifest.wrappers) {
    const html = `<div class="${wrapper}"><div class="og-layout og-layout--product"><div class="og-area og-area--media">M</div></div></div>`;
    const result = validateHtml(html, manifest);
    assert.equal(result.valid, true, `Wrapper ".${wrapper}" failed: ${JSON.stringify(result.errors)}`);
  }
  assert.ok(!manifest.modifiers.includes('og-layout--container'), 'og-layout--container is a wrapper, not a layout modifier');
});
