import { escapeHTML, toHTML } from '@portabletext/to-html'

type Image = { alt?: string; asset?: { _ref?: string } }

/** A post's Portable Text as HTML. Text is escaped; unknown block types are left out. */
export function renderBody(body: unknown[], projectId = '', dataset = 'production'): string {
  return toHTML(body as never, {
    onMissingComponent: false,
    components: {
      unknownType: () => '',
      types: {
        image: ({ value }: { value: Image }) => {
          const match = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(value.asset?._ref ?? '')
          if (!match || !projectId) return ''
          const [, id, width, height, format] = match
          const src = `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${width}x${height}.${format}`
          return `<img src="${src}" width="${width}" height="${height}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy">`
        },
      },
    },
  })
}
