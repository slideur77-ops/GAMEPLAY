# Tâche agent — R11 : page du catalogue comme la fiche, avis en étoiles et fondu du bas

## Objectif
Mes retours après R7 à R10 :
- **Page d'un jeu du catalogue** (exemple : Dota 2) : mal agencée (grand vide au-dessus du nom, carte d'avis à moitié vide), bannière trop floue, et elle ne ressemble pas à une fiche.
- **Avis** : je veux de vrais avis, et la part d'avis positifs (« 80 % ») affichée en étoiles.
- **Fiche** : le fondu est presque bon, mais on voit encore une ligne entre le bas du bandeau et les cartes, et le bord gauche du fond teinté ressort contre la barre de navigation.
- **Images** : un jeu récent ajouté depuis Découvrir garde le dégradé au lieu de sa jaquette (limite connue de R8).

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should Découvrir, catalogue et avis Steam ; jamais de prix)
- DESIGN.md : « Principes », « Tokens », « Images des jeux » (Fondu des bords, Bandeau de la fiche, Netteté), « Écrans » (Fiche, Page d'un jeu du catalogue, Carte « Avis Steam »)
- Le code de R7 à R9 : `image-fade`, `GameBanner`, `CatalogGameBanner`, `CatalogGameInfo`, `SteamReviewsCard`, `lib/steam.ts`, `GameImage`

## Contraintes
### Page du catalogue
- Même construction que la fiche : réutilise `GameBanner` (ou extrais-en un bandeau commun) au lieu d'un bandeau à part. Même hauteur, mêmes fondus, même long dégradé vers la grille, pas de grand vide au-dessus du nom.
- Grille sans trou, colonnes de même hauteur : « À propos » et « Avis Steam » (2 parts sur 3 à partir de 1280 px).
- Bannière nette : `library_hero.jpg`, sinon `header.jpg` posé à droite à sa taille, sans être étiré ni flouté (DESIGN.md, « Netteté »). Aucun `blur` sur une image de jeu.

### Avis Steam
- Étoiles : pourcentage ÷ 20, arrondi à la demi-étoile, avec le composant d'étoiles existant en lecture seule, et le texte à côté (« 4 / 5 · 80 % d'avis positifs · 3 059 889 avis »).
- Deux lignes d'étoiles, « Tous les avis » et « 30 derniers jours », plus une petite courbe des 12 derniers mois (part d'avis positifs par mois), tirées de `appreviewhistogram` (déjà appelé en R9). Courbe en `muted-foreground` ou `accent-text`, accessible (résumé en texte pour les lecteurs d'écran).
- **Vrais avis** : garde l'appel à `appreviews` en premier. Si `appreviews` répond (sur Vercel par exemple), les 3 avis en français s'affichent sous les étoiles. Je te dirai si c'est le cas en ligne. **Jamais d'avis inventé ni généré.**

### Fiche
- Bas du bandeau : long dégradé (au moins 160 px) vers le fond teinté, aucune ligne horizontale visible ; les cartes peuvent chevaucher le bas du bandeau.
- Le fond teinté touche la barre de navigation sans bord visible.

### Images des jeux récents
- Si les adresses construites à partir de l'identifiant Steam ne répondent pas, utiliser l'image d'`appdetails` (`header_image`, vérifiée comme en R8 : https, CDN de Steam, dossier du même jeu), avec le cache existant, partout où le jeu s'affiche (bibliothèque, fiche, tableau de bord). Rien de nouveau en base.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `fix/r11-catalogue-avis` depuis `main`
- Proposer un plan numéroté, puis attendre mon « ok »
- Captures dans `../gameplay-captures/r11/` à 375, 1440 et 1920 px (page catalogue de Dota 2 et de CS2, fiche RDR2), par un sous-agent ; toi, ne regarde que 1440 px
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R11 cochée, commit `fix: R11 page du catalogue, avis en étoiles et fondu du bas`

## Critères de fin
- Lint et build passent
- Page de Dota 2 construite comme une fiche, sans grand vide, bannière nette
- Note Steam en étoiles (tous les avis et 30 derniers jours) avec le texte, et courbe des 12 mois
- Aucun avis inventé ; les 3 vrais avis s'affichent si `appreviews` répond
- Plus de ligne visible entre le bandeau et les cartes sur la fiche ; pas de bord contre la barre de navigation
- Un jeu récent ajouté depuis Découvrir affiche sa jaquette
- Aucune couleur en dur, aucune nouvelle dépendance, aucune migration, aucun prix

## Interdits
- Aucune nouvelle dépendance
- Pas de migration
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
