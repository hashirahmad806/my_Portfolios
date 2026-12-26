import { escapeHTML, toHTML } from '@portabletext/to-html'

type Span = { _type?: string; text?: string; marks?: string[] }
type Block = { _type?: string; _key?: string; style?: string; listItem?: string; children?: Span[] }
type Image = { alt?: string; caption?: string; asset?: { _ref?: string } }
export type Heading = { id: string; text: string }
export type Article = { html: string; headings: Heading[]; minutes: number; cover?: string }

const textOf = (spans: Span[] = []) => spans.map((s) => s.text ?? '').join('')

/** Writers often mark a section with a bold line. Such a label becomes a real heading. */
function sections(body: Block[]): Block[] {
  return body.flatMap((block) => {
    if (block._type !== 'block' || block.listItem || (block.style ?? 'normal') !== 'normal') return [block]
    const [first, ...rest] = block.children ?? []
    const label = first?.text?.trim() ?? ''
    if (!first?.marks?.includes('strong') || !label || label.length > 40 || /[.:,!?]$/.test(label)) return [block]
    const after = textOf(rest).trim()
    // a sentence that merely starts with a bold word carries on in lower case
    if (after && !/^[A-Z]/.test(after)) return [block]
    const heading = { ...block, style: 'h2', children: [{ ...first, text: label, marks: [] }] }
    if (!after) return [heading]
    const [next, ...others] = rest
    return [heading, { ...block, _key: `${block._key}-text`, children: [{ ...next, text: (next.text ?? '').trimStart() }, ...others] }]
  })
}

function picture(value: Image, projectId: string, dataset: string) {
  const match = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(value.asset?._ref ?? '')
  if (!match || !projectId) return undefined
  const [, id, width, height, format] = match
  return { src: `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${width}x${height}.${format}`, width, height }
}

/** A post's Portable Text as a page. Text is escaped; unknown block types are left out. */
export function renderArticle(body: unknown[], projectId = '', dataset = 'production'): Article {
  const blocks = sections(body as Block[])
  const headings: Heading[] = []
  const ids = new Map<Block, string>()
  for (const block of blocks) {
    if (block.style !== 'h2') continue
    const text = textOf(block.children)
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
    const seen = headings.filter((h) => h.text === text).length
    const id = seen ? `${base}-${seen + 1}` : base
    headings.push({ id, text })
    ids.set(block, id)
  }

  const html = toHTML(blocks as never, {
    onMissingComponent: false,
    components: {
      unknownType: () => '',
      block: { h2: ({ value, children }) => `<h2 id="${ids.get(value as Block)}">${children}</h2>` },
      types: {
        code: ({ value }: { value: { code?: string; language?: string } }) =>
          value.code ? `<pre tabindex="0" aria-label="${escapeHTML(value.language || 'Code')}"><code>${escapeHTML(value.code)}</code></pre>` : '',
        image: ({ value }: { value: Image }) => {
          const image = picture(value, projectId, dataset)
          if (!image) return ''
          const img = `<img src="${image.src}" width="${image.width}" height="${image.height}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy">`
          const caption = value.caption ? `<figcaption>${escapeHTML(value.caption)}</figcaption>` : ''
          return `<figure><a href="${image.src}">${img}</a>${caption}</figure>`
        },
      },
    },
  })

  const words = blocks.map((b) => textOf(b.children)).join(' ').split(/\s+/).filter(Boolean).length
  const first = blocks.find((b) => b._type === 'image') as Image | undefined
  return { html, headings, minutes: Math.max(1, Math.round(words / 220)), cover: first && picture(first, projectId, dataset)?.src }
}

export const renderBody = (body: unknown[], projectId = '', dataset = 'production') => renderArticle(body, projectId, dataset).html
