# Outgrid

> Ready-made, semantic CSS Grid page layouts with zero JavaScript—1.8 KB gzipped.

Started in 2020 as an indie Sass grid experiment and modernized into a clean CSS Grid contract, Outgrid gives dashboards, checkouts, docs, galleries, and editorial pages named regions (`main`, `sidebar`, `purchase`) instead of brittle column math.

- **Live layout catalog (20 recipes):** [simondebbarma.github.io/outgrid/layouts/](https://simondebbarma.github.io/outgrid/layouts/)
- **Layout contract & custom properties:** [simondebbarma.github.io/outgrid/contract/](https://simondebbarma.github.io/outgrid/contract/)
- **Classic 2020 utilities:** [simondebbarma.github.io/outgrid/components/](https://simondebbarma.github.io/outgrid/components/)

## Quick start

Drop the lean core stylesheet directly into `<head>` for instant prototyping (zero reset, zero JS):

```html
<link rel="stylesheet" href="https://simondebbarma.github.io/outgrid/css/outgrid-core.min.css" />
```

| Bundle | Includes | Raw | Gzipped |
| --- | --- | --- | --- |
| [`css/outgrid-core.min.css`](css/outgrid-core.min.css) | 20 layouts, opt-in container queries, grid/area helpers (no reset) | `19.8 KB` | **`1.8 KB`** |
| [`css/outgrid.css`](css/outgrid.css) (`outgrid.min.css`) | Core + original 2020 unprefixed utilities & reset | `53.8 KB` (`42.3 KB` min) | **`8.0 KB`** (`7.2 KB` min) |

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

## Page layouts (20 recipes in 6 categories)

- **Editorial & Content:** `.og-layout--blog`, `.og-layout--split`, `.og-layout--comparison`, `.og-layout--feed`
- **Commerce & Conversion:** `.og-layout--product`, `.og-layout--checkout`, `.og-layout--pricing`
- **Dashboards & Workspaces:** `.og-layout--dashboard`, `.og-layout--master-detail`
- **Media & Showcase:** `.og-layout--hero`, `.og-layout--gallery`, `.og-layout--bento`
- **Applications & Documentation:** `.og-layout--shell`, `.og-layout--docs`, `.og-layout--holy-grail`, `.og-layout--settings`
- **Structural & Composition:** `.og-layout--bar`, `.og-layout--band`, `.og-layout--cards`, `.og-layout--stack`

Every recipe stacks in source order below `768px`, enters its named template at `768px`, and refines wide tracks or three-column templates at `1200px`. Wrap nested widgets in `.og-container` (`container-type: inline-size`; also aliased as `.og-layout--container`) to switch breakpoints by container width instead of viewport width.

For full customization rules, see [How Outgrid layouts work](docs/layout-contract.md).

## Customize with CSS variables

| Property | Purpose | Default |
| --- | --- | --- |
| `--og-columns` | Grid tracks | `1fr` |
| `--og-columns-md` | Grid tracks from 768px | Recipe-specific |
| `--og-columns-lg` | Grid tracks from 1200px | `--og-columns-md`, `--og-columns`, or recipe-specific |
| `--og-rows` | Grid rows | `auto` |
| `--og-rows-md` | Grid rows from 768px | `--og-rows` or `auto` |
| `--og-template` | Named areas | `none` |
| `--og-template-md` | Named areas from 768px | Recipe-specific |
| `--og-template-lg` | Named areas from 1200px | Recipe-specific |
| `--og-gap` | Row and column gap | `1rem` |
| `--og-auto-flow` | Item placement flow | `row` |
| `--og-min-track` | Auto-fit/auto-fill minimum | `15rem`, `16rem`, or `17rem` |
| `--og-density` | Gallery flow, such as `dense` | `row` |

## Local development

Requires Node.js `>=22.23.4`.

```sh
npm install
npm run build:css   # Compile core & full CSS bundles into css/ and public/css/
npm run dev         # Start Astro showcase locally
npm test            # astro check + astro build + contract tests
```

## License

[MIT](LICENSE)
