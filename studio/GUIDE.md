# Actualités — mise en service

Ce Studio est un projet séparé : il ne modifie pas les DNS, le formulaire de contact ni le design du site. Le site Next.js conserve ses trois articles historiques si la variable SANITY_ARTICLES_ENABLED n'est pas activée. Une fois activée, Sanity devient l'unique source des articles publics ; les articles dépubliés ne réapparaissent pas depuis les fichiers historiques.

## 1. Créer le projet (compte de la cliente)
- Créer un projet Sanity sur https://www.sanity.io/manage/ avec un dataset nommé production, dédié exclusivement aux contenus éditoriaux.
- Le plan gratuit propose des datasets publics : ne jamais y stocker de données de dossier ou de documents confidentiels. Si nécessaire, choisir un dataset privé avec un jeton de lecture à conserver côté serveur dans Vercel.
- Inviter la développeuse et la cliente selon les rôles disponibles. La cliente doit disposer d'un droit d'édition et de publication, pas simplement de lecture.
- Relever le Project ID. Ce n'est pas un mot de passe.

## 2. Déployer l'espace de rédaction
Dans Cursor, ouvrir le dépôt, récupérer la branche de test puis ouvrir un terminal à la racine.
Prérequis du Studio : Node 22.21 ou plus récent.

    cd studio
    cp .env.example .env.local
    npm ci
    npm run login

Ouvrir studio/.env.local, renseigner SANITY_STUDIO_PROJECT_ID avec l'identifiant réel. Le dataset est production par défaut. Ne pas envoyer de mot de passe ou de jeton en clair, et ne pas committer .env.local.

    npm run dev

Ouvrir l'adresse locale annoncée dans le terminal, se connecter, vérifier le formulaire et le volet Aperçu. Ne pas créer de publication de test publique dans le dataset de production. Pour tester, utiliser un dataset de test et ses variables dédiées.

    npm run build
    npm run deploy

Choisir un nom de Studio ou suivre les instructions du CLI. Conserver l'URL de connexion obtenue (par exemple https://nom-disponible.sanity.studio). Ne pas supposer que le nom est disponible avant déploiement. Si le CLI demande une origine CORS, autoriser uniquement l'origine de ce Studio, avec identifiants si nécessaire. Le Studio hébergé par Sanity authentifie ses utilisateurs ; son URL n'est pas un mécanisme de sécurité.

## 3. Importer les trois articles existants
Toujours depuis studio/, connecté à la bonne organisation et au bon projet :

    npm run import:articles -- production --missing

La commande importe les trois documents publiés avec leurs identifiants d'origine stables, leurs slugs, leurs textes complets et leurs métadonnées. --missing évite d'écraser les documents existants. L'étiquette historique "Article" ou le libellé de mars 2026 est conservé sans inventer de date. Vérifier les trois publications dans Studio : proxenetisme-hotelier, reprise-activite, pacte-associes.

Ne pas publier de documents contenant des informations couvertes par le secret professionnel. L'import contient uniquement les textes déjà présents sur le site.

## 4. Brancher Vercel en Preview
Dans le projet Vercel qui héberge www.sharonmaman-avocat.fr, Settings > Environment Variables.
Configurer d'abord l'environnement Preview :
- SANITY_PROJECT_ID = Project ID
- SANITY_DATASET = production (ou le dataset de test)
- SANITY_ARTICLES_ENABLED = true
- SANITY_READ_TOKEN = uniquement si dataset privé, jeton lecture seule. Pas de NEXT_PUBLIC_ ni de clé d'écriture sur Vercel.
Redéployer la Preview de la branche. Tant que la variable d'activation n'est pas true, le site garde les articles historiques.

## 5. Recette obligatoire avant fusion
- Visiter /actualites : les trois articles sont visibles, design conservé.
- Visiter leurs trois URL historiques : contenu intégral, pas de 404 ni de doublon.
- Dans un dataset de test, créer un brouillon ; URL inaccessible publiquement et absence dans la liste et le sitemap.
- Publier l'article de test : il doit apparaître à la prochaine requête publique, sans nouveau déploiement.
- Tester la modification, l'image, les liens, l'aperçu, puis la dépublication. Le nouvel article doit disparaître de /actualites et /sitemap.xml ; l'URL doit renvoyer 404.
- Vérifier le formulaire de contact, les autres pages, les métadonnées et le responsive.
- Exécuter npm ci, node --test scripts/test-articles.mjs, npm run lint et npm run build à la racine ; exécuter npm run build dans studio.
- Après accord, fusionner la branche et renseigner les mêmes variables pour Production (dataset de production, pas de test). Contrôler le nouveau déploiement.
- En cas d'incident pendant l'installation, rétablir SANITY_ARTICLES_ENABLED=false et redéployer pour remettre les trois contenus historiques ; attention, les publications Sanity ne seront alors plus affichées.

## 6. Guide pour la cliente
1. Ouvrir le lien privé du Studio et se connecter avec son propre compte.
2. Cliquer sur Articles puis créer un document.
3. Saisir le titre, générer l'adresse, rédiger le résumé et le texte ; ajouter une image et sa description si souhaité.
4. Le brouillon se sauvegarde dans Studio. Le volet Aperçu permet de relire la mise en forme ; il est éditorial et ne reproduit pas le site au pixel près.
5. Cliquer sur Publish / Publier après relecture. Le site affiche le nouvel article après chargement de la page, sans intervention de la développeuse.
6. Pour corriger, ouvrir le document, modifier et republier. Pour retirer temporairement un article, utiliser Unpublish. Ne pas modifier le slug d'un article déjà publié sans prévoir de redirection.

Le titre/description SEO sont facultatifs, et sont dérivés du titre/résumé sinon. Le sitemap est alimenté automatiquement depuis les articles publiés.
