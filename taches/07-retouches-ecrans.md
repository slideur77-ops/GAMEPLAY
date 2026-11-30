# Tâche agent — R5 : retouches des écrans, couleurs 60-30-10 et animations

## Objectif
Rendre l'appli plus premium et mieux agencée après mes retours : moins de vide, plus d'images, une seule chose qui ressort par écran, des animations utiles. Le fonctionnement ne change pas. Ce ticket suit les règles de deux skills (résumées plus bas) : **couleurs 60-30-10** et **animations et UX**.

## Mes retours (à corriger)
- **Accueil** : trop d'espace vide à gauche et à droite sur grand écran.
- **Inscription / connexion** : trop vide, les champs ne font pas premium ; le message « Presque fini… » s'affiche en **rouge** alors que c'est un succès ; je veux une vraie fenêtre (pop-up) « Vérifie ta boîte mail » après l'inscription.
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
- **Connexion et inscription** : formulaire dans une carte avec bordure et léger halo, centrée ; champs de 52 px avec icône à gauche ; 3 courts avantages. Après une inscription réussie : la **fenêtre « Vérifie ta boîte mail »** décrite dans DESIGN.md (réutilise le style de ConfirmDialog : fond assombri, focus gardé dans la fenêtre, Échap, focus d'abord sur « Aller à la connexion »), avec l'adresse tapée et le même texte que l'email soit nouveau ou déjà inscrit. Plus de message en rouge pour un succès.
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

### Constat de l'analyse 60-30-10 (faite sur `main`, commit 91bb7c7)
Bonne nouvelle : aucune couleur en dur hors de `app/globals.css`, aucune classe Tailwind brute. Le problème est la **hiérarchie** : l'accent bleu est utilisé dans 30 fichiers, et plusieurs éléments bleus se disputent l'attention sur le même écran. Changements à faire :
- **Tokens** (`app/globals.css`) : ajouter `accent-hover` et `accent-active` pour chaque thème, plus sombres que `accent` (par exemple avec `color-mix(in oklab, var(--accent) 85%, black)` et `75%`). Ne pas éclaircir : blanc sur `#3B82F6` ne donne que 3,68:1. Blanc sur `#1D4ED8` : 6,7:1 ; sur `#1E40AF` : 8,72:1. Le bouton `primary` utilise ces 2 états au lieu de `accent/90`.
- **Barre d'icônes** (`MemberNav.tsx`, `AccountMenu.tsx`) : 4 éléments bleus en permanence (carré du logo avec halo, élément actif, « + » en pointillés bleus, avatar plein bleu). Garder le bleu **seulement sur l'élément actif**. Carré du logo neutre (`surface-2`, bordure `border`, sans halo ; le symbole garde `accent-text`, c'est la marque). « + » desktop neutre (pointillés `border-input`, icône `muted-foreground`, bleu au survol et quand on est sur l'ajout). Avatar neutre (`surface-2`, initiale `foreground`, anneau `border`), dans la barre et dans l'en-tête mobile. Le « + » central mobile reste bleu (action principale).
- **Halo** `shadow-nav-active` : réservé à l'élément actif de la navigation. Le retirer des pastilles de statut, des carrés d'icône d'EmptyState, DashboardRecent et DashboardHero.
- **Filtres** (`LibraryBrowser.tsx`, `ui/SearchInput.tsx`, `ui/Select.tsx`) : la pastille de statut choisie reste bleue ; une recherche ou un menu actif prennent un contour neutre fort (`foreground`), pas bleu, pour ne pas avoir 3 éléments bleus à la fois.
- **Graphiques du tableau de bord** (`DashboardStatCards.tsx`, `DashboardRecent.tsx`) : la répartition par plateforme utilise des gris (`foreground`, `muted-foreground`, `subtle-foreground`, `border-input` : tous ≥ 3,6:1 sur `surface`), pas l'accent. Les petites barres d'heures du tableau « Récemment » passent en `muted-foreground`. Seule la barre principale du temps de jeu peut rester bleue.
- **EmptyState** et **DashboardHero** : plus de halo radial bleu ni de carré d'icône bleu ; carré neutre (`surface-2`, bordure, icône `foreground`). Le bouton principal reste le seul bleu.
- **Accueil** (`app/page.tsx`) : « Une seule liste. » en `muted-foreground` (le bleu est pour « Créer un compte ») ; icônes des 3 cartes neutres.
- **À garder en bleu** : bouton principal, élément actif de navigation, pastille et tuile choisies (StatusPicker, PlatformPicker, plateforme ouverte dans « Mes plateformes »), liens texte (« Se connecter »), anneau de focus.
- **Contrastes à garder** (calculés) : `foreground` 17,5:1 sur `surface` ; `muted-foreground` 7,4:1 ; `subtle-foreground` 5,4:1 ; `border-input` 3,6:1 ; `accent-text` 6,9:1 sur `surface-2` ; `success-text` 9,4:1 sur un fond vert foncé (`#0D2418`, à créer en token `success-tint`).

## Règles du skill « animations et UX »
- Chaque animation a une raison : guider le regard, confirmer une action, expliquer un changement. Pas d'animation décorative.
- Tokens de durée et de courbe dans `app/globals.css` (`--duration-fast` 120 ms, `--duration-base` 200 ms, `--duration-slow` 300 ms, `--ease-out`, `--ease-in`, `--ease-spring`) ; sorties ~70 % des entrées ; jamais `linear` pour un mouvement.
- Retours : pulsation légère après un enregistrement réussi (250 ms) ; changement d'icône avec léger flou (cœur Favori) ; menus qui sortent de leur bouton ; listes révélées dans l'ordre de lecture (40 ms, 8 au plus).
- Loi de Fitts : zones cliquables ≥ 44 × 44 px, action principale près du dernier champ, actions mobiles dans la zone du pouce.
- Loi de Hick : moins de choix affichés à la fois (pastilles de statut réduites, options secondaires repliées).
- Loi de Doherty : retour visuel < 100 ms à chaque clic, réponse < 400 ms ou indicateur de chargement.
- Animer `transform` et `opacity` (et `filter` avec parcimonie) ; pas `width`, `height`, `top`, `left`.
- `prefers-reduced-motion` : mouvements coupés, retours d'état gardés. Rien ne dépend uniquement du survol (tactile).

### Constat de l'analyse animations et UX (faite sur `main`, commit 91bb7c7)
Bonne base : `prefers-reduced-motion` est déjà géré (`app/globals.css`, bloc `reduce`), les effets de survol ne s'activent qu'avec `hover: hover`, les boutons font au moins 44 px (`min-h-11`), les formulaires ont un état d'attente, le toast et la fenêtre de confirmation ont déjà une entrée animée. Ce qui manque ou est brutal :
- **Tokens absents** (`app/globals.css`) : aucune variable de durée ni de courbe. Les durées sont écrites à la main (`duration-150` dans 8 composants, `0.22s`, `0.35s`, `0.2s ease` sur `card-lift`). Créer `--duration-fast` (120 ms), `--duration-base` (200 ms), `--duration-slow` (300 ms), `--ease-out` (`cubic-bezier(0.2, 0.8, 0.2, 1)`, celle du toast), `--ease-in` (`cubic-bezier(0.4, 0, 1, 1)`), `--ease-spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`), les exposer à Tailwind dans `@theme` et remplacer toutes les valeurs écrites à la main (`fade-in`, `dialog-in`, `toast-in`, `card-lift`, `duration-150`). Le reflet du skeleton garde sa boucle de 1,6 s (c'est un indicateur de chargement).
- **Cœur Favori** (`GameBanner.tsx`, lignes 84-85) : les 2 icônes s'échangent avec `hidden`, le changement est instantané. Les superposer et faire la transition en `opacity` + `filter: blur(3px)` + `scale 0.8 → 1` (~180 ms, `--ease-spring` à l'arrivée du cœur plein). Le retour d'état reste visible avec `prefers-reduced-motion` (fondu très court).
- **Menu du compte** (`AccountMenu.tsx`) : s'ouvre sans animation. Le faire sortir de l'avatar (`transform-origin` du côté du bouton, `scale 0.96 → 1` + `opacity`, 200 ms `--ease-out` ; sortie ~140 ms `--ease-in`).
- **Menu des plateformes** (nouveau, fait maison dans ce ticket) : même animation que le menu du compte, ouvert depuis son bouton.
- **Grille de la bibliothèque** (`LibraryBrowser.tsx`, `GameCard.tsx`) et **résultats d'images** (sélecteur de R4) : aucune apparition. Révéler les cartes dans l'ordre de lecture (`fade-in` + `translateY(6px → 0)`, décalage de 40 ms, plafonné aux 8 premières ; les suivantes sans délai). Pas d'animation quand on change seulement de filtre plusieurs fois de suite : la grille doit rester rapide.
- **Images des jeux** (`GameImage` de R4) : fondu de 200 ms quand l'image a fini de charger, posée sur le fond `surface-2` (pas de saut).
- **Succès d'un enregistrement** (`EditGameForm.tsx`, `AddGameForm.tsx`, toast) : ajouter une pulsation légère (`scale 1 → 1.04 → 1`, 250 ms) sur la coche du toast ou sur l'élément modifié (étoiles, pastille de statut). Pas de son.
- **Fenêtre « Vérifie ta boîte mail »** (nouvelle) : réutilise `animate-dialog-in` et le fond assombri de ConfirmDialog ; l'icône d'enveloppe peut faire une seule pulsation à l'ouverture (moment important et rare).
- **Pages « Ajouter un jeu » et fiche** : quand on choisit une image dans le sélecteur, l'aperçu de droite et le fond flouté changent en fondu croisé (300 ms), pas d'un coup.
- **Cibles tactiles** : vérifier ≥ 44 × 44 px sur les nouveaux éléments (pastilles de statut compactes, bouton du menu des plateformes, cœur Favori, lien « Supprimer ce jeu », croix de fermeture des fenêtres) ; agrandir la zone avec du padding si le visuel reste petit.
- **Loi de Doherty** : chaque bouton qui envoie un formulaire montre un état pressé immédiat (déjà présent avec `motion-safe:active`) puis son état d'attente ; la recherche d'images de R4 montre des skeletons pendant la requête.
- **À ne pas animer** : le survol des liens et des lignes de tableau (couleur seulement, 120 ms), la saisie dans les champs, le changement de filtre répété.

## Étapes attendues
- Lire les fichiers de contexte et résumer la tâche
- Créer la branche `feature/r5-retouches` depuis `feature/r4-images`
- Proposer un plan numéroté (fichiers et rôle de chacun), puis attendre mon « ok »
- Faire le plan validé ; contrastes calculés
- Captures (page de test temporaire avec données inventées si besoin, supprimée avant le commit) : enregistre-les **hors du dépôt**, dans `../gameplay-captures/r5/`, à 375, 768, 1280, 1440 et 1920 px pour chaque écran retouché, plus la version floutée (test du plissement des yeux) à 1440 px. Pour économiser le contexte, ne regarde toi-même que 375 px, 1440 px et la version floutée de chaque écran ; donne-moi le chemin du dossier pour que je regarde les autres. Si une capture que tu n'as pas vue me montre un trou, je te le dirai.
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
