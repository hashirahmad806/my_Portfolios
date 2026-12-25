import { defineType } from 'sanity'
import { writing } from './shared'

export default defineType({ name: 'post', title: 'Blog post', type: 'document', fields: writing })
