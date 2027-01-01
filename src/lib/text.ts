const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/**
 * Wrap every word of a heading in a span so it can fill in word by word.
 * Tags already in the heading (<em>, <br>, <span>) are left as they are.
 */
export function words(html: string): string {
  let n = 0
  return html
    .split(/(<[^>]+>)/)
    .map(part => (part.startsWith('<') ? part : part.replace(/[^\s]+/g, w => `<span class="w" style="--w:${n++}">${w}</span>`)))
    .join('')
}

/** Minimal Java colouring for the code card. */
export function java(line: string): string {
  const re = /("[^"]*")|\b(public|class|implements|return|new)\b|\b([A-Z]\w*)\b|\b([a-z]\w*)(?=\()/g
  let out = ''
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index))
    const cls = m[1] ? 'c-str' : m[2] ? 'c-kw' : m[3] ? 'c-type' : 'c-fn'
    out += `<span class="${cls}">${esc(m[0])}</span>`
    last = re.lastIndex
  }
  return out + esc(line.slice(last))
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
export const stripTags = (t: string) => t.replace(/<[^>]*>/g, '')

/** "2027-01-31" as "31 January 2027", the same wherever the reader is. */
export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
