# Tâche agent — R7 : fondu des bords des images et recherche de la bibliothèque

## Objectif
L'intégration des grandes images reste mal faite : on voit les bords de l'image (le rectangle) dans le bandeau de la fiche et du tableau de bord. Je veux que l'image se fonde dans la page, sans bord visible. Je corrige aussi l'écart laissé par R6 : « Filtrer par nom… » est coupé à 1280 et 1440 px.

## Contexte : fichiers à lire
- AGENTS.md
- DESIGN.md : « Principes », « Tokens », « Images des jeux » (règle « Fondu des bords »), « Écrans » (fiche, tableau de bord)
- components/GameBanner.tsx, components/GameImage.tsx, components/DashboardHero.tsx, components/LibraryBrowser.tsx

## Contraintes
- Bandeau de la fiche et bandeau du tableau de bord : masque `mask-image` en dégradé (avec `-webkit-mask-image` pour Safari) sur l'image seule, pas sur le texte : bord gauche sur environ 35 % de la largeur, haut et bas sur environ 20 %, bord droit sur environ 8 %. Fond derrière l'image : `accent-tint` sur la fiche, le fond du thème du jeu sur le tableau de bord. Aucun trait, aucune bordure, aucun coin visible.
- Le texte posé sur l'image (nom, chiffres) garde un contraste d'au moins 4,5:1 : vérifie-le sur les captures avec une image claire (par exemple Stardew Valley).
- Le dégradé de secours (jeu sans image) garde son rendu actuel.
- Créer une utilité réutilisable dans `app/globals.css` (par exemple `image-fade`), sans couleur en dur, que R8 et R9 réutiliseront pour leurs en-têtes.
- Bibliothèque : « Filtrer par nom… » ne doit plus être coupé à 1280, 1440, 1600 et 1920 px (la barre de filtres peut passer sur deux lignes en dessous d'une certaine largeur).

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `fix/r7-fondu-images` depuis `main`
- Proposer un plan numéroté, puis attendre mon « ok »
- Captures avant / après dans `../gameplay-captures/r7/` (fiche CS2, fiche RDR2, tableau de bord, bibliothèque) à 375, 1440 et 1920 px, par un sous-agent ; toi, ne regarde que 1440 px
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R7 cochée, commit `fix: R7 fondu des bords des images et recherche de la bibliothèque`

## Critères de fin
- Lint et build passent
- Plus aucun bord d'image visible sur les bandeaux, à toutes les largeurs testées
- Texte sur image lisible (≥ 4,5:1)
- « Filtrer par nom… » entier à 1280, 1440, 1600 et 1920 px
- Aucune couleur en dur, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance
- Pas de changement de données
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
