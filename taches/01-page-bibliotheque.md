# Tâche agent — Page statique « Ma bibliothèque »

> Tâche terminée (séance 3). Les maquettes citées ici ont été remplacées par celles de `docs/screens/` lors de la refonte.

## Objectif
Créer la page /library qui affiche 6 jeux fictifs, en respectant DESIGN.md et les maquettes `docs/screens/04-bibliotheque.png` (mobile) et `docs/screens/14-bibliotheque-desktop.png` (desktop).

## Contexte : fichiers à lire
- PROJECT.md
- DESIGN.md
- AGENTS.md
- docs/screens/04-bibliotheque.png
- docs/screens/14-bibliotheque-desktop.png
- app/layout.tsx
- app/globals.css

## Contraintes
- Next.js App Router, TypeScript strict, aucun type `any`
- Mettre dans `app/globals.css` les tokens de DESIGN.md (couleurs de base, thème bleu, rayons) et les utiliser avec Tailwind ; aucune couleur en dur ailleurs
- Police Inter chargée avec `next/font`
- Listes fixes (plateformes, genres, statuts) dans `lib/constants.ts`, types dans `lib/types.ts`
- 6 jeux fictifs typés dans `lib/games.ts` : nom, plateforme, genre, statut, heures, note (entier de 1 à 10)
- Composant réutilisable `components/GameCard.tsx` ; la note s'affiche en étoiles de 0,5 à 5
- Composant serveur par défaut, pas de `"use client"` sans besoin
- Mobile : une liste sur une colonne ; desktop : une grille de cartes
- État vide : message « Ta bibliothèque est vide » si la liste est vide

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Proposer un plan numéroté (fichiers créés ou modifiés, rôle de chacun) et attendre ma validation
- Ajouter les tokens dans `app/globals.css`
- Créer `lib/types.ts`, `lib/constants.ts`, puis `lib/games.ts`
- Créer `components/GameCard.tsx`, puis `app/library/page.tsx`
- Lancer `npm run lint` puis `npm run build` et me montrer les résultats
- Lister les fichiers modifiés et vérifier chaque critère de fin

## Critères de fin
- `npm run lint` et `npm run build` passent sans erreur
- /library affiche 6 jeux avec le nom, la plateforme, le statut, les heures et la note en étoiles
- Couleurs, rayons et police viennent des tokens de DESIGN.md, aucune valeur hexadécimale en dur hors de `app/globals.css`
- La page reste lisible sur un écran de 375 px de large
- L'état vide s'affiche si la liste de jeux est vide
- `git diff` ne montre que les fichiers prévus dans le plan

## Interdits
- Aucune nouvelle dépendance dans package.json
- Aucun fichier supprimé ni réécrit en entier
- Pas de Supabase, pas de comptes, pas d'appel réseau
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
