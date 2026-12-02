# Tâche agent — R15 : corrections de fonctionnement de la critique

## Objectif
Corriger les constats de la critique Impeccable (faite en R14) qui changent le fonctionnement, donc laissés hors de R14. Les numéros de ligne cités viennent de la critique faite avant R14 : revérifie-les.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md
- DESIGN.md : « Composants » (navigations, en-tête de page), « Écrans » (connexion, tableau de bord, fiche, ajout, Découvrir, page d'un jeu du catalogue, carte Faceit), Accessibilité
- La critique complète : `../gameplay-captures/r14/` (sur mon PC, hors du dépôt)

## Constats à corriger
### Fiche d'un jeu (à faire ensemble : même formulaire)
- **F23 (P1)** : le cœur Favori n'est gardé qu'avec « Enregistrer ». Dès qu'un champ change (cœur compris), afficher « Modifications non enregistrées » à côté d'Enregistrer, et une pastille sur la barre d'action mobile. Demander confirmation si on quitte la page avec des changements (lien interne et fermeture de l'onglet). Fichiers : `GameBanner.tsx`, `EditGameForm.tsx`, `ThemePicker.tsx`.
- **F25 (P2)** : « Annuler » quitte la page. Il devient « Annuler les modifications » (`type="reset"`, remet le formulaire et le cœur comme avant), désactivé tant que rien n'a changé.
- **F28 (P3)** : le bloc de chiffres du bandeau suit ce qui est tapé (statut, heures, note), côté navigateur.
- **F52 (P3, partie fiche)** : Ctrl+Entrée (ou Cmd+Entrée) enregistre.

### Recherche (DESIGN.md déjà à jour)
- **F45 (P1)** : retirer « Rechercher » de la barre du bas mobile (4 cases : Accueil, Découvrir, +, Bibliothèque, libellés de 12 px entiers à 375 px). La loupe de l'en-tête devient « Rechercher dans ma bibliothèque… ».
- **F42 (P2)** : la recherche de l'en-tête est masquée sur Découvrir et sur la page d'un jeu du catalogue.
- **F52 (P3, partie recherche)** : `/` met le focus dans la recherche de l'en-tête, avec l'indication « / » à droite du champ sur desktop. Aucun raccourci ne se déclenche pendant la saisie dans un champ.

### Connexion et inscription
- **F8 (P2)** : bouton œil de 44 px dans le champ du mot de passe, `aria-pressed`, libellé « Afficher le mot de passe » / « Masquer le mot de passe ». Nouvelle icône dans `components/icons.tsx`, sans dépendance.

### Faceit
- **F31 (P3)** : « Délier » devient « Retirer ce pseudo », avec la fenêtre de confirmation (ConfirmDialog) ; attente « Retrait… ».

### Ajout
- **F36 (P3)** : l'aide « déjà dans ta bibliothèque » n'apparaît que si le nom correspond à un de mes jeux (majuscules ignorées), avec ses plateformes : « Déjà sur PC Steam : on ajoutera seulement la nouvelle plateforme ».

### Découvrir
- **F38 (P2)** : « Tu y as peut-être joué ? » ne reprend aucun jeu déjà affiché plus haut ; la rangée est masquée s'il en reste moins de 4.
- **F41 (P3)** : dans « À venir », « Aujourd'hui » si la date est celle du jour, « Bientôt » si elle manque ou n'est pas précise.
- (F39 est réglé par R16 : le grand bandeau de Découvrir disparaît.)

### Petits titres restants
- Retirer « Ton jeu le plus joué » (état du bandeau sans heures) et « Bienvenue sur GAMEPLAY » (bibliothèque vide) au-dessus des titres.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `fix/r15-corrections` depuis `main`
- Proposer un plan numéroté, puis attendre mon « ok »
- Captures rapides dans `../gameplay-captures/r15/` (fiche avec « Modifications non enregistrées », barre du bas mobile, connexion avec l'œil) à 375 et 1440 px
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R15 cochée, commit `fix: R15 corrections de fonctionnement de la critique`

## Critères de fin
- Lint et build passent
- Plus moyen de perdre le favori ou une modification sans message
- Une seule recherche par portée : bibliothèque dans l'en-tête, catalogue dans Découvrir
- Mot de passe affichable ; raccourcis `/` et Ctrl+Entrée sans gêner la saisie
- Tous les constats listés corrigés
- Aucune couleur en dur, aucune nouvelle dépendance, aucune migration

## Interdits
- Aucune nouvelle dépendance, aucune migration
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
