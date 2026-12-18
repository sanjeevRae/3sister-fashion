import { documentFor, paths } from '@/lib/theme'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return paths.map((path) => ({ slug: path.split('/').filter(Boolean) }))
}

export async function GET(_request: Request, context: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await context.params
  return new Response(documentFor('/' + slug.join('/')), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
