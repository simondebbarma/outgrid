# Migrating to Outgrid layout contracts

Use semantic recipes when a utility grid has stopped describing independent coordinates and now represents a recognizable interface.

## Choose the smallest migration

| Current structure | Recommended Outgrid recipe |
| --- | --- |
| Article plus related rails | `.og-layout--blog` |
| Balanced story and visual | `.og-layout--split` |
| Header, navigation, metrics, status | `.og-layout--dashboard` |
| Copy beside a canvas, video, or scene | `.og-layout--hero` |
| Product image, details, and purchase action | `.og-layout--product` |
| Responsive cards or imagery | `.og-layout--gallery` |
| Full application frame | `.og-layout--shell` |
| Side-by-side evaluation | `.og-layout--comparison` |
| List, selection, and inspector | `.og-layout--master-detail` |
| Navigation, article, and outline | `.og-layout--docs` |
| Checkout content, summary, and action | `.og-layout--checkout` |

## Coordinate grid to named regions

Before:

```html
<section class="d-grid container-2-2 gg-3">
  <article class="col-1-2">Article</article>
  <aside class="col-2-3">Related</aside>
</section>
```

After:

```html
<section class="og-layout og-layout--blog">
  <article class="og-area og-area--main">Article</article>
  <aside class="og-area og-area--right">Related</aside>
</section>
```

The semantic version makes the document intent visible and removes the need to keep desktop coordinates synchronized across breakpoints.

## Legacy classes

Existing `.blog`, `.blog-content`, `.blog-aside-left`, and `.blog-aside-right` classes continue to work. Migrate them incrementally:

1. Replace `.blog` with `.og-layout og-layout--blog`.
2. Replace `.blog-content` with `.og-area og-area--main`.
3. Replace the aside aliases with `.og-area--left` and `.og-area--right`.
4. Remove coordinate utilities after the new recipe matches the intended responsive behavior.

## Move overrides to custom properties

Before:

```css
.catalog {
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
```

After:

```css
.catalog {
  --og-columns: repeat(3, minmax(0, 1fr));
  --og-gap: 0.75rem;
}
```

Prefer responsive custom properties such as `--og-columns-md` and `--og-columns-lg`. Direct recipe overrides remain valid, but should be reserved for behavior the public contract cannot express.

## Verify the migration

Check each migrated layout at narrow, medium, wide, and constrained widths:

- Content follows a useful source and keyboard order.
- No content is hidden only to make the grid work.
- The dominant action remains available without hover.
- Long labels and translated text can wrap.
- Dense placement is not used for ordered or interactive content.
- Reduced-motion users do not receive required movement.
