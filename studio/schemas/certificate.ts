import { defineField, defineType } from 'sanity'
import { date, title, url } from './shared'

export default defineType({
  name: 'certificate',
  type: 'document',
  description: 'Once one certificate is published here, this list replaces the built-in one, so add all of them.',
  fields: [title, defineField({ name: 'issuer', type: 'string', validation: (rule) => rule.required() }), date, url('verifyUrl')],
})
