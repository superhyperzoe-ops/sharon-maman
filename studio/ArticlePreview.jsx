import React from 'react'

function safeLink(href) {
  try {
    const url = new URL(href)
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}
function inline(block) {
  return (block.children || []).map((span, i) => {
    let output = span.text || ''
    for (const mark of span.marks || []) {
      if (mark === 'strong') output = <strong>{output}</strong>
      else if (mark === 'em') output = <em>{output}</em>
      else {
        const href = safeLink(block.markDefs?.find((def) => def._key === mark && def._type === 'link')?.href)
        if (href) output = <a href={href} target="_blank" rel="noreferrer">{output}</a>
      }
    }
    return <React.Fragment key={span._key || i}>{output}</React.Fragment>
  })
}
function body(blocks) {
  const elements = []
  let i = 0
  while (i < blocks.length) {
    const block = blocks[i]
    if (block._type !== 'block') { i++; continue }
    const key = block._key || i
    if (['bullet','number'].includes(block.listItem)) {
      const type = block.listItem
      const items = []
      while (i < blocks.length && blocks[i]._type === 'block' && blocks[i].listItem === type) {
        items.push(<li key={blocks[i]._key || i}>{inline(blocks[i])}</li>)
        i++
      }
      elements.push(type === 'number' ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>)
      continue
    }
    const Tag = ['h2', 'h3', 'blockquote'].includes(block.style) ? block.style : 'p'
    elements.push(<Tag key={key}>{inline(block)}</Tag>)
    i++
  }
  return elements
}
function imageUrl(image) {
  const ref = image?.asset?._ref
  const parts = ref?.match(/^image-([a-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/i)
  const project = process.env.SANITY_STUDIO_PROJECT_ID
  const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
  if (!parts || !project) return null
  return 'https://cdn.sanity.io/images/' + project + '/' + dataset + '/' + parts[1] + '-' + parts[2] + '.' + parts[3] + '?w=960&fit=max'
}
export function ArticlePreview({document}) {
  const article = document?.displayed || {}
  const image = imageUrl(article.coverImage)
  return <div style={{background:'#faf9f7',color:'#262626',minHeight:'100%',padding:'24px'}}>
    <article style={{maxWidth:760,margin:'0 auto',fontFamily:'Georgia, serif',fontSize:16,lineHeight:1.75,overflowWrap:'anywhere'}}>
      <p style={{fontFamily:'sans-serif',fontSize:11,letterSpacing:2,textTransform:'uppercase'}}>Aperçu éditorial · Version sélectionnée</p>
      <h1 style={{fontSize:32,lineHeight:1.25,marginTop:16}}>{article.title || 'Votre titre'}</h1>
      <p style={{fontFamily:'sans-serif',fontSize:13}}>{[article.category, article.dateLabel || article.publishedAt, article.author].filter(Boolean).join(' · ')}</p>
      {image && <img src={image} alt={article.coverImage?.alt || ''} style={{width:'100%',maxHeight:420,objectFit:'contain'}}/>}
      {body(article.body || [])}
    </article>
  </div>
}
