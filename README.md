# Outgrid

> Responsive CSS Grid page layouts with semantic sections.

Outgrid provides ready-made CSS Grid layouts for editorial pages, commerce flows, dashboards, media showcases, and applications. Mark sections as `main`, `sidebar`, or `purchase`, then adjust local spacing and column proportions with CSS variables.

Use an `og-layout--*` recipe as the starting point for a complete, responsive page, or pair it with the optional utility layer in `outgrid.css`.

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

Outgrid is a CSS and Sass framework. There is currently no npm package or JavaScript runtime.

Outgrid's Sass entry points are `sass/core.scss` (recommended: semantic layouts and motion hooks without a global reset) and `sass/main.scss` (full stylesheet including utilities). Compile the distributable stylesheets with:

```sh
npm run build:css
```

This writes `css/outgrid-core.css`, `css/outgrid-core.min.css`, `css/outgrid.css`, and `css/outgrid.min.css`. Copy the file you want into your project's public stylesheet directory, then keep project-specific presentation in a separate stylesheet.

```html
<link rel="stylesheet" href="/styles/outgrid-core.min.css" />
```

## Page layouts (16 recipes in 5 categories)

Add `.og-layout`, choose one recipe, and assign semantic children to named regions. Every recipe stacks in source order below `768px`, enters its multi-track template at `768px`, and refines wide tracks or three-column templates at `1200px`.

```html
<section class="og-layout og-layout--split">
  <article class="og-area og-area--left">Story</article>
  <aside class="og-area og-area--right">Supporting information</aside>
</section>
```

- **Editorial & Content:** `.og-layout--blog`, `.og-layout--split`, `.og-layout--comparison`, `.og-layout--feed`
- **Commerce & Conversion:** `.og-layout--product`, `.og-layout--checkout`, `.og-layout--pricing`
- **Dashboards & Workspaces:** `.og-layout--dashboard`, `.og-layout--master-detail`
- **Media & Showcase:** `.og-layout--hero`, `.og-layout--gallery`, `.og-layout--bento`
- **Applications & Documentation:** `.og-layout--shell`, `.og-layout--docs`, `.og-layout--holy-grail`, `.og-layout--settings`

The detailed naming, source-order, override, and accessibility guarantees are documented in [How Outgrid layouts work](docs/layout-contract.md).

## Customize with CSS variables

Layouts read a small shared contract:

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
| `--og-min-track` | Auto-fit/auto-fill minimum | `15rem` or `16rem` |
| `--og-density` | Gallery flow, such as `dense` | `row` |

Override tracks at all sizes with `--og-columns`, from the 768px breakpoint with `--og-columns-md`, or from 1200px with `--og-columns-lg`.

```css
.article-layout {
  --og-gap: 2rem;
  --og-columns-md: minmax(12rem, 1fr) minmax(0, 3fr) minmax(10rem, 1fr);
}
```

## Responsive behavior

Compositions stack in source order below 768px and introduce desktop tracks at 768px. Wider refinements use 1200px. No meaningful content is hidden to create a layout.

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

The Astro site is built with Outgrid itself and organized into:

- `/` - positioning and quick start
- `/layouts/` - interactive viewport lab and live catalog of all 16 categorized recipes
- `/contract/` - how layouts, breakpoints, CSS variables, and raw-grid replacement work
- `/components/` - live interactive showcase of every utility and API option

The GitHub Pages workflow publishes the production site to [simondebbarma.github.io/outgrid](https://simondebbarma.github.io/outgrid/).

The Sass source remains browser-independent; Astro is used only to build the showcase. For the public positioning and launch message, see [the release story](docs/release-story.md).

## License

[MIT](LICENSE)
