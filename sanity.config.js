import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

// Left menu the client sees
const structure = (S) =>
  S.list()
    .title('UrbanDine')
    .items([
      S.listItem()
        .title('Website text & photos')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      S.documentTypeListItem('menuItem').title('Menu'),
      S.documentTypeListItem('review').title('Reviews'),
      S.documentTypeListItem('faq').title('FAQ'),
    ])

export default defineConfig({
  name: 'default',
  title: 'UrbanDine',

  projectId: 'y6ijb944',
  dataset: 'production',

  plugins: [structureTool({structure})],
  schema: {types: schemaTypes},

  // "Website text & photos" is a single page of settings, so hide it from "Create new"
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => item.templateId !== 'siteSettings'),
  },
})