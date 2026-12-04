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

const VIEWPORT_TIERS = [
  { name: 'base', width: 375 },
  { name: 'md', width: 900 },
  { name: 'lg', width: 1400 },
];

const CONTAINER_TIERS = [
  { name: 'base', width: 400 },
  { name: 'md', width: 600 },
  { name: 'lg', width: 800 },
];

const arraysEqual = (a, b) => a.length === b.length && a.every((val, idx) => val === b[idx]);

function assertMatchesAllowlist(actualMismatches, contextLabel) {
  for (const [recipeName, tiers] of Object.entries(actualMismatches)) {
    const allowedTiers = allowedReorders[recipeName] ?? [];
    for (const tier of tiers) {
      assert.ok(
        allowedTiers.includes(tier),
        `[${contextLabel}] Unexpected visual/DOM order mismatch for ${recipeName} at ${tier} (not in tests/fixtures/allowed-reorders.json)`,
      );
    }
  }

  for (const [recipeName, allowedTiers] of Object.entries(allowedReorders)) {
    const actualTiers = actualMismatches[recipeName] ?? [];
    for (const tier of allowedTiers) {
      assert.ok(
        actualTiers.includes(tier),
        `[${contextLabel}] Stale allowlist entry: ${recipeName} at ${tier} no longer mismatches DOM order`,
      );
    }
  }
}

async function measureRecipeMismatches(page, { containerMode }) {
  assert.equal(templateRecipes.length, 46, 'Expected 46 template recipes in core CSS');
  const actualMismatches = {};
  const tiers = containerMode ? CONTAINER_TIERS : VIEWPORT_TIERS;

  if (containerMode) {
    await page.setViewportSize({ width: 1400, height: 900 });
  }

  for (const recipe of templateRecipes) {
    const regions = getUniqueRegions(recipe.tpl);
    assert.ok(regions.length > 0, `Recipe ${recipe.name} should have regions in base template`);

    const childrenHtml = regions
      .map(
        (region) =>
          `<div class="og-area og-area--${region}" data-r="${region}" style="min-height:40px">${region}</div>`,
      )
      .join('');

    const inner = `<div class="og-layout og-layout--${recipe.name}">${childrenHtml}</div>`;
    const bodyContent = containerMode
      ? `<div class="og-container" style="width:${tiers[0].width}px">${inner}</div>`
      : inner;

    await page.setContent(
      `<!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <style>${coreCss}</style>
        </head>
        <body style="margin:0;padding:16px">${bodyContent}</body>
      </html>`,
    );

    for (const tier of tiers) {
      if (containerMode) {
        await page.evaluate((w) => {
          document.querySelector('.og-container').style.width = `${w}px`;
        }, tier.width);
      } else {
        await page.setViewportSize({ width: tier.width, height: 900 });
      }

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

  return actualMismatches;
}

let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  if (browser) await browser.close();
});

test('layer overrides, contents wrappers, and subgrid helpers work in the browser', async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  try {
    await page.setContent(`<style>${coreCss}
      .override { gap: 37px; }
      .parent { display: grid; grid-template: repeat(3, 40px) / repeat(2, 80px); }
    </style>
    <div class="og-layout og-layout--split override">
      <div class="og-contents"><div class="og-area og-area--left" id="left">Left</div></div>
      <div class="og-area og-area--right" id="right">Right</div>
    </div>
    <div class="parent"><div class="og-subgrid-rows" id="rows"></div></div>
    <div class="parent"><div class="og-subgrid-cols" id="cols" style="--og-subgrid-span: 2"></div></div>
    <div class="og-layout" style="--og-gap: 3rem"><div class="og-layout" id="nested"></div></div>`);
    const result = await page.evaluate(() => {
      const style = (selector) => getComputedStyle(document.querySelector(selector));
      return {
        gap: style('.override').gap,
        wrapper: style('.og-contents').display,
        left: document.querySelector('#left').getBoundingClientRect().left,
        right: document.querySelector('#right').getBoundingClientRect().left,
        rows: style('#rows').gridTemplateRows,
        rowSpan: style('#rows').gridRowStart,
        cols: style('#cols').gridTemplateColumns,
        colSpan: style('#cols').gridColumnStart,
        nestedGap: style('#nested').gap,
      };
    });
    assert.equal(result.gap, '37px');
    assert.equal(result.wrapper, 'contents');
    assert.ok(result.left < result.right);
    assert.match(result.rows, /^subgrid/);
    assert.equal(result.rowSpan, 'span 3');
    assert.match(result.cols, /^subgrid/);
    assert.equal(result.colSpan, 'span 2');
    assert.equal(result.nestedGap, '16px');
  } finally {
    await page.close();
  }
});

test('rendered visual order matches DOM order across viewport breakpoints (except documented allowlist)', async () => {
  const page = await browser.newPage();
  try {
    const mismatches = await measureRecipeMismatches(page, { containerMode: false });
    assertMatchesAllowlist(mismatches, 'viewport');
  } finally {
    await page.close();
  }
});

test('rendered visual order matches DOM order inside .og-container across container widths (except documented allowlist)', async () => {
  const page = await browser.newPage();
  try {
    const mismatches = await measureRecipeMismatches(page, { containerMode: true });
    assertMatchesAllowlist(mismatches, '.og-container');
  } finally {
    await page.close();
  }
});
