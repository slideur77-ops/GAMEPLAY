# Tâche agent — R16 : bandeaux façon Steam, couleur douce, Découvrir compact

## Objectif
Mes retours après R14 :
- **Bandeau d'un jeu** (fiche, page du catalogue, tableau de bord) : l'image est mal intégrée. Elle est noyée sous les fondus (4 bords) et les voiles, donc terne et floue (exemple : PUBG). Même sur RDR2, le fondu est trop présent. Je veux une image nette et bien intégrée, comme dans la bibliothèque Steam, avec le logo officiel du jeu.
- **Couleur** : PUBG reste bleu, car son image terne est jugée « presque grise ». Je veux qu'il soit brun, et qu'un jeu terne ait une couleur douce.
- **Découvrir** : le grand bandeau en haut prend trop de place pour rien.
- **Tableau de bord** : les lignes de « Récemment modifiés » sont étirées (énormes vides), et « à l'instant » / « il y a 1 j » ne sont pas dans la police du site.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md
- DESIGN.md : « Tokens » (« Teinte exacte », « Intensité (R16) », « Typographie »), « Images des jeux » (« Bandeau d'un jeu (R16) », « Bandeau de la fiche », « Netteté »), « Écrans » (Tableau de bord, Fiche, Découvrir, Page d'un jeu du catalogue)
- data-model.md : colonne `theme_intensity` de `games`
- Code : `HeroBanner`, `GameBanner`, `CatalogGameBanner`, `DashboardHero`, `DiscoverBrowser`, `DashboardRecent`, `lib/image-theme.ts`, `ThemePicker`, `app/globals.css`, `image-fade`

## Contraintes
### Étape A : maquettes des bandeaux (aucun vrai fichier modifié)
- **Avant de coder**, vérifie que Steam fournit le logo transparent : `https://shared.steamstatic.com/store_item_assets/steam/apps/<id>/logo.png` (et `logo_2x.png`) pour 730, 1174180, 578080 (PUBG) et 570 (Dota 2). Donne-moi les codes de réponse et les tailles.
- Page temporaire `app/r16-maquettes/` (données inventées) qui montre **3 styles de bandeau** sur 4 jeux (CS2, RDR2, PUBG, Dota 2), à la largeur de la fiche :
  - **A, « Bibliothèque Steam »** : l'image entière et nette, commence en haut de la page, un seul dégradé à gauche sous le logo, dégradé court en bas, logo officiel à la place du nom ;
  - **B, « Affiche »** : la jaquette verticale à gauche (comme une boîte de jeu), le logo et les infos à côté, la bannière nette à droite, fond à la couleur du jeu ;
  - **C, « Plein cadre »** : l'image prend toute la hauteur du bandeau, le logo et les infos sur une bande en bas, à la couleur du jeu (légèrement translucide).
- Dans les 3 : aucun fondu sur les bords haut et droit de l'image, aucun voile coloré, aucun flou.
- Captures à 1440 px seulement : 12 captures (`A-cs2.png`, `A-rdr2.png`, `A-pubg.png`, `A-dota2.png`, puis B et C), dans `../gameplay-captures/r16/maquettes/`, plus la maquette de Découvrir compact (`decouvrir.png`).
- **Arrêt** : montre-moi les codes du logo et le chemin des captures, et attends mon choix (A, B, C ou un mélange).

### Étape B : application (après mon choix)
**Bandeaux**
- Le style choisi remplace le bandeau actuel (fiche, page du catalogue, tableau de bord). L'utilité `image-fade` à 4 bords n'est plus utilisée sur les bandeaux.
- Logo officiel avec texte alternatif = nom du jeu ; s'il n'existe pas (404) ou ne charge pas, le nom s'écrit en texte. Le titre de la page reste un vrai titre (`h1`) pour les lecteurs d'écran.
- Mets à jour la règle « Bandeau d'un jeu (R16) » de DESIGN.md pour décrire le style choisi (exception à AGENTS.md, comme en R14).

**Couleur douce**
- Migration : colonne `theme_intensity` sur `games` (`smallint`, facultative, contrainte de 25 à 100), `grant update (theme_intensity)` (et rien d'autre), règle RLS de modification réécrite à l'identique. Montre-moi le SQL complet et la requête de contrôle dans le plan de l'étape B.
- `lib/image-theme.ts` : trouve la teinte même dans une image peu saturée (PUBG doit donner une teinte brune / orangée) ; seule une image vraiment grise (presque aucun pixel coloré) ne donne pas de teinte. Mesure l'intensité (25 à 100).
- `app/globals.css` : la saturation de chaque rôle est multipliée par `--game-intensity` ; les clartés ne changent pas.
- Script de contrôle (scratchpad) : toutes les teintes × intensités de 25 à 100 par pas de 5, mêmes règles qu'en R12 (≥ 4,5:1). Pire ratio par rôle.
- Enregistrée avec la teinte (ajout, « Changer l'image ») ; curseur « Intensité » sous « Teinte » dans « Couleur de la fiche » ; les 8 pastilles remettent teinte et intensité à vide.
- La page d'un jeu du catalogue utilise aussi l'intensité détectée.

**Découvrir compact**
- Plus de grand bandeau : une ligne avec le titre « Découvrir » et la recherche du catalogue (environ 480 px), peu d'espace au-dessus et en dessous.
- Première rangée « À la une » : 3 jeux populaires que je n'ai pas (2 sur tablette, 1 sur mobile), grandes images paysage nettes de Steam (jamais agrandies au-delà de leur taille), nom, date, « Ajouter ».

**Tableau de bord**
- « Récemment modifiés » : lignes à hauteur naturelle (environ 64 px), jamais étirées ; si la colonne est plus haute, plus de jeux (8 au plus) ou une carte plus courte.
- Dates relatives en Archivo ; Geist Mono seulement pour les nombres, sans espacement de lettres élargi (vérifie aussi les autres endroits).

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `design/r16-bandeaux` depuis la branche de R15
- Étape A (maquettes) et arrêt
- Plan numéroté de l'étape B avec le SQL, puis attendre mon « ok »
- Captures rapides avant / après dans `../gameplay-captures/r16/` à 375 et 1440 px
- Supprimer `app/r16-maquettes/`, `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R16 cochée, commit `design: R16 bandeaux, couleur douce et Découvrir compact`

## Critères de fin
- Lint et build passent
- Le style de bandeau choisi est appliqué : image entière et nette, aucun fondu haut et droit, logo officiel (ou nom en secours)
- PUBG prend une couleur brune douce ; les contrastes passent pour toutes les teintes et intensités
- Découvrir n'a plus de grand bandeau ; « À la une » montre des images nettes
- « Récemment modifiés » n'a plus de lignes étirées ; les dates relatives sont en Archivo
- Aucune couleur en dur, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance
- Pas de modification de PROJECT.md ni d'AGENTS.md (DESIGN.md seulement pour la règle du bandeau choisi)
- Pas de `git push` ni de commande Git destructrice
