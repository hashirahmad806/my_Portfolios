import { defineArrayMember, defineField } from 'sanity'

export const title = defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() })
export const slug = defineField({ name: 'slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (rule) => rule.required() })
export const date = defineField({ name: 'date', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (rule) => rule.required() })
export const url = (name: string) => defineField({ name, type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) })
export const strings = (name: string) => defineField({ name, type: 'array', of: [defineArrayMember({ type: 'string' })] })
export const writing = [
  title,
  slug,
  date,
  defineField({ name: 'summary', type: 'text', rows: 2, description: 'One or two sentences. Shown on the card, under the title and in link previews.', validation: (rule) => rule.max(220).warning('Keep it under 220 characters') }),
  strings('tags'),
  defineField({
    name: 'body',
    type: 'array',
    description: 'Use Heading 2 for each section (two or more give the page a contents list). The first picture is the card cover.',
    of: [
      defineArrayMember({ type: 'block' }),
      defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [
        defineField({ name: 'alt', title: 'What the picture shows', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'caption', title: 'Caption under the picture', type: 'string' }),
      ] }),
      defineArrayMember({ name: 'code', title: 'Code block', type: 'object', fields: [
        defineField({ name: 'language', type: 'string', options: { list: ['python', 'typescript', 'javascript', 'bash', 'json'] } }),
        defineField({ name: 'code', type: 'text', rows: 10, validation: (rule) => rule.required() }),
      ], preview: { select: { title: 'language', subtitle: 'code' } } }),
    ],
  }),
]
