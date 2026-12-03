# Outgrid

> Semantic layout contracts for modern interfaces, powered by native CSS Grid.

Outgrid solves a problem that utility and component libraries often leave to every project: how to structure difficult, responsive page layouts without turning markup into coordinates. Recipes name their regions, preserve source order, and expose a small custom-property contract for project-specific tracks, gaps, and density.

The original 12-column utilities remain available as a compatibility and prototyping layer. The `og-*` recipes are the primary public API for editorial, commerce, dashboard, media, and application layouts.

## Local development

Outgrid requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

Create a production build with:

```sh
npm run build
```

Run the same build and contract validation used by GitHub Pages with:

```sh
npm test
```

The built showcase is written to `dist/`. Preview it locally with `npm run preview`.

## Use the framework

Outgrid's Sass entry point is `sass/main.scss`. Compile a distributable stylesheet with:

```sh
npm run build:css
```

Load `css/main.css` for the framework and keep project-specific presentation in your own stylesheet.

```html
<link rel="stylesheet" href="css/main.css" />
```

## Layout contracts

Add `.og-layout`, choose one recipe, and assign semantic children to named regions. Every recipe stacks in source order before its medium breakpoint.

```html
<section class="og-layout og-layout--split">
  <article class="og-area og-area--left">Story</article>
  <aside class="og-area og-area--right">Supporting information</aside>
</section>
```

Available compositions are:

- `.og-layout--blog`
- `.og-layout--split`
- `.og-layout--dashboard`
- `.og-layout--hero`
- `.og-layout--product`
- `.og-layout--gallery`
- `.og-layout--shell`
- `.og-layout--comparison`
- `.og-layout--master-detail`
- `.og-layout--docs`
- `.og-layout--checkout`

The detailed naming, source-order, override, compatibility, and accessibility guarantees are documented in [the layout contract](docs/layout-contract.md). Existing applications can continue using `.blog`, `.blog-content`, `.blog-aside-left`, `.blog-aside-right`, and the unnamespaced utility classes.

## Customization boundary

Layouts read a small shared contract:

| Property | Purpose | Default |
| --- | --- | --- |
| `--og-columns` | Grid tracks | `1fr` |
| `--og-rows` | Grid rows | `auto` |
| `--og-template` | Named areas | `none` |
| `--og-gap` | Row and column gap | `1rem` |
| `--og-auto-flow` | Item placement flow | `row` |
| `--og-min-track` | Auto-fit/auto-fill minimum | `15rem` or `16rem` |
| `--og-density` | Gallery flow, such as `dense` | `row` |

Composition tracks can be overridden at all sizes, at the medium breakpoint with `--og-columns-md`, or at the large breakpoint with `--og-columns-lg`.

```css
.article-layout {
  --og-gap: 2rem;
  --og-columns-md: minmax(12rem, 1fr) minmax(0, 3fr) minmax(10rem, 1fr);
}
```

## Responsive contract

Compositions stack in source order below 768px and introduce desktop tracks at 768px. Wider refinements use 1200px. This preserves the existing framework breakpoints. No meaningful content is hidden to create a layout.

The gallery uses auto-fit, so it adapts independently:

```html
<div class="og-layout og-layout--gallery">
  <img class="og-area" src="one.jpg" alt="One">
  <img class="og-area" src="two.jpg" alt="Two">
</div>
```

Layouts can be nested because every composition is also an ordinary `.og-layout` grid:

```html
<main class="og-layout og-layout--shell">
  <nav class="og-area og-area--navigation">Navigation</nav>
  <section class="og-area og-area--main og-layout og-layout--gallery">
    <article class="og-area">Card</article>
  </section>
</main>
```

## Recipe families

- **Editorial:** blog, publication, research, and comparison layouts
- **Commerce:** product, listing, and checkout journeys
- **Dashboard:** metric workspaces and master/detail tools
- **Media:** adaptive galleries, hero scenes, canvas, and 3D overlays
- **Application:** full shells, settings, documentation, and support workspaces

## Motion integrations

Outgrid is CSS-only and does not install animation or 3D libraries. GSAP, Three.js, and other libraries can target stable semantic area classes or `.og-motion-*` hooks. `.og-motion--fade`, `.og-motion--lift`, and `.og-motion--reveal` are reduced-motion safe.

```html
<article
  class="og-area og-area--main og-motion--reveal"
  data-og-motion-state="hidden"
>
  Animated by your application
</article>
```

Motion classes do not own library state. Application JavaScript should change the attribute or transform values it manages.

## Showcase

The Astro site is organized into:

- `/` - positioning and quick start
- `/layouts/` - live recipe catalog and compatibility examples
- `/contract/` - the stable layout, responsive, and customization contract
- `/components/` - legacy utility and component reference
- `/migration/` - adoption path from coordinates to semantic regions

The GitHub Pages workflow publishes the production site to [simondebbarma.github.io/outgrid](https://simondebbarma.github.io/outgrid/).

The Sass source remains browser-independent; Astro is used only to build the showcase.

For a step-by-step upgrade path, see [the migration guide](docs/migration.md).
For the public positioning and launch message, see [the release story](docs/release-story.md).

## License

[MIT](LICENSE)
