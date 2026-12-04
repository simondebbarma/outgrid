# Outgrid

> Ready-made, semantic CSS Grid page layouts with zero JavaScript—2.7 KB gzipped (`1 KB = 1000 bytes`).

Started in 2020 as an indie Sass grid experiment and modernized into a clean CSS Grid contract, Outgrid gives dashboards, checkouts, docs, galleries, and editorial pages named regions (`main`, `sidebar`, `purchase`) instead of brittle column math.

- **Live layout catalog (50 recipes + 5 primitives):** [simondebbarma.github.io/outgrid/layouts/](https://simondebbarma.github.io/outgrid/layouts/)
- **How it works (contract & custom properties):** [simondebbarma.github.io/outgrid/how-it-works/](https://simondebbarma.github.io/outgrid/how-it-works/)
- **Guides & real-world patterns:** [simondebbarma.github.io/outgrid/guides/](https://simondebbarma.github.io/outgrid/guides/)
- **2020 Archive (time capsule utilities):** [simondebbarma.github.io/outgrid/archive/](https://simondebbarma.github.io/outgrid/archive/)
- **LLM & coding-agent reference:** [`llms.txt`](llms.txt) · [`layouts.json`](layouts.json) · [`AGENTS.md`](AGENTS.md)

## Quick start

Download [`outgrid-core.min.css`](css/outgrid-core.min.css) and host it with your application (zero reset, zero JS).
For a pinned CDN snapshot, use:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/simondebbarma/outgrid@68a020bbbbdafb600e64c8e2a4933017c60d9769/css/outgrid-core.min.css" />
```

This snapshot predates the `@layer outgrid`, `.og-contents`, and subgrid-axis helpers documented below. Self-host the current build to use them; a versioned npm release is not yet available.

| Bundle | Includes | Raw (`1 KB = 1000 bytes`) | Gzipped (`gzip -9`) |
| --- | --- | --- | --- |
| [`css/outgrid-core.min.css`](css/outgrid-core.min.css) ([`outgrid-core.css`](css/outgrid-core.css)) | 50 layouts, 5 primitives, opt-in container queries, grid/area helpers (no reset) | `17.7 KB` (`20.8 KB` unmin) | **`2.7 KB`** (`2.8 KB` unmin) |
| [`css/outgrid.css`](css/outgrid.css) ([`outgrid.min.css`](css/outgrid.min.css)) | Core + preserved 2020 Archive utilities & reset (time capsule) | `51.7 KB` (`40.7 KB` min) | **`8.8 KB`** (`8.2 KB` min) |

## Before / after checkout example

Before (coordinate-heavy grid):

```html
<section class="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(18rem,1fr)]">
  <form class="lg:row-span-2">Checkout</form>
  <aside class="lg:col-start-2">Summary</aside>
  <button class="lg:col-start-2">Place order</button>
</section>
```

With Outgrid:

```html
<section class="og-layout og-layout--checkout">
  <form class="og-area og-area--main">Checkout</form>
  <aside class="og-area og-area--sidebar">Summary</aside>
  <button class="og-area og-area--purchase">Place order</button>
</section>
```

## Page layouts (50 recipes in 6 categories)

- **Editorial & Content (9):** `.og-layout--blog`, `--split`, `--comparison`, `--feed`, `--changelog`, `--magazine`, `--newsletter`, `--glossary`, `--case-study`
- **Commerce & Conversion (8):** `.og-layout--product`, `--checkout`, `--pricing`, `--catalog`, `--cart`, `--order-status`, `--upsell`, `--storefront`
- **Dashboards & Workspaces (8):** `.og-layout--dashboard`, `--master-detail`, `--analytics`, `--kanban`, `--monitor`, `--calendar`, `--table-view`, `--overview`
- **Media & Showcase (8):** `.og-layout--hero`, `--gallery`, `--bento`, `--video`, `--profile`, `--portfolio`, `--audio`, `--lightbox`
- **Applications & Documentation (9):** `.og-layout--shell`, `--docs`, `--holy-grail`, `--settings`, `--auth`, `--inbox`, `--wizard`, `--ide`, `--chat`
- **Structural & Composition (8):** `.og-layout--bar`, `--band`, `--cards`, `--stack`, `--center`, `--footer`, `--sidebar-right`, `--mosaic`

Plus 5 zero-JS structural primitives in core: `.og-frame`, `.og-sticky`, `.og-scroll`, `.og-ratio` (`--16x9`, `--4x3`, `--1x1`), and `.og-cluster`.

Choose your breakpoint model: by default recipes respond to the viewport at `768px` and `1200px`; wrap a layout in `.og-container` (`container-type: inline-size`; also aliased as `.og-layout--container`) to respond to available container width at `32rem` and `48rem` instead. These container thresholds are fixed in the compiled CSS. DOM order follows each recipe's mobile order; four recipes reorder visually at wider breakpoints—see [Recipes that reorder visually](docs/layout-contract.md#recipes-that-reorder-visually).

For full customization rules, see [How Outgrid layouts work](docs/layout-contract.md).

## Customize with CSS variables

| Property | Purpose | Default |
| --- | --- | --- |
| `--og-columns` | Grid tracks | `1fr` |
| `--og-columns-md` | Grid tracks from 768px | Recipe-specific |
| `--og-columns-lg` | Grid tracks from 1200px (falls back to `--og-columns-md`; see note below) | `--og-columns-md`, `--og-columns`, or recipe-specific |
| `--og-rows` | Grid rows | `auto` |
| `--og-rows-md` | Grid rows from 768px | `--og-rows` or `auto` |
| `--og-rows-lg` | Grid rows from 1200px | `--og-rows-md`, `--og-rows`, or `auto` |
| `--og-template` | Named areas | `none` |
| `--og-template-md` | Named areas from 768px | Recipe-specific |
| `--og-template-lg` | Named areas from 1200px | Recipe-specific |
| `--og-gap` | Row and column gap | `1rem` |
| `--og-auto-flow` | Item placement flow (`dense` on `mosaic`) | `row` |
| `--og-min-track` | Auto-fit/auto-fill minimum | `12rem`, `15rem`, `16rem`, or `17rem` |
| `--og-sticky-top` | Sticky top offset (`.og-sticky`) | `1rem` |
| `--og-ratio` | Custom aspect ratio (`.og-ratio`) | `16 / 9` |

> **1200px override caveat:** `--og-columns-lg` falls back to `--og-columns-md`, so when overriding `--og-columns-md` on recipes whose 1200px template changes column count (`holy-grail`, `master-detail`, `feed`, `bento`, `pricing`, `analytics`, `inbox`, `ide`), also supply `--og-columns-lg` or `--og-template-lg` (see [Responsive behavior](docs/layout-contract.md#responsive-behavior)).

## Using Outgrid with LLMs & coding agents

LLMs know raw CSS Grid and Tailwind well, but will invent `.og-area--*` region names unless given Outgrid's bounded vocabulary and a validator check.

1. **Load the compact prompt context:** give your model [`llms.txt`](llms.txt) ([hosted copy](https://simondebbarma.github.io/outgrid/llms.txt)) or [`AGENTS.md`](AGENTS.md). It lists a **curated 12-layout core**, the **14 valid `.og-area--*` regions**, the `--og-*` variables, and 4 canonical examples.
2. **Look up all 50 recipes in [`layouts.json`](layouts.json)** ([hosted copy](https://simondebbarma.github.io/outgrid/layouts.json))—generated from `css/outgrid-core.css` and `docs/layout-contract.md` so names, valid regions, and usage notes cannot drift.
3. **Follow the 4 generation rules:**
   - Put `.og-layout` and **exactly one** `.og-layout--<recipe>` on each layout container.
   - Keep `.og-area` / `.og-area--<region>` as **direct children** of `.og-layout` (never wrap regions in extra `<div>`s).
   - Never invent `.og-area--*` names (`left`, `right`, `main`, `content`, `media`, `details`, `purchase`, `header`, `sidebar`, `footer`, `navigation`, `toolbar`, `status`, `overlay` only). Auto-fit recipes (`cards`, `gallery`, `mosaic`, `stack`) take plain `.og-area` children.
   - Always pass a named `.og-area--<region>` on children of template recipes.
4. **Validate generated HTML mechanically** against `layouts.json` before accepting output:

```sh
npx outgrid-validate page.html
# or pipe generated markup via stdin:
cat snippet.html | npx outgrid-validate --stdin
```

In Node scripts or agent loops, you can also import `validateHtml(html)` from [`scripts/validate-html.mjs`](scripts/validate-html.mjs).

## Local development

Requires Node.js `>=22.23.4`.

```sh
npm install
npm run build:css       # Compile core & full CSS bundles into css/ and public/css/
npm run build:manifest  # Regenerate layouts.json, public/layouts.json, and public/llms.txt
npm run validate:html -- <file.html>  # Check HTML against layouts.json
npm run dev             # Start Astro showcase locally
npm test                # astro check + astro build + contract tests
```

## License

[MIT](LICENSE)
