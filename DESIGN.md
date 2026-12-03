# DESIGN.md — GAMEPLAY

**Le Classeur** (R14) : chaque jeu est une **carte de collection** dont le cadre prend la couleur exacte de sa jaquette, posée sur une encre bleu nuit. L'interface reste sobre et dense, ce sont les cadres qui colorent l'écran. Le bleu GAMEPLAY sert à la navigation et aux actions. La fiche d'un jeu est sa carte vue en grand : toute la page prend la couleur du jeu. Une seule touche de matière : un reflet qui traverse la carte au survol.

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
Neutres à l'encre bleu nuit du logo (teinte 262), très peu saturés (R14). Valeurs en `oklch` dans `app/globals.css`, hex après réduction de gamut entre parenthèses.

| Token | Valeur | Usage |
|---|---|---|
| `background` | `oklch(0.155 0.014 262)` (`#090C12`) | Fond de l'appli (encre bleu nuit) |
| `surface` | `oklch(0.195 0.016 262)` (`#11151C`) | Cartes, barre de navigation, fenêtres |
| `surface-2` | `oklch(0.235 0.018 262)` (`#191E27`) | Champs, puces, lignes en survol |
| `border` | `oklch(0.3 0.018 262)` (`#292E37`) | Bordure fine des cartes et séparateurs (décoratif) |
| `border-input` | `oklch(0.6 0.022 262)` (`#79818E`) | Contour des champs et des boutons secondaires |
| `foreground` | `oklch(0.965 0.006 262)` (`#F1F3F8`) | Texte principal |
| `muted-foreground` | `oklch(0.79 0.02 262)` (`#B4BBC8`) | Texte secondaire (libellés, sous-titres) |
| `subtle-foreground` | `oklch(0.715 0.022 262)` (`#9CA3B1`) | Petites mentions (dates, « il y a 2 j », compteurs) |
| `star` | `oklch(0.84 0.16 84)` (`#FBC031`) | Étoiles de note |
| `danger` | `oklch(0.53 0.2 27)` (`#C51E21`) | Bouton de suppression |
| `on-danger` | blanc | Texte posé sur `danger` |
| `danger-text` | `oklch(0.74 0.15 22)` (`#FB817F`) | Messages d'erreur, lien « Supprimer » |
| `success-text` | `oklch(0.82 0.16 150)` (`#6DE18B`) | « Pseudo disponible », « Enregistré » |
| `glass` | `oklch(0.14 0.012 262 / 0.5)` + flou 12 px | Blocs posés sur une image ou un dégradé |
| `glass-border` | blanc à 14 % | Contour de `glass` |

Le verre (`glass`) ne s'utilise que sur une image ou un dégradé, et jamais sur une carte de jeu (pastilles pleines, R14) : il reste pour le bloc de chiffres d'un bandeau. Partout ailleurs, les cartes sont pleines (`surface`).

Surfaces du navigateur : sélection de texte en `accent` à 40 %, curseur de saisie en `accent-text`, barre de défilement en `border-input`, cases et curseurs natifs en `accent` (`accent-color`).

### Couleurs des statuts
La pastille (point) prend la couleur du statut. Le libellé reste écrit à côté.

| Statut | Token | Valeur | Texte de la même couleur ? |
|---|---|---|---|
| En rotation | `status-rotation` | `oklch(0.74 0.13 255)` (`#70ADFB`) | oui |
| En cours | `status-progress` | `oklch(0.8 0.12 205)` (`#44D4E2`) | oui |
| En pause | `status-paused` | `oklch(0.75 0.035 255)` (`#9FB0C4`) | oui |
| À jouer | `status-backlog` | `oklch(0.88 0.02 255)` (`#CFD8E5`) | oui |
| Terminé | `status-done` | `oklch(0.82 0.16 150)` (`#6DE18B`) | oui |
| Abandonné | `status-dropped` | `oklch(0.58 0.03 255)` (`#6F7C8C`) | non : point seulement, libellé en `muted-foreground` |

### Accent et thèmes de jeu
L'appli entière utilise le thème `bleu` : navigation, boutons, onglets actifs. Seule la fiche d'un jeu prend le thème du jeu (colonne `theme`, `bleu` par défaut ; le choix de la couleur est un Should).

**Thème tiré de l'image** : quand on choisit une image (ajout ou fiche), l'appli lit ses couleurs dans le navigateur et choisit le thème le plus proche dans la palette ci-dessous (CS2 → orange, Red Dead Redemption 2 → rouge). On peut le changer à la main avec « Couleur de la fiche » (8 pastilles rondes, dans « Infos » sur la fiche). Sans image, ou si l'image ne peut pas être lue, le thème ne change pas (`bleu` par défaut). Jamais de couleur choisie au hasard : soit un des 8 thèmes, soit la teinte de l'image (ci-dessous), avec des contrastes garantis.

**Teinte exacte (R12)** : 8 thèmes ne suffisent pas pour avoir vraiment la couleur du jeu. En plus du thème nommé, un jeu peut donc avoir une **teinte** (`theme_hue`, de 0 à 359°) lue dans son image. Les 4 couleurs du thème sont alors calculées dans `app/globals.css` en `oklch`, à partir de cette teinte, avec une clarté et une saturation fixées par rôle pour que les contrastes soient garantis quelle que soit la teinte :
- `accent` : clarté d'environ 0,55 et texte blanc (au moins 4,5:1). Pour les teintes où cette couleur devient terne (les jaunes), on peut monter la clarté et passer `on-accent` en texte sombre, tant que le contraste reste d'au moins 4,5:1 ;
- `accent-text` : clarté 0,79 (R14), saturation 0,13 (au moins 4,5:1 sur `background`, `surface`, `accent-tint` et `frame-tint`) ;
- `accent-tint` : clarté 0,215, saturation 0,06 (R14 : fond de la fiche, la teinte s'assume davantage).
Les valeurs exactes sont vérifiées par un script sur les 360 teintes avant d'être figées. Le composant ne pose qu'un nombre (`--game-hue`), jamais une couleur. Image presque grise : pas de teinte, le thème nommé reste. « Couleur de la fiche » propose : « Couleur de l'image » (choisie d'office quand une teinte existe), les 8 pastilles, et un curseur « Teinte » pour ajuster à la main.

**Intensité (R16)** : une image terne (PUBG : brun et gris) n'est plus traitée comme « presque grise ». Le détecteur trouve sa teinte même quand elle est peu saturée, et mesure aussi son **intensité** (`theme_intensity`, de 25 à 100 : la part de la saturation de chaque rôle qui est utilisée). PUBG donne une teinte brune avec une intensité basse : page brune et douce. CS2 donne un orange vif avec une intensité haute. Les clartés ne changent pas, donc les contrastes restent garantis ; le script de contrôle vérifie toutes les teintes à toutes les intensités (par pas de 5). Seule une image vraiment grise (presque aucun pixel coloré) n'a pas de teinte. « Couleur de la fiche » ajoute un curseur « Intensité » sous « Teinte ».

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

**Cadre des cartes de jeu (R14)** : chaque thème donne aussi `--card-hue` (bleu 262, rouge 25, rose 355, orange 45, jaune 95, vert 150, cyan 215, violet 293 ; avec une teinte exacte, `--card-hue` = `--game-hue`). Trois couleurs en sont calculées, là où le thème est posé :

| Token | Valeur | Usage |
|---|---|---|
| `frame` | `oklch(0.66 0.12 h)` | Contour d'une carte de jeu : à 45 % au repos (décoratif), plein au survol et au focus (au moins 3:1 sur `background`, `accent-tint` et `frame-tint`) |
| `frame-tint` | `oklch(0.255 0.05 h)` | Fond d'une carte de jeu, et des cartes de la fiche |
| `frame-muted` | `oklch(0.82 0.04 h)` | Texte secondaire posé sur un fond teinté (jamais du gris sur une couleur) |

### Typographie
- Texte : **Archivo** (R14), variable en graisse et en **largeur** (axe `wdth`). Chiffres (heures, compteurs, pourcentages, dates courtes) : **Geist Mono**, chiffres tabulaires : de la mesure, jamais un costume. Geist Mono ne sert **qu'aux nombres** : jamais pour une phrase ni une date relative (« à l'instant », « il y a 1 j » sont en Archivo, R16), et jamais avec un espacement de lettres élargi. Les deux sont chargées avec `next/font/google` (déjà dans Next.js, pas de nouvelle dépendance).
- **La voix de la carte** : les noms de jeux (cartes, bandeaux, aperçu) et le grand titre de l'accueil sont en Archivo **élargi** (`stretch-card`, 112 %), graisse 700 à 800. Les titres de page sont légèrement élargis (`stretch-display`, 104 %). Le texte courant reste à 100 %.
- Tailles : 12, 13, 14, 15, 16, 18, 22, 28, 36, 44 et 80 px. Jamais sous 12 px.
  - 80 px : nom du jeu dans un grand bandeau et titre de l'accueil (desktop) ; 44 px sur mobile
  - 36 px : titres de la connexion et de l'inscription ; 34 px : gros chiffres des cartes de statistiques
  - 28 px : titre de page ; 16 à 18 px : titre de carte ; 15 px : nom d'un jeu dans sa carte
  - 14 px : texte courant ; 12 à 13 px : libellés et mentions
- Graisses : 400 texte, 500 libellés, 600 titres de carte et boutons, 700 titres de page et noms de jeux, 800 grands titres.
- Gros titres resserrés : espacement des lettres de -0,02 à -0,04 em, jamais plus serré que -0,04 em. Titres sur plusieurs lignes équilibrés (`text-wrap-style: balance`).

### Espacements
Échelle : 4, 8, 12, 16, 20, 24, 28, 32, 40, 48 px. Marge de page : 16 px sur mobile, 28 px sur desktop. Espace entre les cartes : 16 px, aussi entre les cartes de jeu de la bibliothèque, dans les deux sens (R14). **Pas de largeur maximale** sur les pages membres : le contenu prend toute la largeur disponible, avec une marge de page de 28 px (40 px à partir de 1600 px), pour qu'il n'y ait jamais de bandes vides à gauche et à droite. Sur grand écran, ce sont les grilles qui gagnent des colonnes (voir Points de rupture), pas les lignes de texte qui s'allongent : un paragraphe garde 75 caractères par ligne au plus. Accueil : contenu jusqu'à 1440 px, mur de jaquettes jusqu'au bord.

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
- **Images des jeux et cadres des cartes** : ils apportent la couleur (R14). Le reste de l'interface reste neutre autour d'eux. La teinte d'un jeu n'apparaît que dans ses cartes et sur sa fiche, jamais dans la navigation ni dans les actions de l'appli.
- **Test du plissement des yeux** : sur chaque écran, avec un flou de 6 px, un seul élément doit ressortir (le bouton principal ou l'image principale).

### Ombres et effets
Les ombres sont toujours décalées vers le bas et floues : plus aucun halo sans décalage (R14).
- Carte : bordure `border` de 1 px et un fin reflet en haut (ombre interne blanche à 5 %).
- Carte de jeu : contour `frame` (voir « Cadre des cartes de jeu »), même reflet en haut.
- Bouton principal : ombre `accent` décalée sous le bouton.
- Élément actif de la navigation : tuile pleine (`accent` à 25 %) et contour complet `accent-text`. Ni halo, ni trait sur un seul côté.
- Grandes images : ombre de la couleur du jeu sous le bandeau.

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
- **En-tête d'un jeu façon page Steam (R17, remplace le bandeau de R16 ; le style exact est choisi sur maquettes en R17)** : fiche, page d'un jeu du catalogue et bandeau du tableau de bord. Retours après R16 : l'image étirée sur toute la largeur reste mal intégrée, et à 1920 × 1080 elle laisse une bande vide sur un côté. On reprend la **page d'un jeu dans le magasin Steam** :
  - l'image principale est **la grande vignette du magasin Steam** (celle en haut à droite de la page Steam, avec le logo et l'illustration choisis par l'éditeur : `header.jpg`, 460 × 215, ou `capsule_616x353.jpg` si elle existe, la plus nette des deux). Elle est montrée **à sa taille réelle ou plus petite, jamais agrandie**, sans fondu ni voile, coins `lg` et contour `frame` (carte de jeu) ;
  - elle est posée dans un **bloc d'en-tête** au fond `accent-tint` qui va d'un bord à l'autre de la page (après la barre de navigation) à toutes les largeurs : **aucune bande vide**, vérifié à 1920 × 1080 ; la hauteur du bloc suit son contenu ;
  - à côté de l'image : les puces (genre, plateformes), le **nom du jeu en texte** (`h1`, Archivo élargi ; l'image contient déjà le logo, il n'est plus posé à part), la date et le développeur, puis le bloc de chiffres (fiche, tableau de bord) ou « Ajouter » et « Voir sur Steam » (catalogue) ;
  - sur mobile : l'image en haut, sur toute la largeur moins les marges (jamais plus de 2 fois sa taille réelle), les infos dessous ;
  - lien collé : l'image collée à la même place, entière (`object-fit: contain`) ; sans image : le visuel en dégradé du jeu, dans le même cadre ;
  - la règle ci-dessous (R16) n'est plus utilisée pour l'en-tête ; `library_hero.jpg` et le logo à part ne servent plus.
- *(Ancienne règle, R16)* **Bandeau d'un jeu (R16, remplace le « fondu des bords » de R7)** : fiche, page d'un jeu du catalogue et bandeau du tableau de bord. Style **« Bibliothèque Steam »** (style A, choisi sur maquettes en R16) :
  - l'image est montrée **entière et nette**, avec ses proportions (`library_hero.jpg`, environ 3,1 fois plus large que haute), calée à droite si elle est rognée, jamais agrandie au-delà de sa taille réelle. Sur desktop, le bandeau commence tout en haut de la page, sous l'en-tête de page transparent (qui passe par-dessus l'image), et sa hauteur suit l'image : largeur ÷ 3,1, entre 320 et 560 px (288 à 560 px dans la carte du tableau de bord) ;
  - **pas de fondu sur les bords haut et droit, pas de voile coloré, pas de flou**. Un seul dégradé à gauche, de `accent-tint` vers transparent, sur 45 % de la largeur, sous le texte ; en bas, un dégradé court (96 px) vers le fond teinté de la page (ou le fond de la carte). Derrière l'image, `accent-tint` : visible autour d'une image plus petite (`header.jpg`) ;
  - **sur mobile**, l'image est une bande de 220 px (200 px sur le tableau de bord) avec le retour et les actions en verre posés dessus ; les puces, le logo, la date et les boutons passent **dessous**, sur le fond teinté : un logo posé sur l'image ne se lirait pas à 375 px ;
  - le **logo officiel du jeu** (`logo_2x.png` de Steam, image transparente) remplace le nom écrit en grand. C'est le vrai titre (`h1` sur la fiche et le catalogue, `h2` sur le tableau de bord), texte alternatif = nom du jeu. 420 × 140 px au plus. Beaucoup de logos sont dessinés au milieu d'un cadre 16:9 aux grandes marges vides (CS2, RDR2, PUBG) : on recadre sur la bande du milieu ; un logo déjà serré (Dota 2) est montré en entier ;
  - **lisibilité du logo**, mesurée dans le navigateur au chargement : si au moins la moitié de ses pixels atteint 3:1 contre `accent-tint`, il est montré tel quel (beaucoup de logos ont leur propre contour sombre : RDR2) ; sinon (logo sombre, comme le bleu marine de CS2), un **halo clair** derrière le logo (`drop-shadow` avec le token `--logo-halo`, `foreground` à 70 %), si la moitié de ses pixels atteint alors 3:1 ; sinon, le nom s'écrit en texte. Sans logo (lien collé, 404, image illisible ou trop lente) : le nom en texte, comme avant ;
  - les jaquettes en carte gardent leurs coins arrondis, sans fondu.
- Elle apparaît en fondu court quand elle a fini de charger (pas d'apparition brutale), et le dégradé est visible en attendant.
- Texte alternatif : le nom du jeu (« Jaquette de CS2 »).
- Le bandeau de la fiche prend la bannière du jeu sur toute sa largeur, avec le nom et le bloc de chiffres par-dessus.
- **Bandeau de la fiche** : la bannière est calée sur la droite (là où sont les personnages). Le dégradé sous le texte va de `accent-tint` (la couleur sombre du thème) vers transparent, **jamais du gris** : l'image, l'en-tête et la page forment un seul bloc de la même couleur. En bas, le bandeau rejoint le fond teinté de la page sans aucune ligne horizontale visible (R16 : dégradé court de 96 px, l'image n'est plus noyée ni fondue sur ses bords) ; les cartes peuvent chevaucher le bas du bandeau. Le fond teinté touche la barre de navigation sans bord visible.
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
- **Navigation desktop (barre d'icônes)** : 80 px de large, fond `surface`. De haut en bas : symbole du logo, Tableau de bord, Découvrir (icône boussole), Bibliothèque, puis en bas le bouton + (Ajouter un jeu, pointillés neutres, bleu au survol et sur la page d'ajout) et l'avatar neutre (menu du compte, déconnexion). Seul l'élément actif est bleu (règle 60-30-10). Élément actif : voir Ombres (tuile pleine et contour complet, plus de trait sur le bord gauche depuis R14). Chaque icône a un libellé accessible et une infobulle.
- **Navigation mobile (barre du bas)** : Accueil, Découvrir, bouton + bleu au centre (légèrement surélevé), Bibliothèque (R15 : « Rechercher » est retiré, car il ressemblait à la loupe de l'en-tête mais cherchait ailleurs ; la recherche du catalogue est dans Découvrir). Libellés de 12 px sous les icônes, entiers à 375 px. Fond `surface` presque opaque avec un flou. Masquée sur la fiche et sur l'ajout, remplacées par une barre d'action fixe.
- **En-tête de page** : le grand titre seul (28 px), sans petit titre au-dessus (R14 : la page active est donnée par la navigation). Une donnée utile peut s'écrire dessous en 13 px `muted-foreground` (bibliothèque : « 8 jeux · 2 229 h de jeu »). Sur le tableau de bord, le grand titre est « Bonjour, [pseudo] » ou « Bonsoir, [pseudo] » selon l'heure de Paris, pseudo en `accent-text`. À droite : barre de recherche (à partir de T7, elle ouvre /library avec la recherche ; R15 : texte d'exemple « Rechercher dans ma bibliothèque… », raccourci `/` indiqué à droite sur desktop, et elle est masquée sur Découvrir et sur la page d'un jeu du catalogue, qui ont leur propre recherche) et bouton « Ajouter un jeu », sauf sur la fiche, où « Enregistrer » est la seule action principale. Retour rond à gauche sur la fiche et l'ajout.
- **Button** : hauteur 44 à 48 px, rayon `md`. Variantes `primary` (fond `accent`, texte `on-accent`), `secondary` (fond `surface-2`, contour `border-input` : il se lit comme un bouton, R14), `ghost` (transparent), `destructive` (fond `danger`, texte `on-danger`), `danger-ghost` (contour et texte `danger-text`). Le grand bouton blanc « Ouvrir la fiche » avec flèche ronde n'existe que sur les grands bandeaux.
- **Input, Select, Textarea** : fond `surface-2`, contour `border-input`, rayon `md`, hauteur 48 px. Libellé au-dessus (13 px, `muted-foreground`). Focus : contour `accent-text` et halo bleu de 4 px.
- **Menu déroulant (SelectMenu)** : plus aucune liste du navigateur (`<select>`) dans l'appli. Le genre et le menu des plateformes utilisent le même composant fait maison : bouton de 48 px qui ressemble à un champ, liste en `surface` avec bordure, rayon `lg` et ombre, choix de 40 px avec une coche sur le choix actuel, survol et choix au clavier en `surface-2`. Il s'ouvre depuis son bouton (animation des menus) et se manie entièrement au clavier : flèches, Début/Fin, Entrée, Échap (le focus revient au bouton), et une lettre tapée va au premier choix qui commence par elle. La valeur part avec le formulaire par un champ caché.
- **Erreur de champ** : contour `danger-text`, message en `danger-text` (12 à 13 px) juste sous le champ, avec une icône. Le message dit quoi faire (« Le pseudo doit faire entre 3 et 20 caractères »). Les messages viennent de `lib/validation.ts`.
- **Aide de champ** : 12 px, `subtle-foreground`, sous le champ (« Au moins 8 caractères »). En `success-text` avec une coche quand c'est validé (« Pseudo disponible »).
- **Choix en tuiles** (plateforme) : tuiles de 56 à 64 px de haut avec le logo et le nom. Tuile choisie : fond `accent` à 30 %, contour `accent-text`, petite coche ronde. Groupe accessible comme des boutons radio.
- **Choix en pastilles** (statut) : boutons de 34 à 38 px, rayon `md`. Choisi : fond teinté, contour, coche.
- **Compteur d'heures** : champ avec boutons − et + de chaque côté, chiffre en Geist Mono.
- **StarRating** : cinq étoiles `star` avec demi-étoiles, comme en T5 (clavier, lecteur d'écran, bouton « Effacer »).
- **StatusPill** : point de couleur + libellé, rayon `sm`. Sur l'image d'une carte de jeu : puce pleine `frame-tint` (R14). Sur une autre image : version `glass`.
- **Carte de statistique** : icône et libellé en haut, gros chiffre (34 px) avec son unité en petit, un mini-graphique à droite, une phrase d'explication en bas (12 px, `subtle-foreground`).
- **Bloc de chiffres sur image** : `glass`, chiffres séparés par des traits fins (temps de jeu, part de ton temps, note, statut).
- **Carte de jeu** (bibliothèque, R14 : « carte de collection », classe `card-frame`) : elle porte le thème du jeu. Contour `frame` de 1 px (45 % au repos, plein au survol et au focus), fond `frame-tint`, image en retrait de 4 px (3 px de cadre + 1 px de contour : rayon `lg` − 4 = `md`, arrondis concentriques). Sur l'image : pastille pleine du statut en bas à gauche. Puis la ligne de stats, toujours au même endroit : nom (Archivo élargi), heures (total de ses plateformes, Geist Mono), précédées d'un petit cœur si le jeu est en favori (simple marque, sans disque qui ressemblerait à un bouton), logos de toutes ses plateformes, étoiles. Sur mobile, le nom est seul sur sa ligne. Abandonné : la carte reste à sa place, cadre neutre et image désaturée, libellé écrit. Les miniatures des listes (« Récemment modifiés ») ont le même cadre en petit. Une seule plateforme : son logo et son nom. Plusieurs : leurs logos seuls, 3 au plus puis « +2 », avec les noms dans l'infobulle et pour les lecteurs d'écran. Toute la jaquette mène à la fiche de la plateforme principale (voir « Un jeu, plusieurs plateformes »).
- **ConfirmDialog** : fenêtre centrée sur fond assombri et flou. Petite bande du visuel du jeu en haut, icône poubelle rouge, titre « Supprimer [jeu] ? », phrase qui dit ce qui sera perdu, puis « Annuler » et « Supprimer » (`destructive`). Échap et « Annuler » ferment. Focus d'abord sur « Annuler ».
- **Toast** : message en bas au centre après un enregistrement (« Modifications enregistrées », nom du jeu en dessous), icône coche verte, bouton fermer. Il disparaît seul après 4 secondes et il est annoncé aux lecteurs d'écran (`role="status"`). Il apparaît sur la page où l'on arrive.
- **EmptyState, Skeleton, ErrorState** : voir États.

## Écrans
Chaque bloc est construit par le ticket indiqué. Avant ce ticket, le bloc n'apparaît pas (pas de faux contenu).

- **Accueil (déconnecté)** : logo, « J'ai déjà un compte » et « Créer un compte » en haut (bouton secondaire : le seul bouton bleu de l'écran est celui sous le grand titre) ; grand titre « Tous tes jeux. Une seule liste. » (la promesse « Une seule liste. » en `foreground`, l'introduction en `muted-foreground`, Archivo élargi), phrase, deux boutons ; à droite, un mur de cartes de jeux inclinées, chacune encadrée de sa couleur, qui déborde jusqu'au bord de l'écran, avec un bloc de chiffres par-dessus ; en bas, **une seule carte de jeu annotée** au lieu de cartes d'icônes (R14) : ses légendes la suivent de haut en bas (statut, heures, plateformes et note, couleur), chacune précédée d'un trait tourné vers elle ; sur mobile, la carte puis ses légendes. Contenu jusqu'à 1440 px de large : pas de grandes bandes vides à gauche et à droite sur un grand écran.
- **Connexion et inscription** : formulaire dans une carte `surface` avec bordure et léger halo (440 px), centrée verticalement, avec un titre plus grand et 3 courts avantages sous le formulaire (icône + phrase). Champs de 52 px avec une icône à gauche (personne, enveloppe, cadenas), fond `surface-2`, focus bleu avec halo. R15 : dans le champ du mot de passe, un bouton œil de 44 px (« Afficher le mot de passe » / « Masquer le mot de passe », `aria-pressed`). Mur de vraies jaquettes à droite. Après « Créer mon compte » réussi, une **fenêtre (pop-up)** s'ouvre au centre sur fond assombri, comme la fenêtre de suppression : grande icône d'enveloppe dans un carré bleu, titre « Vérifie ta boîte mail », phrase « On t'a envoyé un lien de confirmation à <adresse tapée>. Clique dessus, puis connecte-toi. », petite aide « Rien reçu ? Regarde dans les spams, l'email peut mettre une minute. », bouton principal « Aller à la connexion », et fermeture par Échap ou la croix. Le texte reste le même que l'adresse soit nouvelle ou déjà inscrite (règle de l'audit : on ne révèle pas si un email existe). Jamais en rouge. L'email de confirmation est pour l'instant celui de Supabase par défaut (en anglais) : modifier les emails demande de brancher un serveur d'envoi (SMTP). Un modèle aux couleurs de GAMEPLAY est prêt dans `docs/supabase/email-confirmation.html` pour ce jour-là. Sur mobile : petite mosaïque en haut, carte du formulaire, bouton en bas.
- **Tableau de bord** (T8) : grand bandeau du jeu le plus joué ; « À reprendre » (jeux en rotation ou en cours, sans celui du bandeau) ; trois cartes de statistiques (temps de jeu, jeux, note moyenne) ; « Récemment modifiés » ; carte « Statuts » (barre de répartition, puis une ligne par statut avec nombre, pourcentage et miniatures). Aucune carte avec une grande zone vide : une carte prend la hauteur de son contenu, et les colonnes s'organisent pour finir à la même hauteur. Avec peu de jeux « À reprendre », la carte reste compacte. R14 : chaque jeu de « À reprendre » est une mini-carte encadrée de sa couleur ; dans « Statuts », les lignes restent groupées en haut (pas de trous quand la carte s'étire) ; dans le bandeau, les heures du jeu sont libellées « sur ce jeu », pour ne pas les confondre avec le temps de jeu total, et aucun badge « Ton jeu le plus joué » ne surmonte le nom : la part « N % de ton temps » du bloc de chiffres dit pourquoi ce jeu est là (les puces au-dessus du nom : genre et plateformes seulement). R15 : plus aucun petit titre au-dessus d'un titre, dans aucun état du bandeau (ni « Ton jeu le plus joué » quand il n'y a pas encore d'heures, ni « Bienvenue sur GAMEPLAY » quand la bibliothèque est vide). R16 : dans « Récemment modifiés », chaque ligne garde sa hauteur naturelle (environ 64 px) et n'est jamais étirée pour remplir la carte ; si la colonne est plus haute, la carte montre plus de jeux récents (8 au plus) ou reste plus courte. Les dates relatives sont en Archivo.
  **Disposition (R17)**, sur desktop, de haut en bas :
  1. l'en-tête du jeu le plus joué (« En-tête d'un jeu façon page Steam »), en carte ;
  2. les **3 cartes de chiffres côte à côte** (temps de jeu, jeux, note moyenne), compactes, de même hauteur ;
  3. « Récemment modifiés » sur 2/3 de la largeur, et à côté, sur 1/3, « À reprendre » puis « Statuts ». Les deux colonnes finissent à la même hauteur, sans grand vide : « Récemment modifiés » montre autant de jeux que la hauteur le permet (8 au plus, puis « Tout voir »).
  Sur tablette et mobile : une seule colonne, dans le même ordre. **Mini-graphiques** des cartes de chiffres : barres fines et droites (rayon `sm`, 40 px de haut au plus), en gris neutres avec une seule barre mise en avant ; jamais de forme ronde ou de pastille géante ; chaque graphique a un résumé en texte pour les lecteurs d'écran.
- **Bibliothèque** : en-tête avec le nombre de jeux et d'heures ; **une seule barre de filtres** : recherche, puis pastilles de statut compactes (« Tous » et seulement les statuts qui ont des jeux, chacune avec son nombre), puis le menu des plateformes. Le menu des plateformes est un vrai menu de l'appli (pas la liste du navigateur) : il s'ouvre depuis son bouton, liste les plateformes avec leur logo et leur nombre de jeux, se manie au clavier (flèches, Début/Fin, Entrée, Échap, puis le focus revient au bouton). Sans plateforme choisie, le bouton affiche « Plateformes ». Grille de cartes de jeu encadrées (écart de 16 px), avec une carte « Ajouter un jeu » en pointillés neutres à la fin de la grille. (Genre et favoris : Should, tri : Could.)
- **Fiche d'un jeu** : toute la page au thème du jeu, en-tête compris (voir « Thème tiré de l'image ») ; bandeau pleine largeur avec la **bannière du jeu** (genre, plateforme, favori, nom en grand, date d'ajout, bloc de chiffres par-dessus) et le bouton « Changer l'image » ; dessous, une grille sans trou : à gauche « Mon avancement » (statut, heures, note, avis, Enregistrer, Annuler, puis un lien discret « Supprimer ce jeu » en `danger-text` tout en bas de la carte) ; à droite, une colonne qui a la même hauteur : « Mes plateformes » puis « Infos » (genre, total d'heures toutes plateformes, ajouté le, dernière modification). Plus de grande carte « Supprimer ce jeu ». Dans « Infos » : « Couleur de la fiche » (8 pastilles rondes, la couleur actuelle cochée). R14 : les cartes de la fiche sont sur `frame-tint` (contour teinté), les champs et les puces sur `accent-tint`, le texte secondaire en `frame-muted` (classe `tinted-page`) ; le nom du jeu est en Archivo élargi ; « Mon avis » ne s'étire plus pour remplir la carte, pour qu'« Enregistrer » remonte. R15 : dès qu'un champ change (cœur Favori compris), « Modifications non enregistrées » s'affiche à côté d'Enregistrer (et une pastille sur la barre d'action mobile) ; quitter la page avec des changements demande confirmation ; « Annuler » devient « Annuler les modifications » (remet le formulaire comme avant, désactivé tant que rien n'a changé) ; le bloc de chiffres du bandeau suit ce qui est tapé ; Ctrl+Entrée enregistre. À partir de 1600 px : 3 colonnes de même hauteur. (Couleur de la fiche : Should.) Si le jeu a un identifiant Steam : carte « Avis Steam » sous la grille (voir plus bas). Sur la fiche de CS2 : carte « Mes stats Faceit » (voir plus bas).
- **Découvrir** (`/discover`) : R16 : **plus de grand bandeau**. En haut, une seule ligne compacte : le titre « Découvrir » et, à côté, la **recherche dans le catalogue Steam** (« Chercher dans le catalogue Steam… », environ 480 px), avec peu d'espace au-dessus et en dessous. Première rangée « **À la une** » : 3 jeux populaires que je n'ai pas encore (2 sur tablette, 1 sur mobile), en grandes images larges et nettes (image paysage de Steam, jamais agrandie au-delà de sa taille), avec le nom, la date et « Ajouter ». Dessous, des rangées horizontales qui défilent (flèches sur desktop, glisser au doigt sur mobile, clavier) : **Nouveautés**, **Populaires**, **À venir** (avec la date prévue ; « Aujourd'hui » si c'est la date du jour, « Bientôt » si elle manque ou n'est pas précise, R15), puis **Tu y as peut-être joué ?** (les populaires et nouveautés que je n'ai pas encore et qui ne sont pas déjà affichés plus haut ; la rangée est masquée s'il en reste moins de 4, R15). Chaque jeu est une carte de jeu (R14) : cadre neutre tant que le jeu n'est pas dans ma bibliothèque, cadre bleu GAMEPLAY s'il y est (le libellé reste écrit) ; jaquette verticale, nom, date de sortie ; en bas, « Ajouter » (bouton secondaire, ouvre l'ajout pré-rempli : nom, image Steam, thème détecté) ou la pastille « Dans ta bibliothèque » (mène à ma fiche). Toute la jaquette mène à la page du jeu dans le catalogue. Pendant la recherche, les résultats remplacent les rangées, en grille. Aucun prix nulle part. En bas de page, en petit : « Données : Steam ».
- **Page d'un jeu du catalogue** (`/discover/[steamAppId]`) : construite **exactement comme la fiche** (R11) : même en-tête, même bandeau (R16 : image entière et nette, logo officiel, voir « Bandeau d'un jeu »), page à la couleur de la jaquette (teinte exacte de R12). Sur le bandeau : genres, nom, date et développeur, « Ajouter à ma bibliothèque » (ou « Voir ma fiche ») et « Voir sur Steam ». Pas de grand vide au-dessus du nom. Dessous, une grille sans trou, colonnes de même hauteur : « À propos » (description courte, puis Sortie, Développeur, Genres, Systèmes (Steam)) et « Avis Steam », qui prend 2 parts sur 3 à partir de 1280 px. Pas de prix, pas de lien d'achat. R14 : cartes teintées comme sur la fiche (`tinted-page`).
- **Carte « Avis Steam »** (revue en R11) : la part d'avis positifs devient une **note en étoiles** sur 5 (pourcentage ÷ 20, arrondi à la demi-étoile : 80 % → 4 étoiles), avec les mêmes étoiles que ma note mais en lecture seule, et toujours le texte à côté (« 4 / 5 · 80 % d'avis positifs · 3 059 889 avis ») : jamais les étoiles seules. Deux lignes d'étoiles : « Tous les avis » et « 30 derniers jours », plus une petite courbe de la part d'avis positifs sur les 12 derniers mois. Quand l'adresse des avis de Steam répond : le libellé de Steam (« Très positives ») et 3 **vrais avis** en français. Sinon, la carte reste remplie avec les étoiles et la courbe, plus « Lire les avis sur Steam » : **jamais d'avis inventé**. Chaque vrai avis : pouce (en haut ou en bas, avec « Recommandé » ou « Pas recommandé » écrit, jamais la couleur seule), heures de jeu de l'auteur, date, texte coupé à 300 caractères avec « Lire la suite sur Steam » (lien externe, nouvel onglet). Texte toujours affiché comme du texte, jamais comme du HTML. Sans avis en français : « Pas encore d'avis en français » et le lien vers Steam. Mention « Avis publics de Steam ».
- **Carte « Mes stats Faceit »** (fiche de CS2 seulement) : sans pseudo relié, un champ « Ton pseudo Faceit » et le bouton « Relier ». Avec un pseudo : avatar Faceit, pseudo, niveau (1 à 10, pastille ronde), ELO en grand (Geist Mono), puis K/D moyen, % de victoires, nombre de matchs, et les 5 derniers résultats en petites pastilles V ou D (lettre écrite, pas seulement la couleur : `success-text` et `danger-text`). Liens « Voir sur Faceit », « Changer de pseudo » et « Retirer ce pseudo » (R15 : avec la fenêtre de confirmation ; attente « Retrait… »). Erreurs : pseudo introuvable (« Aucun joueur Faceit avec ce pseudo »), Faceit indisponible (« Stats Faceit indisponibles, réessaie plus tard »). Mention « Données : FACEIT ».
- **Ajouter un jeu** : en deux colonnes. À gauche, une carte avec 3 étapes : 1. « Ton jeu » (nom, genre, puis les jaquettes trouvées sur Steam en grille, ou un lien collé) ; 2. « Où tu y joues » (tuiles avec logos) ; 3. « Ton avancement » (statut). Bouton « Ajouter à ma bibliothèque » juste sous la dernière étape. R15 : l'aide sous le nom n'apparaît que si le jeu est déjà dans ma bibliothèque (« Déjà sur PC Steam : on ajoutera seulement la nouvelle plateforme »). À droite, un **aperçu vivant** (image choisie, nom, plateforme, statut) qui reste visible au défilement : c'est la carte de jeu elle-même (R14), qui naît avec un cadre neutre puis prend la teinte de l'image dès qu'elle est lue (couleur en 300 ms, sans mouvement). Le fond de la page reste neutre (`background`) : **pas de photo floutée derrière**. Quand une image est choisie, seul un halo doux de la couleur du thème détecté apparaît derrière l'aperçu, et l'aperçu prend ce thème. Sur mobile : une colonne, aperçu en haut en petit, bouton fixé en bas.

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
- Survol ou focus clavier d'une carte de jeu (R14) : la carte ne bouge pas. Son contour passe à `frame` plein, et un reflet holographique traverse l'image une fois (`--duration-holo` 560 ms, `ease-out`). C'est le seul moment animé qui fait signature. Sans animation, seul le contour change.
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
- Contrastes vérifiés (WCAG AA) par script (R14 : réduction de gamut faite de deux façons, on garde le pire), pire ratio sur `background`, `surface` et `surface-2` :
  - `foreground` : 15,1:1 ; `muted-foreground` : 8,7:1 ; `subtle-foreground` : 6,6:1
  - `danger-text` : 6,8:1 ; `success-text` : 10,2:1 ; `star` : 10,1:1
  - Statuts écrits en couleur : 7,2:1 au minimum (En rotation sur `surface-2`) ; Abandonné en point seulement (3,9:1)
  - `border-input` (élément d'interface) : 4,25:1 ; 3,72:1 au minimum sur `accent-tint` (jaune) et 3,90:1 sur `frame-tint`
  - `on-accent` sur `accent` : 4,83:1 au minimum (rouge), 4,59:1 sur les 360 teintes ; `on-danger` sur `danger` : 5,86:1
  - `accent-text` : 6,04:1 au minimum pour les 8 thèmes (rouge sur `surface-2`), 5,82:1 sur `frame-tint` ; 7,73:1 au minimum sur les 360 teintes
  - Sur fond teinté (fiche, cartes de jeu), pire des 8 thèmes et des 360 teintes : `foreground` 13,2:1, `frame-muted` 8,4:1, `subtle-foreground` 5,77:1, statuts 6,3:1, `danger-text` 5,96:1
  - `frame` (contour plein, interface) : 4,83:1 au minimum sur `frame-tint`, 5,37:1 sur `accent-tint`. Au repos, le contour à 45 % est décoratif : l'image et le nom disent déjà ce qu'est la carte.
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
