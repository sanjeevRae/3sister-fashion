window.Shopify = { designMode: false }
window.theme = {
  strings: {
    product: { addToCart: 'Add to bag', success: 'Added to bag', unavailable: 'Unavailable' },
    cart: { product: 'product', products: 'products' },
  },
  settings: {
    cartDrawer: true,
    shopName: '3 Sisters Fashion',
    shopMarket: 'np',
    shopMarketCountries: ['np'],
    moneyFormat: 'Rs. {{ amount_no_decimals }}',
    currentLanguage: 'en',
    trackingDataLayer: false,
    cartDelivery: { amount: 0, message: 'Delivery across Nepal', success: 'Delivery across Nepal' },
  },
  user: { cart: { items: [], currency: 'NPR', item_count: 0, total_price: 0 }, jwt: null, shopLocale: 'en' },
  routes: {
    rootPath: '/',
    currentUrl: location.pathname,
    currentFullUrl: location.href,
    searchUrl: '/search',
    accountUrl: '/account',
  },
}
