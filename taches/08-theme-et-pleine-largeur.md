# Tâche agent — R6 : thème tiré de l'image, pleine largeur et menus faits maison

## Objectif
Corriger mes retours après les tests de R4 et R5 : chaque fiche prend automatiquement la couleur de son image (CS2 orange et blanc, Red Dead Redemption 2 rouge), le site utilise toute la largeur de l'écran sans bandes vides, les images sont bien intégrées, et la liste du navigateur pour le genre est remplacée par un vrai menu. Pas de nouvelle donnée : la colonne `games.theme` existe déjà et elle est déjà modifiable.

## Mes retours (à corriger)
- **Menu déroulant du genre** (page d'ajout) : c'est la liste du navigateur, elle est moche.
- **Page d'ajout** : une fois l'image choisie, la jaquette floutée en fond de page est très moche.
- **Fiche** : l'image est mal intégrée. L'en-tête de la page reste bleu, le dégradé à gauche du bandeau est gris, et la page ne prend pas les couleurs du jeu. Je veux que la fiche comprenne les couleurs de l'image : orange et blanc pour CS2, rouge pour Red Dead Redemption 2.
- **Tableau de bord** : les miniatures (« À reprendre », « Statuts ») montrent un carré découpé au hasard dans la jaquette ; la carte « À reprendre » a une grande zone vide.
- **Toutes les pages** : sur grand écran, il reste des bandes vides à gauche et à droite. Toute la place doit être prise par des éléments cohérents.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md (Should : couleur de thème par jeu)
- DESIGN.md : « Principes », « Tokens » (dont « Accent et thèmes de jeu » et « Thème tiré de l'image », « Espacements », « Règle 60-30-10 », « Points de rupture »), « Images des jeux », « Composants » (Menu déroulant), « Écrans » (tableau de bord, fiche, ajout)
- taches/07-retouches-ecrans.md : les règles des skills « couleurs 60-30-10 » et « animations et UX » restent valables
- Ce ticket part de la branche `feature/r5-retouches` (R4 et R5 sont commités dessus, pas encore fusionnés)

## Contraintes
### Thème tiré de l'image
- Quand une image est choisie (sélecteur de R4, à l'ajout et sur la fiche), le navigateur lit ses couleurs : image dessinée dans un petit `canvas` (par exemple 32 × 32), on ignore les pixels trop sombres, trop clairs ou gris, puis on prend la teinte dominante des pixels colorés (pondérée par la saturation). La teinte donne le thème le plus proche parmi les 8 de DESIGN.md (par exemple : rouge 345-15°, orange 15-40°, jaune 40-65°, vert 65-170°, cyan 170-200°, bleu 200-250°, violet 250-290°, rose 290-345° ; à ajuster avec de vraies jaquettes). Image presque grise : on garde le thème actuel.
- **Avant de coder** : vérifie que `shared.steamstatic.com` renvoie l'en-tête `Access-Control-Allow-Origin` pour les images (sinon le `canvas` ne peut pas être lu). Si ce n'est pas le cas, arrête-toi et propose-moi une autre solution. Pas de nouvelle dépendance, et le serveur ne télécharge jamais une image collée par lien (règle de R4).
- Pour un lien collé dont le site ne permet pas la lecture : pas d'erreur, le thème ne change pas et la pastille « Couleur de la fiche » reste disponible.
- Le thème calculé est enregistré dans `games.theme` en même temps que l'image (ajout et « Changer l'image »). Le serveur revérifie que la valeur fait partie de `THEMES` (`lib/constants.ts`) et filtre sur `user_id` en plus de la RLS.
- « Couleur de la fiche » : 8 pastilles rondes dans « Infos » sur la fiche, la couleur actuelle cochée, groupe accessible comme des boutons radio, enregistrement immédiat avec retour visuel. Chaque pastille a un nom lisible (« Orange ») : la couleur n'est jamais la seule information.
- Jeux qui ont déjà une image (comme mon CS2 de test) : pas de calcul caché en arrière-plan, qui écraserait un bleu choisi exprès. Je re-choisis l'image ou j'utilise « Couleur de la fiche ».
- Pour les 8 jeux connus de l'accueil (`SHOWCASE_GAMES`), le thème reste celui du fichier de constantes.

### Fiche au thème du jeu
- `data-theme` est posé sur toute la page de la fiche, en-tête de page compris (petit titre, retour, recherche) : plus aucun bleu sur une fiche orange, sauf la barre de navigation de l'appli.
- Bandeau : bannière calée à droite ; dégradé sous le texte de `accent-tint` vers transparent, jamais de gris ; le bas du bandeau se fond dans le fond teinté de la page ; le haut de la page et le bandeau forment un seul bloc de couleur.
- Bouton Enregistrer, pastille de statut choisie, plateforme ouverte dans « Mes plateformes », étoiles et focus prennent le thème (`accent`, `on-accent`, `accent-text`). Contrastes déjà vérifiés pour les 8 thèmes : ne crée pas de nouvelle couleur.

### Menu déroulant fait maison
- Nouveau composant `components/ui/SelectMenu.tsx`, construit à partir de `PlatformMenu` de R5 (même clavier, même animation), décrit dans DESIGN.md (« Menu déroulant »). `PlatformMenu` l'utilise ensuite pour ne pas dupliquer le code.
- Il remplace le `<select>` du genre à l'ajout, et tous les autres `<select>` qui restent dans l'appli. La valeur part avec le formulaire par un champ caché ; la validation et les messages d'erreur ne changent pas. Si `ui/Select.tsx` n'est plus utilisé nulle part, dis-le-moi au lieu de le supprimer.

### Page d'ajout
- Plus de jaquette floutée en fond de page : fond `background`. Seul un halo doux de la couleur du thème détecté derrière l'aperçu, et l'aperçu prend ce thème (pastille, texte d'accent).

### Pleine largeur
- Pages membres : plus de largeur maximale de 1360 px. Marge de page de 28 px, 40 px à partir de 1600 px. Pas de bande vide à gauche ni à droite à 1280, 1440, 1600 et 1920 px.
- Les grilles gagnent des colonnes (DESIGN.md, Points de rupture) : 7 jaquettes à partir de 1600 px, 8 à partir de 1840 px ; fiche en 3 colonnes de même hauteur à partir de 1600 px (« Mon avancement », « Mes plateformes », « Infos ») ; tableau de bord en 3 colonnes ; ajout avec une colonne d'aperçu jusqu'à 480 px.
- Aucun paragraphe de plus de 75 caractères par ligne ; les champs gardent une largeur lisible dans leurs cartes.
- L'en-tête de page (titre, recherche) suit la même largeur que le contenu.

### Tableau de bord
- Miniatures en jaquette verticale 3:4 qui montrent toute la jaquette (« À reprendre », « Statuts », « Récemment modifiés »).
- Pas de carte avec une grande zone vide : la carte prend la hauteur de son contenu, et les colonnes finissent à la même hauteur.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Vérifier l'en-tête CORS de `shared.steamstatic.com` et me donner le résultat
- Créer la branche `feature/r6-theme-largeur` depuis `feature/r5-retouches`
- Proposer un plan numéroté (fichiers et rôle de chacun), puis attendre mon « ok »
- Faire le plan validé ; tester le thème calculé sur au moins 8 vraies jaquettes (dont CS2 → orange, Red Dead Redemption 2 → rouge) et me donner le tableau jeu → thème
- Captures hors du dépôt, dans `../gameplay-captures/r6/`, à 375, 1280, 1440, 1600 et 1920 px : fiche CS2, fiche Red Dead Redemption 2, ajout avec une image, bibliothèque, tableau de bord. Un sous-agent fait les captures et mesure les bandes vides ; toi, ne regarde que 375 et 1920 px
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R6 cochée, commit `feat: R6 thème tiré de l'image, pleine largeur et menus`

## Critères de fin
- Lint et build passent
- Fiche de CS2 en orange et fiche de Red Dead Redemption 2 en rouge, sans réglage à la main, en-tête compris ; aucun gris dans le dégradé du bandeau
- « Couleur de la fiche » change le thème et il reste après rechargement
- Plus aucun `<select>` dans l'appli ; le menu du genre marche entièrement au clavier
- Page d'ajout sans photo floutée en fond
- Aucune bande vide à gauche ni à droite à 1280, 1440, 1600 et 1920 px (mesures données)
- Miniatures du tableau de bord qui montrent toute la jaquette ; pas de carte avec une grande zone vide
- Animations coupées avec `prefers-reduced-motion`, aucune couleur en dur, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance dans package.json
- Pas de migration ni de nouvelle colonne : `games.theme` existe déjà et accepte les 8 thèmes
- Le serveur ne télécharge jamais une image collée par lien
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
