import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {article} from './schema/article'
import {ArticlePreview} from './ArticlePreview'
import {ImportArticles} from './ImportArticles'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const setup = process.env.SANITY_STUDIO_SETUP === 'true'
if (!projectId) throw new Error('Renseignez SANITY_STUDIO_PROJECT_ID dans studio/.env.local.')

function workspace(name, title, targetDataset, basePath) {
  return {
    name, title, projectId, dataset: targetDataset, ...(basePath ? {basePath} : {}),
    plugins: [
      structureTool({
        structure: (S) => S.list().title('Publications')
          .items([S.documentTypeListItem('article').title('Articles')]),
        defaultDocumentNode: (S, {schemaType}) => schemaType === 'article'
          ? S.document().views([S.view.form().title('Rédaction'), S.view.component(ArticlePreview).title('Aperçu')])
          : S.document(),
      }),
    ],
    tools: setup ? [{name:'import-articles',title:'Import initial',component:ImportArticles}] : [],
    schema: {types: [article]},
  }
}

export default defineConfig(setup ? [
  workspace('test','Actualités — TEST',dataset,'/test'),
  workspace('production','Actualités — PRODUCTION','production','/production'),
] : workspace('sharon-maman','Sharon Maman — Actualités',dataset))
