# Charte graphique — GAMEPLAY

![Charte graphique GAMEPLAY](charte-graphique.png)

## L'idée
Le symbole est un **cristal de sauvegarde** : l'endroit où l'on reprend sa partie. Sa facette cache une **flèche vers l'avant**. Il répond aux trois mots de la marque : premium (la pierre taillée), joueur (le point de sauvegarde, sans manette ni pixel art), rapide (la flèche).

## Les fichiers
| Fichier | À utiliser pour |
|---|---|
| `logo/gameplay-horizontal.svg` | Logo principal sur fond clair (symbole bleu, nom nuit) |
| `logo/gameplay-horizontal-white.svg` | Logo principal sur fond sombre ou sur le bleu |
| `logo/gameplay-horizontal-mono.svg` | Impression en une seule couleur |
| `logo/gameplay-stacked.svg`, `-white.svg` | Logo empilé, quand la place est plus haute que large |
| `logo/gameplay-symbol.svg`, `-white.svg`, `-blue.svg` | Symbole seul (barre de navigation, avatar, réseaux) |
| `logo/gameplay-symbol-small.svg` | Symbole en dessous de 32 px : la facette est plus ouverte pour rester lisible |
| `logo/gameplay-wordmark.svg`, `-white.svg` | Nom seul, sans symbole |
| `icons/app-icon.svg` et `app-icon-*.png` | Icône de l'appli : tuile bleue, symbole blanc (16 à 512 px, 180 px pour iPhone) |
| `icons/app-icon-dark.svg` | Variante sombre de l'icône |
| `icons/favicon.svg`, `favicon.ico`, `favicon-*.png` | Onglet du navigateur |
| `logo/png/` | Versions PNG à fond transparent du symbole et des logos |
| `platforms/` | Logos des plateformes de jeu (Steam, Epic, PlayStation, Switch) : ce ne sont pas des logos GAMEPLAY, voir `platforms/README.md` |

Tous les SVG sont des formes vectorielles : pas de texte à installer, pas d'image intégrée.

## Couleurs
| Nom | HEX | RVB | Rôle |
|---|---|---|---|
| Nuit | `#0B0F17` | 11 15 23 | Fond de l'appli, logo sur fond clair |
| Bleu GAMEPLAY | `#2563EB` | 37 99 235 | Couleur de la marque : symbole, icône, boutons principaux |
| Bleu clair | `#60A5FA` | 96 165 250 | Symbole sur fond nuit (icône sombre), liens |
| Blanc | `#F1F5F9` | 241 245 249 | Logo sur fond sombre, texte principal |

Ce sont les couleurs du **logo et de la marque**. Celles de l'interface sont dans DESIGN.md : le bleu GAMEPLAY et le bleu clair y sont les mêmes (`accent` du thème bleu, `accent-text`), mais depuis R14 le fond de l'appli est un bleu nuit très légèrement teinté, défini par les tokens `background` et `surface`. Le logo garde toujours ces couleurs, même quand la fiche d'un jeu prend une autre couleur de thème. Pour l'impression, demander la conversion en CMJN à l'imprimeur.

## Typographie
- **Logo** : le nom GAMEPLAY est en **Inter Bold** (en capitales, espacement +10 %). Inter est sous licence SIL Open Font License : elle peut être utilisée dans un logo. Dans les fichiers du logo, les lettres sont déjà dessinées en formes vectorielles, donc le logo ne change pas.
- **Interface** (depuis R14, détail dans DESIGN.md, « Typographie ») : **Archivo** pour les titres et le texte, élargie pour les noms de jeux ; **Geist Mono** seulement pour les nombres. Inter n'est plus utilisée dans l'appli.

## Bien utiliser le logo
- **Fond sombre ou bleu** : version blanche.
- **Fond clair** : version horizontale en couleur, ou version mono.
- **Petites tailles** (32 px et moins) : favicon et symbole « small ».
- **Zone de protection** : garder autour du logo un vide au moins égal à la largeur du triangle de la facette.
- **Tailles minimales** : symbole 16 px, logo horizontal 96 px de large, logo empilé 64 px de large.

## À ne pas faire
- Déformer, étirer ou tourner le logo
- Changer ses couleurs ou utiliser une couleur de thème de jeu pour le logo
- Ajouter une ombre, un contour, un effet néon ou un dégradé
- Le poser sur une image chargée sans fond uni derrière
- Réécrire le nom avec une autre police

## Dans l'appli
- Favicon et icône : copier `icons/favicon.ico`, `icons/favicon.svg` (renommé `icon.svg`) et `icons/app-icon-180.png` (renommé `apple-icon.png`) dans `app/` (ticket T3).
- Barre de navigation : le symbole seul, avec la couleur du token `accent`.
- Future version `.exe` : utiliser `icons/app-icon-256.png` et `app-icon-512.png` pour l'icône Windows.

## Limites
Le logo a été dessiné avec l'aide de l'IA et vérifié à toutes les tailles, mais aucune recherche de marque déposée n'a été faite. Avant de rendre l'appli publique, vérifier que ni le nom « GAMEPLAY » ni le symbole ne sont déjà protégés.
