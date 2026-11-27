# Tâche agent — R1 : couleurs, polices et composants de base

## Objectif
Appliquer les nouveaux tokens de DESIGN.md (couleurs, polices Geist, rayons, ombres, animations) et refaire les composants de base. Les pages gardent leur mise en page et leur fonctionnement : R2 et R3 referont les écrans.

## Contexte : fichiers à lire
- PROJECT.md, AGENTS.md
- DESIGN.md : Tokens, Icônes, Visuel d'un jeu sans image, Composants (Button, Input, erreurs et aides de champ, StatusPill, StarRating), Animations, Accessibilité
- docs/brand/platforms/README.md et les 4 fichiers SVG du même dossier
- docs/screens/desktop-03-fiche-jeu.jpg et desktop-04-ajouter-un-jeu.jpg (boutons, champs, pastilles)
- docs/screens/sans-image-02-bibliotheque.jpg (visuel sans image)
- app/globals.css, app/layout.tsx
- components/ui/ (Button, Input, Select, Textarea), components/icons.tsx, components/StarRating.tsx, components/StarRatingInput.tsx
- lib/constants.ts

## Contraintes
- Dans `app/globals.css` : changer les valeurs des tokens existants, garder leurs noms, et ajouter les nouveaux (`subtle-foreground`, `success-text`, `glass`, `glass-border`, couleurs des statuts, rayons `sm` 6 px, `md` 10 px, `lg` 14 px, ombres, largeur de page 1360 px). Les 8 thèmes de jeu ne changent pas.
- Polices Geist (texte) et Geist Mono (chiffres) avec `next/font/google`, à la place d'Inter. Aucune nouvelle dépendance.
- Classes d'animation dans `app/globals.css` (survol des cartes, toast, fenêtre, fondu, reflet du Skeleton), toutes coupées par `prefers-reduced-motion`.
- Button : variantes de DESIGN.md, rayon `md`, hauteur 44 à 48 px, focus visible.
- Input, Select, Textarea : nouveau style, focus bleu, erreur sous le champ avec icône, aide de champ (normale et validée en vert).
- `PlatformIcon` dans `components/icons.tsx` : le bon logo pour chacune des 7 plateformes (tracés recopiés des SVG de `docs/brand/platforms/`, couleur `currentColor`). Utilisé là où la plateforme est déjà affichée aujourd'hui.
- `components/ui/StatusPill.tsx` : point de couleur + libellé, version normale et version `glass`. La correspondance statut → couleur va dans `lib/constants.ts`.
- `components/GameCover.tsx` : le visuel sans image (dégradé flou du thème du jeu, grain, cristal en filigrane), sans texte. Il prend le thème du jeu en entrée.
- Composants serveur par défaut, `"use client"` seulement si besoin. Aucun type `any`.
- Aucune couleur en dur hors de `app/globals.css`.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche en une ou deux phrases
- Créer la branche `feature/r1-design-base`
- Proposer un plan numéroté (fichiers créés ou modifiés, rôle de chacun) et attendre mon « ok »
- Faire uniquement le plan validé
- Lancer `npm run lint` puis `npm run build` et me montrer les résultats
- Lister les fichiers modifiés et vérifier chaque critère de fin
- Me proposer l'entrée AI-LOG.md et le message de commit (`feat: R1 couleurs, polices et composants de base`)

## Critères de fin
- `npm run lint` et `npm run build` passent sans erreur
- Toutes les pages existantes s'affichent sur fond noir, en Geist, avec les nouveaux boutons et champs, sans casse à 375 px ni à 1440 px
- Ajouter, modifier et supprimer un jeu marchent toujours comme avant
- Le bon logo s'affiche pour chaque plateforme (vérifier les 7)
- `GameCover` affiche le dégradé du thème bleu, et d'un autre thème quand on change le thème le temps du test
- Focus visible au clavier sur les boutons et les champs ; une erreur de formulaire s'affiche au nouveau style
- Animations coupées quand `prefers-reduced-motion` est activé (DevTools, onglet Rendering)
- Aucune valeur hexadécimale ni `rgb()` en dur hors de `app/globals.css` (vérifier avec une recherche)
- `git diff` ne montre que les fichiers prévus dans le plan

## Interdits
- Aucune nouvelle dépendance dans package.json
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de changement de mise en page des écrans (c'est R2 et R3), pas de nouvelle fonctionnalité
- Pas de changement dans Supabase ni dans `supabase/migrations/`
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
