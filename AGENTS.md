# AGENTS.md : GAMEPLAY

Règles de travail pour tout agent de code sur ce dépôt (Claude Code, Codex, Cursor…).

## Contexte à lire avant chaque tâche
- `PROJECT.md` : ce qu'on construit, pour qui, et jusqu'où (MoSCoW, hors périmètre, entités, user stories)
- `DESIGN.md` : tokens, composants, états et règles d'accessibilité
- `AGENTS.md` : ce fichier
- `tache.md` (ou le fichier du dossier `taches/`) quand une tâche y est décrite
- `AI-LOG.md` pour connaître les décisions déjà prises

## Langue
- Code en anglais : noms de fichiers, composants, variables, fonctions, tables et colonnes.
- Interface en français : tous les textes affichés à l'utilisateur.
- Réponses, plans et explications en français.

## Stack
- Next.js (App Router) avec TypeScript en mode strict
- Tailwind CSS, branché sur les tokens de `DESIGN.md`
- Supabase pour la base de données (PostgreSQL) et l'authentification, via `@supabase/ssr`
- GitHub pour le code, Vercel pour le déploiement
- npm comme gestionnaire de paquets

## Commandes
- `npm run dev` : serveur local sur http://localhost:3000
- `npm run lint` : vérification du code
- `npm run build` : build de production
- `npm run lint` puis `npm run build` passent sans erreur avant chaque commit

## Conventions
- Composants React dans `components/`, composants de base (Button, Input, Badge…) dans `components/ui/`. Réutiliser un composant existant avant d'en créer un nouveau.
- Accès aux données uniquement via les clients Supabase de `lib/supabase/` (un client serveur, un client navigateur).
- Types partagés dans `lib/types.ts`, listes fixes (plateformes, genres, statuts, thèmes) dans `lib/constants.ts`.
- Tables et colonnes en anglais et en snake_case (`library_entries`, `hours_played`).
- Tout changement de base de données passe par un fichier SQL dans `supabase/migrations/`, avec ses politiques RLS dans le même fichier.
- Composants serveur par défaut ; `"use client"` seulement quand il faut de l'interactivité.
- Couleurs, rayons, espacements et typographies uniquement via les tokens de `DESIGN.md` (variables CSS et classes Tailwind). Les thèmes de jeu sont définis une seule fois dans `app/globals.css`.
- Chaque liste gère ses états vide, chargement et erreur.
- La note est stockée en entier de 1 à 10 et affichée en étoiles de 0,5 à 5.

## Interdits
- Jamais de clé secrète, de mot de passe ou de token dans le code. Les fichiers `.env*` ne sont jamais commités.
- Jamais `SUPABASE_SERVICE_ROLE_KEY` dans du code qui s'exécute dans le navigateur.
- Jamais de table sans politique RLS : un utilisateur ne lit et ne modifie que ses propres données.
- Ne pas installer de nouvelle dépendance sans me demander.
- Pas de couleur en dur (hexadécimal, `rgb()`, classes Tailwind de couleur brute comme `bg-blue-600`).
- Pas de type `any`.
- Ne pas supprimer un fichier ni le réécrire entièrement sans mon accord.
- Ne pas modifier `PROJECT.md`, `DESIGN.md` ou `AGENTS.md` de ta propre initiative. Tu peux me proposer un changement ; tu l'appliques quand je le demande.
- Ne pas coder de ta propre initiative une fonctionnalité absente de `PROJECT.md`, ni une fonctionnalité listée en « Hors périmètre » ou « Won't have ».
- Jamais de `git push`, de fusion dans `main` ni de commande Git destructrice (`reset --hard`, `push --force`, `clean -fd`, `checkout .`). Seule exception : les fichiers de documentation (`.md`) modifiés avec Claude en ligne, à ma demande, peuvent être commités et poussés directement sur `main`. Le code n'est jamais concerné par cette exception.

## Workflow pour chaque tâche
1. Lire les fichiers de contexte et résumer la tâche en une ou deux phrases.
2. Vérifier qu'on est sur une branche `feature/...` ou `fix/...`. Sinon, proposer un nom de branche et la créer après mon accord (`git switch -c feature/nom`).
3. Proposer un plan numéroté : fichiers créés ou modifiés, rôle de chacun. Attendre mon « ok » avant d'écrire du code.
4. Exécuter uniquement le plan validé. Si quelque chose doit changer en cours de route, s'arrêter et me demander.
5. Lancer `npm run lint` puis `npm run build` et me montrer le résultat.
6. Lister les fichiers modifiés et vérifier chaque critère de fin (ou chaque critère d'acceptation concerné dans `PROJECT.md`).
7. M'expliquer en français simple ce qui a été fait et pourquoi, comme à un débutant.
8. Me proposer l'entrée à ajouter dans `AI-LOG.md` et un message de commit court (`feat: …`, `fix: …`, `docs: …`, `style: …`, `refactor: …`).
9. Faire `git add` et `git commit` seulement après mon accord. Le push et la fusion dans `main`, c'est moi.

Si tu n'es pas sûr d'une information (une API, une option de Supabase, un choix de design), pose-moi la question au lieu de deviner.

## Faire évoluer le projet
Le projet peut changer à tout moment, à ma demande :
- Nouvelle fonctionnalité : mettre d'abord `PROJECT.md` à jour (priorité MoSCoW, story et critères d'acceptation), me montrer la modification, puis la coder dans une tâche à part.
- Fonctionnalité listée en « Hors périmètre » ou « Won't have » : me le signaler et attendre ma confirmation avant de la déplacer dans `PROJECT.md`.
- Changement de design : modifier d'abord les tokens ou les composants dans `DESIGN.md`, vérifier le contraste WCAG AA de chaque nouvelle paire texte / fond, puis mettre le code à jour.
- Chaque changement de périmètre ou de design est noté dans `AI-LOG.md`.
- Quand je te corrige deux fois sur le même point, propose-moi une nouvelle règle à ajouter dans ce fichier.
