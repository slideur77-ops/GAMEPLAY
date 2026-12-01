# DESIGN.md — GAMEPLAY

Un tableau de bord sombre, minimaliste et premium. Fond noir, cartes gris très foncé aux coins discrets, chiffres en police monospace. Le bleu sert à la navigation et aux actions. La fiche d'un jeu prend la couleur du jeu.

## Principes
- Mobile d'abord : tout marche sur un écran de 375 px de large, puis s'élargit.
- Thème sombre uniquement.
- Une seule action principale visible par écran (bouton bleu).
- La lisibilité passe avant la décoration : contraste WCAG AA vérifié pour chaque paire texte / fond.
- Jamais de couleur en dur dans le code : uniquement les tokens de ce fichier (variables CSS de `app/globals.css` et classes Tailwind qui les utilisent).
- Une information n'est jamais donnée par la couleur seule : un statut porte toujours son libellé.
- Les chiffres concordent partout : un même total ou un même pourcentage est calculé une seule fois et affiché pareil sur chaque écran.

## Tokens

### Couleurs de base
| Token | Valeur | Usage |
|---|---|---|
| `background` | `#05060A` | Fond de l'appli (noir) |
| `surface` | `#0E1119` | Cartes, barre de navigation, fenêtres |
| `surface-2` | `#151924` | Champs, puces, lignes en survol |
| `border` | `#1F2430` | Bordure fine des cartes et séparateurs (décoratif) |
| `border-input` | `#646D80` | Contour des champs de formulaire |
| `foreground` | `#F4F6FB` | Texte principal |
| `muted-foreground` | `#9AA3B5` | Texte secondaire (libellés, sous-titres) |
| `subtle-foreground` | `#808A9D` | Petites mentions (dates, « il y a 2 j », compteurs) |
| `star` | `#FBBF24` | Étoiles de note |
| `danger` | `#DC2626` | Bouton de suppression |
| `on-danger` | `#FFFFFF` | Texte posé sur `danger` |
| `danger-text` | `#F87171` | Messages d'erreur, lien « Supprimer » |
| `success-text` | `#4ADE80` | « Pseudo disponible », « Enregistré » |
| `glass` | `rgba(8,10,16,0.45)` + flou 12 px | Pastilles et blocs posés sur une image ou un dégradé |
| `glass-border` | `rgba(255,255,255,0.14)` | Contour de `glass` |

Le verre (`glass`) ne s'utilise que sur une image ou un dégradé. Partout ailleurs, les cartes sont pleines (`surface`).

### Couleurs des statuts
La pastille (point) prend la couleur du statut. Le libellé reste écrit à côté.

| Statut | Token | Valeur | Texte de la même couleur ? |
|---|---|---|---|
| En rotation | `status-rotation` | `#60A5FA` | oui |
| En cours | `status-progress` | `#22D3EE` | oui |
| En pause | `status-paused` | `#94A3B8` | oui |
| À jouer | `status-backlog` | `#CBD5E1` | oui |
| Terminé | `status-done` | `#4ADE80` | oui |
| Abandonné | `status-dropped` | `#64748B` | non : point seulement, libellé en `muted-foreground` |

### Accent et thèmes de jeu
L'appli entière utilise le thème `bleu` : navigation, boutons, onglets actifs. Seule la fiche d'un jeu prend le thème du jeu (colonne `theme`, `bleu` par défaut ; le choix de la couleur est un Should).

**Thème tiré de l'image** : quand on choisit une image (ajout ou fiche), l'appli lit ses couleurs dans le navigateur et choisit le thème le plus proche dans la palette ci-dessous (CS2 → orange, Red Dead Redemption 2 → rouge). On peut le changer à la main avec « Couleur de la fiche » (8 pastilles rondes, dans « Infos » sur la fiche). Sans image, ou si l'image ne peut pas être lue, le thème ne change pas (`bleu` par défaut). Jamais de couleur choisie au hasard : soit un des 8 thèmes, soit la teinte de l'image (ci-dessous), avec des contrastes garantis.

**Teinte exacte (R12)** : 8 thèmes ne suffisent pas pour avoir vraiment la couleur du jeu. En plus du thème nommé, un jeu peut donc avoir une **teinte** (`theme_hue`, de 0 à 359°) lue dans son image. Les 4 couleurs du thème sont alors calculées dans `app/globals.css` en `oklch`, à partir de cette teinte, avec une clarté et une saturation fixées par rôle pour que les contrastes soient garantis quelle que soit la teinte :
- `accent` : clarté d'environ 0,55 et texte blanc (au moins 4,5:1). Pour les teintes où cette couleur devient terne (les jaunes), on peut monter la clarté et passer `on-accent` en texte sombre, tant que le contraste reste d'au moins 4,5:1 ;
- `accent-text` : clarté d'environ 0,78 (au moins 4,5:1 sur `background`, `surface` et `accent-tint`) ;
- `accent-tint` : clarté d'environ 0,22, peu saturée (fond sombre de la fiche).
Les valeurs exactes sont vérifiées par un script sur les 360 teintes avant d'être figées. Le composant ne pose qu'un nombre (`--game-hue`), jamais une couleur. Image presque grise : pas de teinte, le thème nommé reste. « Couleur de la fiche » propose : « Couleur de l'image » (choisie d'office quand une teinte existe), les 8 pastilles, et un curseur « Teinte » pour ajuster à la main.

Sur la fiche, **toute la page** prend le thème : fond teinté, en-tête de page, dégradé du bandeau, bouton Enregistrer, pastille et plateforme choisies, focus. Aucun bleu ne reste sur une fiche orange (seule la barre de navigation de l'appli garde le bleu).

- `accent` : fond des boutons principaux, élément actif
- `on-accent` : texte posé sur `accent`
- `accent-text` : texte, icônes et liens d'accent, anneau de focus
- `accent-tint` : couleur sombre du dégradé de la fiche et du visuel sans image

| Thème | `accent` | `on-accent` | `accent-text` | `accent-tint` | Exemple |
|---|---|---|---|---|---|
| bleu | `#2563EB` | `#FFFFFF` | `#60A5FA` | `#0B1A3A` | Par défaut |
| rouge | `#DC2626` | `#FFFFFF` | `#F87171` | `#3A0D0D` | Red Dead Redemption 2 |
| rose | `#BE185D` | `#FFFFFF` | `#F472B6` | `#3A0B24` | GTA 6 |
| orange | `#C2410C` | `#FFFFFF` | `#FB923C` | `#3A1A08` | CS2 |
| jaune | `#FACC15` | `#0B0F17` | `#FACC15` | `#33270A` | GeoGuessr |
| vert | `#15803D` | `#FFFFFF` | `#4ADE80` | `#0B2A16` | Minecraft |
| cyan | `#0E7490` | `#FFFFFF` | `#22D3EE` | `#062A33` | Football Manager 27 |
| violet | `#7C3AED` | `#FFFFFF` | `#A78BFA` | `#22103F` | Fortnite |

Mise en œuvre : variables CSS (`--accent`, `--on-accent`, `--accent-text`, `--accent-tint`) dans `app/globals.css`, une fois par thème, sous `data-theme="rouge"`, etc. La fiche pose `data-theme` sur son conteneur.

### Typographie
- Texte : **Geist**. Chiffres (heures, compteurs, pourcentages, dates courtes) : **Geist Mono**. Les deux sont chargées avec `next/font/google` (déjà dans Next.js, pas de nouvelle dépendance).
- Tailles : 12, 13, 14, 16, 18, 22, 26, 34, 48 et 80 px. Jamais sous 12 px.
  - 80 px : nom du jeu dans un grand bandeau (desktop) ; 44 à 52 px sur mobile
  - 34 px : gros chiffres des cartes de statistiques
  - 26 px : titre de page ; 16 à 18 px : titre de carte
  - 14 px : texte courant ; 12 à 13 px : libellés et mentions
- Graisses : 400 texte, 500 libellés, 600 titres de carte et boutons, 700 titres de page, 800 grands titres.
- Gros titres resserrés : espacement des lettres de -0,03 à -0,06 em.

### Espacements
Échelle : 4, 8, 12, 16, 20, 24, 28, 32, 40, 48 px. Marge de page : 16 px sur mobile, 28 px sur desktop. Espace entre les cartes : 16 px. **Pas de largeur maximale** sur les pages membres : le contenu prend toute la largeur disponible, avec une marge de page de 28 px (40 px à partir de 1600 px), pour qu'il n'y ait jamais de bandes vides à gauche et à droite. Sur grand écran, ce sont les grilles qui gagnent des colonnes (voir Points de rupture), pas les lignes de texte qui s'allongent : un paragraphe garde 75 caractères par ligne au plus. Accueil : contenu jusqu'à 1440 px, mur de jaquettes jusqu'au bord.

### Rayons
- `sm` 6 px : pastilles de statut, onglets, petites étiquettes
- `md` 10 px : boutons, champs, barre de recherche, puces, miniatures
- `lg` 14 px : cartes, bandeaux, jaquettes, fenêtres
- `full` : seulement les éléments ronds (points de statut, avatar, boutons ronds Retour et Favori)
- **Arrondis concentriques (R13)** : quand un élément arrondi (bouton, champ, image, pastille, sous-carte) est posé près du bord d'un conteneur arrondi (carte, fenêtre, menu, barre d'outils), leurs coins suivent la même courbe : **rayon extérieur = rayon intérieur + écart** (padding, plus l'épaisseur de bordure, plus le gap si l'enfant est en coin). On part du rayon intérieur (boutons et champs : `md`) et on calcule celui du conteneur, avec des variables (par exemple `--radius-inner` et `--pad`), jamais une valeur au hasard. Si le rayon intérieur calculé est nul ou négatif, l'enfant passe à 0 ou l'écart est réduit. Un enfant qui ne touche qu'un ou deux coins (image en haut d'une carte) n'ajuste que ces coins. Les pastilles rondes et les cercles ne sont pas concernés.

### Règle 60-30-10
Chaque couleur a une fonction. Les proportions sont visuelles et indicatives.
- **60 % — fond** : `background`. La majorité de l'écran, pour laisser respirer le contenu.
- **30 % — surfaces** : `surface` (cartes, barre de navigation, panneaux), `surface-2` (champs, puces, éléments au-dessus d'une carte), `border`. Même teinte que le fond, un peu plus claire : en sombre, ce qui est « au-dessus » est plus clair.
- **10 % — accent bleu** : réservé à **une** chose qui compte par zone : le bouton principal, l'élément actif de la navigation, le filtre sélectionné, le focus clavier, la barre de progression du temps de jeu. Les boutons secondaires sont neutres (contour ou fond `surface-2`). Les icônes sont neutres, sauf si elles sont actives.
- **Couleurs de statut** : seulement en petit point ou en texte court, jamais en grande surface ni en bordure de carte.
- **Images des jeux** : elles apportent la couleur. Le reste de l'interface reste neutre autour d'elles.
- **Test du plissement des yeux** : sur chaque écran, avec un flou de 6 px, un seul élément doit ressortir (le bouton principal ou l'image principale).

### Ombres et effets
- Carte : bordure `border` de 1 px et un fin reflet en haut (ombre interne blanche à 4 %).
- Bouton principal : léger halo `accent` sous le bouton.
- Élément actif de la navigation : fond `accent` à 25 %, contour `accent-text`, halo bleu discret.
- Grandes images : halo de la couleur du jeu sous le bandeau.

### Points de rupture
- Mobile : moins de 1024 px (barre en bas de l'écran)
- Desktop : 1024 px et plus (barre d'icônes de 80 px à gauche)
- Grand écran : 1600 px et plus
- Grille des jaquettes : 2 colonnes, 3 à partir de 768 px, 4 à partir de 1024 px, 6 à partir de 1280 px, 7 à partir de 1600 px, 8 à partir de 1840 px
- À partir de 1600 px : la fiche passe en 3 colonnes de même hauteur (« Mon avancement », « Mes plateformes », « Infos ») ; le tableau de bord en 3 colonnes ; l'ajout agrandit sa colonne d'aperçu (jusqu'à 480 px)

## Un jeu, plusieurs plateformes
Dans la base, un jeu a une ligne par plateforme (Minecraft sur PC (autre) et sur Switch = 2 lignes). À l'écran, c'est **une seule carte par jeu**, comptée une fois partout : en-tête et tuiles de la bibliothèque, jaquettes, tableau de bord. Les lignes sont regroupées en jeux à un seul endroit du code (`lib/games.ts`), pour que les chiffres concordent.

- **Plateforme principale** : celle qui a le plus d'heures ; à égalité, la plus récemment modifiée ; puis l'ordre des plateformes de PROJECT.md (PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile).
- **Heures** du jeu : le total de toutes ses plateformes.
- **Statut, note et lien** de la carte : ceux de la plateforme principale. La carte ouvre la fiche de cette plateforme.
- **Favori** : le jeu est en favori si une de ses plateformes l'est.
- **Date de modification** du jeu : la plus récente de ses plateformes. Ordre de la bibliothèque : le jeu qui a reçu une plateforme le plus récemment passe en premier.
- **Logos** : la carte montre toutes ses plateformes (voir Jaquette).
- **Filtre de plateforme** : le jeu s'affiche si une de ses plateformes correspond (Minecraft s'affiche avec « Switch » comme avec « PC (autre) »).
- **Filtre de statut** : c'est le statut du jeu, donc celui de sa plateforme principale. Limite : un jeu « À jouer » sur PC Steam mais « En cours » sur sa plateforme principale n'apparaît pas avec « À jouer » + « PC Steam ».
- **Tableau de bord** : compté par jeu. Jeu le plus joué : le plus d'heures au total (à égalité, le plus récemment modifié). Note moyenne : une note par jeu, celle de sa carte. « À reprendre » et « Statuts » : le statut du jeu. **Répartition par plateforme** : un jeu sur 2 plateformes compte dans les 2, donc la somme peut dépasser le nombre de jeux.
- **Toast** « Modifications enregistrées » : il cite la plateforme enregistrée, avec ses heures et son statut (« Minecraft · Switch · 50 h · En cours »), pas le total du jeu.
- **Fiche** : une fiche par plateforme. Le statut, les heures, la note et l'avis de chaque plateforme se règlent sur sa fiche, et « Mes plateformes » liste toutes les plateformes du jeu.

## Icônes
- Icônes au trait (2 px), 15 à 20 px, en `muted-foreground` ou `accent-text` quand actives.
- **Plateformes** : chaque plateforme a son logo, partout où elle apparaît (puces de choix, cartes, listes, filtres).
  - PC Steam, PC Epic, PS5 (symbole PlayStation) et Switch : logos officiels en une couleur, fichiers SVG dans `docs/brand/platforms/` (Simple Icons, licence CC0). Ils sont recopiés dans le code, sans paquet npm. Ces logos appartiennent à leurs marques et ne servent qu'à indiquer la plateforme.
  - Xbox : icône de manette générique (pas de logo libre disponible).
  - PC (autre) : icône d'écran. Mobile : icône de téléphone.
- Genre : icône d'étiquette. Nombre de jeux : icône Bibliothèque.
- Pas de manette en dehors de l'icône Xbox.

## Images des jeux
Chaque jeu peut avoir une vraie image (Should, voir PROJECT.md). Ordre de priorité :
1. **Identifiant Steam** (`steam_app_id`) : jaquette verticale `library_600x900.jpg` pour les jaquettes et miniatures, bannière `library_hero.jpg` pour le bandeau de la fiche et du tableau de bord, depuis le CDN public de Steam (`shared.steamstatic.com/store_item_assets/steam/apps/<id>/` ; l'ancienne adresse `shared.cloudflare.steamstatic.com` redirige vers celle-ci). Si la bannière manque, `header.jpg`.
2. **Lien collé** (`image_url`) : utilisé pour la jaquette et, recadré, pour le bandeau.
3. **Aucune image, ou image qui ne charge pas** : le dégradé décrit ci-dessous.

Règles d'affichage :
- L'image remplit son cadre (`object-fit: cover`), avec un dégradé sombre en bas ou à gauche sous le texte pour garder le contraste.
- **Fondu des bords** (grandes images : bandeau de la fiche, bandeau du tableau de bord, en-tête de Découvrir et de la page d'un jeu du catalogue) : on ne voit jamais le rectangle de l'image. Ses bords se fondent dans le fond avec un masque (`mask-image` en dégradé) : bord gauche sur environ 35 % de la largeur, haut et bas sur environ 20 %, bord droit sur environ 8 %. Le fond derrière est la couleur sombre du thème (`accent-tint` sur la fiche), pour que l'image semble sortir de la page. Les jaquettes en carte gardent leurs coins arrondis, sans fondu.
- Elle apparaît en fondu court quand elle a fini de charger (pas d'apparition brutale), et le dégradé est visible en attendant.
- Texte alternatif : le nom du jeu (« Jaquette de CS2 »).
- Le bandeau de la fiche prend la bannière du jeu sur toute sa largeur, avec le nom et le bloc de chiffres par-dessus.
- **Bandeau de la fiche** : la bannière est calée sur la droite (là où sont les personnages). Le dégradé sous le texte va de `accent-tint` (la couleur sombre du thème) vers transparent, **jamais du gris** : l'image, l'en-tête et la page forment un seul bloc de la même couleur. En bas, le bandeau se fond dans le fond teinté de la page par un **long dégradé** (au moins 160 px), sans aucune ligne horizontale visible entre le bandeau et les cartes ; les cartes peuvent chevaucher le bas du bandeau. Le fond teinté touche la barre de navigation sans bord visible.
- **Netteté** : une bannière n'est jamais floutée ni agrandie au-delà de sa taille réelle. On prend `library_hero.jpg` ; si elle manque, `header.jpg` est posé à droite à sa taille, sans être étiré, et le reste du bandeau est la couleur du thème.
- **Miniatures** (« À reprendre », « Statuts », « Récemment modifiés ») : petite jaquette verticale (format 3:4) qui montre toute la jaquette, jamais un carré découpé au hasard dans l'image.

**Trouver l'image** (ajout et fiche) : un bouton ouvre une recherche dans le catalogue Steam (requête faite par le serveur, sans clé), avec le nom du jeu déjà tapé. Les résultats s'affichent en grille de petites jaquettes ; un clic choisit l'image. En dessous : « Pas sur Steam ? Colle le lien d'une image ». Bouton « Retirer l'image » pour revenir au dégradé.

**Accueil et connexion** : jaquettes officielles de jeux connus (fichier de constantes, identifiants Steam), en illustration.

### Visuel d'un jeu sans image
Pour tout jeu sans image, la jaquette, la miniature et le bandeau affichent un **dégradé flou** aux couleurs du thème du jeu :
- fond `surface`, puis trois taches floues : `accent-tint` en bas à gauche, `accent` en haut à droite, `accent-text` dans le coin ;
- un léger grain et un reflet en haut ;
- le contour du cristal GAMEPLAY en filigrane (blanc à 16 %) dans un coin.

Aucune lettre ni texte dans ce visuel : le nom du jeu est écrit à côté. Les illustrations des maquettes (viseur, cubes, globe…) sont provisoires et ne sont pas à reproduire.

## Composants
- **Navigation desktop (barre d'icônes)** : 80 px de large, fond `surface`. De haut en bas : symbole du logo, Tableau de bord, Découvrir (icône boussole), Bibliothèque, puis en bas le bouton + (Ajouter un jeu, pointillés neutres, bleu au survol et sur la page d'ajout) et l'avatar neutre (menu du compte, déconnexion). Seul l'élément actif est bleu (règle 60-30-10). Élément actif : voir Ombres, plus un petit trait bleu sur le bord gauche. Chaque icône a un libellé accessible et une infobulle.
- **Navigation mobile (barre du bas)** : Accueil, Découvrir, bouton + bleu au centre (légèrement surélevé), Bibliothèque, Rechercher (ouvre Découvrir avec le focus dans la recherche du catalogue). Fond `surface` presque opaque avec un flou. Masquée sur la fiche et sur l'ajout, remplacées par une barre d'action fixe.
- **En-tête de page** : petit titre au-dessus (13 px, `muted-foreground`) et grand titre (26 px). Sur le tableau de bord, le grand titre est « Bonjour, [pseudo] » ou « Bonsoir, [pseudo] » selon l'heure de Paris, pseudo en `accent-text`. À droite : barre de recherche (à partir de T7, elle ouvre /library avec la recherche) et bouton « Ajouter un jeu », sauf sur la fiche, où « Enregistrer » est la seule action principale. Retour rond à gauche sur la fiche et l'ajout.
- **Button** : hauteur 44 à 48 px, rayon `md`. Variantes `primary` (fond `accent`, texte `on-accent`), `secondary` (fond `surface-2`, contour `border`), `ghost` (transparent), `destructive` (fond `danger`, texte `on-danger`), `danger-ghost` (contour et texte `danger-text`). Le grand bouton blanc « Ouvrir la fiche » avec flèche ronde n'existe que sur les grands bandeaux.
- **Input, Select, Textarea** : fond `surface-2`, contour `border-input`, rayon `md`, hauteur 48 px. Libellé au-dessus (13 px, `muted-foreground`). Focus : contour `accent-text` et halo bleu de 4 px.
- **Menu déroulant (SelectMenu)** : plus aucune liste du navigateur (`<select>`) dans l'appli. Le genre et le menu des plateformes utilisent le même composant fait maison : bouton de 48 px qui ressemble à un champ, liste en `surface` avec bordure, rayon `lg` et ombre, choix de 40 px avec une coche sur le choix actuel, survol et choix au clavier en `surface-2`. Il s'ouvre depuis son bouton (animation des menus) et se manie entièrement au clavier : flèches, Début/Fin, Entrée, Échap (le focus revient au bouton), et une lettre tapée va au premier choix qui commence par elle. La valeur part avec le formulaire par un champ caché.
- **Erreur de champ** : contour `danger-text`, message en `danger-text` (12 à 13 px) juste sous le champ, avec une icône. Le message dit quoi faire (« Le pseudo doit faire entre 3 et 20 caractères »). Les messages viennent de `lib/validation.ts`.
- **Aide de champ** : 12 px, `subtle-foreground`, sous le champ (« Au moins 8 caractères »). En `success-text` avec une coche quand c'est validé (« Pseudo disponible »).
- **Choix en tuiles** (plateforme) : tuiles de 56 à 64 px de haut avec le logo et le nom. Tuile choisie : fond `accent` à 30 %, contour `accent-text`, petite coche ronde. Groupe accessible comme des boutons radio.
- **Choix en pastilles** (statut) : boutons de 34 à 38 px, rayon `md`. Choisi : fond teinté, contour, coche.
- **Compteur d'heures** : champ avec boutons − et + de chaque côté, chiffre en Geist Mono.
- **StarRating** : cinq étoiles `star` avec demi-étoiles, comme en T5 (clavier, lecteur d'écran, bouton « Effacer »).
- **StatusPill** : point de couleur + libellé, rayon `sm`. Sur une image : version `glass`.
- **Carte de statistique** : icône et libellé en haut, gros chiffre (34 px) avec son unité en petit, un mini-graphique à droite, une phrase d'explication en bas (12 px, `subtle-foreground`).
- **Bloc de chiffres sur image** : `glass`, chiffres séparés par des traits fins (temps de jeu, part de ton temps, note, statut).
- **Jaquette** (bibliothèque) : visuel vertical, pastille de statut en bas à gauche, cœur Favori en haut à droite (Should), puis nom, heures (total de ses plateformes), logos de toutes ses plateformes, étoiles. Une seule plateforme : son logo et son nom. Plusieurs : leurs logos seuls, 3 au plus puis « +2 », avec les noms dans l'infobulle et pour les lecteurs d'écran. Toute la jaquette mène à la fiche de la plateforme principale (voir « Un jeu, plusieurs plateformes »).
- **ConfirmDialog** : fenêtre centrée sur fond assombri et flou. Petite bande du visuel du jeu en haut, icône poubelle rouge, titre « Supprimer [jeu] ? », phrase qui dit ce qui sera perdu, puis « Annuler » et « Supprimer » (`destructive`). Échap et « Annuler » ferment. Focus d'abord sur « Annuler ».
- **Toast** : message en bas au centre après un enregistrement (« Modifications enregistrées », nom du jeu en dessous), icône coche verte, bouton fermer. Il disparaît seul après 4 secondes et il est annoncé aux lecteurs d'écran (`role="status"`). Il apparaît sur la page où l'on arrive.
- **EmptyState, Skeleton, ErrorState** : voir États.

## Écrans
Chaque bloc est construit par le ticket indiqué. Avant ce ticket, le bloc n'apparaît pas (pas de faux contenu).

- **Accueil (déconnecté)** : logo, « J'ai déjà un compte » et « Créer un compte » en haut (bouton secondaire : le seul bouton bleu de l'écran est celui sous le grand titre) ; grand titre « Tous tes jeux. Une seule liste. », phrase, deux boutons ; à droite, un mur de vraies jaquettes inclinées qui déborde jusqu'au bord de l'écran, avec un bloc de chiffres par-dessus ; en bas, trois cartes qui expliquent l'appli. Contenu jusqu'à 1440 px de large : pas de grandes bandes vides à gauche et à droite sur un grand écran.
- **Connexion et inscription** : formulaire dans une carte `surface` avec bordure et léger halo (440 px), centrée verticalement, avec un titre plus grand et 3 courts avantages sous le formulaire (icône + phrase). Champs de 52 px avec une icône à gauche (personne, enveloppe, cadenas), fond `surface-2`, focus bleu avec halo. Mur de vraies jaquettes à droite. Après « Créer mon compte » réussi, une **fenêtre (pop-up)** s'ouvre au centre sur fond assombri, comme la fenêtre de suppression : grande icône d'enveloppe dans un carré bleu, titre « Vérifie ta boîte mail », phrase « On t'a envoyé un lien de confirmation à <adresse tapée>. Clique dessus, puis connecte-toi. », petite aide « Rien reçu ? Regarde dans les spams, l'email peut mettre une minute. », bouton principal « Aller à la connexion », et fermeture par Échap ou la croix. Le texte reste le même que l'adresse soit nouvelle ou déjà inscrite (règle de l'audit : on ne révèle pas si un email existe). Jamais en rouge. L'email de confirmation est pour l'instant celui de Supabase par défaut (en anglais) : modifier les emails demande de brancher un serveur d'envoi (SMTP). Un modèle aux couleurs de GAMEPLAY est prêt dans `docs/supabase/email-confirmation.html` pour ce jour-là. Sur mobile : petite mosaïque en haut, carte du formulaire, bouton en bas.
- **Tableau de bord** (T8) : grand bandeau du jeu le plus joué ; « À reprendre » (jeux en rotation ou en cours, sans celui du bandeau) ; trois cartes de statistiques (temps de jeu, jeux, note moyenne) ; « Récemment modifiés » ; carte « Statuts » (barre de répartition, puis une ligne par statut avec nombre, pourcentage et miniatures). Aucune carte avec une grande zone vide : une carte prend la hauteur de son contenu, et les colonnes s'organisent pour finir à la même hauteur. Avec peu de jeux « À reprendre », la carte reste compacte.
- **Bibliothèque** : en-tête avec le nombre de jeux et d'heures ; **une seule barre de filtres** : recherche, puis pastilles de statut compactes (« Tous » et seulement les statuts qui ont des jeux, chacune avec son nombre), puis le menu des plateformes. Le menu des plateformes est un vrai menu de l'appli (pas la liste du navigateur) : il s'ouvre depuis son bouton, liste les plateformes avec leur logo et leur nombre de jeux, se manie au clavier (flèches, Début/Fin, Entrée, Échap, puis le focus revient au bouton). Sans plateforme choisie, le bouton affiche « Plateformes ». Grille de vraies jaquettes, avec une carte « Ajouter un jeu » en pointillés à la fin de la grille. (Genre et favoris : Should, tri : Could.)
- **Fiche d'un jeu** : toute la page au thème du jeu, en-tête compris (voir « Thème tiré de l'image ») ; bandeau pleine largeur avec la **bannière du jeu** (genre, plateforme, favori, nom en grand, date d'ajout, bloc de chiffres par-dessus) et le bouton « Changer l'image » ; dessous, une grille sans trou : à gauche « Mon avancement » (statut, heures, note, avis, Enregistrer, Annuler, puis un lien discret « Supprimer ce jeu » en `danger-text` tout en bas de la carte) ; à droite, une colonne qui a la même hauteur : « Mes plateformes » puis « Infos » (genre, total d'heures toutes plateformes, ajouté le, dernière modification). Plus de grande carte « Supprimer ce jeu ». Dans « Infos » : « Couleur de la fiche » (8 pastilles rondes, la couleur actuelle cochée). À partir de 1600 px : 3 colonnes de même hauteur. (Couleur de la fiche : Should.) Si le jeu a un identifiant Steam : carte « Avis Steam » sous la grille (voir plus bas). Sur la fiche de CS2 : carte « Mes stats Faceit » (voir plus bas).
- **Découvrir** (`/discover`) : en haut, un bandeau avec la bannière d'un jeu populaire (bords en fondu) et une grande **recherche dans le catalogue Steam** (« Chercher un jeu… »). Dessous, des rangées horizontales qui défilent (flèches sur desktop, glisser au doigt sur mobile, clavier) : **Nouveautés**, **Populaires**, **À venir** (avec la date prévue, ou « Bientôt »), puis **Tu y as peut-être joué ?** (les populaires que je n'ai pas encore). Chaque jeu : jaquette verticale, nom, date de sortie ; en bas, « Ajouter » (bouton secondaire, ouvre l'ajout pré-rempli : nom, image Steam, thème détecté) ou la pastille « Dans ta bibliothèque » (mène à ma fiche). Toute la jaquette mène à la page du jeu dans le catalogue. Pendant la recherche, les résultats remplacent les rangées, en grille. Aucun prix nulle part. En bas de page, en petit : « Données : Steam ».
- **Page d'un jeu du catalogue** (`/discover/[steamAppId]`) : construite **exactement comme la fiche** (R11) : même en-tête, même bandeau (même hauteur, bannière nette, mêmes fondus, même long dégradé vers la grille), page à la couleur de la jaquette (teinte exacte de R12). Sur le bandeau : genres, nom, date et développeur, « Ajouter à ma bibliothèque » (ou « Voir ma fiche ») et « Voir sur Steam ». Pas de grand vide au-dessus du nom. Dessous, une grille sans trou, colonnes de même hauteur : « À propos » (description courte, puis Sortie, Développeur, Genres, Plateformes Steam) et « Avis Steam », qui prend 2 parts sur 3 à partir de 1280 px. Pas de prix, pas de lien d'achat.
- **Carte « Avis Steam »** (revue en R11) : la part d'avis positifs devient une **note en étoiles** sur 5 (pourcentage ÷ 20, arrondi à la demi-étoile : 80 % → 4 étoiles), avec les mêmes étoiles que ma note mais en lecture seule, et toujours le texte à côté (« 4 / 5 · 80 % d'avis positifs · 3 059 889 avis ») : jamais les étoiles seules. Deux lignes d'étoiles : « Tous les avis » et « 30 derniers jours », plus une petite courbe de la part d'avis positifs sur les 12 derniers mois. Quand l'adresse des avis de Steam répond : le libellé de Steam (« Très positives ») et 3 **vrais avis** en français. Sinon, la carte reste remplie avec les étoiles et la courbe, plus « Lire les avis sur Steam » : **jamais d'avis inventé**. Chaque vrai avis : pouce (en haut ou en bas, avec « Recommandé » ou « Pas recommandé » écrit, jamais la couleur seule), heures de jeu de l'auteur, date, texte coupé à 300 caractères avec « Lire la suite sur Steam » (lien externe, nouvel onglet). Texte toujours affiché comme du texte, jamais comme du HTML. Sans avis en français : « Pas encore d'avis en français » et le lien vers Steam. Mention « Avis publics de Steam ».
- **Carte « Mes stats Faceit »** (fiche de CS2 seulement) : sans pseudo relié, un champ « Ton pseudo Faceit » et le bouton « Relier ». Avec un pseudo : avatar Faceit, pseudo, niveau (1 à 10, pastille ronde), ELO en grand (Geist Mono), puis K/D moyen, % de victoires, nombre de matchs, et les 5 derniers résultats en petites pastilles V ou D (lettre écrite, pas seulement la couleur : `success-text` et `danger-text`). Liens « Voir sur Faceit » et « Changer de pseudo ». Erreurs : pseudo introuvable (« Aucun joueur Faceit avec ce pseudo »), Faceit indisponible (« Stats Faceit indisponibles, réessaie plus tard »). Mention « Données : FACEIT ».
- **Ajouter un jeu** : en deux colonnes. À gauche, une carte avec 3 étapes : 1. « Ton jeu » (nom, genre, puis les jaquettes trouvées sur Steam en grille, ou un lien collé) ; 2. « Où tu y joues » (tuiles avec logos) ; 3. « Ton avancement » (statut). Bouton « Ajouter à ma bibliothèque » juste sous la dernière étape. À droite, un **aperçu vivant** de la jaquette (image choisie, nom, plateforme, statut) qui reste visible au défilement. Le fond de la page reste neutre (`background`) : **pas de photo floutée derrière**. Quand une image est choisie, seul un halo doux de la couleur du thème détecté apparaît derrière l'aperçu, et l'aperçu prend ce thème. Sur mobile : une colonne, aperçu en haut en petit, bouton fixé en bas.

## Écrans de référence
Les maquettes validées sont dans `docs/screens/`. L'agent s'en sert comme référence visuelle et implémente chaque écran avec les composants et les tokens de ce fichier, sans recopier de code de maquette. Les jeux, les heures, les notes et les illustrations sont des exemples.

- Desktop : `desktop-01-tableau-de-bord.jpg`, `desktop-02-bibliotheque.jpg`, `desktop-03-fiche-jeu.jpg`, `desktop-04-ajouter-un-jeu.jpg`, `desktop-05-accueil.jpg`, `desktop-06-connexion.jpg`, `desktop-07-inscription.jpg`
- Mobile (390 px) : `mobile-01-tableau-de-bord.jpg`, `mobile-02-bibliotheque.jpg`, `mobile-03-fiche-jeu.jpg`, `mobile-04-ajouter-un-jeu.jpg`, `mobile-05-accueil.jpg`, `mobile-06-connexion.jpg`
- Sans image : `sans-image-01-tableau-de-bord.jpg`, `sans-image-02-bibliotheque.jpg`, `sans-image-03-fiche-jeu.jpg`
- États : `etat-01-tableau-de-bord-vide.jpg`, `etat-02-bibliotheque-vide.jpg`, `etat-03-aucun-resultat.jpg`, `etat-04-chargement.jpg`, `etat-05-erreur.jpg`, `etat-06-enregistre.jpg`, `etat-07-suppression.jpg`

## États
Chaque liste et chaque écran qui charge des données prévoit :
- **Vide** : icône dans un carré bleu, titre, phrase, bouton d'action. Exemples : « Ta bibliothèque est vide. » avec « Ajouter mon premier jeu » ; un nouveau compte voit tous les compteurs à 0 et « Aucun jeu noté ».
- **Aucun résultat** (T7) : « Aucun jeu pour ce filtre », la recherche et le filtre rappelés, boutons « Effacer les filtres » et « Ajouter un jeu ».
- **Chargement** : blocs gris (Skeleton) à la place exacte des vrais éléments, avec un léger reflet qui passe. Rien ne saute quand les données arrivent.
- **Erreur** : icône rouge, « Impossible de charger tes jeux », phrase rassurante, boutons « Réessayer » et « Retour au tableau de bord ».
- **Envoi** : le bouton passe en désactivé avec « Enregistrement… » pour éviter les doubles clics.

## Texte trop long et grands nombres
- Nom de jeu sur une ligne dans les cartes, listes et jaquettes : coupé avec « … », nom complet dans l'infobulle et pour les lecteurs d'écran. Sur la fiche et dans le bandeau : sur deux lignes au maximum, puis « … ».
- Heures : espace fine entre les milliers (« 1 405 h ») ; au-delà de 9 999 h, la carte reste lisible sans changer de taille.
- Pseudo dans l'en-tête : coupé avec « … » au-delà de la place disponible.

## Animations
Courtes et utiles, jamais décoratives :
- Survol d'une carte de jeu : elle monte de 3 px avec une ombre (0,2 s).
- Clic sur un bouton ou une puce : léger enfoncement (scale 0,97).
- Fenêtre de suppression : fond qui apparaît en fondu, fenêtre qui grandit légèrement (0,22 s).
- Toast : glisse depuis le bas (0,35 s).
- Skeleton : reflet qui passe (1,6 s, en boucle).
- Durées et courbes centralisées en tokens : `--duration-fast` 120 ms (survol, focus, clic), `--duration-base` 200 ms (icône, petit changement d'état), `--duration-slow` 300 ms (menu, fenêtre, panneau) ; `--ease-out` pour les entrées, `--ease-in` pour les sorties (sorties ~70 % de la durée d'entrée), `--ease-spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`) pour les ouvertures et la fin d'une interaction. Jamais `linear` pour un mouvement.
- Menus (plateformes, compte) : ils s'ouvrent **depuis leur bouton** (origine de la transformation sur le bouton, échelle 0,96 → 1 et fondu, 200 ms).
- Changement d'icône (cœur Favori, coche) : transformation courte avec léger flou (opacité, flou 3 px, échelle 0,8 → 1, 180 ms), jamais un changement instantané.
- Enregistrement réussi : légère pulsation du bouton ou du toast (échelle 1 → 1,04 → 1, 250 ms).
- Images : fondu de 200 ms quand l'image a chargé.
- Grille de jaquettes et résultats de recherche d'image : apparition dans l'ordre de lecture, décalage de 40 ms entre cartes, plafonné à 8 cartes.
- Plus une action est fréquente, moins elle est animée : survol et clic restent très rapides.
- Retour immédiat (< 100 ms) à chaque clic : état pressé, bouton désactivé avec « Enregistrement… » ; la recherche d'image affiche un chargement dans sa zone.
- Tout est coupé quand le système demande moins d'animations (`prefers-reduced-motion`) ; les retours d'état restent (couleur, texte), seuls les mouvements disparaissent.

## Accessibilité
- Contrastes vérifiés (WCAG AA), sur `background` / `surface` / `surface-2` :
  - `foreground` : 18,7 / 17,5 / 16,2:1
  - `muted-foreground` : 8,0 / 7,4 / 6,9:1
  - `subtle-foreground` : 5,8 / 5,4 / 5,0:1
  - `danger-text` : 7,3 / 6,8 / 6,3:1 ; `success-text` : 11,6 / 10,8 / 10,1:1 ; `star` : 12,1 / 11,3 / 10,5:1
  - Statuts écrits en couleur : 6,8:1 au minimum (En pause sur `surface-2`) ; Abandonné en point seulement
  - `border-input` (élément d'interface) : 3,9 / 3,6 / 3,4:1
  - `on-accent` sur `accent` : 5,2:1 (bleu), 4,8:1 au minimum (rouge) ; `on-danger` sur `danger` : 4,8:1
  - `accent-text` sur `background`, `surface` et `accent-tint` : 6,1:1 au minimum pour tous les thèmes
- Focus clavier toujours visible : contour de 2 px en `accent-text`, décalé de 3 px.
- Zones cliquables d'au moins 44 × 44 px.
- Chaque icône seule a un `aria-label` ; les logos de plateforme sont décoratifs quand le nom est écrit à côté.
- Fenêtre de suppression : `role="alertdialog"`, focus gardé dans la fenêtre, Échap pour fermer.
- Un nouveau thème de jeu n'est ajouté qu'après avoir vérifié ses contrastes avec les mêmes règles.

## Inspirations
Ce que je veux : une appli ultra ergonomique et minimaliste, avec un côté premium. Ces références servent de direction ; on ne recopie aucun écran.

| Référence | Ce que je garde |
|---|---|
| Tableau de bord développeur sombre (cartes « Uptime », « CPU », logs) | La barre d'icônes compacte, les cartes de statistiques avec mini-graphiques, les chiffres en monospace |
| Tableau de bord de cours en ligne (violet) | Le bouton avec flèche ronde, les cartes avec le cœur des favoris |
| Tableau de bord de ventes (rouge) | Les onglets avec compteurs, les décimales grisées (3,9), la densité maîtrisée |
| Tableau de bord Red Dead Redemption 2 | Le grand bandeau du jeu, la liste à droite, l'ambiance aux couleurs du jeu sur la fiche |
| Fiche de jeu style launcher (Dota 2) | Le tableau des derniers jeux avec barres de progression |

À éviter (logo et identité) : manettes, pixel art, effets néon, dégradés criards.

Ressources : easyui.site (composants), keylineicons.com (icônes, vérifier la licence), one.design/tools, microinteractions.dev (micro-interactions), pierre.computer/writing/on-drawing-icons, d3motion.pro/resources.

## Logo et charte graphique
Le logo et la charte complète sont dans `docs/brand/` : lire `docs/brand/CHARTE.md` avant toute tâche qui affiche le logo.
- Symbole : un cristal de sauvegarde dont la facette cache une flèche vers l'avant. Dans la barre d'icônes : le symbole en `accent-text` dans un carré bleu nuit.
- Pages publiques : logo horizontal de `docs/brand/logo/`.
- Couleurs du logo : Bleu GAMEPLAY `#2563EB`, Bleu clair `#60A5FA`, Blanc `#F1F5F9`, Nuit `#0B0F17`.
- En dessous de 32 px : `gameplay-symbol-small.svg` ou le favicon.
