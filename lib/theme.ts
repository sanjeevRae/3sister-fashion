import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { categories, collection, money, products, shop, whatsapp, type Product } from './catalog'

// Keep the original theme DOM and its animation hooks. Only values from the
// bundled catalogue and the static templates are interpolated here.
const templates = new Map<string, string>()
function render(template: string, data: Record<string, string | number> = {}) {
  let source = templates.get(template)
  if (!source) {
    source = readFileSync(join(process.cwd(), 'templates', template + '.html'), 'utf8')
    templates.set(template, source)
  }
  return source.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (!(name in data)) throw new Error('Missing ' + template + ' field ' + name)
    return String(data[name])
  })
}

const mark = readFileSync(join(process.cwd(), 'public/monogram.svg'), 'utf8')
const logo = `<svg viewBox="0 0 320 130" role="img" aria-label="3 Sisters Fashion" fill="currentColor">
  ${mark.replace('<svg ', '<svg x="131" y="0" width="58" height="79" ')}
  <text x="160" y="111" text-anchor="middle" font-family="Times New Roman,serif" font-size="46" letter-spacing="-1">3SISTERS</text>
  <text x="160" y="128" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" letter-spacing="1.7">FASHION COLLECTION</text></svg>`
const bookmark =
  '<svg width="13" height="16" viewBox="0 0 13 16" stroke="currentColor" fill="none"><path d="M1 1H12V15L6.5 11L1 15Z"/></svg>'
const photo = (p: Product, src: string) =>
  `<img src="${src}" alt="${p.name} in ${p.color}" width="576" height="720" loading="lazy" decoding="async">`

function card(p: Product) {
  const images = p.images
    .slice(0, 4)
    .map((src) => '<div class="swiper-slide">' + photo(p, src) + '</div>')
    .join('')
  const sizes = p.sizes
    .map((s) => `<button class="product__actions-size" data-add="${p.slug}" data-size="${s}">${s}</button>`)
    .join('')
  const html = render('card', {
    id: products.indexOf(p) + 1,
    slug: p.slug,
    name: p.name + ' · ' + p.color,
    href: p.href,
    badge: p.concept ? 'Sample' : 'New',
    price: money(p.price),
    images,
    sizes,
    bookmark,
  })
  return p.images.length > 1 ? html : html.replace('data-has-slider="true"', 'data-has-slider="false"')
}

function rail(id: string, title: string, items: Product[], href = shop) {
  const slides = items.map((p) => '<div class="swiper-slide">' + card(p) + '</div>').join('')
  return render('rail', { id, title, href, slides })
}

function detail(p: Product) {
  const variants = products.filter((item) => item.name === p.name)
  const dots = (sticky: boolean) =>
    variants
      .map((item) => {
        const css = sticky ? 'product__sticky-bar-dropdown-color' : 'product-colors__dot'
        return `<a class="${css}${p === item ? ' is-active' : ''}" title="${item.color}" aria-label="${item.color}" href="${item.href}" style="--color:url(${item.images[0]})"></a>`
      })
      .join('')
  const media = (mobile: boolean) =>
    p.images
      .map((src, i) => {
        const attrs = `data-src="${src}" data-thumb="${src}" data-fancybox="gallery-${mobile ? 'mobile' : 'desktop'}"`
        const look =
          '<div class="product__look"><a class="cta cta--secondary" href="#related">Shop the look</a></div>'
        if (!mobile)
          return `<div class="product__photos-grid-item" ${attrs}>${photo(p, src)}${i === 1 ? look : ''}</div>`
        return `<div class="swiper-slide js-product-slide" data-index="${i}"><div class="product__gallery-media product__gallery-media--image" ${attrs}>${photo(p, src)}</div></div>`
      })
      .join('')
  return render('product', {
    id: products.indexOf(p) + 1,
    slug: p.slug,
    href: p.href,
    name: p.name,
    colour: p.color,
    price: money(p.price),
    cents: p.price * 100,
    first: p.images[0],
    intro: p.color + ' · ' + p.category + (p.concept ? ' · Sample style' : ''),
    description:
      p.name +
      ' in ' +
      p.color.toLowerCase() +
      '. ' +
      (p.concept
        ? 'Illustrative sample for the demo collection. Confirm availability with the boutique.'
        : 'From the 3 Sisters Fashion collection in New Baneshwor, Kathmandu.'),
    ask: whatsapp('Hello 3 Sisters Fashion, is the ' + p.name + ' in ' + p.color + ' available?'),
    grid: media(false),
    slides: media(true),
    colours: dots(false),
    stickyColours: dots(true),
    range: 'Demo sizes' + (p.category === 'Boots' ? ' (EU)' : '') + ' · ' + p.sizes.join(' / '),
    options: p.sizes.map((s) => `<option value="${s}">${s}</option>`).join(''),
    sizes: p.sizes
      .map(
        (s) => `<li class="fake-select__option js-fake-select-option" data-value="${s}" tabindex="0">${s}</li>`,
      )
      .join(''),
    stickySizes: p.sizes
      .map(
        (s) =>
          `<button type="button" class="product__sticky-bar-dropdown-size js-sticky-bar-size" data-value="${s}">${s}</button>`,
      )
      .join(''),
    rail: rail('related', 'Shop the look', products.filter((item) => item.name !== p.name).slice(0, 12)),
    categories: render('categories'),
  })
}

export const paths = [
  '/',
  shop,
  ...categories.map(collection),
  ...products.map((p) => p.href),
  '/wishlist',
  '/pages/wishlist',
  '/search',
  '/account',
  '/account/login',
  '/cart',
]

function page(path: string) {
  if (path === '/' || path === '/cart')
    return {
      title: '',
      type: 'index',
      main: render('home', {
        first: rail('collection', 'New collection', products.slice(0, 16)),
        second: rail(
          'knits',
          'Knitwear',
          products.filter((p) => p.category === 'Knitwear').slice(0, 16),
          collection('Knitwear'),
        ),
      }),
    }
  if (path.startsWith('/account'))
    return { title: 'My account', type: 'login', main: render('account', { logo }) }
  const p = products.find((item) => item.href === path)
  if (p)
    return { title: p.name + ' · ' + p.color, type: 'product template-product-rouje-example', main: detail(p) }
  const category = categories.find((c) => collection(c) === path)
  const title =
    category || (path.endsWith('wishlist') ? 'Wishlist' : path === '/search' ? 'Search' : 'Products')
  const items = products.filter((p) => !category || category === p.category)
  const listing = render('collection', {
    title,
    number: items.length,
    count: items.length + ' products',
    cards: items.map(card).join(''),
  })
  const crumb = `<div class="breadcrumb breadcrumb--bottom"><a href="/">Home</a><span>${title}</span></div>`
  return {
    title,
    type: 'collection',
    main: listing.slice(0, listing.lastIndexOf('</div>')) + render('categories') + '</div>' + crumb,
  }
}

const assets = '/cdn/shop/t/3/assets/'
export function documentFor(path: string) {
  const { title, type, main } = page(path)
  const theme = ['vendors@theme', 'theme']
  const modules = type.startsWith('product') ? ['vendors@product', 'product'] : []
  const styles = [...theme, ...modules, ...(type === 'login' ? ['vendors@account', 'account'] : [])]
  const header = render('header', { logo })
  return `<!doctype html><html class="js" lang="en-NP"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title ? title + ' | ' : ''}3 Sisters Fashion</title>
    <meta name="description" content="Shop 3 Sisters Fashion in New Baneshwor, Kathmandu. Delivery across Nepal.">
    <link rel="icon" href="/monogram.svg">
    ${styles.map((s) => `<link rel="stylesheet" href="${assets + s}.min.css">`).join('')}
    <link rel="stylesheet" href="/boutique.css">
    <script src="/settings.js"></script>
    ${[...theme, ...modules].map((s) => `<script defer src="${assets + s}.min.js"></script>`).join('')}
    <script defer src="/mobile-menu.js"></script><script defer src="/shop.js"></script>
  </head><body class="template-${type}"><div class="page">
    ${type === 'index' || type === 'login' ? header : header.replace('header--light', 'header--dark')}
    ${main}${type.startsWith('product') ? '' : render('services')}${render('footer', { logo })}
    </div>${render('panels', { logo })}
    <script type="application/json" id="catalog">${JSON.stringify(products).replaceAll('<', '\\u003c')}</script>
  </body></html>`
}
