# Tâche agent — R13 : arrondis concentriques

## Objectif
Auditer et corriger les `border-radius` imbriqués selon la règle des arrondis concentriques :

**rayon extérieur = rayon intérieur + espace entre les deux bords**

Quand un élément arrondi (bouton, image, champ, pastille, sous-carte…) est posé dans un conteneur arrondi (carte, fenêtre, panneau, barre d'outils…), leurs coins doivent suivre la même courbe. Si l'enfant a le même rayon que le parent, ou un rayon pris au hasard, ses coins paraissent trop ronds ou mal alignés : c'est ce qui donne l'impression que l'interface n'est « pas finie ».

## Contexte : fichiers à lire
- AGENTS.md
- DESIGN.md : « Tokens » (« Rayons », dont « Arrondis concentriques (R13) », et « Espacements »)
- `app/globals.css` (tokens de rayon et d'espacement), `components/ui/`, et tous les composants qui contiennent des cartes, fenêtres, menus, barres d'outils, pastilles ou images

## Étapes
1. Repère comment le projet gère les styles (Tailwind, tokens de `app/globals.css`) et où sont définis les rayons et les espacements.
2. Cherche tous les couples parent / enfant arrondis où l'enfant est proche d'un bord du parent : cartes, ConfirmDialog et Modal, menus (SelectMenu, PlatformMenu, AccountMenu), barres d'action, tuiles et pastilles dans une carte, champs avec icône, compteur d'heures, avatar dans un cadre, image dans une carte, bloc de chiffres sur image, etc. Pour chaque couple, note :
   - le rayon du parent ;
   - l'écart réel entre le bord du parent et celui de l'enfant (padding, plus border-width s'il y en a, plus gap ou margin si l'enfant est en coin) ;
   - le rayon de l'enfant ;
   - le rayon attendu.
3. **Montre-moi d'abord ce tableau d'audit** (fichier, composant, valeurs actuelles, valeur corrigée) **avant de modifier quoi que ce soit**, et attends ma validation. C'est un arrêt obligatoire, même si les autres tickets sont enchaînés.
4. Après ma validation, corrige en partant du rayon intérieur (le plus petit, souvent celui des boutons et des champs) et calcule le rayon du conteneur, pas l'inverse. De façon systémique :
   - variables du type `--radius-inner` et `--pad`, avec `border-radius: calc(var(--radius-inner) + var(--pad))` sur le conteneur ;
   - en Tailwind : utilités ou extension du thème dans `app/globals.css`, cohérentes avec l'échelle existante (`sm`, `md`, `lg`) ;
   - ajoute ou ajuste des tokens au lieu d'écrire des valeurs en dur.
5. Cas particuliers :
   - si le rayon intérieur calculé (rayon extérieur moins l'écart) est négatif ou nul, mets l'enfant à 0 ou réduis l'écart, et signale-le ;
   - si l'enfant ne touche qu'un ou deux coins du parent (une image en haut d'une carte, par exemple), n'ajuste que ces coins ;
   - les pastilles rondes (`rounded-full`) et les cercles ne sont pas concernés ;
   - si l'écart change selon le point de rupture, adapte le rayon pour chaque point de rupture.
6. Ne touche à rien d'autre : couleurs, tailles et mise en page restent tels quels.
7. Pour finir, résume les modifications fichier par fichier, avec des captures avant / après des composants modifiés (dans `../gameplay-captures/r13/`).

## Étapes Git
- Créer la branche `style/r13-arrondis` depuis la branche de R12
- `npm run lint` puis `npm run build`
- Entrée AI-LOG.md, case R13 cochée, commit `style: R13 arrondis concentriques`

## Critères de fin
- Lint et build passent
- Tableau d'audit validé par moi avant toute modification
- Tous les couples du tableau suivent rayon extérieur = rayon intérieur + écart, calculés avec des variables ou des tokens
- Aucune couleur, taille ou mise en page modifiée ; aucune nouvelle dépendance

## Interdits
- Aucune nouvelle dépendance
- Aucune modification avant la validation du tableau d'audit
- Pas de modification de PROJECT.md, DESIGN.md ou AGENTS.md
- Pas de `git push` ni de commande Git destructrice
