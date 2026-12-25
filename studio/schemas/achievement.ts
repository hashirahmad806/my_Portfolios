import { defineField, defineType } from 'sanity'
import { date, title } from './shared'

export default defineType({
  name: 'achievement',
  type: 'document',
  fields: [title, date, defineField({ name: 'detail', type: 'text', rows: 2 })],
})
