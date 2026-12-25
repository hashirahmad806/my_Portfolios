import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'profile',
  title: 'Photo and CV',
  type: 'document',
  description: 'The photo and CV on the first screen. The site shows a change after its next deploy.',
  fields: [
    defineField({ name: 'photo', type: 'image', description: 'Portrait, shown 4 wide by 5 tall. Set the hotspot on your face.', options: { hotspot: true } }),
    defineField({ name: 'cv', title: 'CV (PDF)', type: 'file', options: { accept: 'application/pdf' } }),
  ],
  preview: { select: { media: 'photo' }, prepare: ({ media }) => ({ title: 'Photo and CV', media }) },
})
