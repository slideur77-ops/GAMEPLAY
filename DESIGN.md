# DESIGN.md — GAMEPLAY

Un style sombre, comme les launchers de jeux : de grandes cartes arrondies, une couleur vive pour les actions, et une fiche de jeu qui prend la couleur du jeu ouvert. La couleur principale est le bleu.

## Principes
- Mobile d'abord : tout doit marcher sur un écran de 375 px de large, puis s'élargir.
- Thème sombre uniquement pour le MVP.
- La lisibilité passe avant la décoration : contraste WCAG AA vérifié pour chaque paire texte / fond.
- Jamais de couleur en dur dans le code : uniquement les tokens de ce fichier (variables CSS et classes Tailwind qui les utilisent).
- Une information n'est jamais donnée par la couleur seule : un badge de statut porte toujours son libellé.

## Tokens

### Couleurs de base
| Token | Valeur | Usage |
|---|---|---|
| `background` | `#0B0F17` | Fond de l'appli |
| `surface` | `#131A26` | Cartes, barre de navigation |
| `surface-2` | `#1B2433` | Cartes en survol, champs, badges |
| `border` | `#2A364C` | Séparateurs décoratifs |
| `border-input` | `#64748B` | Contour des champs de formulaire |
| `foreground` | `#F1F5F9` | Texte principal |
| `muted-foreground` | `#94A3B8` | Texte secondaire (sous-titres, dates) |
| `star` | `#FBBF24` | Étoiles de note |
| `danger` | `#DC2626` | Bouton de suppression (texte blanc) |
| `on-danger` | `#FFFFFF` | Texte posé sur `danger` : 4,8:1, ne change pas avec le thème du jeu |
| `danger-text` | `#F87171` | Messages d'erreur sur fond sombre |

### Accent et thèmes de jeu
Chaque thème définit quatre valeurs. Le thème `bleu` est celui de l'appli par défaut.

- `accent` : fond des boutons principaux, cercle de progression, élément actif de la navigation
- `on-accent` : texte posé sur `accent`
- `accent-text` : texte, icônes et liens d'accent sur fond sombre, anneau de focus
- `accent-tint` : couleur sombre du dégradé en haut de la fiche d'un jeu

| Thème | `accent` | `on-accent` | `accent-text` | `accent-tint` | Exemple de jeu |
|---|---|---|---|---|---|
| bleu | `#2563EB` | `#FFFFFF` | `#60A5FA` | `#0B1A3A` | Par défaut |
| rouge | `#DC2626` | `#FFFFFF` | `#F87171` | `#3A0D0D` | Red Dead Redemption 2 |
| rose | `#BE185D` | `#FFFFFF` | `#F472B6` | `#3A0B24` | GTA 6 |
| orange | `#C2410C` | `#FFFFFF` | `#FB923C` | `#3A1A08` | CS2 |
| jaune | `#FACC15` | `#0B0F17` | `#FACC15` | `#33270A` | GeoGuessr |
| vert | `#15803D` | `#FFFFFF` | `#4ADE80` | `#0B2A16` | Minecraft, Football Manager |
| cyan | `#0E7490` | `#FFFFFF` | `#22D3EE` | `#062A33` | |
| violet | `#7C3AED` | `#FFFFFF` | `#A78BFA` | `#22103F` | Fortnite |

Mise en œuvre : les quatre valeurs sont des variables CSS (`--accent`, `--on-accent`, `--accent-text`, `--accent-tint`) définies dans `app/globals.css`, une fois par thème, sous un attribut `data-theme="rouge"`, etc. La fiche d'un jeu pose `data-theme` sur son conteneur avec le thème du jeu. Le reste de l'appli utilise `bleu`.

### Typographie
- Police : Inter, chargée avec `next/font`.
- Tailles : 12, 14, 16, 20, 24, 32 px. Le texte courant est en 16 px, jamais sous 14 px sauf les mentions secondaires en 12 px.
- Graisses : 400 pour le texte, 600 pour les titres et les boutons, 700 pour les gros chiffres du tableau de bord.

### Espacements
Échelle : 4, 8, 12, 16, 24, 32, 48 px. Marge de page : 16 px sur mobile, 32 px sur desktop. Espace entre les cartes : 16 px. Largeur maximale du contenu : 1120 px, centré.

### Rayons
- `sm` 8 px : badges, petits boutons
- `md` 12 px : champs, boutons
- `lg` 20 px : cartes, bandeau, barre de navigation
- `full` : avatars, boutons ronds, puces de filtre

### Points de rupture
- Mobile : moins de 768 px (une colonne, navigation en bas de l'écran)
- Tablette : 768 px (deux colonnes de cartes)
- Desktop : 1024 px (barre d'icônes à gauche, trois colonnes de cartes)
- Grand écran : 1280 px (quatre colonnes de cartes)

## Composants
- **Navigation** : barre d'icônes verticale à gauche sur desktop, barre fixe en bas sur mobile. Liens : Tableau de bord, Bibliothèque, Ajouter un jeu. L'élément actif a son icône et son libellé en `accent-text` (et un fond `surface-2` sur desktop) ; seul le bouton Ajouter un jeu a un fond `accent`. Chaque icône a un libellé accessible.
- **En-tête** : « Bonsoir, [pseudo] » (ou « Bonjour » selon l'heure), barre de recherche et bouton de déconnexion.
- **Button** : variantes `primary` (fond `accent`, texte `on-accent`), `secondary` (fond `surface-2`, texte `foreground`), `ghost` (transparent, texte `accent-text`), `destructive` (fond `danger`, texte `on-danger`) et `danger-ghost` (transparent, texte `danger-text`, 6,9:1 sur `background`), pour « Supprimer ce jeu ». Hauteur minimale 44 px.
- **Input et Select** : fond `surface-2`, contour `border-input`, libellé toujours visible au-dessus du champ, message d'erreur en `danger-text` sous le champ.
- **SearchBar** : champ arrondi (`full`) avec une icône de loupe.
- **FilterChips** : puces arrondies pour les statuts et les plateformes. Puce active en fond `accent`.
- **GameCard** : carte `surface` en `lg` avec le nom du jeu, la plateforme, un badge de statut, les heures et les étoiles. Une bande ou un dégradé de la couleur du thème du jeu en haut de la carte. Toute la carte est cliquable vers la fiche.
- **HeroBanner** : grand bandeau en haut du tableau de bord avec le jeu le plus joué. Dégradé de `accent-tint` vers `surface`, nom du jeu en 32 px, heures et note. Image du jeu en fond quand elle existe (Could, avec RAWG).
- **StatRing** : cercle de progression qui affiche le total d'heures au centre, trait en `accent`.
- **StatCard** : petit bloc avec un chiffre en 24 px et un libellé (ex. « 12 · À jouer »).
- **StatusBadge** : fond `surface-2`, pastille de couleur et libellé du statut (À jouer, En cours, Terminé, En rotation, En pause, Abandonné).
- **PlatformBadge** : libellé de la plateforme (PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile).
- **StarRating** : cinq étoiles en `star`, avec des demi-étoiles. En lecture, il affiche la note ; en saisie, un clic sur la moitié gauche d'une étoile donne une demi-étoile, la moitié droite une étoile entière. Utilisable au clavier (flèches gauche et droite par pas de 0,5) et annoncé aux lecteurs d'écran (« 2,5 étoiles sur 5 »).
- **ConfirmDialog** : fenêtre de confirmation avant une suppression, avec « Annuler » et « Supprimer ».
- **EmptyState**, **Skeleton**, **ErrorState** : voir les états ci-dessous.

## Écrans
- **Tableau de bord** : HeroBanner, puis StatRing du total d'heures et StatCards par statut, puis la liste des derniers jeux ajoutés ou modifiés en GameCards.
- **Bibliothèque** : SearchBar, FilterChips (statut et plateforme), grille de GameCards (1 colonne sur mobile, 2 sur tablette, 3 sur desktop, 4 à partir de 1280 px).
- **Fiche d'un jeu** : prend le thème du jeu. Bandeau en dégradé `accent-tint`, nom du jeu, plateforme, statut, heures, StarRating, avis, favori. Les champs se modifient directement : bouton principal « Enregistrer », puis « Supprimer ce jeu » (`danger-ghost`) qui ouvre la ConfirmDialog.
- **Formulaires** (connexion, inscription, ajout, modification) : une colonne, largeur maximale 480 px, bouton principal en bas.

## Écrans de référence
Les captures validées sont dans `docs/screens/`. Elles servent de référence visuelle à l'agent : il implémente chaque écran avec les composants et les tokens de ce fichier, sans recopier de code de maquette.

Maquettes mobiles (couleurs et tokens de ce fichier) :
- Parcours principal : [Accueil](docs/screens/01-accueil.png), [Connexion](docs/screens/02-connexion.png), [Tableau de bord](docs/screens/03-tableau-de-bord.png), [Bibliothèque](docs/screens/04-bibliotheque.png), [Ajouter un jeu](docs/screens/05-ajouter-un-jeu.png), [Fiche d'un jeu](docs/screens/06-fiche-jeu.png)
- États et interactions : [Vide](docs/screens/07-etat-vide.png), [Chargement](docs/screens/08-etat-chargement.png), [Erreur](docs/screens/09-etat-erreur.png), [Filtres](docs/screens/10-filtres.png), [Aucun résultat](docs/screens/11-aucun-resultat.png), [Suppression](docs/screens/12-suppression.png)

Maquettes desktop : [Tableau de bord](docs/screens/13-tableau-de-bord-desktop.png), [Bibliothèque](docs/screens/14-bibliotheque-desktop.png)

Wireframes basse fidélité (niveaux de gris) : les fichiers `docs/screens/wf-*.png`, pour les six écrans du parcours principal et les états vide, chargement et erreur.

Sur ces maquettes, les jeux, les heures et les notes sont des exemples.

## États
Chaque liste et chaque écran qui charge des données prévoit trois états :
- **Vide** : EmptyState avec une icône, une phrase (« Ta bibliothèque est vide ») et un bouton d'action (« Ajouter mon premier jeu »).
- **Chargement** : Skeleton qui a la forme des cartes, sans texte qui saute.
- **Erreur** : ErrorState avec un message en `danger-text` et un bouton « Réessayer ».

Les boutons d'envoi passent en état désactivé avec « Enregistrement… » pendant l'envoi pour éviter les doubles clics.

## Accessibilité
- Contrastes vérifiés (WCAG AA) :
  - `foreground` sur `background` : 17,5:1 ; sur `surface-2` : 14,2:1
  - `muted-foreground` sur `background` : 7,5:1 ; sur `surface-2` : 6,1:1
  - `on-accent` sur `accent` : 4,8:1 au minimum (thème rouge), 5,2:1 pour le bleu
  - `accent-text` sur `background`, `surface` et `accent-tint` : 6,1:1 au minimum, pour tous les thèmes
  - `accent` sur `background` (éléments d'interface) : 3,2:1 au minimum
  - `border-input` sur `surface` : 3,7:1 ; `star` sur `surface` : 10,5:1 ; `danger-text` sur `surface` : 6,3:1
- Focus clavier toujours visible : anneau de 2 px en `accent-text`.
- Zones cliquables d'au moins 44 × 44 px sur mobile.
- Chaque icône seule a un `aria-label`, chaque image a un texte alternatif.
- Un nouveau thème de jeu n'est ajouté qu'après avoir vérifié ses contrastes avec les mêmes règles.

## Inspirations
Ce que je veux : une appli ultra ergonomique et ultra minimaliste, avec un côté premium. Ces références servent de direction ; on ne recopie aucun écran.

| Référence | Ce que je garde |
|---|---|
| Tableau de bord développeur sombre (fenêtre macOS, cartes « Uptime », « CPU », logs) | Le minimalisme sombre et premium : barre d'icônes très compacte, cartes très arrondies, petites statistiques avec mini-graphiques, beaucoup d'espace, texte fin et discret |
| Tableau de bord de cours en ligne (clair, violet) | La hiérarchie : une grande bannière, des cartes « continuer » avec une barre de progression, une colonne de statistiques à droite, des sections nommées dans la barre latérale |
| Tableau de bord de ventes (clair, rouge) | La densité maîtrisée : petites puces (chips), filtres en pastilles, gros chiffres avec un petit badge d'évolution, listes compactes |
| Tableau de bord Red Dead Redemption 2 (bordeaux) | L'ambiance par jeu : la grande image du jeu en bannière, toute l'interface aux couleurs du jeu, le cercle du temps de jeu, les activités récentes en cartes illustrées |
| Fiche de jeu style launcher (Dota 2, clair, bleu) | La fiche d'un jeu : grande bannière avec un bouton principal (« Jouer » dans la v2 `.exe`), des cartes de statistiques, un tableau des dernières sessions, une colonne d'actualités |

Règles qui en découlent :
- Thème sombre par défaut. La fiche d'un jeu prend la couleur de son thème et, quand elle existe, sa grande image en bannière.
- Une seule action principale visible par écran. Les filtres et options secondaires sont rangés (panneau, menu).
- Les chiffres importants sont gros, le texte secondaire est petit et en `muted-foreground`.
- Les animations sont courtes et utiles (apparition d'une carte, survol, changement d'état), jamais décoratives.

À éviter (interface et logo) : manettes, pixel art, effets néon, dégradés criards.

Ressources :
- easyui.site : idées de composants et de mises en page
- keylineicons.com : icônes (vérifier la licence avant de les utiliser)
- one.design/tools : outils de design
- microinteractions.dev : idées de micro-interactions
- pierre.computer/writing/on-drawing-icons : comment dessiner des icônes cohérentes
- d3motion.pro/resources : animations et graphiques

## Logo et charte graphique
Le logo et la charte complète sont dans `docs/brand/` : lire `docs/brand/CHARTE.md` avant toute tâche qui affiche le logo (barre de navigation, page d'accueil, favicon, icône de l'appli).
- Symbole : un cristal de sauvegarde dont la facette cache une flèche vers l'avant.
- Couleurs du logo : Bleu GAMEPLAY `#2563EB`, Nuit `#0B0F17`, Blanc `#F1F5F9`, Bleu clair `#60A5FA` (les mêmes que les tokens ci-dessus).
- Nom en Inter Bold, capitales, espacement +10 %.
- En dessous de 32 px : `gameplay-symbol-small.svg` ou le favicon.
