# Composable Areas Foundation Plan

## Goal

Create a composable layout foundation for Outgrid that combines reusable CSS Grid primitives with named layout templates. The system should support blog layouts, commerce components, page sections, dashboards, image galleries, animation hooks, and canvas or Three.js scenes without coupling patterns to a single application.

## Architecture

1. Preserve the existing utility and grid API while adding a clear `og-*` namespace for the new foundation.
2. Use CSS custom properties for layout defaults, responsive tracks, gaps, and density.
3. Separate generic primitives from named compositions:
   - Primitives define grids, areas, alignment, tracks, gaps, and responsive behavior.
   - Compositions combine primitives into recognizable templates such as blogs, splits, dashboards, heroes, products, and galleries.
4. Keep JavaScript independent of the CSS implementation. Animation libraries can target stable area classes or attributes.
5. Generate browser CSS from Sass and keep the source structure modular.

## Naming Convention

Use classes in the following groups:

- `.og-grid`, `.og-grid-*`, and `.og-subgrid` for generic grid containers.
- `.og-area`, `.og-area--left`, `.og-area--right`, `.og-area--main`, and `.og-area--overlay` for named regions.
- `.og-layout--blog`, `.og-layout--split`, `.og-layout--dashboard`, `.og-layout--hero`, and `.og-layout--gallery` for named compositions.
- `.og-sm:*`, `.og-md:*`, and `.og-lg:*` or modifier classes for responsive behavior, depending on final naming conventions.
- `.og-motion-*` for optional animation-library hooks; actual GSAP or Three.js behavior remains in JavaScript.

Existing `.container-*`, `.area-*`, `.nav-*`, spacing, and alignment utilities should remain valid. New classes should not redefine or overwrite those utilities.

## Grid and Area API

Provide a base layout primitive:

```scss
.og-layout {
  display: grid;
  grid-template-columns: var(--og-columns, 1fr);
  grid-template-areas: var(--og-template);
  grid-auto-flow: var(--og-auto-flow, row);
  gap: var(--og-gap, 1rem);
}

.og-layout--blog {
  --og-template:
    "content"
    "left"
    "right";

  @media (min-width: 768px) {
    --og-columns: minmax(12rem, 1fr) minmax(0, 3fr) minmax(12rem, 1fr);
    --og-template: "left content right";
  }
}

.og-area--left { grid-area: left; }
.og-area--content { grid-area: content; }
.og-area--right { grid-area: right; }
```

The API should allow callers to:

- Assign children to semantic areas.
- Override templates with CSS custom properties.
- Change tracks and gaps without custom CSS where possible.
- Swap template variants by changing one layout modifier class.
- Compose nested layouts for cards, sections, and application shells.

## Initial Templates

Build and document an initial set:

1. Blog: content with optional left and right sidebars.
2. Split: equal or weighted two-column content.
3. Dashboard: header, sidebar, main content, and footer.
4. Hero: content, media, and optional overlay areas.
5. Product: media, details, and purchase areas.
6. Gallery: responsive auto-fit or dense image-grid behavior.
7. Application shell: navigation, toolbar, main content, and status regions.

Templates should be variants, not monoliths. Shared behavior belongs in `.og-layout` and shared primitives.

## Responsive Strategy

- Preserve the existing 768px medium and 1200px large breakpoints as the initial convention.
- Collapse multi-area compositions into one column on narrow screens.
- Use container queries for reusable components when browser support and targets permit.
- Allow each layout to expose custom-property overrides at each breakpoint.
- Avoid hiding meaningful content solely because a desktop sidebar is unavailable.

## Sass Structure

Add focused modules alongside the existing Sass source:

- `sass/_areas.scss` for base area and layout primitives.
- `sass/layouts/_compositions.scss` for named layout templates.
- `sass/_motion.scss` for optional library-neutral animation hooks.
- `sass/_container.scss` for container and sizing primitives if container queries are added.

Import the new modules in `sass/main.scss`. Keep mixins for authoring repeated layout structures and output utility combinations only when they provide practical value.

## Documentation and Demo

Update the README with:

- Naming rules and compatibility guarantees.
- A small HTML example for `.og-layout` and `.og-area`.
- CSS custom-property examples.
- Responsive and nested-layout examples.
- Guidance for blog, commerce, dashboard, GSAP, and Three.js use cases.

Add demo markup and styles for at least:

- Blog
- Split page section
- Dashboard
- Product card
- Responsive gallery
- Three.js-style canvas and overlay

Keep demo-specific styling separate from framework utilities.

## Testing and Validation

Since the repository has no meaningful automated test suite yet:

1. Run Sass compilation through Gulp.
2. Run Stylelint using the existing configuration.
3. Inspect the generated CSS for valid grid, media-query, and custom-property output.
4. Verify desktop and mobile behavior in the browser demo.
5. Check keyboard order and semantic markup; CSS placement must not obscure DOM reading order.
6. Check at least 320px, 768px, 1024px, and 1200px viewport widths.
7. If dependencies are added, check them with the GitHub advisory database first.

## Implementation Steps

1. Define the namespace, naming conventions, breakpoints, and custom-property contract.
2. Implement base `.og-layout` and `.og-area` primitives.
3. Add the blog composition and migrate its behavior away from the fragile existing blog module.
4. Add split, dashboard, hero, product, and gallery compositions.
5. Add reduced-motion-safe optional hooks for GSAP and Three.js consumers.
6. Extend the demo page with composition examples.
7. Document usage and compatibility.
8. Compile CSS and validate responsive output.
9. Review the API for excessive utility output and remove unnecessary combinations.

## Open Decisions

- Preserve unnamespaced classes indefinitely or deprecate them in a future major release.
- Use `og-*` utility prefixes and unprefixed template modifiers.
- Support named breakpoints through Sass, custom properties, or both.
- Add container queries immediately or begin with viewport breakpoints.
- Add JavaScript helpers or keep Outgrid CSS-only.
