# Actualités — mise en service

Le Studio est intégré au site Vercel à l'adresse /administration. Le compte Sanity du cabinet possède le projet Actu (ID public wgz2ctrz). Les données production et test sont publiques pour les articles publiés uniquement ; ne jamais y enregistrer des données ou documents de dossier client. L'accès à la rédaction nécessite un compte Sanity autorisé.

## Installation et recette
- Le build Next.js construit également le Studio, sans jeton d'écriture. En Preview, le site lit la base test et le Studio propose aussi un espace production pour l'import initial.
- Ajouter uniquement les origines HTTPS exactes des déploiements Vercel et du domaine canonique aux origines CORS de Sanity, avec identifiants pour Studio.
- Dans la Preview, ouvrir /administration, se connecter, choisir TEST puis Import initial. Cliquer sur Importer les trois articles. L'import utilise createIfNotExists et ne réécrit aucun document existant.
- Tester la liste et les trois URL historiques, puis publication/modification/dépublication d'un article fictif uniquement dans TEST. Contrôler la disparition du sitemap et le retour 404 après dépublication.
- Dans le Studio Preview, choisir PRODUCTION, puis Import initial. Importer les trois textes déjà publics et vérifier la base via l'API publiée. Ne pas publier de test en production.
- Ne fusionner la PR qu'après tests. Le site en production conserve les articles historiques tant que SANITY_ARTICLES_ENABLED n'est pas true. Une fois la base vérifiée, passer cette variable à true dans Vercel Production puis redéployer. En production, le Studio n'affiche pas l'outil d'import ni l'espace test.
- Pour une base privée, configurer uniquement un jeton de lecture côté serveur dans SANITY_READ_TOKEN. Ne jamais placer un jeton d'écriture dans les variables du front-end.
- En cas d'incident, SANITY_ARTICLES_ENABLED=false puis redéployer rétablit les trois articles historiques. Les nouvelles publications ne seront alors plus affichées.

## Guide pour la cliente
1. Ouvrir le lien privé du Studio et se connecter avec son propre compte.
2. Cliquer sur Articles puis créer un document.
3. Saisir le titre, générer l'adresse, rédiger le résumé et le texte ; ajouter une image et sa description si souhaité.
4. Le brouillon se sauvegarde dans Studio. Le volet Aperçu permet de relire la mise en forme ; il est éditorial et ne reproduit pas le site au pixel près.
5. Cliquer sur Publish / Publier après relecture. Le site affiche le nouvel article après chargement de la page, sans intervention de la développeuse.
6. Pour corriger, ouvrir le document, modifier et republier. Pour retirer temporairement un article, utiliser Unpublish. Ne pas modifier le slug d'un article déjà publié sans prévoir de redirection.

Le titre/description SEO sont facultatifs, et sont dérivés du titre/résumé sinon. Le sitemap est alimenté automatiquement depuis les articles publiés. 
