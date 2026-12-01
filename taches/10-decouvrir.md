# Tâche agent — R8 : page Découvrir et recherche dans le catalogue Steam

## Objectif
Une page **Découvrir** pour voir ce qui sort, ce qui est populaire et ce qui va sortir, et pour me rappeler les jeux auxquels j'ai joué. On peut y chercher n'importe quel jeu du catalogue Steam et l'ajouter en un clic, avec son nom et son image déjà remplis.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should « page Découvrir » et « recherche dans le catalogue Steam », Hors périmètre : pas de prix)
- DESIGN.md : « Principes », « Tokens », « Images des jeux », « Composants » (navigations), « Écrans » (Découvrir), Animations, Accessibilité
- data-model.md (« Données de Steam et de Faceit » : rien n'est enregistré en base)
- Code de R4 à réutiliser : `lib/steam.ts` (recherche), `lib/game-images.ts`, `lib/image-theme.ts`, `components/GameImage.tsx`, l'utilité de fondu de R7

## Contraintes
### Données (serveur seulement)
- Rangées Nouveautés, Populaires, À venir : `https://store.steampowered.com/api/featuredcategories?cc=FR&l=french` (adresse fixe, sans clé). **Avant de coder**, appelle-la depuis le PC et montre-moi les clés de la réponse et un exemple d'élément. Si une rangée manque ou si l'adresse ne répond pas, arrête-toi et propose-moi une autre adresse publique de Steam.
- Recherche : la fonction de R4 (`storesearch`), réservée aux membres connectés, avec les mêmes vérifications (2 à 100 caractères).
- Chaque réponse est vérifiée champ par champ (identifiant entier positif, nom texte). Les champs inconnus sont ignorés. **Les prix ne sont jamais lus ni affichés.**
- Cache : `"use cache"` avec `cacheLife` de l'ordre de l'heure pour les rangées ; une erreur n'est jamais mise en cache. Délai de 5 s.
- Les images viennent de `shared.steamstatic.com` à partir de l'identifiant, comme en R4.

### Page
- Nouvelle route `/discover`, protégée comme les autres pages membres, avec ses états chargement (skeletons des rangées), erreur (« Découvrir est indisponible pour le moment » + Réessayer) et vide.
- Navigation : « Découvrir » (icône boussole) dans la barre desktop et la barre du bas mobile, comme décrit dans DESIGN.md ; « Rechercher » sur mobile ouvre `/discover` avec le focus dans la recherche (`?focus=search`).
- Rangées horizontales accessibles : liste avec un libellé, flèches précédent / suivant sur desktop, défilement au doigt sur mobile, et chaque jaquette atteignable au Tab. Apparition dans l'ordre (règle de R5, 40 ms, 8 au plus).
- « Dans ta bibliothèque » : comparer l'identifiant Steam de mes jeux, puis le nom (majuscules ignorées) ; la pastille mène à ma fiche.
- « Tu y as peut-être joué ? » : les populaires (et nouveautés) que je n'ai pas encore, 12 au plus.
- « Ajouter » ouvre `/library/new` pré-rempli avec le nom, l'identifiant Steam (image) et le thème détecté. L'utilisateur choisit encore la plateforme, le genre et le statut : rien n'est ajouté sans sa validation. Les paramètres de l'adresse sont revérifiés au serveur comme un choix d'image normal.
- Pendant une recherche, les résultats remplacent les rangées, en grille, avec « Effacer » pour revenir aux rangées.
- Une jaquette mène à `/discover/[steamAppId]` : cette page est faite en R9. Si R9 n'est pas encore fait, la jaquette mène pour l'instant à « Ajouter ».

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Appeler l'adresse `featuredcategories` et me montrer le résultat
- Créer la branche `feature/r8-decouvrir` depuis `main` (ou depuis la branche du ticket précédent si elle n'est pas encore fusionnée)
- Proposer un plan numéroté, puis attendre mon « ok »
- Captures dans `../gameplay-captures/r8/` à 375, 1440 et 1920 px par un sous-agent
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R8 cochée, commit `feat: R8 page Découvrir et recherche dans le catalogue Steam`

## Critères de fin
- Lint et build passent
- Découvrir affiche Nouveautés, Populaires, À venir et « Tu y as peut-être joué ? » avec de vraies jaquettes
- La recherche « counter » trouve Counter-Strike 2
- « Ajouter » pré-remplit l'ajout (nom, image, thème) sans rien enregistrer tout seul
- Les jeux que j'ai déjà affichent « Dans ta bibliothèque »
- Aucun prix affiché nulle part ; rangées utilisables au clavier et au doigt
- Aucune couleur en dur, aucune nouvelle dépendance, aucune migration

## Interdits
- Aucune nouvelle dépendance, aucune clé d'API
- Aucune donnée de Steam enregistrée en base
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
