// The tags that differ from page to page: title, description, link preview and address.
import { SITE } from '@/content'

interface Preview { url: string; width: number; height: number; alt: string; large?: boolean }

/** The wide share image used by every page that does not bring its own. */
const sharePicture: Preview = {
  url: SITE + '/assets/og.jpg',
  width: 1200,
  height: 630,
  alt: 'Takunda Chidanika, Software and AI Engineer, Harare, Zimbabwe',
  large: true,
}

export function pageHead(o: {
  title: string
  description: string
  path: string
  ogDescription?: string
  index?: boolean
  type?: 'website' | 'profile'
  image?: Preview
}) {
  const url = SITE + o.path
  const img = o.image ?? sharePicture
  const preview = o.ogDescription ?? o.description
  return {
    title: o.title,
    link: [{ rel: 'canonical', href: url }],
    meta: [
      { name: 'description', content: o.description },
      { property: 'og:type', content: o.type ?? 'website' },
      { property: 'og:title', content: o.title },
      { property: 'og:description', content: preview },
      { property: 'og:url', content: url },
      { property: 'og:image', content: img.url },
      { property: 'og:image:width', content: String(img.width) },
      { property: 'og:image:height', content: String(img.height) },
      { property: 'og:image:alt', content: img.alt },
      { name: 'twitter:card', content: img.large ? 'summary_large_image' : 'summary' },
      { name: 'twitter:title', content: o.title },
      { name: 'twitter:description', content: preview },
      { name: 'twitter:image', content: img.url },
      { name: 'twitter:image:alt', content: img.alt },
      ...(o.index === false ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    ],
  }
}

/** The site itself, so search engines can show its name. Shared by the pages that describe Takunda. */
export const website = {
  '@type': 'WebSite',
  '@id': SITE + '/#website',
  url: SITE + '/',
  name: 'Takunda Chidanika',
  inLanguage: 'en',
  publisher: { '@id': SITE + '/#person' },
}
