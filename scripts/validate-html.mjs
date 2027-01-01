#!/usr/bin/env node
import { readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const P_CLOSERS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'details',
  'div',
  'dl',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'main',
  'menu',
  'nav',
  'ol',
  'p',
  'pre',
  'search',
  'section',
  'table',
  'ul',
]);

function closeImpliedTags(stack, incomingTag) {
  while (stack.length > 0) {
    const top = stack[stack.length - 1].tag;
    if (
      top === 'p' &&
      (P_CLOSERS.has(incomingTag) || incomingTag === 'li' || incomingTag === 'dt' || incomingTag === 'dd')
    ) {
      stack.pop();
    } else if (top === 'li' && incomingTag === 'li') {
      stack.pop();
    } else if ((top === 'dt' || top === 'dd') && (incomingTag === 'dt' || incomingTag === 'dd')) {
      stack.pop();
    } else if (
      (top === 'td' || top === 'th') &&
      (incomingTag === 'td' || incomingTag === 'th' || incomingTag === 'tr' || incomingTag === 'tbody' || incomingTag === 'tfoot')
    ) {
      stack.pop();
    } else if (top === 'tr' && (incomingTag === 'tr' || incomingTag === 'tbody' || incomingTag === 'tfoot')) {
      stack.pop();
    } else if ((top === 'thead' || top === 'tbody') && (incomingTag === 'tbody' || incomingTag === 'tfoot')) {
      stack.pop();
    } else if (top === 'option' && (incomingTag === 'option' || incomingTag === 'optgroup')) {
      stack.pop();
    } else if (top === 'optgroup' && incomingTag === 'optgroup') {
      stack.pop();
    } else if ((top === 'rt' || top === 'rp') && (incomingTag === 'rt' || incomingTag === 'rp')) {
      stack.pop();
    } else {
      break;
    }
  }
}

function insertImpliedParents(stack, incomingTag) {
  const top = stack[stack.length - 1]?.tag;
  if (top === 'table') {
    if (incomingTag === 'tr') {
      stack.push({ tag: 'tbody', isLayout: false, recipe: null });
    } else if (incomingTag === 'td' || incomingTag === 'th') {
      stack.push({ tag: 'tbody', isLayout: false, recipe: null });
      stack.push({ tag: 'tr', isLayout: false, recipe: null });
    }
  } else if ((top === 'tbody' || top === 'thead' || top === 'tfoot') && (incomingTag === 'td' || incomingTag === 'th')) {
    stack.push({ tag: 'tr', isLayout: false, recipe: null });
  }
}

let cachedManifest = null;
export function loadManifest(manifestPath = join(root, 'layouts.json')) {
  if (!cachedManifest || manifestPath !== join(root, 'layouts.json')) {
    const parsed = JSON.parse(readFileSync(manifestPath, 'utf8'));
    if (manifestPath === join(root, 'layouts.json')) cachedManifest = parsed;
    return parsed;
  }
  return cachedManifest;
}

function countNewlines(str) {
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '\n') count++;
  }
  return count;
}

function extractClassList(attrsText) {
  const attributes = attrsText.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g);
  for (const match of attributes) {
    if (match[1].toLowerCase() !== 'class') continue;
    const raw = match[2] ?? match[3] ?? match[4] ?? '';
    return raw.trim().split(/\s+/).filter(Boolean);
  }
  return [];
}

function readTagEnd(html, startIdx) {
  let quote = null;
  for (let i = startIdx; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

function tokenizeHtml(html) {
  const tokens = [];
  let i = 0;
  let line = 1;

  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) break;

    line += countNewlines(html.slice(i, lt));

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      const stop = end === -1 ? html.length : end + 3;
      line += countNewlines(html.slice(lt, stop));
      i = stop;
      continue;
    }

    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const gt = html.indexOf('>', lt + 2);
      const stop = gt === -1 ? html.length : gt + 1;
      line += countNewlines(html.slice(lt, stop));
      i = stop;
      continue;
    }

    const gt = readTagEnd(html, lt + 1);
    if (gt === -1) break;

    const rawTag = html.slice(lt + 1, gt);
    const tagLine = line;
    line += countNewlines(rawTag);

    if (rawTag.startsWith('/')) {
      const closeName = rawTag.slice(1).trim().split(/\s+/)[0].toLowerCase();
      tokens.push({ type: 'close', tag: closeName, line: tagLine });
      i = gt + 1;
      continue;
    }

    const selfClosing = rawTag.endsWith('/');
    const cleanedTag = selfClosing ? rawTag.slice(0, -1).trim() : rawTag.trim();
    const spaceIdx = cleanedTag.search(/\s/);
    const tag = (spaceIdx === -1 ? cleanedTag : cleanedTag.slice(0, spaceIdx)).toLowerCase();
    const attrs = spaceIdx === -1 ? '' : cleanedTag.slice(spaceIdx + 1);

    tokens.push({
      type: 'open',
      tag,
      classes: extractClassList(attrs),
      selfClosing: selfClosing || VOID_TAGS.has(tag),
      line: tagLine,
    });

    if (!selfClosing && (tag === 'script' || tag === 'style')) {
      const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
      const closeMatch = closeRe.exec(html.slice(gt + 1));
      if (closeMatch) {
        const innerEnd = gt + 1 + closeMatch.index + closeMatch[0].length;
        line += countNewlines(html.slice(gt + 1, innerEnd));
        tokens.push({ type: 'close', tag, line });
        i = innerEnd;
        continue;
      }
    }

    i = gt + 1;
  }

  return tokens;
}

/**
 * Validates generated HTML against Outgrid's `layouts.json` manifest.
 */
export function validateHtml(html, manifest = loadManifest()) {
  const recipesByName = new Map(manifest.layouts.map((l) => [l.name, l]));
  const validModifiers = new Set(manifest.modifiers);
  const wrapperClasses = new Set(manifest.wrappers ?? ['og-container', 'og-layout--container']);
  const validRegions = new Set(manifest.regions);
  const regionAliases = manifest.regionAliases ?? {};
  const validAreaHelpers = new Set(manifest.areaHelpers);

  const errors = [];
  const stack = [];

  for (const token of tokenizeHtml(html)) {
    if (token.type === 'close') {
      for (let idx = stack.length - 1; idx >= 0; idx--) {
        if (stack[idx].tag === token.tag) {
          stack.length = idx;
          break;
        }
      }
      continue;
    }

    const { tag, classes, line, selfClosing } = token;
    closeImpliedTags(stack, tag);
    insertImpliedParents(stack, tag);
    const parent = stack[stack.length - 1] ?? null;
    const classSet = new Set(classes);
    const layoutParent = stack.findLast((ancestor) => !ancestor.isContents) ?? null;

    const hasBaseLayout = classSet.has(manifest.rules.containerClass);
    const layoutPrefixed = classes.filter((cls) => cls.startsWith(manifest.rules.recipePrefix));
    const recipeClasses = [];

    for (const cls of layoutPrefixed) {
      const suffix = cls.slice(manifest.rules.recipePrefix.length);
      if (recipesByName.has(suffix)) {
        recipeClasses.push(suffix);
      } else if (!validModifiers.has(cls) && !wrapperClasses.has(cls)) {
        errors.push({
          line,
          code: 'unknown-recipe',
          classes: [cls],
          message: `Line ${line} <${tag}>: Unknown layout class ".${cls}". Check layouts.json for valid .og-layout--* recipes.`,
        });
      }
    }

    const wrappersOnEl = classes.filter((cls) => wrapperClasses.has(cls));
    if (hasBaseLayout && wrappersOnEl.length > 0) {
      errors.push({
        line,
        code: 'container-on-layout',
        classes: wrappersOnEl,
        message: `Line ${line} <${tag}>: ".${wrappersOnEl[0]}" has no effect on the .og-layout itself. Put it on a parent element that wraps the layout.`,
      });
    }

    if (recipeClasses.length > 0 && !hasBaseLayout) {
      errors.push({
        line,
        code: 'missing-og-layout',
        classes: layoutPrefixed,
        message: `Line ${line} <${tag}>: Uses ".${layoutPrefixed[0]}" without the required base ".og-layout" class.`,
      });
    }

    if (hasBaseLayout && recipeClasses.length === 0) {
      errors.push({
        line,
        code: 'missing-recipe',
        classes: [manifest.rules.containerClass],
        message: `Line ${line} <${tag}>: ".og-layout" requires exactly one .og-layout--* recipe.`,
      });
    }

    if (recipeClasses.length > 1) {
      errors.push({
        line,
        code: 'multiple-recipes',
        classes: recipeClasses.map((r) => `og-layout--${r}`),
        message: `Line ${line} <${tag}>: Multiple recipes (${recipeClasses.map((r) => `.og-layout--${r}`).join(', ')}) on one container. Use exactly one recipe per .og-layout.`,
      });
    }

    const hasBaseArea = classSet.has(manifest.rules.areaClass);
    const areaPrefixed = classes.filter((cls) => cls.startsWith(manifest.rules.regionPrefix));
    const namedRegionsOnEl = [];
    let hasUnknownRegion = false;

    for (const cls of areaPrefixed) {
      if (validAreaHelpers.has(cls)) continue;
      const rawRegion = cls.slice(manifest.rules.regionPrefix.length);
      const resolved = regionAliases[rawRegion] ?? rawRegion;
      if (validRegions.has(resolved)) {
        namedRegionsOnEl.push({ cls, rawRegion, resolved });
      } else {
        hasUnknownRegion = true;
        errors.push({
          line,
          code: 'unknown-region',
          classes: [cls],
          message: `Line ${line} <${tag}>: Unknown region ".${cls}". Valid regions: ${manifest.regions.join(', ')} (alias: content).`,
        });
      }
    }

    if (hasBaseArea || areaPrefixed.length > 0) {
      if (!layoutParent?.isLayout) {
        errors.push({
          line,
          code: 'area-not-direct-child',
          classes: areaPrefixed.length > 0 ? areaPrefixed : [manifest.rules.areaClass],
          message: `Line ${line} <${tag}>: ".og-area" elements must be direct children of ".og-layout" (found inside <${parent?.tag ?? 'document root'}>).`,
        });
      } else {
        if (!hasBaseArea && namedRegionsOnEl.length > 0) {
          errors.push({
            line,
            code: 'missing-og-area',
            classes: namedRegionsOnEl.map((r) => r.cls),
            message: `Line ${line} <${tag}>: Uses ".${namedRegionsOnEl[0].cls}" without the base ".og-area" class.`,
          });
        }

        if (layoutParent.recipe) {
          const recipeSpec = recipesByName.get(layoutParent.recipe);
          if (recipeSpec) {
            if (recipeSpec.type !== 'auto' && namedRegionsOnEl.length === 0 && !hasUnknownRegion) {
              errors.push({
                line,
                code: 'unnamed-area-in-template-layout',
                recipe: recipeSpec.name,
                classes: areaPrefixed.length > 0 ? areaPrefixed : [manifest.rules.areaClass],
                message: `Line ${line} <${tag}>: Template recipe ".og-layout--${recipeSpec.name}" requires a named region (.og-area--<region>). Allowed regions: ${recipeSpec.regions.join(', ')}.`,
              });
            }

            for (const { cls, resolved } of namedRegionsOnEl) {
              if (recipeSpec.type === 'auto') {
                errors.push({
                  line,
                  code: 'named-region-in-auto-layout',
                  recipe: recipeSpec.name,
                  classes: [cls],
                  message: `Line ${line} <${tag}>: Auto-fit recipe ".og-layout--${recipeSpec.name}" does not accept named region ".${cls}". Use plain ".og-area" children.`,
                });
              } else if (!recipeSpec.regions.includes(resolved)) {
                errors.push({
                  line,
                  code: 'invalid-region-for-recipe',
                  recipe: recipeSpec.name,
                  classes: [cls],
                  message: `Line ${line} <${tag}>: Region ".${cls}" is not valid for ".og-layout--${recipeSpec.name}". Allowed regions: ${recipeSpec.regions.join(', ')}.`,
                });
              }
            }
          }
        }
      }
    }

    if (!selfClosing) {
      stack.push({
        tag,
        isLayout: hasBaseLayout,
        isContents: classSet.has('og-contents'),
        recipe: recipeClasses[0] ?? null,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

function runCli() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node scripts/validate-html.mjs <file.html...> | --stdin');
    process.exit(args.length === 0 ? 1 : 0);
  }

  const manifest = loadManifest();
  let hadErrors = false;

  const checkSource = (label, html) => {
    const result = validateHtml(html, manifest);
    if (result.valid) {
      console.log(`PASS ${label}`);
    } else {
      hadErrors = true;
      console.error(`FAIL ${label} (${result.errors.length} error${result.errors.length === 1 ? '' : 's'}):`);
      for (const err of result.errors) {
        console.error(`  - [${err.code}] ${err.message}`);
      }
    }
  };

  if (args.includes('--stdin') || args.includes('-')) {
    const html = readFileSync(0, 'utf8');
    checkSource('<stdin>', html);
  } else {
    for (const filePath of args) {
      const html = readFileSync(filePath, 'utf8');
      checkSource(filePath, html);
    }
  }

  process.exit(hadErrors ? 1 : 0);
}

export function isDirectExecution(entryPath = process.argv[1], moduleUrl = import.meta.url) {
  if (!entryPath) return false;
  try {
    return realpathSync(entryPath) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return resolve(entryPath) === resolve(fileURLToPath(moduleUrl));
  }
}

if (isDirectExecution()) {
  runCli();
}
