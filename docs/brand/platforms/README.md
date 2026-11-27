# Logos des plateformes

Logos en une couleur, utilisés seulement pour indiquer sur quelle plateforme est un jeu.

| Fichier | Plateforme dans l'appli |
|---|---|
| `steam.svg` | PC Steam |
| `epic-games.svg` | PC Epic |
| `playstation.svg` | PS5 |
| `nintendo-switch.svg` | Switch |

- Source : Simple Icons 13.21.0 (simpleicons.org), licence CC0 1.0 pour les fichiers.
- Les logos restent la propriété de leurs marques (Valve, Epic Games, Sony, Nintendo). Ils ne servent pas de logo à GAMEPLAY et ne sont pas modifiés, à part leur couleur.
- Pas de logo Xbox : Microsoft a fait retirer ses logos de Simple Icons. L'appli utilise une icône de manette générique.
- PC (autre) et Mobile : icônes génériques (écran, téléphone), voir DESIGN.md.
- Dans le code : recopier le tracé (`path`) de chaque fichier dans `components/icons.tsx`, couleur prise d'un token (`currentColor`). Aucun paquet npm.
