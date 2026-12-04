/**
 * Lightweight parser for compiled `css/outgrid-core.css`.
 * Shared by build scripts (manifest generation) and contract/browser tests.
 */

export function stripCssComments(cssText) {
  return cssText.replace(/\/\*[\s\S]*?\*\//g, '');
}

function splitTopLevel(text, separatorChar) {
  const parts = [];
  let current = '';
  let parenDepth = 0;
  let quote = null;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && i + 1 < text.length) {
        current += text[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(') {
      parenDepth++;
      current += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
    } else if (ch === separatorChar && parenDepth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (current.trim()) {
    parts.push(current.trim());
  }
  return parts;
}

export function parseDeclarations(blockBody) {
  const entries = [];
  const map = {};

  for (const rawDecl of splitTopLevel(blockBody, ';')) {
    const colonIdx = rawDecl.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = rawDecl.slice(0, colonIdx).trim();
    const value = rawDecl.slice(colonIdx + 1).trim();
    if (!prop) continue;
    entries.push([prop, value]);
    map[prop] = value;
  }

  return { entries, map };
}

/**
 * Extracts top-level style rules, including those in cascade layers (but not conditional rules).
 */
export function parseTopLevelRules(cssText) {
  const cleaned = stripCssComments(cssText);
  const rules = [];
  let i = 0;
  const len = cleaned.length;

  const readUntilMatchingBrace = (startIdx) => {
    let depth = 1;
    let j = startIdx;
    let quote = null;
    while (j < len && depth > 0) {
      const ch = cleaned[j];
      if (quote) {
        if (ch === '\\' && j + 1 < len) {
          j += 2;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
      }
      j++;
    }
    return j;
  };

  while (i < len) {
    while (i < len && /\s/.test(cleaned[i])) i++;
    if (i >= len) break;

    let braceIdx = -1;
    let quote = null;
    for (let j = i; j < len; j++) {
      const ch = cleaned[j];
      if (quote) {
        if (ch === '\\' && j + 1 < len) {
          j++;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        braceIdx = j;
        break;
      }
    }

    if (braceIdx === -1) break;

    const prelude = cleaned.slice(i, braceIdx).trim();
    const endIdx = readUntilMatchingBrace(braceIdx + 1);
    const body = cleaned.slice(braceIdx + 1, endIdx - 1).trim();

    if (/^@layer(?:\s+[\w.-]+)?$/.test(prelude)) {
      rules.push(...parseTopLevelRules(body));
    } else if (!prelude.startsWith('@')) {
      const selectors = splitTopLevel(prelude, ',').filter(Boolean);
      const { entries, map } = parseDeclarations(body);
      rules.push({ selectors, declarations: map, entries });
    }

    i = endIdx;
  }

  return rules;
}

export function parseAreaClasses(topLevelRules) {
  const areas = new Map();
  for (const rule of topLevelRules) {
    if (!rule.declarations['grid-area']) continue;
    for (const sel of rule.selectors) {
      const match = sel.match(/^\.og-area--([a-z0-9-]+)$/);
      if (match) {
        areas.set(match[1], rule.declarations['grid-area']);
      }
    }
  }
  return areas;
}

export function parseRecipes(topLevelRules) {
  const recipes = [];
  for (const rule of topLevelRules) {
    const decl = rule.declarations;
    if (!decl['--_og-tpl'] && !decl['--_og-cols']) continue;
    for (const sel of rule.selectors) {
      const match = sel.match(/^\.og-layout--([a-z0-9-]+)$/);
      if (!match) continue;
      recipes.push({
        name: match[1],
        cols: decl['--_og-cols'] ?? null,
        rows: decl['--_og-rows'] ?? null,
        tpl: decl['--_og-tpl'] ?? null,
        colsMd: decl['--_og-cols-md'] ?? null,
        rowsMd: decl['--_og-rows-md'] ?? null,
        tplMd: decl['--_og-tpl-md'] ?? null,
        colsLg: decl['--_og-cols-lg'] ?? null,
        rowsLg: decl['--_og-rows-lg'] ?? null,
        tplLg: decl['--_og-tpl-lg'] ?? null,
        declarations: decl,
        entries: rule.entries,
      });
    }
  }
  return recipes;
}

export function parseTemplateRows(tplValue) {
  if (!tplValue) return [];
  const rows = [];
  for (const match of tplValue.matchAll(/"([^"]+)"/g)) {
    const cells = match[1].trim().split(/\s+/).filter(Boolean);
    if (cells.length > 0) rows.push(cells);
  }
  return rows;
}

export function getUniqueRegions(tplValue) {
  const seen = new Set();
  const ordered = [];
  for (const row of parseTemplateRows(tplValue)) {
    for (const cell of row) {
      if (cell === '.' || seen.has(cell)) continue;
      seen.add(cell);
      ordered.push(cell);
    }
  }
  return ordered;
}

export function countCssTracks(colsValue) {
  if (!colsValue) return 0;
  const tokens = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < colsValue.length; i++) {
    const ch = colsValue[i];
    if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (/\s/.test(ch) && depth === 0) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);

  let count = 0;
  for (const token of tokens) {
    const repeatMatch = token.match(/^repeat\(\s*(\d+)\s*,([\s\S]+)\)$/);
    if (repeatMatch) {
      count += Number(repeatMatch[1]) * countCssTracks(repeatMatch[2].trim());
    } else {
      count += 1;
    }
  }
  return count;
}

export function getEffectiveTier(recipe, tier) {
  if (tier === 'base') {
    return {
      cols: recipe.cols ?? '1fr',
      tpl: recipe.tpl,
    };
  }
  if (tier === 'md') {
    return {
      cols: recipe.colsMd ?? recipe.cols ?? '1fr',
      tpl: recipe.tplMd ?? recipe.tpl,
    };
  }
  if (tier === 'lg') {
    return {
      cols: recipe.colsLg ?? recipe.colsMd ?? recipe.cols ?? '1fr',
      tpl: recipe.tplLg ?? recipe.tplMd ?? recipe.tpl,
    };
  }
  throw new Error(`Unknown tier: ${tier}`);
}
