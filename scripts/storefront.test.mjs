import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'
import { categories, products, collection, shop } from '../lib/catalog.ts'

const port = 3241
const baseURL = 'http://127.0.0.1:' + port
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'],
  { stdio: 'inherit' },
)
let browser
try {
  for (let attempt = 0; attempt < 100; attempt++) {
    assert.equal(server.exitCode, null, 'Run npm run build before npm test')
    if (
      await fetch(baseURL)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break
    await delay(100)
  }
  assert.ok(products.length >= 50 && products.length <= 60)
  assert.ok(categories.length <= 10)
  assert.equal(new Set(products.map((p) => p.slug)).size, products.length)
  for (const path of [
    '/',
    shop,
    '/account',
    '/cart',
    '/wishlist',
    '/search',
    '/account/login',
    '/pages/wishlist',
    ...categories.map(collection),
    ...products.map((p) => p.href),
  ]) {
    const response = await fetch(baseURL + path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    assert.match(html, /<html [^>]*lang="en-NP"/)
    assert.match(html, /<title>[^<]*3 Sisters Fashion<\/title>/)
    assert.doesNotMatch(html, /rouje\.com|>Rouje|panier|nouveautés|recherche|€|FR \|/i)
  }
  assert.equal((await fetch(baseURL + '/products/unknown')).status, 404)
  console.log('All routes and metadata passed')
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const errors = []
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 860 } })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.setDefaultTimeout(5000)
    const button = (name) => page.getByRole('button', { name, exact: true })
    const checkWidth = async () =>
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        page.url() + ' overflows',
      )
    await page.goto('/', { waitUntil: 'networkidle' })
    await checkWidth()
    const click = (selector) => page.locator(selector).first().click()
    const mobile = width === 390
    const header = page.locator('header')
    assert.match(await header.textContent(), /NP \| RS/)
    assert.doesNotMatch(await page.locator('body').innerText(), /Rouje|Nouveautés|Panier|Recherche/i)
    const video = page.locator('.hero__video video:visible')
    await page.waitForFunction(() =>
      [...document.querySelectorAll('video')].some((v) => v.offsetWidth && v.currentTime > 0.1),
    )
    assert.equal(await video.getAttribute('src'), mobile ? '/mobile.mp4' : '/desktop.mp4')
    assert.equal(
      await page.locator('.hero--top-page').evaluate((el) => Math.round(el.offsetHeight)),
      mobile ? 693 : 810,
    )
    await page.waitForSelector('.section--products .swiper-initialized')
    const rail = page.locator('.section--products .products.swiper').first()
    const index = await rail.evaluate((el) => el.swiper.realIndex)
    if (mobile) {
      await rail.scrollIntoViewIfNeeded()
      const { y } = await rail.boundingBox()
      await page.mouse.move(245, y + 115)
      await page.mouse.down()
      await page.mouse.move(35, y + 115, { steps: 12 })
      await page.mouse.up()
    } else await click('.section--products .swiper-button-next-products')
    await page.waitForFunction(
      (before) => document.querySelector('.section--products .products.swiper').swiper.realIndex !== before,
      index,
    )
    await page.evaluate(() => scrollTo(0, 0))
    if (mobile) {
      await click('.header__burger')
      await click('.js-open-slide')
      await click('.mobile-panel-slide a[href="/collections/coats"]')
    } else {
      await page.hover('.js-megaroll-toggle > a')
      await click('.megaroll a[href="/collections/coats"]')
    }
    await page.waitForURL('/collections/coats')
    assert.equal(
      await page.locator('.products--grid .product').count(),
      products.filter((p) => p.category === 'Coats').length,
    )
    await page.goto(shop)
    await checkWidth()
    const cards = page.locator('.products--grid .product')
    assert.equal(await cards.count(), products.length)
    await page.locator('#pagination-counter-bar').scrollIntoViewIfNeeded()
    await cards.last().waitFor({ state: 'visible' })
    await page.evaluate(() => scrollTo(0, 0))
    await click(
      '.js-collection-view[data-device=' +
        (mobile ? 'mobile' : 'desktop') +
        '][data-view="' +
        (mobile ? '1' : '2') +
        '"]',
    )
    assert.equal(
      await page.locator('.collection').getAttribute('data-view-' + (mobile ? 'mobile' : 'desktop')),
      mobile ? '1' : '2',
    )
    await click('.collection__header-filters')
    await click('.filters__group-title')
    await click('.filters input[value="Coats"]+span')
    await page.locator('.filters__sortby-list').selectOption('price-ascending')
    await click('.drawer--filters .drawer__footer button')
    assert.equal(await cards.count(), products.filter((p) => p.category === 'Coats').length)
    const prices = await page.locator('.products--grid .product__price').allTextContents()
    assert.ok(prices.every((p) => /^Rs\. [\d,]+$/.test(p)))
    assert.deepEqual(prices, [...prices].sort())
    await click('header [data-trigger=search]:visible')
    await page.fill('.js-predictive-search-input', 'check coat')
    await click('.drawer__suggestions-grid a')
    await page.waitForURL(products[0].href)
    await checkWidth()
    await click('.product__form [data-save]')
    assert.equal(await page.locator('header .wkh-counter').textContent(), '1')
    if (!mobile) {
      await click('.product__photos-grid-item')
      await page.waitForSelector('.fancybox__container')
      await page.keyboard.press('Escape')
    } else {
      await page.waitForSelector('.product__gallery-content .swiper-initialized')
    }
    await click('.js-product-button')
    await page.waitForSelector('.product__option-error-message[role=alert]')
    await click('.js-fake-select-option[data-value=M]')
    await click('.js-product-button')
    await page.waitForSelector('.drawer--cart.is-visible')
    await button('Increase quantity').click()
    assert.equal(await page.locator('.js-cart-total-price').textContent(), 'Rs. 11,700')
    await page.goto('/cart')
    await page.waitForSelector('.drawer--cart.is-visible')
    assert.equal(await page.locator('.js-cart-total-price').textContent(), 'Rs. 11,700')
    await page.route('https://wa.me/**', (route) => route.abort())
    const request = page.waitForRequest('https://wa.me/**')
    await click('[name=checkout]')
    assert.match(new URL((await request).url()).searchParams.get('text'), /2 × Long Check Coat \(Charcoal, M\)/)
    await page.goto('/cart')
    await click('[data-change="-2"]')
    await page.waitForSelector('.drawer__section--empty.is-visible .drawer__section-title')
    await page.goto('/wishlist')
    assert.equal(await cards.count(), 1)
    await click('.wishlist-bookmark')
    assert.equal(await cards.count(), 0)
    await page.goto('/account')
    await page.getByLabel('First name').fill('Maya')
    await click('#profile button')
    await page.getByText('Welcome, Maya').waitFor()
    if (mobile) {
      const sources = new Set(products.flatMap((p) => p.images))
      for (let i = 1; i <= 101; i++) assert.ok(sources.has('/images/' + i + '.webp'))
      await page.evaluate(
        async (urls) => {
          for (const src of urls) {
            const image = new Image()
            image.src = src
            await image.decode()
          }
        },
        [...sources, '/monogram.svg', '/winter.webp'],
      )
      console.log(sources.size, 'catalogue images decoded')
    }
    await page.close()
    console.log(width, 'px theme and shopping flow passed')
  }
  assert.deepEqual(errors, [])
} finally {
  server.kill()
  await browser?.close()
}
