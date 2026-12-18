import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { setTimeout as delay } from "node:timers/promises";
import { load } from "cheerio/slim";
import { chromium } from "playwright";

const port = 3241;
const baseURL = "http://127.0.0.1:" + port;
const index = JSON.parse(readFileSync("content/index.json"));
const coat = "/products/ferdinand-coat-uni-kaki";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "127.0.0.1"],
  { stdio: "inherit" },
);
let browser;

function original(path) {
  return gunzipSync(readFileSync("content/pages/" + index[path])).toString();
}

function media($) {
  return $(".main img, .main video, .main source")
    .toArray()
    .map((el) => ["src", "data-src", "srcset", "poster"].map((attr) => $(el).attr(attr)));
}

try {
  for (let i = 0; i < 100; i++) {
    assert.equal(server.exitCode, null, "Run npm run build first");
    if (
      await fetch(baseURL)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(150);
  }
  const home = load(await (await fetch(baseURL)).text());
  const categories = home(".megaroll__col-links a")
    .toArray()
    .map((el) => home(el).attr("href"));
  assert.ok(categories.length > 1 && categories.length <= 11);
  assert.equal(home(".header__menu--left .header__nav > li").length, 1);
  assert.equal(home(".header__menu--left .header__nav > li > a").text(), "Shop");
  assert.match(home("header").text(), /NP \| RS/);
  assert.equal(home("title").first().text(), "3 Sisters Fashion");
  for (const path of [
    "/",
    ...categories,
    coat,
    "/collections/all?page=2",
    "/account/login",
    "/pages/wishlist",
    "/search",
  ]) {
    const response = await fetch(baseURL + path);
    assert.equal(response.status, 200, path);
    const $ = load(await response.text());
    const baseline = load(original(path));
    assert.equal($("html").attr("lang"), "en-NP", path);
    assert.deepEqual(media($), media(baseline), path + " media");
    assert.deepEqual(
      $(".main")
        .children()
        .map((_, e) => $(e).attr("id"))
        .get(),
      baseline(".main")
        .children()
        .map((_, e) => baseline(e).attr("id"))
        .get(),
      path + " sections",
    );
    assert.equal($(".product--teaser").length, baseline(".product--teaser").length, path);
    assert.doesNotMatch($(".product__price-value").text(), /€/);
    assert.doesNotMatch(
      $("header").clone().find("style,script").remove().end().text(),
      /Nouveautés|Gift guide|Accessoires|Beauté|La marque|Recherche|Compte|Panier|€/i,
    );
  }
  console.log("Archived media, sections, counts, locale and navigation passed");
  const errors = [];
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  });
  for (const width of [1440, 390]) {
    const mobile = width === 390;
    const page = await browser.newPage({ baseURL, viewport: { width, height: mobile ? 844 : 900 } });
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(baseURL + "/")
        ? r.continue()
        : r.abort(),
    );
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(8000);
    const click = (selector) => page.locator(selector).first().click();
    await page.goto("/");
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".hero video")).some((v) => v.offsetWidth && v.currentTime > 0),
    );
    assert.equal(
      await page.locator(".hero--top-page").evaluate((el) => Math.round(el.offsetHeight)),
      mobile ? 695 : 810,
    );
    await page.waitForSelector(".main .section--products .swiper-initialized");
    if (mobile) {
      await click(".header__burger");
      await click(".js-open-slide");
      await click('.mobile-panel-slide a[href="/collections/dresses"]');
    } else {
      await page.hover(".js-megaroll-toggle > a");
      await click('.megaroll__col-links a[href="/collections/dresses"]');
    }
    await page.waitForURL("/collections/dresses");
    await click('header [data-trigger="search"]:visible');
    await page.fill(".js-predictive-search-input", "dress");
    await page.waitForSelector(".drawer__suggestions-grid .product--teaser");
    await page.goto(coat);
    const originalProduct = JSON.parse(load(original(coat))("script.js-product-json").text());
    const expected = originalProduct.price * 170;
    const price = page.locator(".product__card--header .js-product-price-final");
    assert.equal(Number(await price.getAttribute("data-price")), expected);
    if (!mobile) {
      await click(".product__photos-grid-item");
      await page.waitForSelector(".fancybox__container");
      await page.keyboard.press("Escape");
    } else {
      await page.waitForSelector(".product__gallery-content .swiper-initialized");
    }
    await click('.js-fake-select-option[data-value="36"]');
    const added = page.waitForResponse((r) => r.url().endsWith("/cart/add.js"));
    await click(".product__form .js-product-button");
    assert.ok((await added).ok());
    const cart = await (await page.request.get("/cart.js")).json();
    assert.equal(cart.currency, "NPR");
    assert.equal(cart.total_price, expected);
    assert.equal(cart.item_count, 1);
    await page.goto("/#cart");
    await page.waitForSelector(".drawer--cart.is-visible .js-cart-line");
    assert.match(await page.locator(".drawer--cart .js-cart-total-price").innerText(), /Rs\./i);
    await page.close();
    console.log(width, "px video, slider, menu, search, product and bag passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
