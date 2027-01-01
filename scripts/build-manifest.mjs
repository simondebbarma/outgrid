import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  getEffectiveTier,
  getUniqueRegions,
  parseAreaClasses,
  parseRecipes,
  parseTemplateRows,
  parseTopLevelRules,
} from './lib/core-css.mjs';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

export const CURATED_CORE = [
  'dashboard',
  'shell',
  'docs',
  'master-detail',
  'split',
  'blog',
  'feed',
  'product',
  'checkout',
  'cards',
  'stack',
  'center',
];

// Container-query wrappers go on a parent of .og-layout, never on the layout itself.
export const CONTAINER_WRAPPERS = ['og-container', 'og-layout--container'];

function extractCategories(contractMd) {
  const categoryByRecipe = new Map();
  for (const [, rawCategory, listText] of contractMd.matchAll(/^- \*\*([^*]+?)\s*\(\d+\):\*\* (.+)$/gm)) {
    for (const match of listText.matchAll(/(?:\.og-layout)?--([a-z0-9-]+)/g)) {
      categoryByRecipe.set(match[1], rawCategory.trim());
    }
  }
  return categoryByRecipe;
}

function extractDescriptions(layoutsTs, layoutsAstro, recipeNames) {
  const recipeSet = new Set(recipeNames);
  const descriptions = new Map();

  for (const match of layoutsTs.matchAll(
    /^\s*id:\s*'([a-z0-9-]+)',[\s\S]*?^\s*description:\s*(?:\r?\n\s*)?'([^']+)'/gm,
  )) {
    if (recipeSet.has(match[1])) {
      descriptions.set(match[1], match[2].replace(/\s+/g, ' ').trim());
    }
  }

  for (const match of layoutsAstro.matchAll(
    /<ShowcaseCard[\s\S]*?id="([a-z0-9-]+)"[\s\S]*?description="([^"]+)"/g,
  )) {
    if (recipeSet.has(match[1])) {
      descriptions.set(match[1], match[2].replace(/\s+/g, ' ').trim());
    }
  }

  return descriptions;
}

function extractPublicVariables(coreCss) {
  const vars = [];
  const seen = new Set();
  for (const match of coreCss.matchAll(/@property\s+(--og-[a-z0-9-]+)\s*\{/g)) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      vars.push(match[1]);
    }
  }
  return vars;
}

function extractLayoutModifiers(topLevelRules, recipeNames) {
  const recipeSet = new Set(recipeNames);
  const modifiers = [];
  for (const rule of topLevelRules) {
    for (const sel of rule.selectors) {
      const match = sel.match(/^\.og-layout--([a-z0-9-]+)$/);
      if (match && !recipeSet.has(match[1])) {
        modifiers.push(`og-layout--${match[1]}`);
      }
    }
  }
  return modifiers;
}

function extractAreaHelpers(topLevelRules) {
  const helpers = [];
  for (const rule of topLevelRules) {
    if (rule.declarations['grid-area']) continue;
    for (const sel of rule.selectors) {
      const match = sel.match(/^\.og-area--([a-z0-9-]+)$/);
      if (match) helpers.push(`og-area--${match[1]}`);
    }
  }
  return helpers;
}

export function buildManifest() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const coreCss = readFileSync(join(root, 'css/outgrid-core.css'), 'utf8');
  const contractMd = readFileSync(join(root, 'docs/layout-contract.md'), 'utf8');
  const layoutsTs = readFileSync(join(root, 'src/data/layouts.ts'), 'utf8');
  const layoutsAstro = readFileSync(join(root, 'src/pages/layouts.astro'), 'utf8');
  const allowedReorders = JSON.parse(
    readFileSync(join(root, 'tests/fixtures/allowed-reorders.json'), 'utf8'),
  );

  const topLevelRules = parseTopLevelRules(coreCss);
  const parsedRecipes = parseRecipes(topLevelRules);
  const areaClasses = parseAreaClasses(topLevelRules);
  const categoryByRecipe = extractCategories(contractMd);
  const descriptions = extractDescriptions(
    layoutsTs,
    layoutsAstro,
    parsedRecipes.map((r) => r.name),
  );

  const regionAliases = {};
  const regions = [];
  for (const [regionClass, gridArea] of areaClasses.entries()) {
    if (regionClass !== gridArea) {
      regionAliases[regionClass] = gridArea;
    } else {
      regions.push(regionClass);
    }
  }

  const getColCount = (tpl) => Math.max(...parseTemplateRows(tpl).map((row) => row.length));

  const layouts = parsedRecipes.map((recipe) => {
    const category = categoryByRecipe.get(recipe.name);
    if (!category) {
      throw new Error(`Missing category in docs/layout-contract.md for recipe "${recipe.name}"`);
    }
    const whenToUse = descriptions.get(recipe.name);
    if (!whenToUse) {
      throw new Error(`Missing description in src/data/layouts.ts or src/pages/layouts.astro for "${recipe.name}"`);
    }

    const isTemplate = Boolean(recipe.tpl);
    const validRegions = isTemplate ? getUniqueRegions(recipe.tpl) : [];
    const columnsMdNeedsLg = isTemplate
      ? getColCount(getEffectiveTier(recipe, 'md').tpl) !==
        getColCount(getEffectiveTier(recipe, 'lg').tpl)
      : false;

    return {
      name: recipe.name,
      className: `og-layout--${recipe.name}`,
      category,
      type: isTemplate ? 'template' : 'auto',
      regions: validRegions,
      whenToUse,
      tiers: isTemplate
        ? {
            base: recipe.tpl,
            md: recipe.tplMd,
            lg: recipe.tplLg,
          }
        : {
            base: recipe.cols,
            md: null,
            lg: null,
          },
      visualReorder: allowedReorders[recipe.name] ?? [],
      columnsMdNeedsLg,
    };
  });

  return {
    package: pkg.name,
    version: pkg.version,
    totalRecipes: layouts.length,
    rules: {
      containerClass: 'og-layout',
      areaClass: 'og-area',
      directChildrenOnly: true,
      oneRecipePerContainer: true,
      recipePrefix: 'og-layout--',
      regionPrefix: 'og-area--',
    },
    regions,
    regionAliases,
    modifiers: extractLayoutModifiers(
      topLevelRules,
      parsedRecipes.map((r) => r.name),
    ),
    wrappers: CONTAINER_WRAPPERS,
    areaHelpers: extractAreaHelpers(topLevelRules),
    variables: extractPublicVariables(coreCss),
    curatedCore: CURATED_CORE,
    layouts,
  };
}

if (process.argv[1] && new URL(`file://${process.argv[1].replace(/\\/g, '/')}`).href === import.meta.url) {
  const manifest = buildManifest();
  const json = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(join(root, 'layouts.json'), json, 'utf8');
  mkdirSync(join(root, 'public'), { recursive: true });
  writeFileSync(join(root, 'public/layouts.json'), json, 'utf8');
  writeFileSync(join(root, 'public/llms.txt'), readFileSync(join(root, 'llms.txt'), 'utf8'), 'utf8');
  console.log(`Generated layouts.json (${manifest.totalRecipes} recipes, ${manifest.regions.length} regions)`);
}
