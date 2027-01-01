# Outgrid layout contract

Outgrid's primary API is a small set of semantic layout contracts. A contract defines the regions a layout understands, their mobile source order, their named desktop tracks, and the custom properties that may override the recipe.

## Public stability

### Stable core (`sass/core.scss` / `css/outgrid-core.css`)

The following are supported public APIs:

- `.og-layout`, `.og-container` (opt-in `container-type: inline-size`; also aliased as `.og-layout--container`), `.og-grid`, `.og-contents`, and `.og-subgrid`, `.og-subgrid-rows`, `.og-subgrid-cols` (inside `@supports (grid-template-columns: subgrid)`)
- **5 structural primitives:** `.og-frame`, `.og-sticky`, `.og-scroll`, `.og-ratio` (`--16x9`, `--4x3`, `--1x1`), `.og-cluster`
- **Editorial & Content (9):** `.og-layout--blog`, `--split`, `--comparison`, `--feed`, `--changelog`, `--magazine`, `--newsletter`, `--glossary`, `--case-study`
- **Commerce & Conversion (8):** `.og-layout--product`, `--checkout`, `--pricing`, `--catalog`, `--cart`, `--order-status`, `--upsell`, `--storefront`
- **Dashboards & Workspaces (8):** `.og-layout--dashboard`, `--master-detail`, `--analytics`, `--kanban`, `--monitor`, `--calendar`, `--table-view`, `--overview`
- **Media & Showcase (8):** `.og-layout--hero`, `--gallery`, `--bento`, `--video`, `--profile`, `--portfolio`, `--audio`, `--lightbox`
- **Applications & Docs (9):** `.og-layout--shell`, `--docs`, `--holy-grail`, `--settings`, `--auth`, `--inbox`, `--wizard`, `--ide`, `--chat`
- **Structural & Composition (8):** `.og-layout--bar`, `--band`, `--cards`, `--stack`, `--center`, `--footer`, `--sidebar-right`, `--mosaic`
- `.og-grid--auto-fit`, `.og-grid--auto-fill`, `.og-grid--dense`, `.og-grid--cols-2/3/4`, `.og-grid--fixed-2/3/4`
- `.og-layout--flush`, `--tight`, `--relaxed`, `--items-start`, `--items-center`, `--items-end`, `--place-center`
- `.og-area`, the named `.og-area--*` region classes, `.og-area--start/--center/--end/--stretch`, `.og-area--justify-start/--justify-center/--justify-end`, and `.og-area--span-2/--span-full/--row-span-2/--row-span-3`
- The documented `--og-*` custom properties

### Optional utilities (`sass/main.scss` / `css/outgrid.css`)

Spacing, alignment, display/flex, typography, color, link, navbar, button, overflow, and media crop helpers live in `css/outgrid.css` (`sass/main.scss`). New projects that only need semantic layouts and grid helpers should use `css/outgrid-core.min.css`, which ships without the global reset or utility classes.

## Anatomy

A recipe always combines:

1. A container with `.og-layout` and exactly one `.og-layout--*` recipe.
2. Direct children with `.og-area` and a region class understood by that recipe.
3. Optional `--og-*` custom properties on a project-specific class.

Core rules live in `@layer outgrid`, so normal unlayered project CSS takes precedence regardless of specificity or source order. The legacy full bundle remains unlayered. Normal declarations in other layers follow the project's layer order; `!important` reverses layer precedence.

```html
<main class="og-layout og-layout--docs documentation">
  <nav class="og-area og-area--navigation">Sections</nav>
  <article class="og-area og-area--main">Document</article>
  <aside class="og-area og-area--sidebar">On this page</aside>
</main>

<style>
  .documentation {
    --og-columns-lg: 12rem minmax(0, 52rem) 14rem;
  }
</style>
```

For framework-inserted wrappers, an ordinary non-semantic wrapper may use `.og-contents` so its children become grid items:

```html
<section class="og-layout og-layout--split">
  <div class="og-contents"><article class="og-area og-area--left">Left</article></div>
  <aside class="og-area og-area--right">Right</aside>
</section>
```

`display: contents` removes the wrapper's box, not the element. Older browsers and screen-reader combinations can lose accessibility semantics; avoid it on landmarks or interactive elements such as `<nav>`, `<button>`, or `<table>`, and test with your supported assistive technology. Without support, use direct children instead.

Use `.og-subgrid-rows` or `.og-subgrid-cols` on a grid item to inherit its parent's row or column tracks, respectively. They span three rows or two columns by default; set `--og-subgrid-span` on the item to change the span. These helpers apply only where subgrid is supported; provide a suitable fallback for older browsers. The existing `.og-subgrid` still inherits both axes.

## Source order and accessibility

Keep DOM order aligned with visual reading and focus order (`<header>` → `<nav>` → `<main>`) and provide a visually hidden "Skip to content" link—matching the Outgrid documentation site itself. Outgrid does not ship a skip-link utility, so authors supply their own visually hidden styling.

While CSS Grid `grid-template-areas` *can* reposition regions visually across breakpoints, avoid reordering interactive navigation, buttons, or form controls out of visual sequence so sighted keyboard focus stays predictable (WCAG 2.4.3). Mobile layouts stack regions cleanly in source order, and Outgrid never injects ARIA roles or hides meaningful content.

The dense grid modifier is intended for galleries and other collections whose visual reading order does not change the meaning of the content. Do not use `.og-grid--dense` for ordered processes, forms, navigation, or tasks whose sequence matters.

### Recipes that reorder visually

DOM order follows each recipe's mobile stack order. Four recipes intentionally reorder regions visually at wider breakpoints to keep primary content first on narrow screens or highlight a featured tier:

| Recipe | DOM (= mobile) order | What moves | Breakpoint |
| --- | --- | --- | --- |
| `blog` | `main`, `left`, `right` | `main` moves after `left` (content first on mobile) | `md`, `lg` |
| `upsell` | `main`, `media`, `purchase` | `main` moves after `media` | `md`, `lg` |
| `pricing` | `header`, `left`, `main`, `right`, `footer` | `main` (featured plan) moves before `left` | `md` only |
| `inbox` | `navigation`, `toolbar`, `sidebar`, `main` | `sidebar` moves before `toolbar` | `lg` only |

For these four recipes, keyboard focus order differs from visual reading order at those breakpoints. Authors who need strict DOM-to-visual order at every width should pick a different recipe or override `--og-template`, `--og-template-md`, or `--og-template-lg`.

## Responsive behavior

The default contract is:

- Below 768px: one column or a one-dimensional auto-fit grid
- At 768px: the recipe's first named template
- At 1200px: wider columns and, where useful, an expanded three-track or asymmetric template

Use `--og-columns-md` and `--og-columns-lg` to replace recipe tracks. `--og-columns-lg` falls back to `--og-columns-md` and then `--og-columns`, so a medium-breakpoint column override stays active at wide viewports unless overridden at 1200px. When overriding `--og-columns-md` on a recipe whose 1200px template changes column count (`holy-grail`, `master-detail`, `feed`, `bento`, `pricing`, `analytics`, `inbox`, `ide`), also supply `--og-columns-lg` or `--og-template-lg` so track counts stay aligned. Use `--og-template-md`, `--og-template-lg`, `--og-rows-md`, or `--og-rows-lg` only when the project intentionally replaces the documented template or row tracks.

For a container-based breakpoint model, wrap any layout in `.og-container` (also aliased as `.og-layout--container`). The wrapper must be a parent element: on the `.og-layout` itself it has no effect, and `outgrid-validate` reports it as `container-on-layout`. Recipes then respond to available container width at `32rem` and `48rem` (512px and 768px at a 16px root font size), useful for page shells as well as cards and sidebars. Viewport `@media` rules remain the default and the fallback where container queries are unsupported. The thresholds are fixed in the compiled CSS.

## Custom-property boundary

All public `--og-*` properties below are registered with `@property` (`inherits: false`), preventing parent layout overrides from leaking into nested `.og-layout` containers.

| Property | Purpose | Default |
| --- | --- | --- |
| `--og-columns` | Base grid tracks | `1fr` |
| `--og-columns-md` | Tracks at the 768px breakpoint | Recipe-specific |
| `--og-columns-lg` | Tracks at the 1200px breakpoint | `--og-columns-md`, `--og-columns`, or recipe-specific |
| `--og-rows` | Base rows | `auto` |
| `--og-rows-md` | Medium-breakpoint rows | `--og-rows` or `auto` |
| `--og-rows-lg` | Wide-breakpoint rows | `--og-rows-md`, `--og-rows`, or `auto` |
| `--og-template` | Base named areas | `none` |
| `--og-template-md` | Medium-breakpoint named areas | Recipe-specific |
| `--og-template-lg` | Wide-breakpoint named areas (`holy-grail`, `bento`, `pricing`, `feed`, `settings`, `master-detail`, `analytics`, `inbox`, `ide`) | Recipe-specific |
| `--og-gap` | Row and column gap | `1rem` |
| `--og-auto-flow` | Automatic item placement flow (`dense` on `mosaic`) | `row` |
| `--og-min-track` | Minimum gallery, card, or auto-grid track | `12rem`, `15rem`, `16rem`, or `17rem` |
| `--og-sticky-top` | Top offset for `.og-sticky` | `1rem` |
| `--og-ratio` | Custom aspect ratio for `.og-ratio` | `16 / 9` |
| `--og-subgrid-span` | Rows or columns spanned by the axis subgrid helper (inherits normally) | `3` rows / `2` columns |

Project code should set custom properties on a local class. Because they don't inherit, a value set on `:root` or `body` does not reach `.og-layout`, `.og-sticky`, or `.og-ratio`; set it on the element itself, for example `.og-sticky { --og-sticky-top: 4rem; }` for a fixed header.

`.og-scroll` makes a region scroll but doesn't make it focusable. Add `tabindex="0"` and an accessible name (such as `aria-label`) when keyboard users need to scroll it and it holds no focusable content.

Avoid recreating a recipe with repeated `grid-template-*` overrides when the public custom properties express the change.

## Region vocabulary

Outgrid intentionally reuses a bounded vocabulary:

- `left`, `right`: balanced or supporting content
- `main`, `content`: primary reading or application surface
- `media`, `details`, `purchase`: commerce and media journeys
- `header`, `sidebar`, `footer`: dashboard and page-frame structures
- `navigation`, `toolbar`, `status`: application and documentation structures
- `overlay`: optional scene caption or control surface

Regions are grid hooks, not ARIA roles. Authors remain responsible for `<main>`, `<nav>`, `<aside>`, headings, labels, and interactive behavior.

Region names are positional hooks defined per recipe, and the same name can play different roles in different recipes (for example, `toolbar` is a left column in `shell` and `calendar`, a row in `analytics`, and the right column or bottom row in `master-detail`). `left` and `right` follow the writing direction: in RTL documents the first column renders on the right.

## Nesting

Every recipe is also an ordinary `.og-layout`, so recipes may nest:

```html
<main class="og-layout og-layout--shell">
  <nav class="og-area og-area--navigation">...</nav>
  <aside class="og-area og-area--toolbar">Tools</aside>
  <section class="og-area og-area--main og-layout og-layout--master-detail">
    <div class="og-area og-area--sidebar">Items</div>
    <article class="og-area og-area--main">Selection</article>
    <aside class="og-area og-area--toolbar">Details</aside>
  </section>
</main>
```

Keep nesting shallow enough that the document structure remains understandable without the CSS.
