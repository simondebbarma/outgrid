# Outgrid Layout Rules for Coding Agents

Package: `@simondebbarma/outgrid` (`css/outgrid-core.min.css`, zero reset, zero JS).

## Non-Negotiable Rules

1. **One recipe per container:** Every layout container must have `.og-layout` and exactly one `.og-layout--<recipe>`.
2. **Direct children only:** `.og-area` and `.og-area--<region>` MUST be direct children of `.og-layout`. Never insert wrapper `<div>` elements between `.og-layout` and `.og-area`.
3. **Never invent `.og-area--*` classes:** Only use the 14 defined region classes:
   `left`, `right`, `main`, `content` (alias for `main`), `media`, `details`, `purchase`, `header`, `sidebar`, `footer`, `navigation`, `toolbar`, `status`, `overlay`.
4. **Only use regions valid for the chosen recipe:** See the core table below or `layouts.json` (all 50 recipes). Auto-fit recipes (`cards`, `gallery`, `mosaic`, `stack`) take plain `.og-area` direct children, not named template regions.
5. **Validate generated HTML:** Run `node scripts/validate-html.mjs <file.html>` (or `validateHtml()` from `scripts/validate-html.mjs`) and fix any reported errors before returning HTML.

## Curated Core (12 Layouts)

| Recipe | Valid Regions (direct `.og-area` children) | When to use |
| --- | --- | --- |
| `dashboard` | `header`, `sidebar`, `main`, `footer` | Admin or app workspace with top bar and sidebar |
| `shell` | `navigation`, `toolbar`, `main`, `status` | Full-viewport (`100dvh`) application chrome |
| `docs` | `navigation`, `main`, `sidebar` | Docs site with left nav and right outline |
| `master-detail` | `sidebar`, `main`, `toolbar` | List + editor + inspector (3rd track at 1200px) |
| `split` | `left`, `right` | Two-column comparison or feature split |
| `blog` | `main`, `left`, `right` | Long-form article (first in DOM) with side rails |
| `feed` | `header`, `navigation`, `main`, `sidebar` | Timeline/stream with channel nav and trending rail |
| `product` | `media`, `details`, `purchase` | Product showcase with specs and buy box |
| `checkout` | `main`, `sidebar`, `purchase` | Form beside summary and purchase CTA |
| `cards` | `.og-area` children (no named regions) | Auto-fit responsive card grid (`17rem` min) |
| `stack` | `.og-area` children (no named regions) | Single-column vertical rhythm stack |
| `center` | `main` | Centered `44rem` measure for forms or prose |

For all 50 recipes, read `layouts.json`.

## Customization Variables & Modifiers

- **Variables (scoped per element, `inherits: false`):** `--og-columns`, `--og-columns-md`, `--og-columns-lg`, `--og-rows`, `--og-rows-md`, `--og-rows-lg`, `--og-template`, `--og-template-md`, `--og-template-lg`, `--og-gap`, `--og-auto-flow`, `--og-min-track`, `--og-sticky-top`, `--og-ratio`.
- **1200px override caveat:** `--og-columns-lg` falls back to `--og-columns-md`. When overriding `--og-columns-md` on `holy-grail`, `master-detail`, `feed`, `bento`, `pricing`, `analytics`, `inbox`, or `ide`, also set `--og-columns-lg` or `--og-template-lg`.
- **Gap & alignment modifiers:** `.og-layout--flush`, `--tight`, `--relaxed`, `--items-start`, `--items-center`, `--items-end`, `--place-center`.
- **Container queries:** Wrap nested widgets in `.og-container` (`32rem` / `48rem`). Put it on a parent element, never on the `.og-layout` itself.
- **Area helpers:** `.og-area--start`, `--center`, `--end`, `--stretch`, `--justify-start`, `--justify-center`, `--justify-end`, `--span-2`, `--span-full`, `--row-span-2`, `--row-span-3`.

## Canonical Examples

```html
<!-- 1. Dashboard -->
<div class="og-layout og-layout--dashboard">
  <header class="og-area og-area--header">Header</header>
  <nav class="og-area og-area--sidebar" aria-label="Sidebar">Nav</nav>
  <main class="og-area og-area--main">Main</main>
  <footer class="og-area og-area--footer">Footer</footer>
</div>

<!-- 2. Checkout -->
<section class="og-layout og-layout--checkout">
  <form class="og-area og-area--main">Details</form>
  <aside class="og-area og-area--sidebar">Summary</aside>
  <div class="og-area og-area--purchase"><button type="submit">Pay</button></div>
</section>

<!-- 3. Docs -->
<div class="og-layout og-layout--docs">
  <nav class="og-area og-area--navigation" aria-label="Docs">Nav</nav>
  <main class="og-area og-area--main">Article</main>
  <aside class="og-area og-area--sidebar">On this page</aside>
</div>

<!-- 4. Nested Shell + Cards -->
<div class="og-layout og-layout--shell">
  <nav class="og-area og-area--navigation" aria-label="Workspace">Nav</nav>
  <aside class="og-area og-area--toolbar">Tools</aside>
  <main class="og-area og-area--main og-layout og-layout--cards">
    <article class="og-area">Card 1</article>
    <article class="og-area">Card 2</article>
  </main>
  <footer class="og-area og-area--status">Ready</footer>
</div>
```
