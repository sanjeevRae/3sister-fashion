import { ShopProvider } from './store'
import type { Metadata } from 'next'
import './styles.css'

export const metadata: Metadata = {
  title: { default: '3 Sisters Fashion', template: '%s | 3 Sisters Fashion' },
  description: 'Explore knitwear, coats, dresses and more from 3 Sisters Fashion in New Baneshwor, Kathmandu. Delivery across Nepal.',
  icons: { icon: '/monogram.svg' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-NP"><body><ShopProvider>{children}</ShopProvider></body></html>
}
