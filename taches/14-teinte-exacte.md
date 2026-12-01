# Tâche agent — R12 : teinte exacte des fiches

## Objectif
Avec 8 thèmes, la couleur de la fiche n'est pas toujours la bonne (Dota 2 en orange, par exemple). Je veux que chaque fiche prenne la **teinte exacte** de son image, avec des contrastes toujours garantis, et pouvoir l'ajuster.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should : couleur de thème par jeu)
- DESIGN.md : « Tokens » (« Accent et thèmes de jeu », « Thème tiré de l'image », « Teinte exacte (R12) »), « Accessibilité » (contrastes), « Écrans » (Fiche, Page d'un jeu du catalogue, Ajouter un jeu)
- data-model.md : colonne `theme_hue` de `games`, règles d'accès des jeux
- `lib/image-theme.ts`, `components/ThemePicker.tsx`, `app/globals.css` (thèmes), `lib/actions/images.ts`, les migrations de `games`

## Contraintes
### Base
- Migration : colonne `theme_hue` sur `games` (`smallint`, facultative, contrainte de 0 à 359), `grant update (theme_hue) on public.games to authenticated` (et rien d'autre), règle RLS de modification des jeux réécrite à l'identique dans le même fichier. Montre-moi le SQL complet dans le plan, avec une requête de contrôle des droits.

### Couleurs
- Dans `app/globals.css` : un sélecteur (par exemple `[data-hue]`) qui calcule `--accent`, `--on-accent`, `--accent-text` et `--accent-tint` en `oklch(L C var(--game-hue))`, avec une clarté et une saturation fixées par rôle (DESIGN.md). Le composant pose seulement `style={{ "--game-hue": hue }}` (un nombre) : aucune couleur en dur dans les composants.
- **Script de contrôle** (dans le scratchpad, pas dans le dépôt) : pour les 360 teintes, calcule les couleurs réelles (avec la réduction de gamut du navigateur) et vérifie `on-accent` sur `accent` ≥ 4,5:1, et `accent-text` sur `background`, `surface` et `accent-tint` ≥ 4,5:1. Ajuste clarté et saturation (et le texte sombre pour les jaunes si besoin) jusqu'à ce que les 360 teintes passent. Donne-moi le pire ratio par rôle.
- `lib/image-theme.ts` renvoie aussi la teinte dominante (en degrés) en plus du thème nommé ; image presque grise : pas de teinte.

### Écrans
- La teinte est enregistrée avec l'image (ajout et « Changer l'image ») et utilisée partout où le thème du jeu s'affiche : fiche, page du catalogue, aperçu de l'ajout, dégradé de secours, halo.
- « Couleur de la fiche » : « Couleur de l'image » (choisie d'office quand une teinte existe), les 8 pastilles (qui remettent `theme_hue` à vide), et un curseur « Teinte » (0 à 359, accessible au clavier, avec la couleur affichée en direct et enregistrée au relâchement).
- Les jeux qui ont déjà une image gardent leur thème nommé tant que je ne re-choisis pas l'image ou la couleur : pas de calcul caché.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `feature/r12-teinte-exacte` depuis la branche de R11
- Proposer un plan numéroté avec le SQL complet, puis attendre mon « ok »
- Script de contrôle des 360 teintes, avec le pire ratio par rôle
- Captures dans `../gameplay-captures/r12/` à 1440 px (fiches de Dota 2, CS2, RDR2, Stardew Valley, Hollow Knight) par un sous-agent
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R12 cochée, commit `feat: R12 teinte exacte des fiches`

## Critères de fin
- Lint et build passent
- Chaque fiche avec une image prend la teinte de cette image
- Les 360 teintes passent les contrastes (pire ratio donné pour chaque rôle)
- Le curseur « Teinte » et les 8 pastilles marchent, et le choix reste après rechargement
- Aucune couleur en dur hors de `app/globals.css`, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
