# Tâche agent — R4 : vraies images des jeux

## Objectif
Afficher les vraies images des jeux : jaquettes dans la bibliothèque et le tableau de bord, bannière dans la fiche et le bandeau du tableau de bord. L'image vient soit du catalogue public de Steam (bouton « Trouver l'image »), soit d'un lien collé. Sans image, le dégradé actuel (`GameCover`) reste. Sur l'accueil et les pages de connexion, des jaquettes officielles de jeux connus servent d'illustration.

## Contexte : fichiers à lire
- PROJECT.md (Should « vraies images des jeux », décision « Images des jeux »), AGENTS.md
- data-model.md (colonnes de `games`, règles d'accès)
- DESIGN.md : « Images des jeux », « Visuel d'un jeu sans image », « Règle 60-30-10 », Animations, Accessibilité
- supabase/migrations/ (en particulier 20261129220000_tighten_grants.sql : droits au plus juste)
- lib/library.ts, lib/games.ts, lib/types.ts, lib/validation.ts, lib/actions/library.ts
- components/GameCover.tsx, GameCard.tsx, GameBanner.tsx, les composants du tableau de bord, CoverMosaic.tsx, app/page.tsx
- next.config.ts et la doc de Next 16 dans node_modules/next/dist/docs/ (images distantes)

## Avant de coder : vérifier Steam
Mon environnement de préparation n'a pas pu joindre Steam. Vérifie toi-même, depuis le PC, et montre-moi les résultats dans le plan :
- recherche : `https://store.steampowered.com/api/storesearch/?term=counter%20strike&l=french&cc=FR` (réponse JSON avec `items[].id` et `items[].name`) ;
- images : `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/730/library_600x900.jpg`, `.../library_hero.jpg` et `.../header.jpg` (code 200 attendu).
Certains jeux récents n'ont pas ces noms de fichier : prévois le plan B (header.jpg, puis le dégradé).

## Contraintes
- **Base** : une nouvelle migration ajoute `games.steam_app_id` (entier positif, facultatif) et donne aux membres le droit de modifier **seulement** `image_url` et `steam_app_id` en plus de `theme` (même style que la migration de l'audit). Pas d'autre droit. La règle RLS de modification des jeux existe déjà.
- **Recherche Steam** : faite **par le serveur** (Server Action ou route), réservée aux membres connectés, vers une adresse Steam fixe ; le texte cherché est encodé, 2 caractères minimum, 100 maximum ; délai maximal de 5 s ; 12 résultats au plus ; réponse vérifiée champ par champ (comme les lignes Supabase) ; résultats mis en cache un moment. Aucune clé, rien de secret.
- **Lien collé** : vérifié à l'écran et au serveur : commence par `https://`, 500 caractères au plus. Il n'est **jamais** chargé par le serveur (pas de requête serveur vers une adresse choisie par l'utilisateur), seulement affiché dans le navigateur.
- **Enregistrement de l'image** : une action qui modifie seulement `image_url` et `steam_app_id` d'un jeu à moi (filtre sur `user_id` en plus de la RLS). Choisir une image Steam efface le lien, et l'inverse. « Retirer l'image » remet les deux à vide.
- **Affichage** : un composant client unique (par exemple `GameImage`) qui choisit l'image selon l'ordre de DESIGN.md, l'affiche en fondu quand elle a chargé, et passe à l'image de secours puis au dégradé si elle ne charge pas. Texte alternatif « Jaquette de <nom> ». `referrerPolicy="no-referrer"`. Pas d'optimisation d'image Vercel (images servies telles quelles).
- **Où** : jaquettes de la bibliothèque, miniatures du tableau de bord et des listes, bannière de la fiche (`GameBanner`), bandeau du jeu le plus joué. Bouton « Trouver l'image » / « Changer l'image » sur la fiche et à l'étape 1 de l'ajout (sélecteur : grille de résultats, lien collé, « Retirer l'image »).
- **Accueil et connexion** : une liste fixe de 8 jeux connus (identifiants Steam vérifiés) dans `lib/constants.ts`, utilisée par l'éventail de l'accueil et par `CoverMosaic`.
- **Animations** (DESIGN.md) : fondu de l'image, résultats qui apparaissent dans l'ordre de lecture (40 ms, 8 au plus), chargement visible pendant la recherche, tout coupé avec `prefers-reduced-motion`.
- Aucune nouvelle dépendance. Aucune couleur en dur. Aucun type `any`. Composants serveur par défaut.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Vérifier Steam (voir plus haut) et montrer les résultats
- Créer la branche `feature/r4-images`
- Proposer un plan numéroté avec le SQL complet de la migration et la requête de contrôle, puis attendre mon « ok »
- Faire le plan validé, lancer `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R4 cochée dans BUILD-PLAN.md, commit `feat: R4 vraies images des jeux`
- Me donner : quand exécuter la migration dans Supabase, la requête de contrôle, et la liste des tests

## Critères de fin
- Lint et build passent
- La migration est prête, avec sa requête de contrôle (seuls `theme`, `image_url` et `steam_app_id` modifiables sur `games`)
- « Trouver l'image » sur « CS2 » propose la jaquette officielle ; la choisir l'affiche sur la jaquette, la fiche (bannière) et le tableau de bord, et elle reste après rechargement
- Un lien collé valide s'affiche ; un lien en `http://` ou trop long est refusé avec un message
- Une image qui ne charge pas laisse le dégradé, sans icône d'image cassée
- L'accueil et la connexion montrent de vraies jaquettes
- Un second compte ne voit ni ne peut modifier l'image de mes jeux
- Rendu correct à 375 px et à 1440 px

## Interdits
- Aucune nouvelle dépendance dans package.json
- Pas de clé d'API, pas de requête serveur vers une adresse donnée par l'utilisateur
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
