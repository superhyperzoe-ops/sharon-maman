import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {article} from './schema/article'
import {ArticlePreview} from './ArticlePreview'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
if (!projectId) throw new Error('Renseignez SANITY_STUDIO_PROJECT_ID dans studio/.env.local.')

export default defineConfig({
  name: 'sharon-maman',
  title: 'Sharon Maman — Actualités',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) => S.list().title('Publications')
        .items([S.documentTypeListItem('article').title('Articles')]),
      defaultDocumentNode: (S, {schemaType}) => schemaType === 'article'
        ? S.document().views([S.view.form().title('Rédaction'), S.view.component(ArticlePreview).title('Aperçu')])
        : S.document(),
    }),
  ],
  schema: {types: [article]},
})
