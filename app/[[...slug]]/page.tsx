import { categories, collection, products, shop } from '@/lib/catalog'
import { Storefront } from '../storefront'

const pages = new Map<string, string>([
  ['/', '3 Sisters Fashion'],
  [shop, 'Shop all'],
  ['/wishlist', 'Wishlist'],
  ['/cart', 'Shopping bag'],
  ['/account', 'Account'],
  ['/search', 'Search'],
])
for (const category of categories) pages.set(collection(category), category)
for (const product of products) pages.set(product.href, product.name + ' – ' + product.color)

type Route = { params: Promise<{slug?: string[]}> }
export const dynamicParams = false

export function generateStaticParams() {
  return [...pages.keys()].map(path => ({ slug: path.split('/').slice(1).filter(Boolean) }))
}

async function getPath({ params }: Route) {
  return '/' + ((await params).slug || []).join('/')
}

export async function generateMetadata(route: Route) {
  const path = await getPath(route)
  return path === '/' ? {} : { title: pages.get(path) }
}

export default async function Page(route: Route) {
  return <Storefront path={await getPath(route)} />
}
