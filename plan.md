# Composable Areas Foundation Plan

## Goal

Create a composable layout foundation for Outgrid that combines reusable CSS Grid primitives with named layout templates. The system should support blog layouts, commerce components, page sections, dashboards, image galleries, animation hooks, and canvas or Three.js scenes without coupling patterns to a single application.

## Architecture

1. Preserve the existing utility and grid API while adding a clear `og-*` namespace for the new foundation.
2. Use CSS custom properties for layout defaults, responsive tracks, gaps, and density.
3. Separate generic primitives from named compositions.
4. Keep JavaScript independent of the CSS implementation.
5. Generate browser CSS from Sass and keep the source structure modular.

## Naming Convention

- `.og-layout`, `.og-grid`, and `.og-grid-*` provide generic grid containers.
- `.og-subgrid` opts supported elements into their parent's tracks.
- `.og-area` and `.og-area--*` identify named regions.
- `.og-layout--*` selects a named composition.
- `.og-motion-*` exposes library-neutral animation hooks.

Existing `.container-*`, `.area-*`, `.nav-*`, spacing, and alignment utilities remain valid. New classes do not redefine those utilities.

## Custom-property Contract

Every layout reads `--og-columns`, `--og-rows`, `--og-template`, `--og-auto-flow`, `--og-gap`, and `--og-density`. Responsive composition overrides can use `--og-*-md` and `--og-*-lg` values. The default breakpoints remain 768px and 1200px.

```html
<section class="og-layout og-layout--split">
  <article class="og-area og-area--left">Left</article>
  <article class="og-area og-area--right">Right</article>
</section>
```

```css
.custom-split {
  --og-gap: 2rem;
  --og-columns-md: minmax(0, 2fr) minmax(0, 1fr);
}
```

## Initial Templates

The initial compositions are:

1. Blog with content and optional sidebars.
2. Equal or weighted split.
3. Dashboard with header, sidebar, main, and footer.
4. Hero with content, media, and overlay.
5. Product with media, details, and purchase.
6. Responsive gallery with optional dense placement.
7. Application shell with navigation, toolbar, main, and status regions.

## Responsive Strategy

Compositions collapse to one column on narrow screens, preserve 768px and 1200px breakpoints, expose custom-property overrides, and retain all meaningful content in the DOM. Optional container-query support may be added later without changing the viewport API.

## Sass Structure

- `sass/_areas.scss`: base layout and area primitives.
- `sass/layouts/_compositions.scss`: named compositions.
- `sass/_motion.scss`: reduced-motion-safe hooks.
- `sass/layouts/_blog.scss`: compatibility aliases for the legacy blog API.

## Demo and Documentation

The README documents naming, compatibility, custom properties, nesting, and blog, commerce, dashboard, GSAP, and Three.js use. The demo exercises blog, split, dashboard, product, gallery, and canvas-overlay layouts. Demo-only styling remains outside framework Sass.

## Validation

Compile Sass with Gulp, lint generated CSS, inspect custom-property and media-query output, and verify semantic keyboard order at 320px, 768px, 1024px, and 1200px.

## Decisions

- Preserve unnamespaced classes for compatibility.
- Use namespaced `og-*` classes for all new utilities and compositions.
- Keep responsive behavior in Sass with viewport breakpoints initially.
- Keep Outgrid CSS-only; JavaScript libraries opt into stable classes and attributes.
