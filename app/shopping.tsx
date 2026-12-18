'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Minus, Plus, ArrowUpRight } from 'lucide-react'
import { collection, money, products, shop, whatsapp, type Product } from '@/lib/catalog'
import { useStore } from './store'

export function Favorite({ product }: { product: Product }) {
  const { wishlist, toggle } = useStore()
  const saved = wishlist.includes(product.slug)
  return <button className="favorite" aria-label={'Save ' + product.name + ' in ' + product.color}
    aria-pressed={saved} onClick={() => toggle(product.slug)}>
    <Heart fill={saved ? 'currentColor' : 'none'} />
  </button>
}

export function Details({ product }: { product: Product }) {
  const { images, name, color, sizes, price, category, concept } = product
  const [photo, setPhoto] = useState(0)
  const [size, setSize] = useState('')
  const [error, setError] = useState(false)
  const { adjust } = useStore()
  const router = useRouter()
  function add() {
    if (!size) return setError(true)
    adjust(product, size, 1)
    router.push('/cart')
  }
  return <section className="details page">
    <div className="gallery">
      <img className="mainPhoto" src={images[photo]} alt={name + ' in ' + color + ', view ' + (photo + 1)}/>
      {images.length > 1 && <div className="thumbs">
        {images.map((src, i) => <button key={src} aria-label={'View photo ' + (i + 1)}
          aria-pressed={photo === i} onClick={() => setPhoto(i)}><img src={src} alt=""/></button>)}
      </div>}
    </div>
    <div className="info">
      <Link className="eyebrow" href={collection(category)}>{category}</Link>
      <h1>{name}</h1>
      <p>{money(price)}</p>
      <p>Colour · {color}</p>
      <p>Choose a size {category === 'Boots' && '(EU)'}</p>
      <div className="sizes">{sizes.map(value => <button key={value}
        aria-pressed={value === size} onClick={() => { setSize(value); setError(false) }}>{value}</button>)}</div>
      {error && <p role="alert">Select a size to add this item.</p>}
      <div className="actions"><button className="cta" onClick={add}>Add to bag</button><Favorite product={product}/></div>
      <p className="muted">{concept && 'Illustrative style. '}Please confirm the price and available sizes with the boutique.</p>
      <details><summary>Delivery and pickup</summary>
        <p>We deliver across Nepal. Contact us for delivery rates or visit our shop in New Baneshwor, Kathmandu.</p>
      </details>
      <a className="under" href={whatsapp('Hello 3 Sisters Fashion, is the ' + color + ' ' + name + (size ? ' in size ' + size : '') + ' available?')}>Ask about this style on WhatsApp</a>
    </div>
  </section>
}

export function Bag() {
  const { bag, adjust } = useStore()
  const lines = bag.map(line => ({ ...line, product: products.find(p => p.slug === line.slug)! }))
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const summary = lines.map(({ product, size, quantity }) =>
    quantity + ' × ' + product.name + ' (' + product.color + ', ' + size + ')').join('\n')
  return <section className="bag page">
    <h1>Shopping bag</h1>
    {!lines.length ? <div className="empty"><p>Your bag is empty.</p><Link href={shop} className="cta">Shop all</Link></div> : <>
      {lines.map(({ product, slug, size, quantity }) => <article className="line" key={slug + size}>
        <Link href={product.href}><img width="105" src={product.images[0]} alt={product.name}/></Link>
        <div><Link href={product.href}>{product.name}</Link>
          <p>{product.color} · Size {size}</p>
          <div className="qty">
            <button aria-label="Decrease quantity" onClick={() => adjust(product, size, -1)}><Minus/></button>
            <span>{quantity}</span>
            <button aria-label="Increase quantity" onClick={() => adjust(product, size, 1)}><Plus/></button>
          </div>
        </div>
        <div><span>{money(quantity * product.price)}</span>
          <button className="under" onClick={() => adjust(product, size, -quantity)}>Remove</button>
        </div>
      </article>)}
      <p className="total">Subtotal <span>{money(total)}</span></p>
      <p className="muted">Demo prices. Confirm availability, pricing and delivery with the boutique.</p>
      <a className="cta" href={whatsapp('Hello 3 Sisters Fashion, could you confirm availability and prices for the following items?\n' + summary)}>Inquire on WhatsApp <ArrowUpRight/></a>
      <Link href={shop} className="under">Continue shopping</Link>
    </>}
  </section>
}

export function Account() {
  const { name, rename } = useStore()
  return <section className="account page">
    <h1>{name ? 'Welcome, ' + name : 'My account'}</h1>
    <p>Your demo profile, wishlist and bag are saved in this browser.</p>
    {name ? <div>
      <Link className="cta" href="/wishlist">My wishlist</Link>
      <button className="under" onClick={() => rename('')}>Clear my name</button>
    </div> : <form onSubmit={e => {
      e.preventDefault()
      rename(String(new FormData(e.currentTarget).get('name')).trim())
    }}>
      <label className="field"><input aria-label="First name" placeholder="First name" name="name" required pattern=".*\S.*" maxLength={30}/></label>
      <button className="cta">Save profile</button>
    </form>}
  </section>
}
