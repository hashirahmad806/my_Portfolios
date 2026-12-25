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
  defineField({ name: 'summary', type: 'text', rows: 2 }),
  strings('tags'),
  defineField({
    name: 'body',
    type: 'array',
    of: [
      defineArrayMember({ type: 'block' }),
      defineArrayMember({ type: 'image', fields: [defineField({ name: 'alt', title: 'What the picture shows', type: 'string', validation: (rule) => rule.required() })] }),
    ],
  }),
]
