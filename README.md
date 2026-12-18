# Rouje clone — LOCAL PRIVATE design study

Exact local clone of https://www.rouje.com/ (French storefront) for private
study only. Pushed to https://github.com/sanjeevRae/demo-3 on Meena's
explicit order (2026-12-18). **Do not publish, deploy, or share** the clone,
its assets, or its copy. Not deployed.

## Run

All assets are in this repo, so a fresh clone works standalone:

```bash
git clone https://github.com/sanjeevRae/demo-3.git
cd demo-3
npm install
npm run build
npm run start        # http://127.0.0.1:3240/
# or: npm run dev    # same port 3240, dev mode
```

## How it works

The original is Shopify (theme schema 4.0.0, fr/EUR): Swiper sliders,
Fancybox v5 product zoom, lazysizes, Diatype + Panama + icomoon fonts,
CSS transitions, no GSAP/Lenis/jQuery. For pixel/animation accuracy this
clone preserves the original page documents, markup, copy (French),
theme CSS/JS, fonts and media verbatim, served by a Next.js (App Router,
TypeScript) catch-all route handler:

- `scripts/mirror.mjs` — all FR sitemap routes + extras + collection/blog
  pagination into `audit/raw/` (gzip) + `audit/manifest.json`.
- `scripts/mirror-linked.mjs` — internal routes linked but not in the
  sitemap (archived products, extra collections) + their pagination.
- `scripts/mirror-views.mjs` — product modal views
  (`?view=modal-email-alert`, `?view=modal-shop-the-look`).
- `scripts/download-assets.mjs` — theme assets, images, videos, flags,
  Judge.me CSS, and CSS-referenced fonts into `public/` at original
  `/cdn/shop/...` paths. One local file per unique Shopify image, fetched
  at the largest width pages reference (clamped 1000–2000px); all srcset
  variants point at it.
- `scripts/build-content.mjs` — cleans pages into `content/pages/`:
  strips GTM/Klaviyo/Gorgias/Yuma/Clarity/Judge.me loader/Shopify
  analytics and other trackers/apps, neutralizes the baked-in JWT and
  Klaviyo key, rewrites rouje.com CDN/internal URLs to local paths,
  extracts the product + card index used by the local APIs.
- `app/[[...slug]]/route.ts` — serves cleaned documents and local-only
  Shopify-shaped APIs so the original theme JS works untouched:
  `/cart.js`, `/cart/add.js`, `/cart/change.js`, `/cart/update.js`
  (in-memory cookie cart), `?section_id=` section rendering (incl.
  rebuilt `cart-lines` drawer lines in the theme's `product--line`
  markup), `/search/suggest?section_id=predictive-search-results`
  (real product cards), `/products/<handle>.js`, modal-options shell,
  `/localization`, account/contact/newsletter POSTs as local no-ops
  (data discarded, never logged or forwarded), `/checkout` disabled
  notice page. No real orders/data ever reach Rouje.
- `scripts/capture.mjs original|clone` — Playwright screenshots at
  1440×900 and 390×844 (home, collection, product, content page, blog)
  + interactions. Original is route-fulfilled through Node fetch
  (Chromium cannot use the VM proxy directly); trackers blocked there.

## Coverage (2026-12-17)

2,226 routes mirrored, all HTTP 200 except the intentional 404 template:
home 1, products 729 (550 sitemap + 179 linked/archived), collections 262
(215 sitemap + linked + `/collections/all`), pages 114, blogs 4,
articles 92, pagination 123, modal views 890, policies 4, account 2,
search 2, cart/collections redirect shells, 404 1. 195 redirect routes
reproduced. Other locales (/en/, /de-de/, … 24 in the sitemap index) are
**not** cloned — FR only; locale links land on the local 404 page.
Beauty/selection article URLs return HTML fragments on the original
itself (modal content); reproduced as served. Two collections
(livres-taxes, promo-ok) are private-sales redirect shells, as original.

Assets: 8,913 files, 4.37 GB local — 8,526 images (1.60 GB), 264 videos
(2.76 GB, original HD mp4s), 22 theme CSS/JS, 26 CSS-referenced files
(Diatype/Panama/icomoon fonts + loaders), 72 flag SVGs, 3 external CSS.
One referenced asset 404s on the original itself (`logo_small.png`).

## Verified (reference/original/, reference/clone/, reference/recordings/)

Build passes (`npm run build`). Clone pages: 0 broken images, 0 external
requests, no console errors after the Addingwell proxy stub.
Heights (initial, before infinite-scroll appends): home 1440 clone 7159
vs original 7155; collection dresses 1440 clone 8701 = original 8701
(then infinite scroll appends page 2: 30 → 44 cards, docH 10677);
blog 1440 clone 5496 = original 5496; product 390 clone 5350 vs
original 5330. Some original captures are shorter because lazy images
had not loaded through the proxy route; clone loads them instantly.
Interactions verified on clone: megaroll menu hover, search drawer +
predictive search "robe" (10 real cards), cart drawer, size select,
add-to-cart (counter 1, drawer line, free-shipping progress, total),
back-in-stock modal on a sold-out product, collection infinite scroll,
mobile offcanvas menu. Swiper initialized on home/collection/product;
hero videos autoplay locally. Screenshots: `reference/clone/*.png`
(45) vs `reference/original/*.png` (45); data in each
`capture-data.json`.

## Known differences / external calls

- Stripped third parties (visual loss): Axeptio cookie banner, Gorgias +
  Yuma chat bubbles, Klaviyo popups, Wishlist King hearts/counter stay
  static at 0, Judge.me review widget (footer stars are static SVG and
  remain), Shopify Forms popups, social login, accelerated checkout
  buttons, EasyGift free-gift, Nosto recommendations. GTM/analytics/
  Clarity/Beyable/Rakuten/Shipup/Quanticfy removed — nothing phones home.
- Checkout is disabled (local notice page); cart is local in-memory only
  and resets when the server restarts. Account login/register, contact
  and newsletter forms are local no-ops. Back-in-stock modal renders
  (mirrored) but its Klaviyo submit is not wired.
- Collection filters/sort: drawer UI exact; applying filters returns the
  unfiltered section (server-side faceting not reproduced). Pagination /
  infinite scroll is real (mirrored pages).
- Full search page: `/search` and `/search?q=robe` mirrored; other
  queries serve the search template. Predictive search is fully local.
- Country/language selector renders with local flags; switching locale
  does not change language (FR clone only).
- Vimeo embeds on some pages still load from player.vimeo.com (content
  embeds, kept as on the original). External social links point outward.
- Video frames and the rotating topbar message differ by timing only.
- Recently-viewed / recommendations sections render empty locally.

Audit detail: `audit/manifest.json`, `audit/route-inventory.json`,
`audit/assets-inventory.json`, logs in `audit/*.log`.
