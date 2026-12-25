import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'goal',
  type: 'document',
  description: 'Everything published is public. Keep private goals elsewhere.',
  fields: [
    defineField({ name: 'text', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'status', type: 'string', initialValue: 'next', options: { list: ['doing', 'next', 'done'], layout: 'radio' }, validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'text', subtitle: 'status' } },
})
