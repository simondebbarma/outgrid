export type CategoryId =
  | 'editorial'
  | 'commerce'
  | 'dashboards'
  | 'media'
  | 'applications'
  | 'structural';

export interface RegionListItem {
  label: string;
  meta?: string;
  active?: boolean;
}

export interface RegionKvItem {
  label: string;
  value: string;
}

export interface RegionMiniCard {
  title: string;
  meta?: string;
  tone?: 'paper' | 'panel' | 'acid' | 'coral' | 'blue';
}

export interface RegionField {
  label: string;
  value: string;
}

export interface RegionTableData {
  headers: string[];
  rows: string[][];
}

export interface RegionBlock {
  areaClass: string;
  label: string;
  heading?: string;
  text: string;
  tone?: 'paper' | 'panel' | 'acid' | 'coral' | 'blue' | 'ink';
  pills?: { label: string; active?: boolean }[];
  list?: RegionListItem[];
  kv?: RegionKvItem[];
  cards?: RegionMiniCard[];
  bars?: number[];
  mediaKind?: 'video' | 'album' | 'artwork';
  fields?: RegionField[];
  codeLines?: string[];
  table?: RegionTableData;
  cta?: string;
}

export interface NewRecipeSpec {
  id: string;
  number: string;
  category: CategoryId;
  categoryLabel: string;
  title: string;
  description: string;
  regions: string;
  mobileSummary: string;
  mediumSummary: string;
  wideSummary: string;
  frameClass?: string;
  previewRegions: RegionBlock[];
  code: string;
  labStyle?: string;
}

export const categoryMeta: { id: CategoryId; label: string; count: number; anchor: string }[] = [
  { id: 'editorial', label: 'Editorial', count: 9, anchor: 'cat-editorial' },
  { id: 'commerce', label: 'Commerce', count: 8, anchor: 'cat-commerce' },
  { id: 'dashboards', label: 'Dashboards', count: 8, anchor: 'cat-dashboard' },
  { id: 'media', label: 'Media', count: 8, anchor: 'cat-media' },
  { id: 'applications', label: 'Applications', count: 9, anchor: 'cat-application' },
  { id: 'structural', label: 'Structural', count: 8, anchor: 'cat-structural' },
];

export const newRecipes: NewRecipeSpec[] = [
  // Editorial (5 new)
  {
    id: 'changelog',
    number: '05',
    category: 'editorial',
    categoryLabel: 'Editorial',
    title: 'Changelog',
    description:
      'Narrow date and version rail (.og-area--left, 10rem–14rem) beside wide release notes (.og-area--main).',
    regions: 'left, main',
    mobileSummary: 'left → main',
    mediumSummary: 'left (10–12rem) | main',
    wideSummary: 'left (12–14rem) | main (48rem)',
    previewRegions: [
      {
        areaClass: 'og-area--left',
        label: '.og-area--left',
        heading: 'v2.4.0',
        text: 'Dec 2026 release rail',
        tone: 'acid',
        pills: [
          { label: 'v2.4.0', active: true },
          { label: 'v2.3.1' },
          { label: 'v2.2.0' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Single global breakpoint engine',
        text: 'Refactored all 50 recipes onto scoped @property tokens and added 5 structural primitives.',
        tone: 'panel',
        list: [
          { label: '+ 50 semantic layout recipes', meta: '2.7 KB gz', active: true },
          { label: '+ .og-frame, .og-sticky, .og-scroll, .og-ratio, .og-cluster', meta: 'Primitives' },
        ],
      },
    ],
    code: `<article class="og-layout og-layout--changelog">
  <aside class="og-area og-area--left">v2.4.0 · Dec 2026</aside>
  <section class="og-area og-area--main">Release notes and migration details</section>
</article>`,
  },
  {
    id: 'magazine',
    number: '06',
    category: 'editorial',
    categoryLabel: 'Editorial',
    title: 'Magazine',
    description:
      'Full-width masthead above a lead story and sidebar, followed by a balanced two-column secondary spread.',
    regions: 'header, main, sidebar, left, right',
    mobileSummary: 'header → main → sidebar → left → right',
    mediumSummary: 'header / main sidebar / left right',
    wideSummary: 'Widened lead story + sidebar',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'ISSUE 14 · SYSTEMS & CRAFT · AUTUMN EDITION',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Lead Feature',
        text: 'Named tracks decouple semantic HTML order from responsive page geometry across mobile and wide monitors.',
        tone: 'panel',
        pills: [{ label: 'Cover Story', active: true }, { label: '8 min read' }],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Dispatches & field notes',
        tone: 'acid',
        list: [
          { label: 'Zero-reset CSS layers', meta: '01' },
          { label: 'Subgrid card alignment', meta: '02' },
          { label: 'Container widgets', meta: '03' },
        ],
      },
      {
        areaClass: 'og-area--left',
        label: '.og-area--left',
        heading: 'Column A',
        text: 'Grid anatomy and predictable 14-region roles.',
        tone: 'paper',
      },
      {
        areaClass: 'og-area--right',
        label: '.og-area--right',
        heading: 'Column B',
        text: 'Balanced secondary editorial spread beneath the lead.',
        tone: 'coral',
      },
    ],
    code: `<section class="og-layout og-layout--magazine">
  <header class="og-area og-area--header">Masthead</header>
  <article class="og-area og-area--main">Lead feature</article>
  <aside class="og-area og-area--sidebar">Briefs</aside>
  <article class="og-area og-area--left">Secondary A</article>
  <article class="og-area og-area--right">Secondary B</article>
</section>`,
  },
  {
    id: 'newsletter',
    number: '07',
    category: 'editorial',
    categoryLabel: 'Editorial',
    title: 'Newsletter',
    description:
      'Centered 42rem reading measure flanked by fluid outer gutters from 768px up, with distinct header and footer.',
    regions: 'header, main, footer',
    mobileSummary: 'header → main → footer',
    mediumSummary: '. header . / . main . / . footer . (42rem)',
    wideSummary: 'Centered 42rem measure',
    frameClass: 'demo-frame--gutters',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Dispatch #48 · Weekly Systems Note (centered 42rem track)',
        tone: 'acid',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Readable 42rem measure',
        text: 'Outer 1fr hatched gutters absorb wide screen space while header, body, and footer stay cleanly aligned.',
        tone: 'panel',
        list: [{ label: '01 · Why grid contracts age well', meta: 'Essay' }],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Preferences · Unsubscribe · Web archive',
        tone: 'ink',
      },
    ],
    code: `<main class="og-layout og-layout--newsletter">
  <header class="og-area og-area--header">Issue #48</header>
  <article class="og-area og-area--main">Centered 42rem body</article>
  <footer class="og-area og-area--footer">Preferences &amp; archive</footer>
</main>`,
  },
  {
    id: 'glossary',
    number: '08',
    category: 'editorial',
    categoryLabel: 'Editorial',
    title: 'Glossary',
    description:
      'Compact A–Z index rail (12rem–14rem) paired beside a scrollable or anchored definition list.',
    regions: 'navigation, main',
    mobileSummary: 'navigation → main',
    mediumSummary: 'navigation (11–12rem) | main',
    wideSummary: 'navigation (12–14rem) | main',
    previewRegions: [
      {
        areaClass: 'og-area--navigation',
        label: '.og-area--navigation',
        text: 'Jump by letter',
        tone: 'acid',
        pills: [
          { label: 'A' },
          { label: 'B' },
          { label: 'C', active: true },
          { label: 'G' },
          { label: 'S' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Core terminology',
        text: 'Definition terms keep high readability beside the compact letter index.',
        tone: 'panel',
        kv: [
          { label: 'Container query', value: 'Adapts at 32rem & 48rem wrapper widths' },
          { label: 'Subgrid', value: 'Aligns child headers & CTAs across siblings' },
        ],
      },
    ],
    code: `<section class="og-layout og-layout--glossary">
  <nav class="og-area og-area--navigation og-sticky" aria-label="Glossary index">A–Z</nav>
  <dl class="og-area og-area--main">Terms and definitions</dl>
</section>`,
  },
  {
    id: 'case-study',
    number: '09',
    category: 'editorial',
    categoryLabel: 'Editorial',
    title: 'Case Study',
    description:
      'Full-width header, project specs rail (.og-area--details) beside narrative (.og-area--main), and wide media showcase.',
    regions: 'header, details, main, media',
    mobileSummary: 'header → details → main → media',
    mediumSummary: 'header / details main / media',
    wideSummary: 'Widened narrative + 16rem details',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        heading: 'Sample case study · Meridian Logistics',
        text: 'Replacing 14 custom page stylesheets with Outgrid recipes.',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--details',
        label: '.og-area--details',
        text: 'Project snapshot',
        tone: 'coral',
        kv: [
          { label: 'Timeline', value: '6 weeks' },
          { label: 'Core CSS', value: '2.7 KB' },
          { label: 'Runtime JS', value: '0 KB' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Architecture & Outcome',
        text: 'Unified 9 internal dashboards and docs hubs around shared named regions with zero specificity wars.',
        tone: 'panel',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: 'Full-width product & diagram showcase',
        tone: 'blue',
        mediaKind: 'artwork',
      },
    ],
    code: `<article class="og-layout og-layout--case-study">
  <header class="og-area og-area--header">Case study title</header>
  <aside class="og-area og-area--details">Metrics &amp; stack</aside>
  <section class="og-area og-area--main">Narrative</section>
  <figure class="og-area og-area--media">Full-bleed visual</figure>
</article>`,
  },

  // Commerce (5 new)
  {
    id: 'catalog',
    number: '13',
    category: 'commerce',
    categoryLabel: 'Commerce',
    title: 'Catalog',
    description:
      'Storefront template: sort header, filter facets rail (.og-area--sidebar), product grid (.og-area--main), and pagination footer.',
    regions: 'header, sidebar, main, footer',
    mobileSummary: 'header → sidebar → main → footer',
    mediumSummary: 'header / sidebar main / sidebar footer',
    wideSummary: 'Widened facets + catalog grid',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Field Packs & Hardware · 48 items · Sort: Featured',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Facet filters',
        tone: 'acid',
        list: [
          { label: '✓ In stock only', active: true },
          { label: '✓ Weatherproof' },
          { label: '18L – 30L capacity' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Responsive product grid',
        tone: 'panel',
        cards: [
          { title: 'Traverse Pack', meta: '$89', tone: 'acid' },
          { title: 'Field Pouch', meta: '$34', tone: 'coral' },
          { title: 'Dry Roll 24L', meta: '$112', tone: 'blue' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Showing 1–12 of 48 items',
        tone: 'paper',
        pills: [
          { label: '1', active: true },
          { label: '2' },
          { label: '3' },
          { label: 'Next →' },
        ],
      },
    ],
    code: `<div class="og-layout og-layout--catalog">
  <header class="og-area og-area--header">Sort controls</header>
  <aside class="og-area og-area--sidebar">Facet filters</aside>
  <main class="og-area og-area--main og-layout og-layout--cards">Items</main>
  <footer class="og-area og-area--footer">Pagination</footer>
</div>`,
  },
  {
    id: 'cart',
    number: '14',
    category: 'commerce',
    categoryLabel: 'Commerce',
    title: 'Cart',
    description:
      'Shopping bag header, line items list (.og-area--main) beside summary (.og-area--sidebar) stacked over purchase CTA.',
    regions: 'header, main, sidebar, purchase',
    mobileSummary: 'header → main → sidebar → purchase',
    mediumSummary: 'header / main sidebar / main purchase',
    wideSummary: '2.5fr main + 18rem summary rail',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Shopping Bag · 3 items ready to ship',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Line Items',
        text: 'Primary bag list spans down alongside summary & purchase.',
        tone: 'panel',
        list: [
          { label: 'Traverse Daypack × 1', meta: '$89' },
          { label: 'Modular Strap Kit × 1', meta: '$28' },
          { label: 'Weather Shield × 1', meta: '$25' },
        ],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Order totals',
        tone: 'paper',
        kv: [
          { label: 'Subtotal', value: '$142' },
          { label: 'Shipping', value: 'Free' },
          { label: 'Total', value: '$142' },
        ],
      },
      {
        areaClass: 'og-area--purchase',
        label: '.og-area--purchase',
        text: 'Pinned checkout action below totals.',
        tone: 'acid',
        cta: 'Proceed to checkout →',
      },
    ],
    code: `<section class="og-layout og-layout--cart">
  <header class="og-area og-area--header">Shopping cart</header>
  <main class="og-area og-area--main">Line items</main>
  <aside class="og-area og-area--sidebar">Totals</aside>
  <div class="og-area og-area--purchase"><button>Checkout</button></div>
</section>`,
  },
  {
    id: 'order-status',
    number: '15',
    category: 'commerce',
    categoryLabel: 'Commerce',
    title: 'Order Status',
    description:
      'Post-purchase confirmation: delivery timeline (.og-area--main) paired beside shipping and receipt summary (.og-area--details).',
    regions: 'header, main, details, footer',
    mobileSummary: 'header → main → details → footer',
    mediumSummary: 'header / main details / footer',
    wideSummary: '2fr timeline + 18rem receipt',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        heading: 'Order #OG-9102 · In Transit',
        text: 'Estimated arrival: Thursday before 6:00 PM',
        tone: 'acid',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Shipment Timeline',
        text: 'Carrier milestones stay prominent at the top of reading order.',
        tone: 'panel',
        list: [
          { label: '● Order verified & picked', meta: 'Dec 02' },
          { label: '● Dispatched from depot', meta: 'Dec 03' },
          { label: '◉ Out for regional hub', meta: 'Live', active: true },
        ],
      },
      {
        areaClass: 'og-area--details',
        label: '.og-area--details',
        text: 'Receipt & delivery details',
        tone: 'paper',
        kv: [
          { label: 'Ship to', value: '24 Grid Ave' },
          { label: 'Payment', value: 'Visa •• 4242' },
          { label: 'Paid', value: '$142.00' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Download PDF invoice · Manage delivery instructions',
        tone: 'ink',
      },
    ],
    code: `<section class="og-layout og-layout--order-status">
  <header class="og-area og-area--header">Order confirmed</header>
  <main class="og-area og-area--main">Shipment timeline</main>
  <aside class="og-area og-area--details">Receipt &amp; address</aside>
  <footer class="og-area og-area--footer">Support links</footer>
</section>`,
  },
  {
    id: 'upsell',
    number: '16',
    category: 'commerce',
    categoryLabel: 'Commerce',
    title: 'Upsell',
    description:
      'Compact promo banner placing copy first in DOM (.og-area--main), thumbnail left at 768px+, and vertically centered CTA.',
    regions: 'main, media, purchase',
    mobileSummary: 'main → media → purchase',
    mediumSummary: 'media main purchase (centered)',
    wideSummary: 'Widened thumbnail + centered CTA',
    previewRegions: [
      {
        areaClass: 'og-area--main',
        label: '.og-area--main (first in DOM)',
        heading: 'Add Priority Care Bundle',
        text: 'Two-year hardware coverage + waterproof rain fly added to your order.',
        tone: 'panel',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: 'Thumb',
        tone: 'blue',
        mediaKind: 'album',
      },
      {
        areaClass: 'og-area--purchase',
        label: '.og-area--purchase',
        text: '+$12 add-on',
        tone: 'acid',
        cta: 'Add +',
      },
    ],
    code: `<aside class="og-layout og-layout--upsell">
  <div class="og-area og-area--main">Bundle add-on pitch</div>
  <div class="og-area og-area--media">Thumb</div>
  <button class="og-area og-area--purchase">Add</button>
</aside>`,
  },
  {
    id: 'storefront',
    number: '17',
    category: 'commerce',
    categoryLabel: 'Commerce',
    title: 'Storefront',
    description:
      'Full-width promo banner (.og-area--media) above department links (.og-area--sidebar) and featured collections (.og-area--main).',
    regions: 'header, media, sidebar, main, footer',
    mobileSummary: 'header → media → sidebar → main → footer',
    mediumSummary: 'header / media / sidebar main / footer',
    wideSummary: '15rem sidebar + 4fr showcase',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'FIELD SUPPLY CO. · Bags · Apparel · Accessories · Journal',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        heading: 'Winter 2026 Capsule',
        text: 'Weather-sealed carry built for daily transit.',
        tone: 'coral',
        cta: 'Shop capsule →',
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Departments',
        tone: 'acid',
        list: [
          { label: 'Daypacks', meta: '14', active: true },
          { label: 'Modular Pouches', meta: '09' },
          { label: 'Weather Shells', meta: '12' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Featured collections grid',
        tone: 'panel',
        cards: [
          { title: 'City Sling', meta: '$64', tone: 'paper' },
          { title: 'Weekender 32L', meta: '$165', tone: 'blue' },
          { title: 'Utility Strap', meta: '$22', tone: 'acid' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Free worldwide shipping over $100 · 30-day returns',
        tone: 'paper',
      },
    ],
    code: `<div class="og-layout og-layout--storefront">
  <header class="og-area og-area--header">Brand bar</header>
  <section class="og-area og-area--media">Promo hero</section>
  <aside class="og-area og-area--sidebar">Departments</aside>
  <main class="og-area og-area--main">Featured grids</main>
  <footer class="og-area og-area--footer">Store info</footer>
</div>`,
  },

  // Dashboards (6 new)
  {
    id: 'analytics',
    number: '20',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Analytics',
    description:
      'Header and KPI strip (.og-area--toolbar) above charts (.og-area--main), with breakdown sidebar promoting beside main at 1200px+.',
    regions: 'header, toolbar, main, sidebar',
    mobileSummary: 'header → toolbar → main → sidebar',
    mediumSummary: '1fr stack (header / toolbar / main / sidebar)',
    wideSummary: 'header / toolbar / main | sidebar',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Traffic & Funnel Report · Last 30 days',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'KPI strip spanning full width',
        tone: 'acid',
        pills: [
          { label: '142k Visits', active: true },
          { label: '+18% MoM' },
          { label: '1.4s LCP' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Sessions over time',
        text: 'Weekly event volume across primary traffic channels.',
        tone: 'panel',
        bars: [34, 52, 46, 70, 62, 85, 96],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Promotes beside charts at 1200px+',
        tone: 'coral',
        kv: [
          { label: 'Direct', value: '48%' },
          { label: 'GitHub', value: '31%' },
          { label: 'Docs Search', value: '21%' },
        ],
      },
    ],
    code: `<section class="og-layout og-layout--analytics">
  <header class="og-area og-area--header">Analytics</header>
  <div class="og-area og-area--toolbar">KPI cards</div>
  <main class="og-area og-area--main">Charts</main>
  <aside class="og-area og-area--sidebar">Channel breakdown</aside>
</section>`,
  },
  {
    id: 'kanban',
    number: '21',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Kanban',
    description:
      'Header and filter bar locking above a full-width flexible 1fr workspace row (.og-area--main) for horizontal columns.',
    regions: 'header, toolbar, main',
    mobileSummary: 'header → toolbar → main',
    mediumSummary: 'header / toolbar / main (1fr height)',
    wideSummary: 'Full-width board workspace',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Q1 Engineering Board · Sprint 12',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'Filter lanes',
        tone: 'acid',
        pills: [
          { label: 'All (14)', active: true },
          { label: 'Core CSS' },
          { label: 'Docs' },
          { label: '+ New task' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Flexible 1fr board workspace row',
        tone: 'panel',
        cards: [
          { title: 'Backlog', meta: 'Scope tokens', tone: 'paper' },
          { title: 'In Progress', meta: 'Audit recipes', tone: 'acid' },
          { title: 'Review', meta: 'Safari subgrid', tone: 'blue' },
          { title: 'Done', meta: 'Release v2.4', tone: 'coral' },
        ],
      },
    ],
    code: `<div class="og-layout og-layout--kanban og-frame">
  <header class="og-area og-area--header">Project Board</header>
  <div class="og-area og-area--toolbar">Board filters</div>
  <main class="og-area og-area--main">Kanban lanes</main>
</div>`,
  },
  {
    id: 'monitor',
    number: '22',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Monitor',
    description:
      'Telemetry and ops layout pairing wide live charts (.og-area--main) beside a dedicated alert/health rail (.og-area--status).',
    regions: 'header, main, status, footer',
    mobileSummary: 'header → main → status → footer',
    mediumSummary: 'header / main status / footer',
    wideSummary: '3fr live metrics + 18rem status rail',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Production Telemetry · us-east-1 · Stream connected',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'P95 Request Latency',
        text: '24ms steady baseline across 12 edge workers.',
        tone: 'panel',
        bars: [42, 38, 45, 35, 39, 32, 36, 30],
      },
      {
        areaClass: 'og-area--status',
        label: '.og-area--status',
        heading: '99.98%',
        text: 'Active health checks',
        tone: 'acid',
        kv: [
          { label: 'Incidents', value: '0 open' },
          { label: 'Workers', value: '12 / 12 up' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Last poll: 2s ago · Webhook queue empty',
        tone: 'paper',
      },
    ],
    code: `<div class="og-layout og-layout--monitor">
  <header class="og-area og-area--header">Service Health</header>
  <main class="og-area og-area--main">Telemetry plots</main>
  <aside class="og-area og-area--status">Active alerts</aside>
  <footer class="og-area og-area--footer">Heartbeat ok</footer>
</div>`,
  },
  {
    id: 'calendar',
    number: '23',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Calendar',
    description:
      'Mini-month & calendar toggles (.og-area--sidebar) beside the view switcher (.og-area--toolbar) and main schedule canvas.',
    regions: 'header, sidebar, toolbar, main',
    mobileSummary: 'header → sidebar → toolbar → main',
    mediumSummary: 'header / sidebar toolbar / sidebar main',
    wideSummary: '15–18rem sidebar + schedule grid',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Team Schedule · December 2026',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Calendars & filters',
        tone: 'acid',
        list: [
          { label: '● Product Releases', active: true },
          { label: '● Design Critiques' },
          { label: '○ Team PTO' },
        ],
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'Week 49 view',
        tone: 'paper',
        pills: [
          { label: 'Day' },
          { label: 'Week', active: true },
          { label: 'Month' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Time-block schedule grid',
        tone: 'panel',
        cards: [
          { title: 'Mon 09:30', meta: 'Engine Standup', tone: 'acid' },
          { title: 'Wed 14:00', meta: 'Accessibility QA', tone: 'blue' },
          { title: 'Fri 11:00', meta: 'Release v2.4 Cut', tone: 'coral' },
        ],
      },
    ],
    code: `<section class="og-layout og-layout--calendar">
  <header class="og-area og-area--header">Calendar</header>
  <aside class="og-area og-area--sidebar">Mini month</aside>
  <div class="og-area og-area--toolbar">View controls</div>
  <main class="og-area og-area--main">Week grid</main>
</section>`,
  },
  {
    id: 'table-view',
    number: '24',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Table View',
    description:
      'CRUD workspace pairing page heading (.og-area--header) and search/actions (.og-area--toolbar) over full-width table and pagination.',
    regions: 'header, toolbar, main, footer',
    mobileSummary: 'header → toolbar → main → footer',
    mediumSummary: 'header toolbar / main / footer',
    wideSummary: 'Fluid title + wide action strip',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        heading: 'Customers (1,240)',
        text: 'Active workspace billing accounts.',
        tone: 'panel',
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'Actions',
        tone: 'acid',
        pills: [
          { label: 'Filter: Active' },
          { label: 'Export CSV' },
          { label: '+ New', active: true },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Full-width record rows',
        tone: 'paper',
        table: {
          headers: ['Account', 'Plan', 'Seats', 'Status'],
          rows: [
            ['Meridian Logistics', 'Pro', '24', 'Active'],
            ['Northstar Studio', 'Scale', '18', 'Active'],
            ['Boreal Labs', 'Starter', '4', 'Trial'],
          ],
        },
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'Showing 1–25 of 1,240 records · Prev / Next',
        tone: 'ink',
      },
    ],
    code: `<section class="og-layout og-layout--table-view">
  <header class="og-area og-area--header">Records</header>
  <div class="og-area og-area--toolbar">Filter + New</div>
  <main class="og-area og-area--main">Data table</main>
  <footer class="og-area og-area--footer">Pagination</footer>
</section>`,
  },
  {
    id: 'overview',
    number: '25',
    category: 'dashboards',
    categoryLabel: 'Dashboards',
    title: 'Overview',
    description:
      'Two balanced top summary cards (.og-area--left, .og-area--right) above a full-width detail or activity feed (.og-area--main).',
    regions: 'header, left, right, main',
    mobileSummary: 'header → left → right → main',
    mediumSummary: 'header / left right / main',
    wideSummary: '1.15fr left / 1fr right / main',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Account Summary · Team Outgrid',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--left',
        label: '.og-area--left',
        heading: '74% quota',
        text: '740k / 1M monthly edge requests used.',
        tone: 'acid',
      },
      {
        areaClass: 'og-area--right',
        label: '.og-area--right',
        heading: '$49 due Jan 1',
        text: 'Auto-pay enabled via Visa •• 4242.',
        tone: 'coral',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Full-width activity & audit log',
        tone: 'panel',
        list: [
          { label: 'Production CSS bundle published (2.7 KB gz)', meta: '12m ago', active: true },
          { label: 'Added API token "ci-deploy-bot"', meta: '2h ago' },
        ],
      },
    ],
    code: `<main class="og-layout og-layout--overview">
  <header class="og-area og-area--header">Summary</header>
  <section class="og-area og-area--left">Metric A</section>
  <section class="og-area og-area--right">Metric B</section>
  <section class="og-area og-area--main">Activity table</section>
</main>`,
  },

  // Media (5 new)
  {
    id: 'video',
    number: '29',
    category: 'media',
    categoryLabel: 'Media',
    title: 'Video',
    description:
      'Watch page stacking player (.og-area--media) above notes (.og-area--details) beside an up-next playlist (.og-area--sidebar).',
    regions: 'media, details, sidebar',
    mobileSummary: 'media → details → sidebar',
    mediumSummary: 'media sidebar / details sidebar',
    wideSummary: '3fr player + 18rem playlist',
    previewRegions: [
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: '16:9 Stage · 04:12 / 12:00',
        tone: 'ink',
        mediaKind: 'video',
      },
      {
        areaClass: 'og-area--details',
        label: '.og-area--details',
        heading: 'Building 50 layouts in 2.7 KB',
        text: 'Chapter markers & key takeaways below the player.',
        tone: 'panel',
        pills: [{ label: '00:00 Tokens' }, { label: '03:40 Mixins', active: true }, { label: '08:15 Containers' }],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Up next playlist',
        tone: 'acid',
        list: [
          { label: '01 · Subgrid cards', meta: '06:20', active: true },
          { label: '02 · Sticky TOC rails', meta: '05:10' },
          { label: '03 · Zero-reset setup', meta: '04:45' },
        ],
      },
    ],
    code: `<main class="og-layout og-layout--video">
  <div class="og-area og-area--media og-ratio">Video player</div>
  <section class="og-area og-area--details">Title &amp; notes</section>
  <aside class="og-area og-area--sidebar">Up next</aside>
</main>`,
  },
  {
    id: 'profile',
    number: '30',
    category: 'media',
    categoryLabel: 'Media',
    title: 'Profile',
    description:
      'Creator or team page: wide cover header above a bio/stats rail (.og-area--sidebar) and work stream (.og-area--main).',
    regions: 'header, sidebar, main',
    mobileSummary: 'header → sidebar → main',
    mediumSummary: 'header / sidebar main',
    wideSummary: '16rem bio + 3fr work feed',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        heading: 'Studio Outgrid',
        text: 'Systems engineering & zero-build web architecture · @outgrid',
        tone: 'blue',
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Bio & stats',
        tone: 'acid',
        kv: [
          { label: 'Recipes', value: '50' },
          { label: 'Primitives', value: '5' },
          { label: 'License', value: 'MIT' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Published showcases',
        tone: 'panel',
        cards: [
          { title: 'Core Engine v2.4', meta: 'CSS Grid · Dec 2026', tone: 'paper' },
          { title: 'Subgrid Card Deck', meta: 'Zero JS · Guide', tone: 'coral' },
        ],
      },
    ],
    code: `<div class="og-layout og-layout--profile">
  <header class="og-area og-area--header">Banner</header>
  <aside class="og-area og-area--sidebar">Bio &amp; links</aside>
  <main class="og-area og-area--main">Posts &amp; projects</main>
</div>`,
  },
  {
    id: 'portfolio',
    number: '31',
    category: 'media',
    categoryLabel: 'Media',
    title: 'Portfolio',
    description:
      'Asymmetric creative spread stacking title (.og-area--left) and credits (.og-area--details) beside hero visual (.og-area--media).',
    regions: 'left, media, details',
    mobileSummary: 'left → media → details',
    mediumSummary: 'left media / details media',
    wideSummary: '16rem text rail + 2.4fr visual',
    previewRegions: [
      {
        areaClass: 'og-area--left',
        label: '.og-area--left',
        heading: 'Series 09',
        text: 'Geometric print study paired beside a dominant artwork canvas.',
        tone: 'acid',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: 'Exhibition hero visual',
        tone: 'coral',
        mediaKind: 'artwork',
      },
      {
        areaClass: 'og-area--details',
        label: '.og-area--details',
        text: 'Edition details',
        tone: 'panel',
        kv: [
          { label: 'Client', value: 'Boreal Press' },
          { label: 'Year', value: '2026' },
          { label: 'Medium', value: 'SVG + Print' },
        ],
      },
    ],
    code: `<section class="og-layout og-layout--portfolio">
  <header class="og-area og-area--left">Project title</header>
  <figure class="og-area og-area--media">Artwork</figure>
  <aside class="og-area og-area--details">Credits</aside>
</section>`,
  },
  {
    id: 'audio',
    number: '32',
    category: 'media',
    categoryLabel: 'Media',
    title: 'Audio',
    description:
      'Podcast or album showcase: cover art (.og-area--media) beside tracklist (.og-area--main) above persistent player controls (.og-area--toolbar).',
    regions: 'media, main, toolbar',
    mobileSummary: 'media → main → toolbar',
    mediumSummary: 'media main / toolbar toolbar',
    wideSummary: '15–18rem art + tracklist / player',
    previewRegions: [
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: 'Album Cover 1:1',
        tone: 'blue',
        mediaKind: 'album',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Grid Notes EP',
        text: 'Tracklist beside square artwork.',
        tone: 'panel',
        list: [
          { label: '01 · Track Primitives', meta: '03:20' },
          { label: '02 · Deep Dive: Container Queries', meta: '08:45', active: true },
          { label: '03 · Zero-Reset Mix', meta: '06:25' },
        ],
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: '▶ Playing: 02 · Deep Dive · 04:12 / 08:45',
        tone: 'ink',
      },
    ],
    code: `<section class="og-layout og-layout--audio">
  <div class="og-area og-area--media og-ratio--1x1">Artwork</div>
  <ol class="og-area og-area--main">Tracklist</ol>
  <div class="og-area og-area--toolbar">Audio controls</div>
</section>`,
  },
  {
    id: 'lightbox',
    number: '33',
    category: 'media',
    categoryLabel: 'Media',
    title: 'Lightbox',
    description:
      'Stage-focused asset viewer: top action bar (.og-area--toolbar) above large stage (.og-area--media) and inspector (.og-area--details).',
    regions: 'media, details, toolbar',
    mobileSummary: 'toolbar → media → details',
    mediumSummary: 'toolbar / media details',
    wideSummary: '3fr stage + 18rem EXIF drawer',
    previewRegions: [
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'IMG_0482.RAW · Prev ← · Next → · Close [Esc]',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        text: 'Primary asset viewport',
        tone: 'blue',
        mediaKind: 'artwork',
      },
      {
        areaClass: 'og-area--details',
        label: '.og-area--details',
        text: 'Metadata inspector',
        tone: 'panel',
        kv: [
          { label: 'Camera', value: '35mm · f/2.8' },
          { label: 'Dimensions', value: '4096 × 2730' },
          { label: 'License', value: 'Editorial' },
        ],
      },
    ],
    code: `<div class="og-layout og-layout--lightbox">
  <div class="og-area og-area--toolbar">Controls</div>
  <figure class="og-area og-area--media">Zoomable canvas</figure>
  <aside class="og-area og-area--details">Metadata drawer</aside>
</div>`,
  },

  // Applications (5 new)
  {
    id: 'auth',
    number: '38',
    category: 'applications',
    categoryLabel: 'Applications',
    title: 'Auth',
    description:
      'Split login or onboarding screen keeping the form (.og-area--main) first in DOM beside visual panel (.og-area--media).',
    regions: 'main, media, footer',
    mobileSummary: 'main → media → footer',
    mediumSummary: 'main media / footer media',
    wideSummary: 'minmax(24rem, 1fr) + 1.25fr media',
    previewRegions: [
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Sign in',
        text: 'Form remains first in DOM order before decorative brand artwork.',
        tone: 'panel',
        fields: [
          { label: 'Work email', value: 'alex@outgrid.dev' },
          { label: 'Password', value: '••••••••••••' },
        ],
        cta: 'Sign in →',
      },
      {
        areaClass: 'og-area--media',
        label: '.og-area--media',
        heading: 'Zero-build layout contracts.',
        text: '50 semantic CSS Grid recipes shipped in 2.7 KB.',
        tone: 'acid',
        mediaKind: 'artwork',
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'SSO login · Forgot password · Terms of service',
        tone: 'paper',
      },
    ],
    code: `<div class="og-layout og-layout--auth og-frame">
  <main class="og-area og-area--main">Login form</main>
  <aside class="og-area og-area--media">Brand panel</aside>
  <footer class="og-area og-area--footer">Terms &amp; help</footer>
</div>`,
  },
  {
    id: 'inbox',
    number: '39',
    category: 'applications',
    categoryLabel: 'Applications',
    title: 'Inbox',
    description:
      'Support desk or mail client: 2-pane at 768px expanding cleanly to a 3-pane workspace (navigation | sidebar | toolbar+main) at 1200px+.',
    regions: 'navigation, sidebar, toolbar, main',
    mobileSummary: 'navigation → toolbar → sidebar → main',
    mediumSummary: 'navigation | toolbar / sidebar / main',
    wideSummary: 'navigation | sidebar | toolbar / main',
    previewRegions: [
      {
        areaClass: 'og-area--navigation',
        label: '.og-area--navigation',
        text: 'Mailboxes',
        tone: 'acid',
        list: [
          { label: 'Inbox', meta: '12', active: true },
          { label: 'Assigned', meta: '4' },
          { label: 'Archived', meta: '98' },
        ],
      },
      {
        areaClass: 'og-area--toolbar',
        label: '.og-area--toolbar',
        text: 'Thread Actions · Reply · Assign · Archive',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Conversations',
        tone: 'paper',
        list: [
          { label: 'Release v2.4 tokens', meta: '10:15', active: true },
          { label: 'Subgrid pricing alignment', meta: '09:42' },
          { label: 'Safari container check', meta: 'Yesterday' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Release v2.4 tokens',
        text: 'Promotes into a true 3-column message pane on wide screens (1200px+).',
        tone: 'panel',
      },
    ],
    code: `<div class="og-layout og-layout--inbox">
  <nav class="og-area og-area--navigation" aria-label="Folders">Mailboxes</nav>
  <div class="og-area og-area--toolbar">Actions</div>
  <aside class="og-area og-area--sidebar">Thread list</aside>
  <main class="og-area og-area--main">Active message</main>
</div>`,
  },
  {
    id: 'wizard',
    number: '40',
    category: 'applications',
    categoryLabel: 'Applications',
    title: 'Wizard',
    description:
      'Multi-step setup flow: progress stepper (.og-area--header), active step form, live preview sidebar, and back/next bar.',
    regions: 'header, main, sidebar, footer',
    mobileSummary: 'header → main → sidebar → footer',
    mediumSummary: 'header / main sidebar / footer sidebar',
    wideSummary: '2.2fr step + 18rem live summary',
    previewRegions: [
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: 'Onboarding Progress',
        tone: 'ink',
        pills: [
          { label: '1. Account' },
          { label: '2. Billing', active: true },
          { label: '3. Team' },
          { label: '4. Launch' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Step 2 · Billing Details',
        text: 'Step inputs sit beside a live summary sidebar.',
        tone: 'panel',
        fields: [
          { label: 'Organization name', value: 'Outgrid Studio LLC' },
          { label: 'Tax / VAT ID', value: 'US-94-382910' },
        ],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Live plan summary',
        tone: 'acid',
        kv: [
          { label: 'Plan', value: 'Pro Annual' },
          { label: 'Seats', value: '5 members' },
          { label: 'Due today', value: '$190 / yr' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: '← Back to Account · Step 2 of 4',
        tone: 'paper',
        cta: 'Continue →',
      },
    ],
    code: `<form class="og-layout og-layout--wizard">
  <header class="og-area og-area--header">Stepper</header>
  <main class="og-area og-area--main">Active form fields</main>
  <aside class="og-area og-area--sidebar">Live summary</aside>
  <footer class="og-area og-area--footer">Step buttons</footer>
</form>`,
  },
  {
    id: 'ide',
    number: '41',
    category: 'applications',
    categoryLabel: 'Applications',
    title: 'IDE',
    description:
      'Code workbench: explorer rail (.og-area--navigation), editor (.og-area--main), inspector (.og-area--sidebar), and bottom status strip.',
    regions: 'navigation, main, sidebar, status',
    mobileSummary: 'navigation → main → sidebar → status',
    mediumSummary: 'navigation main / sidebar / status',
    wideSummary: 'navigation | main | sidebar / status',
    previewRegions: [
      {
        areaClass: 'og-area--navigation',
        label: '.og-area--navigation',
        text: 'Explorer',
        tone: 'acid',
        list: [
          { label: 'sass/core/_engine.scss', active: true },
          { label: 'sass/core/_primitives.scss' },
          { label: 'sass/layouts/_apps.scss' },
        ],
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Code editor surface',
        tone: 'panel',
        codeLines: [
          '@include og-recipe("ide", $cols: 1fr, ...);',
          '.og-layout { display: grid; gap: var(--og-gap); }',
          '.og-container { container: og-layout / inline-size; }',
        ],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: '3rd track inspector (1200px+)',
        tone: 'coral',
        kv: [
          { label: 'Bundle', value: '2.7 KB gz' },
          { label: 'Checks', value: '14 / 14 pass' },
        ],
      },
      {
        areaClass: 'og-area--status',
        label: '.og-area--status',
        text: 'master* · Ln 42, Col 8 · UTF-8 · Sass Ready',
        tone: 'ink',
      },
    ],
    code: `<div class="og-layout og-layout--ide og-frame">
  <nav class="og-area og-area--navigation" aria-label="Files">Tree</nav>
  <main class="og-area og-area--main">Editor</main>
  <aside class="og-area og-area--sidebar">Inspector</aside>
  <footer class="og-area og-area--status">Ready</footer>
</div>`,
  },
  {
    id: 'chat',
    number: '42',
    category: 'applications',
    categoryLabel: 'Applications',
    title: 'Chat',
    description:
      'Team messaging frame: full-height channels rail (.og-area--sidebar) beside room header, scrollable stream, and composer footer.',
    regions: 'sidebar, header, main, footer',
    mobileSummary: 'sidebar → header → main → footer',
    mediumSummary: 'sidebar | header / main / footer',
    wideSummary: '15–18rem channels + 1fr stream',
    previewRegions: [
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'Channels',
        tone: 'acid',
        list: [
          { label: '# general', meta: '18', active: true },
          { label: '# design-grid', meta: '3' },
          { label: '# release-ops', meta: '' },
        ],
      },
      {
        areaClass: 'og-area--header',
        label: '.og-area--header',
        text: '#general · 18 members online · Topic: v2.4 launch prep',
        tone: 'ink',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Scrollable message stream (.og-scroll)',
        tone: 'panel',
        list: [
          { label: 'Maya: Core min CSS is down to 2,593 B gzipped!', meta: '09:14' },
          { label: 'Sam: Verified container queries at 32rem & 48rem.', meta: '09:16', active: true },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: '',
        tone: 'paper',
        fields: [{ label: 'Message #general', value: 'Reply to thread...' }],
      },
    ],
    code: `<div class="og-layout og-layout--chat og-frame">
  <aside class="og-area og-area--sidebar">Channels</aside>
  <header class="og-area og-area--header">#general</header>
  <main class="og-area og-area--main og-scroll">Messages</main>
  <footer class="og-area og-area--footer">Composer</footer>
</div>`,
  },

  // Structural (4 new)
  {
    id: 'center',
    number: '47',
    category: 'structural',
    categoryLabel: 'Structural',
    title: 'Center',
    description:
      'Pure fluid gutters flanking a centered 44rem measure (.og-area--main) for focused prose, forms, or confirmation screens.',
    regions: 'main',
    mobileSummary: '1fr (main)',
    mediumSummary: '1fr | minmax(0, 44rem) | 1fr',
    wideSummary: 'Centered 44rem measure',
    frameClass: 'demo-frame--gutters',
    previewRegions: [
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Centered 44rem measure',
        text: 'Hatched 1fr side gutters expand automatically from 768px up while keeping forms, legal prose, or confirmations centered.',
        tone: 'acid',
        cta: 'Confirm action',
      },
    ],
    code: `<main class="og-layout og-layout--center">
  <article class="og-area og-area--main">Centered prose or form</article>
</main>`,
  },
  {
    id: 'footer',
    number: '48',
    category: 'structural',
    categoryLabel: 'Structural',
    title: 'Footer',
    description:
      'Site footer scaffold combining three balanced columns (.og-area--left, --main, --right) above a full-width legal bottom bar.',
    regions: 'left, main, right, footer',
    mobileSummary: 'left → main → right → footer',
    mediumSummary: 'left main right / footer',
    wideSummary: '1.3fr brand + 2 link columns',
    previewRegions: [
      {
        areaClass: 'og-area--left',
        label: '.og-area--left',
        heading: 'Outgrid',
        text: 'Semantic CSS Grid recipes with zero runtime JavaScript.',
        tone: 'acid',
      },
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        text: 'Documentation',
        tone: 'panel',
        list: [
          { label: 'Layout catalog (50)' },
          { label: 'How it works' },
        ],
      },
      {
        areaClass: 'og-area--right',
        label: '.og-area--right',
        text: 'Resources',
        tone: 'paper',
        list: [
          { label: 'Practical guides' },
          { label: 'GitHub repository' },
        ],
      },
      {
        areaClass: 'og-area--footer',
        label: '.og-area--footer',
        text: 'MIT License · 2020–2026 · Built with Outgrid',
        tone: 'ink',
      },
    ],
    code: `<footer class="og-layout og-layout--footer">
  <div class="og-area og-area--left">Brand colophon</div>
  <nav class="og-area og-area--main" aria-label="Footer docs">Docs links</nav>
  <nav class="og-area og-area--right" aria-label="Footer repo">Project links</nav>
  <p class="og-area og-area--footer">MIT licensed</p>
</footer>`,
  },
  {
    id: 'sidebar-right',
    number: '49',
    category: 'structural',
    categoryLabel: 'Structural',
    title: 'Sidebar Right',
    description:
      'Minimal two-track content and right rail (.og-area--main, .og-area--sidebar) with zero header or footer boilerplate.',
    regions: 'main, sidebar',
    mobileSummary: 'main → sidebar',
    mediumSummary: '2fr main | 15rem+ sidebar',
    wideSummary: '3fr main | 18rem+ sidebar',
    previewRegions: [
      {
        areaClass: 'og-area--main',
        label: '.og-area--main',
        heading: 'Primary documentation body',
        text: 'Minimal 2-track wrapper with zero outer header/footer chrome—drop inside any existing container.',
        tone: 'panel',
        codeLines: ['.og-layout--sidebar-right { /* 2fr : 15rem at 768px */ }'],
      },
      {
        areaClass: 'og-area--sidebar',
        label: '.og-area--sidebar',
        text: 'On this page (.og-sticky)',
        tone: 'coral',
        list: [
          { label: '01 · Anatomy', active: true },
          { label: '02 · Custom properties' },
          { label: '03 · Examples' },
        ],
      },
    ],
    code: `<div class="og-layout og-layout--sidebar-right">
  <main class="og-area og-area--main">Body content</main>
  <aside class="og-area og-area--sidebar og-sticky">Right rail</aside>
</div>`,
  },
  {
    id: 'mosaic',
    number: '50',
    category: 'structural',
    categoryLabel: 'Structural',
    title: 'Mosaic',
    description:
      'Dense auto-placement tile grid (--og-auto-flow: dense, auto-fit 12rem+ minimum) pairing naturally with .og-area--span-2 and .og-area--row-span-2.',
    regions: '.og-area children',
    mobileSummary: 'auto-fit 12rem+ dense tiles',
    mediumSummary: 'auto-fit 12rem+ dense tiles',
    wideSummary: 'Pack tiles with --span-2 / --row-span-2',
    frameClass: 'demo-frame--mosaic',
    previewRegions: [
      {
        areaClass: 'og-area--span-2 og-area--row-span-2',
        label: '.og-area--span-2 .og-area--row-span-2',
        heading: 'Featured Mosaic Tile',
        text: 'Spans 2 columns and 2 rows while smaller tiles pack densely into available gaps.',
        tone: 'acid',
        pills: [{ label: 'Dense Auto-Flow', active: true }, { label: '2×2 Span' }],
      },
      { areaClass: '', label: '.og-area', heading: '02', text: 'Compact tile', tone: 'panel' },
      { areaClass: '', label: '.og-area', heading: '03', text: 'Compact tile', tone: 'coral' },
      { areaClass: '', label: '.og-area', heading: '04', text: 'Compact tile', tone: 'blue' },
      { areaClass: 'og-area--span-2', label: '.og-area--span-2', heading: '05 · Wide Tile', text: '2-column horizontal span.', tone: 'ink' },
      { areaClass: '', label: '.og-area', heading: '06', text: 'Compact tile', tone: 'paper' },
    ],
    code: `<section class="og-layout og-layout--mosaic">
  <article class="og-area og-area--span-2 og-area--row-span-2">Featured</article>
  <article class="og-area">Tile 2</article>
  <article class="og-area">Tile 3</article>
  <article class="og-area og-area--span-2">Wide tile</article>
</section>`,
  },
];

export const existingMatrixRows: [string, string, string, string, string, string][] = [
  ['Editorial', '.og-layout--blog', 'main, left, right', 'main → left → right', 'left main right', 'Widened 3-track'],
  ['Editorial', '.og-layout--split', 'left, right', 'left → right', 'left right (1:1)', '1.25fr : 1fr'],
  ['Editorial', '.og-layout--comparison', 'left, right, footer', 'left → right → footer', 'left right / footer', 'Supports --og-columns-lg'],
  ['Editorial', '.og-layout--feed', 'header, navigation, main, sidebar', 'header → nav → main → sidebar', 'header / nav main / nav sidebar', '3-track: nav main sidebar'],
  ['Commerce', '.og-layout--product', 'media, details, purchase', 'media → details → purchase', 'media | details+purchase', 'Widened 2-track'],
  ['Commerce', '.og-layout--checkout', 'main, sidebar, purchase', 'main → sidebar → purchase', 'main | sidebar+purchase', 'Widened 2-track'],
  ['Commerce', '.og-layout--pricing', 'header, left, main, right, footer', 'header → left → main → right → footer', 'header / main / left right / footer', '3-track tiers: left main right'],
  ['Dashboards', '.og-layout--dashboard', 'header, sidebar, main, footer', 'header → sidebar → main → footer', 'header / sidebar main / footer', 'Widened sidebar + main'],
  ['Dashboards', '.og-layout--master-detail', 'sidebar, main, toolbar', 'sidebar → main → toolbar', 'sidebar main / toolbar', '3-track: sidebar main toolbar'],
  ['Media', '.og-layout--hero', 'main, media, overlay', 'main → media → overlay', 'main+overlay | media', 'Supports --og-columns-lg'],
  ['Media', '.og-layout--gallery', '.og-area children', 'auto-fit 15rem+ tracks', 'auto-fit 15rem+ tracks', 'Controlled via --og-min-track'],
  ['Media', '.og-layout--bento', 'main, media, details, overlay', 'main → media → details → overlay', 'main media / details overlay', '3-track: main spans left, details right'],
  ['Applications', '.og-layout--shell', 'navigation, toolbar, main, status', 'navigation → toolbar → main → status', 'nav / toolbar main / status', 'Widened 2-track'],
  ['Applications', '.og-layout--docs', 'navigation, main, sidebar', 'navigation → main → sidebar', 'navigation main sidebar', 'Widened 3-track'],
  ['Applications', '.og-layout--holy-grail', 'header, navigation, main, sidebar, footer', 'header → nav → main → sidebar → footer', 'header / nav main / sidebar / footer', '3-track: nav main sidebar'],
  ['Applications', '.og-layout--settings', 'header, navigation, main, footer', 'header → navigation → main → footer', 'header / nav main / footer', 'Nav spans beside main + footer'],
  ['Structural', '.og-layout--bar', 'left, main, right', 'left → main → right', 'auto | 1fr | auto (centered)', 'Supports --og-columns-lg'],
  ['Structural', '.og-layout--band', 'left, right', 'left → right', '0.75fr | 1.25fr (centered)', 'Supports --og-columns-lg'],
  ['Structural', '.og-layout--cards', '.og-area children', 'auto-fit 17rem+ cards', 'auto-fit 17rem+ cards', 'Controlled via --og-min-track'],
  ['Structural', '.og-layout--stack', '.og-area children', 'Single-column vertical stack', 'Single-column vertical stack', 'Uses --og-gap / --tight / --relaxed'],
];

export const allMatrixRows: [string, string, string, string, string, string][] = [
  ...existingMatrixRows,
  ...newRecipes.map(
    (r): [string, string, string, string, string, string] => [
      r.categoryLabel,
      `.og-layout--${r.id}`,
      r.regions,
      r.mobileSummary,
      r.mediumSummary,
      r.wideSummary,
    ],
  ),
];
