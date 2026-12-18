'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { products, type Product } from '@/lib/catalog'

type Line = { slug: string, size: string, quantity: number }
type Store = { wishlist: string[], bag: Line[], name: string }
const initial: Store = { wishlist: [], bag: [], name: '' }
const storageKey = '3-sisters-fashion-v1'

function useShoppingState() {
  const [state, setState] = useState(initial)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
      if (saved) {
        const wishlist = products.filter(p => saved.wishlist.includes(p.slug)).map(p => p.slug)
        const bag = saved.bag.filter((line: Line) => Number.isSafeInteger(line.quantity)
          && line.quantity > 0 && products.some(p => p.slug === line.slug && p.sizes.includes(line.size)))
        setState({ wishlist, bag, name: typeof saved.name === 'string' ? saved.name : '' })
      }
    } catch { /* Start with an empty bag when storage is unavailable. */ }
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(storageKey, JSON.stringify(state)) }
      catch { /* Shopping still works in memory. */ }
    }
  }, [state, ready])

  function toggle(slug: string) {
    setState(prev => ({ ...prev, wishlist: prev.wishlist.includes(slug)
      ? prev.wishlist.filter(s => s !== slug) : [...prev.wishlist, slug] }))
  }
  function adjust(product: Product, size: string, change: number) {
    setState(prev => {
      const matches = (line: Line) => line.slug === product.slug && line.size === size
      const bag = prev.bag.some(matches) ? prev.bag.map(line =>
        matches(line) ? { ...line, quantity: line.quantity + change } : line
      ) : [...prev.bag, { slug: product.slug, size, quantity: change }]
      return { ...prev, bag: bag.filter(line => line.quantity > 0) }
    })
  }
  return { ...state, toggle, adjust, rename: (name: string) => setState(prev => ({ ...prev, name })) }
}

const Shopping = createContext<ReturnType<typeof useShoppingState> | null>(null)
export function ShopProvider({ children }: { children: ReactNode }) {
  return <Shopping.Provider value={useShoppingState()}>{children}</Shopping.Provider>
}
export function useStore() {
  const store = useContext(Shopping)
  if (!store) throw new Error('Missing ShopProvider')
  return store
}
