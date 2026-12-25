import { defineField, defineType } from 'sanity'
import { slug, strings, title, url } from './shared'

export default defineType({
  name: 'project',
  type: 'document',
  description: 'Once one project is published here, this list replaces the built-in one, so add all of them.',
  fields: [
    title,
    slug,
    defineField({ name: 'order', type: 'number' }),
    defineField({ name: 'problem', type: 'text', rows: 2, validation: (rule) => rule.required() }),
    defineField({ name: 'summary', title: 'What it does', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    strings('stack'),
    strings('flow'),
    defineField({ name: 'gateStep', title: 'Approval step (0 is the first)', type: 'number', validation: (rule) => rule.integer().min(0) }),
    url('liveUrl'),
    url('codeUrl'),
    defineField({ name: 'decision', title: 'The hardest decision', description: 'Filling this in gives the project its own page.', type: 'text', rows: 6 }),
  ],
})
