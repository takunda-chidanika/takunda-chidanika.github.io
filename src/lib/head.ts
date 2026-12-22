// The tags that differ from page to page: title, description, link preview and address.
import { SITE } from '@/content'

export function pageHead(o: { title: string; description: string; path: string; ogDescription?: string; index?: boolean }) {
  const url = SITE + o.path
  return {
    title: o.title,
    link: [{ rel: 'canonical', href: url }],
    meta: [
      { name: 'description', content: o.description },
      { property: 'og:title', content: o.title },
      { property: 'og:description', content: o.ogDescription ?? o.description },
      { property: 'og:url', content: url },
      ...(o.index === false ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    ],
  }
}
