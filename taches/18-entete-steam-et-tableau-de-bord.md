# Tâche agent — R17 : en-tête façon page Steam et tableau de bord

## Objectif
Mes retours après R16 :
- **En-tête d'un jeu** (fiche, page du catalogue, tableau de bord) : l'image étirée sur toute la largeur reste mal intégrée. Je veux l'image qu'on voit **en haut à droite de la page d'un jeu dans le magasin Steam** (la grande vignette avec le logo et l'illustration de l'éditeur), pour tous les jeux qui sont sur Steam.
- **Bande vide** : en plein écran sur mon PC (1920 × 1080), il reste une bande vide sur un côté de l'en-tête.
- **Tableau de bord** : mal agencé. La carte « Temps de jeu » a un graphique raté (une énorme pastille blanche), et la colonne « Récemment modifiés » s'arrête tôt avec un grand vide dessous.

## Contexte : fichiers à lire
- AGENTS.md
- DESIGN.md : « Tokens », « Images des jeux » (« En-tête d'un jeu façon page Steam (R17) »), « Composants » (Carte de jeu, Carte de statistique), « Écrans » (Tableau de bord, Fiche, Page d'un jeu du catalogue)
- Code : `HeroBanner`, `GameBanner`, `CatalogGameBanner`, `DashboardHero`, `DashboardStatCards`, `DashboardRecent`, `DashboardResume`, `DashboardStatuses`, `app/(member)/dashboard/page.tsx`, `lib/game-images.ts`, `GameImage`
- La skill `dataviz` avant de refaire les mini-graphiques

## Contraintes
### Étape A : maquettes (aucun vrai fichier modifié)
- **Avant de coder**, vérifie les images du magasin Steam pour 730, 1174180, 578080, 570, GeoGuessr Steam Edition (trouve son identifiant avec la recherche de R4) et un jeu sorti en 2026 : `header.jpg` et `capsule_616x353.jpg` sur `shared.steamstatic.com/store_item_assets/steam/apps/<id>/`. Donne-moi les codes de réponse et les tailles. Si une autre adresse donne une version plus grande et nette de la même vignette, dis-le-moi.
- Page temporaire `app/r17-maquettes/` (données inventées) avec **2 styles** d'en-tête, sur 4 jeux (CS2, RDR2, PUBG, GeoGuessr) :
  - **A, « Vignette à droite »** : bloc d'en-tête teinté d'un bord à l'autre, la vignette à droite à sa taille réelle, à gauche les puces, le nom, la date, puis les chiffres ou les boutons ;
  - **B, « Page Steam »** : comme le magasin Steam : la vignette en haut de la colonne de droite, avec dessous la description courte (catalogue) ou les infos, la date et les genres ; à gauche, le nom en grand puis le contenu de la page (« Mon avancement » sur la fiche, « À propos » et « Avis Steam » sur le catalogue).
- Et la nouvelle disposition du **tableau de bord** (DESIGN.md, « Disposition (R17) ») avec des données inventées.
- Captures rapides à 1440 et 1920 px : `A-cs2.png`, `A-rdr2.png`, `A-pubg.png`, `A-geoguessr.png`, les mêmes en B, et `tableau-de-bord.png`, dans `../gameplay-captures/r17/maquettes/`. Plus une capture à **1920 × 1080** de chaque style qui prouve qu'il n'y a aucune bande vide.
- **Arrêt** : montre-moi les codes des images, le chemin des captures, et attends mon choix (A, B ou un mélange).

### Étape B : application (après mon choix)
- Le style choisi remplace l'en-tête de R16 sur la fiche, la page du catalogue et le tableau de bord. La vignette n'est **jamais agrandie** au-delà de sa taille réelle (2 fois au plus sur un écran haute densité), sans fondu, voile ni flou.
- Ordre des images : `capsule_616x353.jpg` (si elle existe et est plus grande), sinon `header.jpg`, sinon l'image de `appdetails` (`header_image`, déjà vérifiée en R8), sinon le visuel en dégradé. Lien collé : l'image collée, entière.
- Le fond du bloc d'en-tête touche les deux bords de la page (après la barre de navigation) à toutes les largeurs : vérifie 1280, 1440, 1600, 1920 × 1080 et 2560 px.
- Tableau de bord : disposition de DESIGN.md ; mini-graphiques refaits (barres fines et droites, une seule mise en avant, résumé en texte) ; aucune grande zone vide.
- Mets à jour la règle de DESIGN.md pour décrire le style choisi (exception à AGENTS.md, comme en R14 et R16), et retire l'ancienne règle de R16 si plus rien ne l'utilise.
- Retire le code qui n'est plus utilisé (logo à part, `library_hero`) seulement s'il ne sert plus nulle part, et dis-le-moi.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `design/r17-entete-steam` depuis `main`
- Étape A et arrêt
- Plan numéroté de l'étape B, puis attendre mon « ok »
- Captures rapides avant / après dans `../gameplay-captures/r17/` à 375, 1440 et 1920 × 1080
- Supprimer `app/r17-maquettes/`, `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R17 cochée, commit `design: R17 en-tête façon page Steam et tableau de bord`

## Critères de fin
- Lint et build passent
- Fiche, catalogue et tableau de bord montrent la vignette du magasin Steam, nette, jamais agrandie
- Aucune bande vide à 1280, 1440, 1600, 1920 × 1080 et 2560 px
- Tableau de bord : 3 cartes de chiffres côte à côte, colonnes de même hauteur, mini-graphiques propres
- Aucune couleur en dur, aucune nouvelle dépendance, aucune migration

## Interdits
- Aucune nouvelle dépendance, aucune migration
- Pas de modification de PROJECT.md ni d'AGENTS.md (DESIGN.md seulement pour le style choisi)
- Pas de `git push` ni de commande Git destructrice
