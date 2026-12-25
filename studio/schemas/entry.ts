import { defineType } from 'sanity'
import { writing } from './shared'

export default defineType({ name: 'entry', title: 'Daily note', type: 'document', fields: writing })
