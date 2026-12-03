# Outgrid

> A 12-column CSS framework and composable layout system built on CSS Grid.

Outgrid combines its original utility API with a namespaced, composable layout foundation for blogs, product experiences, dashboards, galleries, application shells, and media scenes. The Astro showcase renders every utility family and layout recipe.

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

## Composable areas

Add `.og-layout` to a container, choose one `.og-layout--*` composition, and assign semantic children to `.og-area--*` regions.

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

The existing `.container-*`, `.area-*`, `.nav-*`, spacing, display, and alignment utilities remain supported. Existing applications can keep using `.blog`, `.blog-content`, `.blog-aside-left`, and `.blog-aside-right`.

## Custom properties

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

## Responsive behavior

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

## Common compositions

- **Blog:** use `--main`, `--left`, and `--right` areas. Keep the primary article first in the DOM.
- **Commerce:** use `--media`, `--details`, and `--purchase` for responsive product cards or pages.
- **Dashboard:** use `--header`, `--sidebar`, `--main`, and `--footer`.
- **Hero and canvas:** use `--main`, `--media`, and `--overlay`. A `<canvas>` can fill `.og-area--media` while separate HTML remains accessible.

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

- `/` — overview and quick start
- `/components/` — every component and utility family
- `/layouts/` — every named composition and compatibility alias

The GitHub Pages workflow publishes the production site to [simondebbarma.github.io/outgrid](https://simondebbarma.github.io/outgrid/).

The Sass source remains browser-independent; Astro is used only to build the showcase.

## License

[MIT](LICENSE)
