# Tâche agent — R9 : page d'un jeu du catalogue et avis Steam

## Objectif
Chaque jeu de Découvrir a sa page, avec ses infos et les avis publics de Steam. Les mêmes avis Steam apparaissent sur ma fiche quand le jeu a un identifiant Steam.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should « avis Steam » ; Won't have : avis des membres de GAMEPLAY ; Hors périmètre : pas de prix)
- DESIGN.md : « Principes », « Tokens », « Images des jeux » (Fondu des bords), « Écrans » (Page d'un jeu du catalogue, Carte « Avis Steam », Fiche), Accessibilité
- data-model.md (« Données de Steam et de Faceit »)
- Code de R4, R7 et R8 : `lib/steam.ts`, `lib/image-theme.ts`, `GameImage`, l'utilité de fondu, la page Découvrir

## Contraintes
### Données (serveur seulement, adresses fixes, sans clé)
- Infos du jeu : `https://store.steampowered.com/api/appdetails?appids=<id>&cc=FR&l=french`. On garde seulement : nom, date de sortie (ou « Bientôt »), développeurs, genres, plateformes (Windows, macOS, Linux), description courte. **Jamais le prix**, ni les liens d'achat, ni le HTML de la description longue.
- Avis : `https://store.steampowered.com/appreviews/<id>?json=1&language=french&num_per_page=3&purchase_type=all` : on garde la note globale (`review_score_desc`, total positif, total des avis) et, pour chaque avis : pouce, texte, heures de jeu de l'auteur, date. Pas le nom ni l'avatar de l'auteur.
- **Avant de coder**, appelle ces deux adresses depuis le PC pour 730 et montre-moi les champs disponibles.
- `<id>` est un entier positif vérifié avant l'appel. Réponses vérifiées champ par champ. Cache de l'ordre de l'heure (appdetails) et de 30 minutes (avis) ; une erreur n'est jamais mise en cache ; délai de 5 s.
- Texte des avis : affiché comme du texte simple (jamais `dangerouslySetInnerHTML`), balises BBCode de Steam retirées, coupé à 300 caractères au mot près.

### Pages
- `/discover/[steamAppId]` : comme décrit dans DESIGN.md. Page au thème détecté de la jaquette (calcul de `lib/image-theme.ts` côté navigateur, `bleu` en attendant). Action principale « Ajouter à ma bibliothèque » (ajout pré-rempli de R8) ou « Voir ma fiche ». États chargement, erreur et « Jeu introuvable » (404 de l'appli).
- Carte « Avis Steam » (composant réutilisable) : sur cette page et sur ma fiche quand le jeu a un `steam_app_id`. Chargée à part, avec un skeleton, pour ne pas ralentir la fiche ; si Steam ne répond pas, la carte affiche un message court au lieu de casser la page.
- Liens vers Steam : `https://store.steampowered.com/app/<id>/`, nouvel onglet, `rel="noopener noreferrer"`.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Appeler `appdetails` et `appreviews` pour 730 et me montrer les champs
- Créer la branche `feature/r9-catalogue-avis` depuis `main` (ou depuis la branche du ticket précédent si elle n'est pas encore fusionnée)
- Proposer un plan numéroté, puis attendre mon « ok »
- Captures dans `../gameplay-captures/r9/` à 375, 1440 et 1920 px (page catalogue de CS2 et de RDR2, ma fiche CS2) par un sous-agent
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R9 cochée, commit `feat: R9 page d'un jeu du catalogue et avis Steam`

## Critères de fin
- Lint et build passent
- La page de CS2 dans le catalogue et ma fiche CS2 affichent la note Steam et 3 avis en français
- Aucun prix ni lien d'achat ; aucun HTML venu de Steam interprété
- Steam indisponible : message court, la page et la fiche restent utilisables
- Aucune couleur en dur, aucune nouvelle dépendance, aucune migration

## Interdits
- Aucune nouvelle dépendance, aucune clé d'API
- Aucune donnée de Steam enregistrée en base
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
