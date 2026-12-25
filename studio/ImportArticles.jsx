import React, {useState} from 'react'
import {useClient} from 'sanity'
import migrationText from './migrations/articles.ndjson?raw'

const articles = migrationText.trim().split('\n').map(line => JSON.parse(line))
export function ImportArticles() {
  const client = useClient({apiVersion:'2025-02-19'}).withConfig({useCdn:false})
  const [status,setStatus] = useState('')
  const [busy,setBusy] = useState(false)
  const dataset = client.config().dataset
  async function importArticles() {
    setBusy(true)
    setStatus('')
    try {
      let tx = client.transaction()
      for (const article of articles) tx = tx.createIfNotExists(article)
      await tx.commit({visibility:'sync'})
      setStatus('Les trois articles historiques sont disponibles. Aucun article existant n’a été écrasé.')
    } catch (error) {
      setStatus('Import impossible : ' + (error?.message || 'Réessayez.'))
    } finally {setBusy(false)}
  }
  return <main style={{maxWidth:650,margin:'60px auto',padding:24,fontFamily:'system-ui'}}>
    <h1>Import des articles historiques</h1>
    <p>Base : <strong>{dataset}</strong></p>
    <p>Cette action importe les trois articles déjà publiés sur le site. Elle ne modifie pas les documents existants.</p>
    <ul>{articles.map(article => <li key={article._id}>{article.title}</li>)}</ul>
    <button disabled={busy} onClick={importArticles} style={{padding:12}}> {busy ? 'Import en cours…' : 'Importer les trois articles'}</button>
    <p role="status">{status}</p>
  </main>
}
