# Outgrid release story

## Positioning

Outgrid is the layout contract layer for modern interfaces.

It gives difficult page structures semantic regions, predictable responsive behavior, and a small custom-property boundary. It does not compete to own every button, utility, component, or JavaScript behavior.

## The problem

CSS Grid is expressive, but a finished grid can still be difficult to read:

- Track definitions do not explain the interface.
- Responsive coordinates become duplicated across projects.
- Visual placement can drift away from source order.
- Component libraries stop at local UI and leave the page relationship to application code.

## The promise

> "Outgrid: composable, responsive page structures for modern interfaces - native CSS Grid, semantic regions, no runtime."

Outgrid makes the intent of a structure visible in markup:

```html
<section class="og-layout og-layout--checkout">
  <form class="og-area og-area--main">Checkout details</form>
  <aside class="og-area og-area--sidebar">Order summary</aside>
  <div class="og-area og-area--purchase">Place order</div>
</section>
```

## What is different

The framework sells stable relationships:

- Semantic recipes for editorial, commerce, dashboard, media, and application layouts
- Source-order and accessibility guarantees
- Responsive behavior owned by the recipe
- Custom properties as the extension boundary
- No JavaScript runtime or component-library lock-in
- Optional utility layer without legacy 12-column bloat

The moat is the accumulated quality of those recipes and their examples, not the novelty of `display: grid`.

## Audience

Primary:

- Front-end teams building application-heavy interfaces
- Content and commerce teams with recurring page relationships
- CSS-first developers who want structure without a runtime
- Framework authors looking for a neutral layout layer

Secondary:

- Existing Outgrid utility users who want to migrate one layout at a time
- Animation and 3D integrations that need stable semantic regions

## Launch narrative

1. Lead with the checkout, dashboard, master/detail, docs, or media problem.
2. Show one copyable semantic recipe.
3. Reveal the responsive and source-order contract.
4. Show the one custom-property change that adapts it.
5. Offer a simple raw-grid replacement path on the contract page.

## Evidence

The automated contract test reports:

- Stable recipe count
- Region vocabulary count
- Generated CSS size
- Runtime dependency count
- Built route integrity
- Main-landmark and primary-heading checks

Future launch validation should add:

- Time to first successful recipe in a sample project
- Feedback from users migrating a real page
- Number of recipes reused across more than one content type
- Accessibility defects found in documented examples
- CSS and customization surface growth between releases
