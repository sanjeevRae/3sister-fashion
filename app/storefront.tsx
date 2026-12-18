'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import { categories, collection, money, products, shop, type Product } from '@/lib/catalog'
import { Header, Footer } from './navigation'
import { useStore } from './store'
import { Account, Bag, Details, Favorite } from './shopping'


function Card({ product }: { product: Product }) {
  const { images, name, color, price, href } = product
  return <article className="card">
    <Link href={href}>
      <div className="photo">
        <img loading="lazy" src={images[0]} alt={name + ' in ' + color}/>
        {images[1] && <img className="alternate" loading="lazy" src={images[1]} alt=""/>}
      </div>
      <div className="caption"><h3>{name}</h3><span>{money(price)}</span></div>
      <p>{color}</p>
    </Link>
    <Favorite product={product}/>
  </article>
}

function Home() {
  const rail = useRef<HTMLDivElement>(null)
  function slide(direction: number) {
    const row = rail.current!
    const max = row.scrollWidth - row.clientWidth
    const next = row.scrollLeft + direction * (row.clientWidth + 18)
    const left = direction > 0 && row.scrollLeft >= max - 1 ? 0
      : direction < 0 && row.scrollLeft < 1 ? max : next
    row.scrollTo({ left, behavior: 'smooth' })
  }
  return <>
    <section className="hero">
      <img src="/winter.webp" alt="Garnet knitwear layered with an ivory coat" fetchPriority="high"/>
      <div>
        <p className="eyebrow">New collection</p>
        <h1>The Winter Edit</h1>
        <Link className="cta light" href={shop}>Shop the collection <ArrowRight/></Link>
      </div>
    </section>
    <section className="arrivals">
      <div className="sectionHead">
        <h2>New arrivals</h2>
        <Link href={shop}>View all</Link>
        <button aria-label="Previous products" onClick={() => slide(-1)}><ArrowLeft/></button>
        <button aria-label="Next products" onClick={() => slide(1)}><ArrowRight/></button>
      </div>
      <div className="rail" ref={rail}>
        {products.slice(0, 12).map(product => <Card product={product} key={product.slug}/>)}
      </div>
    </section>
    <section className="categoryLinks">
      <p className="eyebrow">Shop by category</p>
      <div>{categories.map(c => <Link href={collection(c)} key={c}>{c}<ArrowUpRight/></Link>)}</div>
    </section>
  </>
}

function Listing({ path }: { path: string }) {
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('')
  const { wishlist } = useStore()
  const category = categories.find(c => collection(c) === path)
  const searching = path === '/search'
  const saved = path === '/wishlist'
  const title = searching ? 'Search' : saved ? 'Wishlist' : category || 'Shop all'
  const results = products.filter(p => {
    if (saved) return wishlist.includes(p.slug)
    if (category) return p.category === category
    const description = [p.category, p.name, p.color].join(' ').toLowerCase()
    return query.toLowerCase().trim().split(/\s+/).every(word => description.includes(word))
  })
  if (order) results.sort((a, b) => (a.price - b.price) * (order === 'asc' ? 1 : -1))

  return <section className="listing page">
    <h1>{title}</h1>
    {searching && <label className="field"><Search/><input type="search" aria-label="Search products"
      placeholder="Search by product, category or colour" value={query} autoFocus onChange={e => setQuery(e.target.value)}/></label>}
    {!searching && !saved && <div className="filters">
      <Link href={shop} aria-current={!category ? 'page' : undefined}>All</Link>
      {categories.map(c => <Link href={collection(c)} key={c} aria-current={c === category ? 'page' : undefined}>{c}</Link>)}
    </div>}
    {results.length ? <>
      <div className="sort"><span>{results.length} {results.length === 1 ? 'product' : 'products'}</span>
        <select value={order} aria-label="Sort products" onChange={e => setOrder(e.target.value)}>
          <option value="">Featured</option>
          <option value="asc">Price low to high</option>
          <option value="desc">Price high to low</option>
        </select>
      </div>
      <div className="grid">{results.map(product => <Card key={product.slug} product={product}/>)}</div>
    </> : <div className="empty">
      <p>{saved ? 'Tap the heart on a product to save it here.' : 'No matches found. Try another colour or style.'}</p>
      <Link className="cta" href={shop}>Shop all</Link>
    </div>}
  </section>
}

export function Storefront({ path }: { path: string }) {
  const product = products.find(p => p.href === path)
  return <>
    <Header/>
    <main>
      {path === '/' ? <Home/>
        : path === '/cart' ? <Bag/>
        : path === '/account' ? <Account/>
        : product ? <Details product={product} key={product.slug}/>
        : <Listing path={path} key={path}/>}
    </main>
    <Footer/>
  </>
}
