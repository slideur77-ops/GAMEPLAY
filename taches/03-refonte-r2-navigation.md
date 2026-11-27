# Tâche agent — R2 : navigation et pages publiques

## Objectif
Refaire la navigation (barre d'icônes sur desktop, barre du bas sur mobile, en-tête de page) et les pages publiques (accueil, connexion, inscription) au nouveau design, avec les composants de R1.

## Contexte : fichiers à lire
- PROJECT.md, AGENTS.md
- DESIGN.md : Composants (navigation desktop et mobile, en-tête de page), Écrans (accueil, connexion et inscription), Points de rupture, Accessibilité, Logo et charte graphique
- docs/brand/CHARTE.md et docs/brand/logo/
- Maquettes : docs/screens/desktop-05-accueil.jpg, desktop-06-connexion.jpg, desktop-07-inscription.jpg, mobile-05-accueil.jpg, mobile-06-connexion.jpg ; pour la barre d'icônes et l'en-tête : desktop-01-tableau-de-bord.jpg ; pour la barre du bas : mobile-01-tableau-de-bord.jpg
- components/MemberNav.tsx, AccountMenu.tsx, PageHeader.tsx, Logo.tsx, LoginForm.tsx, SignUpForm.tsx
- app/page.tsx, app/(auth)/layout.tsx, app/(member)/layout.tsx

## Contraintes
- Barre d'icônes (1024 px et plus) : symbole du logo, Tableau de bord, Bibliothèque, bouton + (Ajouter un jeu) et avatar en bas, qui ouvre le menu du compte (déconnexion). Élément actif en bleu avec le petit trait sur le bord gauche.
- Barre du bas (moins de 1024 px) : Accueil, bouton + au centre, Bibliothèque.
- En-tête de page : petit titre + grand titre, bouton « Ajouter un jeu » à droite. Pas de barre de recherche avant T7.
- Accueil : jaquettes en éventail et bloc de chiffres = illustration fixe (exemples, avec `GameCover`), aucune donnée lue dans Supabase. Garder le texte actuel de la page.
- Connexion et inscription : même fonctionnement et mêmes messages qu'aujourd'hui. Mosaïque de `GameCover` inclinée à droite (desktop), petite mosaïque en haut (mobile). Aides de champ : « 3 à 20 caractères » pour le pseudo, « Au moins 8 caractères » pour le mot de passe.
- Logo horizontal de `docs/brand/logo/` sur les pages publiques.
- Composants serveur par défaut, `"use client"` seulement si besoin. Aucun type `any`. Aucune couleur en dur.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche en une ou deux phrases
- Créer la branche `feature/r2-navigation`
- Proposer un plan numéroté (fichiers créés ou modifiés, rôle de chacun) et attendre mon « ok »
- Faire uniquement le plan validé
- Lancer `npm run lint` puis `npm run build` et me montrer les résultats
- Lister les fichiers modifiés et vérifier chaque critère de fin
- Me proposer l'entrée AI-LOG.md et le message de commit (`feat: R2 navigation et pages publiques`)

## Critères de fin
- `npm run lint` et `npm run build` passent sans erreur
- Je passe d'une page à l'autre avec la barre d'icônes à 1440 px et avec la barre du bas à 375 px ; la page active est bien mise en avant
- Le bouton + et le bouton « Ajouter un jeu » ouvrent /library/new
- Le menu de l'avatar permet de se déconnecter
- Tout se fait au clavier, avec un focus visible ; chaque icône seule a un libellé accessible
- Accueil, connexion et inscription ressemblent aux maquettes à 375 px et à 1440 px
- Je peux toujours créer un compte, un pseudo déjà pris est refusé, et je peux me connecter
- Aucune valeur hexadécimale ni `rgb()` en dur hors de `app/globals.css`
- `git diff` ne montre que les fichiers prévus dans le plan

## Interdits
- Aucune nouvelle dépendance dans package.json
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de recherche (T7), pas de contenu du tableau de bord (T8)
- Pas de changement dans Supabase ni dans `supabase/migrations/`
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
