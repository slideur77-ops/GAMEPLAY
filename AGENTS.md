# AGENTS.md — GAMEPLAY

## Contexte à lire
Lis PROJECT.md (ce qu'on construit, jusqu'où) avant toute tâche. Dans DESIGN.md (à quoi ça ressemble), lis « Principes » et « Tokens », puis seulement les sections citées par la tâche. Avant tout ticket qui touche aux données, lis data-model.md (tableaux, liens, règles d'accès). Suis l'ordre des tickets de BUILD-PLAN.md. Lis aussi le fichier de la tâche en cours dans le dossier `taches/` quand il y en a un. Lis seulement la fin d'AI-LOG.md (les 60 dernières lignes : les entrées récentes sont en bas) pour savoir où en est le projet : les décisions durables sont déjà dans PROJECT.md, DESIGN.md et data-model.md.

Le code est en anglais (fichiers, composants, variables, tables). Tout ce qui s'affiche à l'écran est en français. Tes réponses, plans et explications sont en français.

## Stack
- Next.js (App Router) avec TypeScript strict
- Tailwind CSS, branché sur les tokens de DESIGN.md
- Supabase (Postgres, Auth, RLS) avec `@supabase/ssr`
- GitHub, déploiement Vercel
- npm

## Commandes
- `npm run dev` : serveur local sur http://localhost:3000
- `npm run lint` : vérification du code
- `npm run build` : build de production
- `npm run lint` puis `npm run build` doivent passer avant chaque commit

## Conventions
- Composants dans `components/`, composants de base (Button, Input, Badge…) dans `components/ui/`. Réutiliser un composant existant avant d'en créer un.
- Accès aux données uniquement via les clients Supabase de `lib/supabase/`.
- Types dans `lib/types.ts`, listes fixes (plateformes, genres, statuts, thèmes) dans `lib/constants.ts`.
- Tables et colonnes en anglais, snake_case (`library_entries`, `hours_played`).
- Chaque changement de base passe par un fichier SQL dans `supabase/migrations/`, avec ses règles RLS dans le même fichier.
- Composants serveur par défaut, `"use client"` seulement si besoin.
- Couleurs, rayons, espacements et polices uniquement via les tokens de DESIGN.md. Les thèmes de jeu sont définis une seule fois dans `app/globals.css`.
- Chaque liste gère ses états vide, chargement et erreur.
- La note est stockée en entier de 1 à 10 et affichée en étoiles de 0,5 à 5.

## Interdits
- Jamais de clé secrète, de mot de passe ou de token dans le code. Les fichiers `.env*` ne sont jamais commités.
- Jamais `SUPABASE_SERVICE_ROLE_KEY` dans du code qui tourne dans le navigateur.
- Jamais de table sans règle RLS.
- Rien de ce qui est en « Hors périmètre » ou en « Won't have » dans PROJECT.md, et aucune fonctionnalité absente de PROJECT.md.
- Pas de nouvelle dépendance sans me demander.
- Pas de couleur en dur (hexadécimal, `rgb()`, classes Tailwind brutes comme `bg-blue-600`).
- Pas de type `any`.
- Ne pas supprimer un fichier ni le réécrire en entier sans mon accord.
- Ne pas modifier PROJECT.md, DESIGN.md ou AGENTS.md sans que je le demande. Tu peux me proposer un changement.
- Jamais de `git push`, de fusion dans `main` ni de commande Git destructrice (`reset --hard`, `push --force`, `clean -fd`, `checkout .`). Seule exception : les fichiers de documentation (`.md` et `docs/`) que je fais modifier en conversation peuvent être poussés sur `main` quand je le demande. Le code n'est jamais concerné.

## Workflow
1. Lire les fichiers de contexte et résumer la tâche en une ou deux phrases.
2. Travailler sur une branche `feature/...` ou `fix/...` : une story par branche (`git switch -c`).
3. Proposer un plan numéroté (fichiers créés ou modifiés, rôle de chacun) et attendre mon « ok » avant de coder.
4. Faire uniquement le plan validé. Si quelque chose doit changer, s'arrêter et me demander.
5. Lancer `npm run lint` puis `npm run build` et me montrer le résultat. Pour une sortie longue, garder seulement la fin (`2>&1 | tail -30`) ; recopier les erreurs en entier.
6. Lister les fichiers modifiés et vérifier chaque critère de fin ou d'acceptation.
7. M'expliquer simplement ce qui a été fait et pourquoi.
8. Me proposer l'entrée AI-LOG.md et un message de commit court (`feat: …`, `fix: …`, `docs: …`, `style: …`, `refactor: …`).
9. Faire `git add` et `git commit` seulement après mon accord. Le push et la fusion, c'est moi.

Si tu n'es pas sûr de quelque chose, pose-moi la question au lieu de deviner.

Si je demande une nouvelle fonctionnalité ou un changement de design : mettre d'abord à jour PROJECT.md ou DESIGN.md (et vérifier le contraste WCAG AA pour une nouvelle couleur), me montrer le changement, puis coder dans une tâche à part. Si je te corrige deux fois sur le même point, propose-moi une nouvelle règle pour ce fichier.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
