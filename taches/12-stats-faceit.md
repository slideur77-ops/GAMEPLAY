# Tâche agent — R10 : stats Faceit sur la fiche de CS2

## Objectif
Je relie mon pseudo Faceit une fois, et la fiche de CS2 affiche mes stats Faceit : niveau, ELO, K/D, pourcentage de victoires, nombre de matchs et mes 5 derniers résultats.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should « stats Faceit sur CS2 », Won't have « Rangs et classements » et son exception)
- DESIGN.md : « Principes », « Tokens », « Écrans » (Fiche, Carte « Mes stats Faceit »)
- data-model.md : colonne `faceit_nickname` de `profiles`, règles d'accès des profils
- Migrations existantes de `profiles` (création et `tighten_grants`)

## Contraintes
### Clé Faceit (secret)
- La clé est dans la variable d'environnement `FACEIT_API_KEY` (dans `.env.local` sur mon PC, et dans Vercel). **Jamais** de préfixe `NEXT_PUBLIC_`, jamais dans le code, jamais dans un message, un log ou une capture. Ne l'affiche pas, ne la lis pas avec cat : vérifie seulement qu'elle existe (`process.env.FACEIT_API_KEY` défini, oui ou non).
- Le code qui l'utilise est réservé au serveur (module importé seulement par du code serveur, qui échoue au build s'il est importé côté navigateur).
- Si la clé manque : la carte affiche « Stats Faceit pas configurées », sans erreur.

### Base
- Migration : colonne `faceit_nickname` sur `profiles` (texte, facultatif, contrainte 2 à 32 caractères, `^[A-Za-z0-9_-]+$`), `grant update (faceit_nickname) on public.profiles to authenticated` (et rien d'autre), règle RLS de modification limitée à son propre profil, réécrite dans le même fichier. Montre-moi le SQL complet dans le plan, avec une requête de contrôle des droits.

### API Faceit (serveur seulement, adresse fixe `https://open.faceit.com/data/v4`)
- Joueur : `/players?nickname=<pseudo encodé>&game=cs2` → identifiant, avatar, lien du profil, niveau et ELO CS2.
- Stats : `/players/<player_id>/stats/cs2` → K/D moyen, % de victoires, nombre de matchs, résultats récents.
- **Avant de coder**, vérifie ces 2 adresses avec ma clé (sans l'afficher) et montre-moi les champs disponibles. Si une adresse ou un champ diffère, arrête-toi et propose.
- En-tête `Authorization: Bearer <clé>`. Réponses vérifiées champ par champ. Cache de 10 minutes par pseudo ; une erreur n'est jamais mise en cache ; délai de 5 s. 404 → « Aucun joueur Faceit avec ce pseudo » ; autre erreur → « Stats Faceit indisponibles, réessaie plus tard ».

### Écran
- Carte « Mes stats Faceit » comme dans DESIGN.md, seulement sur la fiche de CS2 (`steam_app_id = 730`, ou nom « Counter-Strike 2 », « CS2 » ou « CSGO », majuscules ignorées).
- « Relier » et « Changer de pseudo » : action serveur qui revérifie le pseudo et filtre sur l'utilisateur connecté ; « Délier » remet la colonne à vide.
- Pastilles V / D avec la lettre écrite (pas seulement la couleur). Mention « Données : FACEIT ».

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Vérifier que `FACEIT_API_KEY` existe (oui / non seulement), puis tester les 2 adresses
- Créer la branche `feature/r10-faceit` depuis `main` (ou depuis la branche du ticket précédent si elle n'est pas encore fusionnée)
- Proposer un plan numéroté avec le SQL complet, puis attendre mon « ok »
- Captures dans `../gameplay-captures/r10/` à 375 et 1440 px (sans pseudo, avec pseudo, pseudo introuvable)
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R10 cochée, commit `feat: R10 stats Faceit sur CS2`

## Critères de fin
- Lint et build passent
- Je relie mon pseudo et la fiche CS2 affiche niveau, ELO, K/D, % de victoires, matchs et 5 derniers résultats
- La clé n'apparaît nulle part dans le code, le navigateur (onglet Réseau) ni les commits
- Un second compte ne voit pas mon pseudo Faceit
- Aucune couleur en dur, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance
- Jamais la clé Faceit dans le code, un fichier commité, un log ou une variable `NEXT_PUBLIC_`
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
