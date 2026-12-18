import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'
import { categories, products, collection, shop } from '../lib/catalog.ts'

const port = 3241
const baseURL = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'inherit' })
let browser
try {
  for (let attempt = 0; attempt < 100; attempt++) {
    assert.equal(server.exitCode, null, 'Run npm run build before npm test')
    if (await fetch(baseURL).then(r => r.ok).catch(() => false)) break
    await delay(100)
  }
  assert.ok(products.length >= 50 && products.length <= 60)
  assert.ok(categories.length <= 10)
  assert.equal(new Set(products.map(p => p.slug)).size, products.length)
  for (const path of ['/', shop, '/account', '/cart', '/wishlist', '/search',
    ...categories.map(collection), ...products.map(p => p.href)]) {
    const response = await fetch(baseURL + path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    assert.match(html, /<html lang="en-NP"/)
    assert.match(html, /<title>[^<]*3 Sisters Fashion<\/title>/)
    assert.doesNotMatch(html, /rouje|panier|nouveautés|recherche|€|FR \|/i)
  }
  assert.equal((await fetch(baseURL + '/products/unknown')).status, 404)
  console.log('All routes and metadata passed')
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
  })
  const errors = []
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 860 } })
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    page.setDefaultTimeout(5000)
    const button = name => page.getByRole('button', { name, exact: true })
    const checkWidth = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth), page.url() + ' overflows')
    await page.goto('/', { waitUntil: 'networkidle' })
    await checkWidth()
    await button('Next products').click()
    await page.waitForFunction(() => document.querySelector('.rail').scrollLeft > 0)
    await button('Shop').click()
    await page.locator('#shop-menu').getByText('Boots').click()
    await page.waitForURL('/collections/boots')
    assert.equal(await page.locator('.card').count(), 2)
    await page.locator('.filters').getByText('All', { exact: true }).click()
    await page.waitForURL(shop)
    assert.equal(await page.locator('.card').count(), products.length)
    await checkWidth()
    await page.getByLabel('Sort products').selectOption('asc')
    const prices = await page.locator('.caption span').allTextContents()
    assert.ok(prices.every(p => /^Rs\. [\d,]+$/.test(p)))
    assert.deepEqual(prices, [...prices].sort())
    await page.getByLabel('Search', { exact: true }).click()
    await page.getByRole('searchbox').fill('check coat')
    await page.locator('.card').first().waitFor()
    assert.equal(await page.locator('.card').count(), 1)
    await page.locator('.favorite').click()
    await page.getByLabel('Wishlist (1)').click()
    await page.locator('.card a').click()
    await button('View photo 2').click()
    assert.equal(await page.locator('.mainPhoto').getAttribute('src'), products[0].images[1])
    await checkWidth()
    await button('Add to bag').click()
    await page.getByText('Select a size to add this item.').waitFor()
    await button('M').click()
    await button('Add to bag').click()
    await page.waitForURL('/cart')
    await button('Increase quantity').click()
    await page.getByText('Rs. 11,700').first().waitFor()
    await page.reload({ waitUntil: 'networkidle' })
    await page.getByLabel('Bag (2)').waitFor()
    await checkWidth()
    const url = new URL(await page.locator('.bag .cta').getAttribute('href'))
    assert.equal(url.hostname, 'wa.me')
    assert.match(url.searchParams.get('text'), /2 × Long Check Coat \(Charcoal, M\)/)
    await button('Remove').click()
    await page.getByText('Your bag is empty.').waitFor()
    await page.locator('footer').getByText('Account').click()
    await page.getByLabel('First name').fill('Maya')
    await button('Save profile').click()
    await page.getByText('Welcome, Maya').waitFor()
    if (width === 390) {
      const sources = ['/monogram.svg', '/winter.webp', ...products.flatMap(p => p.images)]
      await page.evaluate(async urls => {
        for (const src of urls) {
          const image = new Image()
          image.src = src
          await image.decode()
        }
      }, sources)
      console.log(sources.length, 'images decoded')
    }
    await page.close()
    console.log(width, 'px shopping flow passed')
  }
  assert.deepEqual(errors, [])
} finally {
  server.kill()
  await browser?.close()
}
