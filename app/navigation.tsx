'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { categories, collection, shop, phone } from '@/lib/catalog'
import { useStore } from './store'

function Logo() {
  return <Link href="/" className="logo" aria-label="3 Sisters Fashion home">
    <img src="/monogram.svg" width="39" height="54" alt="" />
    <span>3SISTERS<small>Fashion Collection</small></span>
  </Link>
}

export function Header() {
  const { bag, wishlist } = useStore()
  const count = bag.reduce((total, line) => total + line.quantity, 0)
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    function dismiss(event: Event) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  return <header>
    <div className="notice">Delivery across Nepal</div>
    <nav ref={nav} onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}
      onClick={e => { if ((e.target as Element).closest('a')) setOpen(false) }}>
      <div className="navGroup">
        <button className="shopToggle" aria-label="Shop" aria-expanded={open} aria-controls="shop-menu" onClick={() => setOpen(!open)}>
          <span>Shop</span><ChevronDown size={15} className="desktop"/>{open ? <X className="mobile"/> : <Menu className="mobile"/>}
        </button>
        <div id="shop-menu" hidden={!open}>
          <Link href={shop}>Shop all</Link>
          {categories.map(c => <Link key={c} href={collection(c)}>{c}</Link>)}
          <Link className="mobile" href="/account">Account</Link>
          <small className="mobile">NP | RS · English · Nepalese rupees</small>
        </div>
        <Link href="/search" aria-label="Search"><Search/><span>Search</span></Link>
        <small className="desktop" title="Nepal | Nepalese rupees">NP | RS</small>
      </div>
      <Logo/>
      <div className="navGroup">
        <Link href="/account" aria-label="Account" className="desktop"><UserRound/><span>Account</span></Link>
        <Link href="/wishlist" aria-label={'Wishlist (' + wishlist.length + ')'}><Heart/><span>Wishlist ({wishlist.length})</span>
          {wishlist.length > 0 && <b className="mobile">{wishlist.length}</b>}</Link>
        <Link href="/cart" aria-label={'Bag (' + count + ')'}><ShoppingBag/><span>Bag ({count})</span>
          {count > 0 && <b className="mobile">{count}</b>}</Link>
      </div>
    </nav>
  </header>
}

export function Footer() {
  return <footer>
    <div className="footerLinks">
      <Logo/>
      <section><h3>Shop</h3>
        <Link href={shop}>All products</Link>
        <Link href="/wishlist">Wishlist</Link>
        <Link href="/cart">Shopping bag</Link>
        <Link href="/account">Account</Link>
      </section>
      <section><h3>Visit us</h3>
        <p>New Baneshwor, Kathmandu<br/>Opposite the BICC water tank<br/>Nepal</p>
        <a href={'tel:+' + phone}>+977 9851352207</a>
      </section>
      <section><h3>Connect</h3>
        <a href={'https://wa.me/' + phone}>WhatsApp</a>
        <a href="https://www.tiktok.com/@3sisterfashioncollection">TikTok</a>
        <a href="https://www.facebook.com/people/3-Sisters-collection/61574378885520/">Facebook</a>
      </section>
    </div>
    <div className="finePrint"><span>© 3 Sisters Fashion</span><span>English · Nepal · Nepalese rupees (NPR)</span></div>
  </footer>
}
