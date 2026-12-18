// Frontend-only shopping state for the original theme's controls and drawers.
document.addEventListener('DOMContentLoaded', () => {
  const one = (selector, root = document) => root.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const products = JSON.parse(one('#catalog').textContent)
  const signature = one('.signature')
  if (signature) {
    for (const film of all('.hero__video video')) {
      film.addEventListener('timeupdate', () => {
        if (film.offsetWidth) signature.classList.toggle('fade', film.currentTime > 2.8)
      })
    }
  }
  const pills = all('.js-sticky-bar-pill')
  document.addEventListener('click', (e) => {
    if (e.target.closest('.js-product-sticky-btn')) return
    const active = e.target.closest('.js-sticky-bar-pill')
    for (const pill of pills) {
      pill.classList.toggle(
        'is-open',
        pill === active && !e.target.closest('.js-sticky-bar-dropdown') && !pill.classList.contains('is-open'),
      )
    }
  })
  const lookup = (slug) => products.find((p) => p.slug === slug)
  const money = (value) => 'Rs. ' + value.toLocaleString('en-IN')
  const key = '3-sisters-fashion-v1'
  const state = { wishlist: [], bag: [], name: '' }
  try {
    const stored = JSON.parse(localStorage.getItem(key))
    if (stored) {
      state.wishlist = stored.wishlist.filter(lookup)
      state.bag = stored.bag.filter(
        (line) =>
          lookup(line.slug)?.sizes.includes(line.size) &&
          Number.isSafeInteger(line.quantity) &&
          line.quantity > 0,
      )
      if (typeof stored.name === 'string') state.name = stored.name
    }
  } catch {
    /* Storage can be disabled. */
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* In-memory session */
    }
  }
  function updateBag() {
    let count = 0,
      total = 0
    one('.js-cart-lines').innerHTML = state.bag
      .map(({ slug, size, quantity }, i) => {
        const p = lookup(slug)
        count += quantity
        total += quantity * p.price
        return `<div class="product product--line js-cart-line">
        <a class="product__image" href="${p.href}"><img src="${p.images[0]}" alt="${p.name}"></a>
        <div class="product__content">
          <a class="product__title" href="${p.href}">${p.name}</a>
          <ul class="product__options"><li>${p.color} · ${size}</li></ul>
          <div class="product__actions">
            <div class="product__quantity">
              <button type="button" data-line="${i}" data-change="-1" aria-label="Decrease quantity">−</button>
              <span>${quantity}</span>
              <button type="button" data-line="${i}" data-change="1" aria-label="Increase quantity">+</button>
            </div>
            <div class="product__remove"><button type="button" data-line="${i}" data-change="-${quantity}">Remove</button></div>
          </div>
          <div class="product__price"><span class="product__price-total-final">${money(p.price * quantity)}</span></div>
        </div></div>`
      })
      .join('')
    all('.js-cart-counter').forEach((el) => {
      el.textContent = count
      if (!el.closest('.header__cart-counter-desktop,.drawer__nav')) el.classList.toggle('is-hidden', !count)
    })
    one('.js-cart-total-price').textContent = money(total)
    all('.drawer--cart .drawer__footer,.js-cart-lines,.drawer__section--total').forEach((el) =>
      el.classList.toggle('is-visible', !!count),
    )
    one('.drawer__section--empty').classList.toggle('is-visible', !count)
    save()
  }
  function add(slug, size) {
    if (!lookup(slug)?.sizes.includes(size)) return
    const line = state.bag.find((item) => item.slug === slug && item.size === size)
    if (line) line.quantity++
    else state.bag.push({ slug, size, quantity: 1 })
    updateBag()
    one('.header__cart button').click()
  }
  one('#drawer-cart-form').addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.bag.length) return
    const list = state.bag.map(({ slug, size, quantity }) => {
      const p = lookup(slug)
      return quantity + ' × ' + p.name + ' (' + p.color + ', ' + size + ')'
    })
    location.href =
      'https://wa.me/9779851352207?text=' +
      encodeURIComponent(
        'Hello 3 Sisters Fashion, could you confirm the prices and availability of these items?\n' +
          list.join('\n'),
      )
  })
  updateBag()
  if (location.pathname === '/cart') one('.header__cart button').click()

  const matches = (p, q) =>
    q
      .toLowerCase()
      .split(/\s+/)
      .every((word) => [p.name, p.color, p.category].join(' ').toLowerCase().includes(word))
  const input = one('.js-predictive-search-input')
  const suggestions = one('.js-predictive-search-results')
  const initial = suggestions.innerHTML
  function suggest() {
    const query = input.value.trim()
    const hits = products.filter((p) => matches(p, query)).slice(0, 8)
    suggestions.innerHTML = !query
      ? initial
      : !hits.length
        ? '<div class="drawer__suggestions-empty">No products found</div>'
        : '<div class="drawer__suggestions-title">Suggestions</div><div class="drawer__suggestions-grid">' +
          hits
            .map(
              (p) =>
                `<a href="${p.href}"><img src="${p.images[0]}" alt="">${p.name} · ${p.color}<br>${money(p.price)}</a>`,
            )
            .join('') +
          '</div>'
    one('.drawer--search .drawer__footer').classList.toggle('is-visible', !!query)
  }
  input.addEventListener('input', suggest)
  const grid = one('.products--grid')
  const query = new URLSearchParams(location.search).get('q') || ''
  const wishlist = location.pathname.endsWith('/wishlist')
  const search = location.pathname === '/search'
  const entries = grid
    ? all('.product--teaser', grid).map((el) => ({ el, p: lookup(one('[data-save]', el).dataset.save) }))
    : []
  // Preserve the theme's initial 28-item grid and progress bar without fetching another page.
  const progress = one('#pagination-counter-bar')
  let limit = 28
  let matchesNow = entries
  function showPage() {
    const shown = Math.min(limit, matchesNow.length)
    matchesNow.forEach(({ el }, i) => {
      el.hidden = i >= shown
    })
    one('#pagination-counter-bar-fill').style.width = (shown / (matchesNow.length || 1)) * 100 + '%'
    one('#pagination-counter-bar-text').textContent =
      shown + ' of ' + matchesNow.length + (matchesNow.length === 1 ? ' product' : ' products')
    window.dispatchEvent(new Event('resize'))
  }
  if (grid) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && limit < matchesNow.length) {
          limit += 28
          showPage()
        }
      },
      { rootMargin: '500px' },
    ).observe(progress)
    showPage()
  }
  function filter() {
    if (!grid) return
    const cats = all('.filters input:checked').map((el) => el.value)
    const sort = one('.filters__sortby-list').value
    const visible = entries.filter(
      ({ p }) =>
        (!search || matches(p, query)) &&
        (!wishlist || state.wishlist.includes(p.slug)) &&
        (!cats.length || cats.includes(p.category)),
    )
    if (sort)
      visible.sort(
        ({ p: a }, { p: b }) =>
          (sort.startsWith('price') ? a.price - b.price : a.name.localeCompare(b.name)) *
          (sort.endsWith('descending') ? -1 : 1),
      )
    grid.replaceChildren(...visible.map(({ el }) => el))
    const count = visible.length + (visible.length === 1 ? ' product' : ' products')
    all('.collection__count,.collection__header-count').forEach((el) => (el.textContent = count))
    matchesNow = visible
    limit = 28
    showPage()
    one('.drawer--filters .drawer__footer .btn__label').textContent = 'Show ' + count
    one('.collection__empty').hidden = !!visible.length
    window.dispatchEvent(new Event('resize'))
  }
  if (grid) {
    grid.insertAdjacentHTML(
      'afterend',
      '<div class="collection__empty" hidden>No products here yet. <a class="cta cta--primary" href="/collections/all">Shop all</a></div>',
    )
    one('.filters').addEventListener('change', filter)
    if (search) {
      input.value = query
      if (query) one('.collection__title').textContent = 'Search · ' + query
      else one('.header__search button').click()
    }
    if (search || wishlist) filter()
  }
  function saved() {
    all('.wkh-counter').forEach((el) => (el.textContent = state.wishlist.length))
    all('[data-save]').forEach((el) =>
      el.setAttribute('aria-pressed', state.wishlist.includes(el.dataset.save)),
    )
  }
  saved()
  const form = one('.product__form')
  const size = one('.js-product-size')
  function selectSize(value) {
    size.value = value
    one('.product__option-error-message').removeAttribute('role')
    one('.js-sticky-bar-size-value').textContent = value
    all('.js-fake-select-option,.js-sticky-bar-size').forEach((el) =>
      el.classList.toggle('is-selected', el.dataset.value === value),
    )
    one('.js-sticky-bar-error').classList.remove('is-visible')
  }
  form?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!size.value) return one('.product__option-error-message').setAttribute('role', 'alert')
    add(form.dataset.handle, size.value)
  })
  document.addEventListener('click', (e) => {
    const target = (selector) => e.target.closest(selector)
    const saveButton = target('[data-save]')
    if (saveButton) {
      e.preventDefault()
      const slug = saveButton.dataset.save
      if (state.wishlist.includes(slug)) state.wishlist = state.wishlist.filter((s) => s !== slug)
      else state.wishlist.push(slug)
      save()
      if (wishlist) filter()
      saved()
    }
    const line = target('[data-line]')
    if (line) {
      state.bag[line.dataset.line].quantity += Number(line.dataset.change)
      state.bag = state.bag.filter((item) => item.quantity > 0)
      updateBag()
    }
    const choice = target('.js-fake-select-option,.js-sticky-bar-size')
    if (choice) selectSize(choice.dataset.value)
    const open = target('.product__actions-open')
    if (open) one('.product__actions', open.parentElement).classList.add('is-visible')
    const quick = target('[data-add]')
    if (quick) {
      quick.closest('.product__actions').classList.remove('is-visible')
      add(quick.dataset.add, quick.dataset.size)
    }
    const look = target('.product__look a')
    if (look) {
      e.preventDefault()
      one('#related').scrollIntoView({ behavior: 'smooth' })
    }
  })
  all('.js-fake-select-option').forEach((el) =>
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        el.click()
      }
    }),
  )
  const profile = one('#profile')
  if (profile) {
    const name = profile.elements.namedItem('name')
    name.value = state.name
    profile.addEventListener('submit', (e) => {
      e.preventDefault()
      state.name = name.value.trim()
      save()
      one('[role=status]', profile).textContent = 'Welcome, ' + state.name
    })
  }
  one('#newsletter').addEventListener('submit', (e) => {
    e.preventDefault()
    e.currentTarget.reset()
    one('.footer__newsletter-cnil').textContent =
      'Thank you for your interest. Email sign-up is disabled in this demo.'
  })
})
