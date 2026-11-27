# Tâche agent — R3 : bibliothèque, fiche, ajout et états

## Objectif
Passer au nouveau design les pages déjà codées : bibliothèque (grille de jaquettes), fiche d'un jeu, ajout d'un jeu, confirmation de suppression, message d'enregistrement et états vide, chargement et erreur. Le fonctionnement ne change pas.

## Contexte : fichiers à lire
- PROJECT.md, AGENTS.md, data-model.md (aucun changement de données dans ce ticket)
- DESIGN.md : Composants, Écrans (bibliothèque, fiche, ajout), Visuel d'un jeu sans image, États, Texte trop long et grands nombres, Animations, Accessibilité
- Maquettes : docs/screens/desktop-02-bibliotheque.jpg, desktop-03-fiche-jeu.jpg, desktop-04-ajouter-un-jeu.jpg, mobile-02-bibliotheque.jpg, mobile-03-fiche-jeu.jpg, mobile-04-ajouter-un-jeu.jpg, sans-image-02-bibliotheque.jpg, sans-image-03-fiche-jeu.jpg, etat-02-bibliotheque-vide.jpg, etat-04-chargement.jpg, etat-05-erreur.jpg, etat-06-enregistre.jpg, etat-07-suppression.jpg
- components/GameCard.tsx, AddGameForm.tsx, EditGameForm.tsx, DeleteGameButton.tsx, ConfirmDialog.tsx, EmptyState.tsx, ErrorState.tsx, StarRatingInput.tsx, MemberNav.tsx
- app/(member)/library/ (page.tsx, loading.tsx, new/, [id]/), app/(member)/dashboard/

## Contraintes
- Les maquettes montrent aussi des blocs d'autres tickets. **Ne pas les faire ici** :
  - bibliothèque : tuiles de statut, recherche, filtres (T7), rangée des favoris et filtre favoris (Should), tri (Could) ;
  - fiche : « Mes plateformes » (T6), « Couleur de la fiche » (Should), « part de ton temps » (T8) ;
  - ajout : étape « Apparence » (Should), aperçu de la carte ;
  - tableau de bord : tout le contenu (T8). Seul son en-tête passe au nouveau style.
- Bibliothèque : en-tête (nombre de jeux et total d'heures, calculés à partir de la liste déjà chargée) et grille de jaquettes, 2, 3, 4 puis 6 colonnes (DESIGN.md, Points de rupture).
- Visuels : `GameCover` partout (aucun jeu n'a encore d'image).
- Fiche : `data-theme` du jeu sur la page (colonne `theme`, `bleu` aujourd'hui) ; bandeau avec bloc de chiffres (temps de jeu, note, statut) ; carte « Mon avancement » (statut en pastilles, compteur d'heures, étoiles, avis) ; carte « Supprimer ce jeu ».
- Après « Enregistrer », retour sur /library comme aujourd'hui, avec le toast « Modifications enregistrées » et le nom du jeu (sans nouvelle dépendance).
- Suppression : nouvelle fenêtre ConfirmDialog (Échap, focus d'abord sur « Annuler », focus gardé dans la fenêtre).
- Ajout : 3 étapes numérotées (le jeu, où tu y joues avec les tuiles et les logos des plateformes, ton avancement). Mêmes champs, mêmes règles et mêmes messages qu'aujourd'hui.
- Mobile : barre du bas masquée sur la fiche et sur l'ajout, remplacée par une barre d'action fixe (Enregistrer + poubelle ; Ajouter à ma bibliothèque).
- États : EmptyState, ErrorState et Skeleton au nouveau style dans tous les `loading.tsx` et listes concernés.
- Texte trop long : règles de DESIGN.md (nom coupé avec « … », espace fine dans les milliers).
- Composants serveur par défaut, `"use client"` seulement si besoin. Aucun type `any`. Aucune couleur en dur.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche en une ou deux phrases
- Créer la branche `feature/r3-pages`
- Proposer un plan numéroté (fichiers créés ou modifiés, rôle de chacun) et attendre mon « ok »
- Faire uniquement le plan validé
- Lancer `npm run lint` puis `npm run build` et me montrer les résultats
- Lister les fichiers modifiés et vérifier chaque critère de fin
- Me proposer l'entrée AI-LOG.md et le message de commit (`feat: R3 bibliothèque, fiche, ajout et états`)

## Critères de fin
- `npm run lint` et `npm run build` passent sans erreur
- /library affiche mes jeux en jaquettes : 2 colonnes à 375 px, 6 à 1440 px ; une jaquette mène à la fiche
- La fiche ressemble à la maquette ; une modification est gardée après rechargement ; le toast apparaît après « Enregistrer »
- La suppression ouvre la nouvelle fenêtre : « Annuler » garde le jeu, Échap ferme, « Supprimer » supprime
- L'ajout marche avec les tuiles de plateforme ; une erreur (nom vide) s'affiche au nouveau style
- États vérifiés : bibliothèque vide (second compte), chargement (Slow 4G), erreur (requête cassée le temps du test, puis remise en place)
- Un jeu « The Legend of Zelda: Tears of the Kingdom » avec 12 345 h ne casse aucune carte
- Rien d'un autre ticket n'apparaît (liste des Contraintes)
- Aucune valeur hexadécimale ni `rgb()` en dur hors de `app/globals.css`
- `git diff` ne montre que les fichiers prévus dans le plan

## Interdits
- Aucune nouvelle dépendance dans package.json
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de changement dans Supabase ni dans `supabase/migrations/`
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
