# Tâche agent — R5 : retouches des écrans, couleurs 60-30-10 et animations

## Objectif
Rendre l'appli plus premium et mieux agencée après mes retours : moins de vide, plus d'images, une seule chose qui ressort par écran, des animations utiles. Le fonctionnement ne change pas. Ce ticket suit les règles de deux skills (résumées plus bas) : **couleurs 60-30-10** et **animations et UX**.

## Mes retours (à corriger)
- **Accueil** : trop d'espace vide à gauche et à droite sur grand écran.
- **Inscription / connexion** : trop vide, les champs ne font pas premium ; le message « Presque fini… » s'affiche en **rouge** alors que c'est un succès.
- **Bibliothèque** : un peu vide ; trop de carrés en haut (7 tuiles de statut) ; le menu « Toutes les plateformes » (liste du navigateur) n'est pas beau.
- **Ajouter un jeu** : très vide, mal agencé, fond noir, pas visuel du tout. À refaire.
- **Fiche** : des trous à gauche et à droite, pas de photo dans le bandeau, un trou sous « Mes plateformes », la carte « Supprimer ce jeu » fait un gros trou.

## Contexte : fichiers à lire
- AGENTS.md, PROJECT.md
- DESIGN.md : « Règle 60-30-10 », « Images des jeux », « Écrans » (accueil, connexion et inscription, bibliothèque, fiche, ajout), Composants, Animations, Accessibilité, Points de rupture
- Les composants et pages concernés (app/page.tsx, app/(auth)/, app/(member)/library/, components/)
- R4 (taches/06-images-des-jeux.md) doit être fait avant : ce ticket utilise `GameImage` et le sélecteur d'image

## Contraintes par écran (détail dans DESIGN.md, « Écrans »)
- **Accueil** : contenu jusqu'à 1440 px ; mur de vraies jaquettes inclinées qui déborde jusqu'au bord droit, bloc de chiffres par-dessus.
- **Connexion et inscription** : formulaire dans une carte avec bordure et léger halo, centrée ; champs de 52 px avec icône à gauche ; 3 courts avantages ; message de succès en vert avec une coche (nouvelle variante de message, distincte de l'erreur).
- **Bibliothèque** : une seule barre de filtres : recherche, pastilles de statut compactes (« Tous » et seulement les statuts qui ont des jeux, avec leur nombre ; le statut choisi reste affiché même s'il passe à 0), menu des plateformes fait maison (ouvert depuis son bouton, logos et nombres, clavier : flèches, Entrée, Échap, focus qui revient au bouton ; rôle `listbox` ou `menu` accessible). Carte « Ajouter un jeu » en pointillés à la fin de la grille. Les filtres restent dans l'adresse comme en T7.
- **Ajouter un jeu** : deux colonnes ; à gauche la carte en 3 étapes (ton jeu avec le sélecteur d'image de R4, où tu y joues, ton avancement) et le bouton juste sous la dernière étape ; à droite un aperçu vivant de la jaquette qui reste visible au défilement ; fond de page = jaquette choisie très floutée et assombrie. Mobile : une colonne, aperçu en petit en haut, bouton fixé en bas.
- **Fiche** : bandeau pleine largeur avec la bannière ; grille sans trou : « Mon avancement » à gauche, colonne de droite de même hauteur avec « Mes plateformes » puis « Infos » (genre, total d'heures, ajouté le, modifié) ; « Supprimer ce jeu » devient un lien discret en `danger-text` en bas de « Mon avancement » (même fenêtre de confirmation qu'aujourd'hui) ; la grande carte rouge disparaît. Mobile : la poubelle de la barre d'action reste.
- **Tableau de bord** : bandeau avec la bannière du jeu le plus joué, miniatures avec les vraies jaquettes.

## Règles du skill « couleurs 60-30-10 »
- 60 % fond (`background`), 30 % surfaces (`surface`, `surface-2`, `border`), 10 % accent bleu réservé à une seule chose qui compte par zone : bouton principal, navigation active, filtre sélectionné, focus, barre de progression.
- Boutons secondaires neutres (contour ou `surface-2`), icônes neutres sauf actives. Retirer l'accent des éléments secondaires (contours bleus de tuiles non sélectionnées, menus, etc.).
- Couleurs de statut : petits points ou texte court seulement.
- Aucune couleur en dur : tout passe par les tokens de `app/globals.css`. Couleurs sémantiques (succès, erreur) toujours les mêmes et distinctes de l'accent.
- Contrastes calculés (pas estimés) : texte ≥ 4,5:1, grand texte et contours de champs ≥ 3:1.
- **Test du plissement des yeux** : capture de chaque écran principal, puis la même avec `filter: blur(6px)` appliqué le temps du test ; un seul élément doit ressortir. Montre-moi les résultats.

## Règles du skill « animations et UX »
- Chaque animation a une raison : guider le regard, confirmer une action, expliquer un changement. Pas d'animation décorative.
- Tokens de durée et de courbe dans `app/globals.css` (`--duration-fast` 120 ms, `--duration-base` 200 ms, `--duration-slow` 300 ms, `--ease-out`, `--ease-in`, `--ease-spring`) ; sorties ~70 % des entrées ; jamais `linear` pour un mouvement.
- Retours : pulsation légère après un enregistrement réussi (250 ms) ; changement d'icône avec léger flou (cœur Favori) ; menus qui sortent de leur bouton ; listes révélées dans l'ordre de lecture (40 ms, 8 au plus).
- Loi de Fitts : zones cliquables ≥ 44 × 44 px, action principale près du dernier champ, actions mobiles dans la zone du pouce.
- Loi de Hick : moins de choix affichés à la fois (pastilles de statut réduites, options secondaires repliées).
- Loi de Doherty : retour visuel < 100 ms à chaque clic, réponse < 400 ms ou indicateur de chargement.
- Animer `transform` et `opacity` (et `filter` avec parcimonie) ; pas `width`, `height`, `top`, `left`.
- `prefers-reduced-motion` : mouvements coupés, retours d'état gardés. Rien ne dépend uniquement du survol (tactile).

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `feature/r5-retouches` depuis `feature/r4-images`
- Proposer un plan numéroté (fichiers et rôle de chacun), puis attendre mon « ok »
- Faire le plan validé ; captures à 375, 768, 1280, 1440 et 1920 px des écrans retouchés (page de test temporaire avec données inventées si besoin, supprimée avant le commit) ; test du plissement des yeux ; contrastes calculés
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md (avec le compte rendu des deux skills : palette token → rôle, animations ajoutées ou retirées, test du plissement des yeux), case R5 cochée, commit `feat: R5 retouches des écrans, couleurs et animations`

## Critères de fin
- Lint et build passent
- Chaque retour de la liste « Mes retours » est corrigé
- Plus aucun trou visible sur la fiche, l'ajout et la bibliothèque à 1280, 1440 et 1920 px
- Test du plissement des yeux réussi sur l'accueil, la bibliothèque, la fiche, l'ajout et le tableau de bord
- Menu des plateformes utilisable entièrement au clavier, focus visible partout
- Animations coupées avec `prefers-reduced-motion`
- Aucune valeur hexadécimale ni `rgb()` hors de `app/globals.css`, aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance dans package.json
- Pas de changement de fonctionnement ni de données (sauf l'affichage)
- Aucun fichier supprimé, aucun fichier réécrit en entier sans mon accord
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
