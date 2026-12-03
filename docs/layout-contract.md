# Outgrid layout contract

Outgrid's primary API is a small set of semantic layout contracts. A contract defines the regions a layout understands, their mobile source order, their named desktop tracks, and the custom properties that may override the recipe.

## Public stability

### Stable core (`sass/core.scss` / `css/outgrid-core.css`)

The following are supported public APIs:

- `.og-layout`, `.og-grid`, and `.og-subgrid` (inside `@supports (grid-template-columns: subgrid)`)
- Editorial & Content: `.og-layout--blog`, `--split`, `--comparison`, `--feed`
- Commerce & Conversion: `.og-layout--product`, `--checkout`, `--pricing`
- Dashboards & Workspaces: `.og-layout--dashboard`, `--master-detail`
- Media & Showcase: `.og-layout--hero`, `--gallery`, `--bento`
- Applications & Docs: `.og-layout--shell`, `--docs`, `--holy-grail`, `--settings`
- `.og-area`, the named `.og-area--*` region classes, and `.og-area--start`, `.og-area--center`, `.og-area--end`
- The documented `--og-*` custom properties
- `.og-grid--auto-fit`, `.og-grid--auto-fill`, and `.og-grid--dense`
- `.og-motion--fade`, `.og-motion--lift`, and `.og-motion--reveal`

### Optional utilities (`sass/main.scss` / `css/outgrid.css`)

Spacing, alignment, display, typography, color, link, navbar, button, and media crop helpers remain available in `css/outgrid.css` (`sass/main.scss`). New projects that only need semantic recipes and motion hooks should use `css/outgrid-core.min.css`, which ships without the global reset or utility classes.

## Anatomy

A recipe always combines:

1. A container with `.og-layout` and exactly one `.og-layout--*` recipe.
2. Direct children with `.og-area` and a region class understood by that recipe.
3. Optional `--og-*` custom properties on a project-specific class.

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

## Source order and accessibility

Recipes never require visual source reordering for meaningful content. Put content in the order a keyboard, screen-reader, or narrow-screen user should encounter it.

Mobile templates stack those regions in that order. Desktop `grid-template-areas` changes their visual position, not the document or focus order. Outgrid does not assign roles, hide redundant content, or replace semantic HTML.

The dense grid modifier is intended for galleries and other collections whose visual reading order does not change the meaning of the content. Do not use `.og-grid--dense` for ordered processes, forms, navigation, or tasks whose sequence matters.

## Responsive behavior

The default contract is:

- Below 768px: one column or a one-dimensional auto-fit grid
- At 768px: the recipe's first named multi-track template
- At 1200px: wider columns and, where useful, an expanded three-track or asymmetric template

Use `--og-columns-md` and `--og-columns-lg` to replace recipe tracks. `--og-columns-lg` falls back to `--og-columns-md` and then `--og-columns`, so a medium-breakpoint column override stays active at wide viewports unless overridden at 1200px. Use `--og-template-md`, `--og-template-lg`, or `--og-rows-md` only when the project intentionally replaces the documented template or row tracks.

Container queries are an application concern today. A parent with constrained width may override the recipe with regular CSS when viewport breakpoints do not describe the available space accurately.

## Custom-property boundary

| Property | Purpose | Default |
| --- | --- | --- |
| `--og-columns` | Base grid tracks | `1fr` |
| `--og-columns-md` | Tracks at the 768px breakpoint | Recipe-specific |
| `--og-columns-lg` | Tracks at the 1200px breakpoint | `--og-columns-md`, `--og-columns`, or recipe-specific |
| `--og-rows` | Base rows | `auto` |
| `--og-rows-md` | Medium-breakpoint rows | `--og-rows` or `auto` |
| `--og-template` | Base named areas | `none` |
| `--og-template-md` | Medium-breakpoint named areas | Recipe-specific |
| `--og-template-lg` | Wide-breakpoint named areas (`holy-grail`, `bento`, `pricing`, `feed`, `settings`, `master-detail`) | Recipe-specific |
| `--og-gap` | Row and column gap | `1rem` |
| `--og-auto-flow` | Automatic item placement | `row` |
| `--og-min-track` | Minimum gallery or auto-grid track | `15rem` or `16rem` |
| `--og-density` | Gallery flow, such as `dense` | `row` |
| `--og-motion-duration` | Motion transition duration | `250ms` |
| `--og-motion-easing` | Motion timing function | `ease` |
| `--og-motion-distance` | Lift/reveal distance | Hook-specific |

Project code should set custom properties on a local class. Avoid recreating a recipe with repeated `grid-template-*` overrides when the public custom properties express the change.

## Region vocabulary

Outgrid intentionally reuses a bounded vocabulary:

- `left`, `right`: balanced or supporting content
- `main`, `content`: primary reading or application surface
- `media`, `details`, `purchase`: commerce and media journeys
- `header`, `sidebar`, `footer`: dashboard and page-frame structures
- `navigation`, `toolbar`, `status`: application and documentation structures
- `overlay`: optional scene caption or control surface

Regions are grid hooks, not ARIA roles. Authors remain responsible for `<main>`, `<nav>`, `<aside>`, headings, labels, and interactive behavior.

## Nesting

Every recipe is also an ordinary `.og-layout`, so recipes may nest:

```html
<main class="og-layout og-layout--shell">
  <nav class="og-area og-area--navigation">...</nav>
  <section class="og-area og-area--main og-layout og-layout--master-detail">
    <div class="og-area og-area--sidebar">Items</div>
    <article class="og-area og-area--main">Selection</article>
    <aside class="og-area og-area--toolbar">Details</aside>
  </section>
</main>
```

Keep nesting shallow enough that the document structure remains understandable without the CSS.

## Motion and integrations

Outgrid is CSS-only. Motion classes do not own library state:

```html
<article
  class="og-area og-area--main og-motion--reveal"
  data-og-motion-state="hidden"
>
  Project-controlled content
</article>
```

Application code may target `.og-*` classes or `data-og-motion-state` (`hidden` sets `opacity: 0` on `.og-motion--fade` and `.og-motion--reveal`), while Three.js and canvas libraries may fill a `.og-area--media` region. Respect `prefers-reduced-motion`, and keep meaningful content present when JavaScript does not initialize.
