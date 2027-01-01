// Typed view of content.json, the one place where the site's text lives.
import rawArticles from './articles.json'
import raw from './content.json'

export interface Cta { label: string; href: string; download?: boolean }
export interface Picture { src: string; w: number; h: number; alt: string; caption: string }
export interface Project {
  title: string
  summary: string
  tags: string[]
  slug: string
  /** for search results and link previews; not shown on the page */
  metaDescription: string
  type: string
  body: string[]
  link?: { label: string; href: string }
  stack?: string[]
  diagram?: Picture
  shots?: Picture[]
}
/** One entry in articles.json. Dates are written YYYY-MM-DD. */
export interface Article {
  slug: string
  question: string
  /** two or three sentences that answer the question on their own */
  answer: string
  sections: { h: string; body: string[]; list?: string[] }[]
  metaTitle: string
  metaDescription: string
  published: string
  updated?: string
}
export interface MenuLink { label: string; desc: string; href: string }
export interface MenuGroup { title: string; href: string; projects?: boolean; links?: MenuLink[] }

type Raw = typeof raw
export interface Content extends Omit<Raw, 'projects' | 'menu' | 'hero'> {
  hero: Omit<Raw['hero'], 'primaryCta'> & { primaryCta: Cta; secondaryCta?: Cta }
  projects: Omit<Raw['projects'], 'items'> & { items: Project[] }
  menu: { groups: MenuGroup[] }
}

export const content = raw as unknown as Content
export const projects = content.projects.items

export const articles = rawArticles as unknown as Article[]

export const SITE = 'https://takundachidanika.com'
export const projectPath = (p: Project) => `/project-${p.slug}`
export const articlePath = (a: Article) => `/articles/${a.slug}`
/** Image paths in content.json are written without a leading slash. */
export const asset = (path: string) => (path.startsWith('/') || path.startsWith('http') ? path : '/' + path)
