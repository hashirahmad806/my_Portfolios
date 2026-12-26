import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemas'

export default defineConfig({
  name: 'portfolio',
  title: 'Hashir Ahmad · portfolio',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || '3lvb508e',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  // there is one photo and CV, so it opens straight to that document instead of a list
  plugins: [structureTool({
    structure: (S) => S.list().title('Content').items([
      S.listItem().title('Photo and CV').id('profile').child(S.document().schemaType('profile').documentId('profile')),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => item.getId() !== 'profile'),
    ]),
  })],
  document: { newDocumentOptions: (options) => options.filter((option) => option.templateId !== 'profile') },
  schema: { types: schemaTypes },
})
