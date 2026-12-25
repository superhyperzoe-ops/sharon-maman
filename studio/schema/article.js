import {defineType, defineField, defineArrayMember} from 'sanity'

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  initialValue: {
    author: 'Maître Sharon Maman',
    publishedAt: new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Paris'}).format(new Date()),
  },
  fields: [
    defineField({name: 'title', title: 'Titre', type: 'string',
      validation: (rule) => rule.required().min(3)}),
    defineField({name: 'slug', title: 'Adresse de l’article', type: 'slug',
      description: 'Cliquez sur Generate après avoir saisi le titre. Ne changez pas cette adresse après publication.',
      options: {source: 'title', maxLength: 96, slugify: (title) => title.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae')
        .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,96).replace(/-+$/g,'')},
      validation: (rule) => rule.required().custom((slug) => !slug?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current) || 'Utilisez des lettres minuscules, chiffres et tirets.')}),
    defineField({name: 'excerpt', title: 'Résumé', type: 'text', rows: 3,
      description: 'Texte court visible dans la liste des actualités.',
      validation: (rule) => rule.required().max(400)}),
    defineField({name: 'category', title: 'Catégorie', type: 'string',
      options: {list: ['Droit des affaires','Droit commercial','Transmission','Mandataires sportifs','Actualité du cabinet','Autre']}}),
    defineField({name: 'publishedAt', title: 'Date affichée', type: 'date',
      description: 'Date indiquée sur l’article ; la mise en ligne se fait en cliquant sur Publish.'}),
    defineField({name: 'dateLabel', title: 'Libellé historique', type: 'string',
      description: 'Facultatif : remplace la date affichée. Utilisé par les articles existants.'}),
    defineField({name: 'author', title: 'Auteur', type: 'string'}),
    defineField({name: 'coverImage', title: 'Image de couverture (facultative)', type: 'image',
      fields: [defineField({name:'alt',title:'Description de l’image',type:'string',validation:(rule)=>rule.required()})],
      validation: (rule) => rule.custom((image) => !image?.asset || !!image.alt?.trim() || 'Décrivez l’image pour l’accessibilité.')}),
    defineField({name: 'body', title: 'Texte de l’article', type: 'array',
      description: 'Utilisez les titres, le gras, l’italique et les listes. Ne copiez aucune donnée confidentielle de dossier.',
      of: [defineArrayMember({
        type: 'block',
        styles: [
          {title: 'Paragraphe', value: 'normal'},
          {title: 'Titre', value: 'h2'},
          {title: 'Sous-titre', value: 'h3'},
          {title: 'Citation', value: 'blockquote'},
        ],
        lists: [{title:'Puces',value:'bullet'},{title:'Liste numérotée',value:'number'}],
        marks: {
          decorators: [{title:'Gras',value:'strong'},{title:'Italique',value:'em'}],
          annotations: [{
            name: 'link', title:'Lien', type:'object',
            fields: [defineField({name:'href',title:'Adresse du lien',type:'url',
              validation:(rule)=>rule.required().uri({scheme:['http','https','mailto']})})],
          }],
        },
      })],
      validation: (rule) => rule.required().min(1).custom((blocks) =>
        !blocks || blocks.some((block)=>block.children?.some((span)=>span.text?.trim())) || 'Rédigez le texte avant de publier.')}),
    defineField({name: 'seoTitle', title: 'Titre Google (facultatif)', type: 'string',
      description: 'Si vide, le titre de l’article sera utilisé.'}),
    defineField({name: 'seoDescription', title: 'Description Google (facultative)', type: 'text', rows: 2,
      description: 'Si vide, le résumé sera utilisé.'}),
    defineField({name: 'keywords',title:'Mots-clés (facultatifs)',type:'array',of:[{type:'string'}]}),
    defineField({name:'legacyOrder',title:'Ordre historique',type:'number',hidden:true,readOnly:true}),
  ],
  preview: {select: {title: 'title', subtitle: 'category', media: 'coverImage'}},
})
