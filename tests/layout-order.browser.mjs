import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { getUniqueRegions, parseRecipes, parseTopLevelRules } from './helpers/core-css.mjs';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const coreCss = readFileSync(join(root, 'css/outgrid-core.css'), 'utf8');
const allowedReorders = JSON.parse(
  readFileSync(join(root, 'tests/fixtures/allowed-reorders.json'), 'utf8'),
);

const topLevelRules = parseTopLevelRules(coreCss);
const templateRecipes = parseRecipes(topLevelRules).filter((recipe) => Boolean(recipe.tpl));

const TIERS = [
  { name: 'base', width: 375 },
  { name: 'md', width: 900 },
  { name: 'lg', width: 1400 },
];

const arraysEqual = (a, b) => a.length === b.length && a.every((val, idx) => val === b[idx]);

let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  if (browser) await browser.close();
});

test('rendered visual order matches DOM order across breakpoints (except documented allowlist)', async () => {
  assert.equal(templateRecipes.length, 46, 'Expected 46 template recipes in core CSS');

  const page = await browser.newPage();
  const actualMismatches = {};

  try {
    for (const recipe of templateRecipes) {
      const regions = getUniqueRegions(recipe.tpl);
      assert.ok(regions.length > 0, `Recipe ${recipe.name} should have regions in base template`);

      const childrenHtml = regions
        .map(
          (region) =>
            `<div class="og-area og-area--${region}" data-r="${region}" style="min-height:40px">${region}</div>`,
        )
        .join('');

      await page.setContent(
        `<!doctype html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <style>${coreCss}</style>
          </head>
          <body style="margin:0;padding:16px">
            <div class="og-layout og-layout--${recipe.name}">${childrenHtml}</div>
          </body>
        </html>`,
      );

      for (const tier of TIERS) {
        await page.setViewportSize({ width: tier.width, height: 900 });

        const { rowMajor, colMajor } = await page.evaluate(() => {
          const items = Array.from(document.querySelectorAll('[data-r]')).map((el) => {
            const rect = el.getBoundingClientRect();
            return {
              region: el.getAttribute('data-r'),
              top: Math.round(rect.top),
              left: Math.round(rect.left),
            };
          });

          const rowMajor = [...items]
            .sort((a, b) => a.top - b.top || a.left - b.left)
            .map((item) => item.region);
          const colMajor = [...items]
            .sort((a, b) => a.left - b.left || a.top - b.top)
            .map((item) => item.region);

          return { rowMajor, colMajor };
        });

        const matchesReadingOrder = arraysEqual(regions, rowMajor) || arraysEqual(regions, colMajor);
        if (!matchesReadingOrder) {
          actualMismatches[recipe.name] ??= [];
          actualMismatches[recipe.name].push(tier.name);
        }
      }
    }
  } finally {
    await page.close();
  }

  for (const [recipeName, tiers] of Object.entries(actualMismatches)) {
    const allowedTiers = allowedReorders[recipeName] ?? [];
    for (const tier of tiers) {
      assert.ok(
        allowedTiers.includes(tier),
        `Unexpected visual/DOM order mismatch for ${recipeName} at ${tier} (not in tests/fixtures/allowed-reorders.json)`,
      );
    }
  }

  for (const [recipeName, allowedTiers] of Object.entries(allowedReorders)) {
    const actualTiers = actualMismatches[recipeName] ?? [];
    for (const tier of allowedTiers) {
      assert.ok(
        actualTiers.includes(tier),
        `Stale allowlist entry: ${recipeName} at ${tier} no longer mismatches DOM order`,
      );
    }
  }
});
