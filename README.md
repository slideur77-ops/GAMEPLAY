# GAMEPLAY

GAMEPLAY est une appli web qui met tous mes jeux vidéo dans une seule liste, quelle que soit la plateforme (Steam, Epic, consoles, mobile). Pour chaque jeu, je vois où je l'ai, où j'en suis, mes heures, ma note et mon avis.

Projet du module Projet NoCode & IA (Bachelor 2).

## Documentation du projet
- [docs/brief.md](docs/brief.md) : l'idée de départ
- [PROJECT.md](PROJECT.md) : ce qu'on construit, pour qui, jusqu'où (MVP, user stories, user flow)
- [DESIGN.md](DESIGN.md) : le Design System et les écrans de référence
- [AGENTS.md](AGENTS.md) : les règles de travail du coding agent
- [AI-LOG.md](AI-LOG.md) : les décisions prises avec l'IA
- [data-model.md](data-model.md) : les tableaux de la base, leurs liens et leurs règles d'accès
- [BUILD-PLAN.md](BUILD-PLAN.md) : les tickets de construction, dans l'ordre
- [taches/](taches/) : les fichiers de tâche donnés au coding agent (01 terminée, 02 à 04 : la refonte)
- [docs/screens/](docs/screens/) : les maquettes (desktop, mobile, sans image, états)
- [docs/brand/](docs/brand/CHARTE.md) : logo, charte graphique et logos des plateformes

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase, GitHub, Vercel.

## L'appli en ligne
**https://gameplay-blue.vercel.app**

Crée un compte (pseudo, email, mot de passe d'au moins 8 caractères), confirme ton email avec le lien reçu, puis connecte-toi.

## Installer et lancer le projet sur son ordinateur

### Prérequis
- Node.js 20.9 ou plus récent, et npm
- Git
- Un projet Supabase (gratuit)

### Installation
1. Récupérer le code et installer les dépendances :
   ```bash
   git clone https://github.com/slideur77-ops/GAMEPLAY.git
   cd GAMEPLAY
   npm install
   ```
2. Créer la base : dans le **SQL Editor** de Supabase, exécuter **une seule fois chacun**, dans l'ordre de leur nom, les fichiers de `supabase/migrations/`. Ils créent les tableaux, les règles de sécurité (RLS) et les fonctions.
3. Copier `.env.example` en `.env.local` et le remplir avec les valeurs du projet Supabase (Project Settings → Data API et API Keys) :
   - `NEXT_PUBLIC_SUPABASE_URL` : l'adresse du projet
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` : la clé publishable (jamais la clé secrète)

   `.env.local` n'est jamais envoyé sur GitHub.
4. Dans Supabase, **Authentication → URL Configuration** : mettre l'adresse du site dans « Site URL » et ajouter `http://localhost:3000/**` dans « Redirect URLs ».

### Lancer
```bash
npm run dev
```
Puis ouvrir http://localhost:3000.

Autres commandes : `npm run lint` (vérification du code), `npm run build` puis `npm run start` (version de production).

### Mettre en ligne (Vercel)
Importer le dépôt GitHub dans Vercel, ajouter les deux variables `NEXT_PUBLIC_…` dans Settings → Environment Variables, puis déployer. Chaque push sur `main` met le site à jour.
