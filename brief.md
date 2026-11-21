# Brief — GAMEPLAY

## Nom provisoire
GAMEPLAY (sujet fil rouge : GameBacklog)

## Utilisateurs cibles
Joueurs multi-plateformes (PC Steam / Epic, PS5, Xbox, Switch, mobile) qui accumulent les jeux — achetés, récupérés en promo ou gratuits — et ne savent plus ce qu'ils possèdent ni où ils en sont.
Profil type : joue à des jeux « sans fin » (CS2, Fortnite, Minecraft, GeoGuessr, Football Manager) et à des jeux avec une histoire (GTA 6).

## Problème à résoudre
Les joueurs multi-plateformes ne savent plus quels jeux ils possèdent, sur quelle plateforme, ni où ils en sont sur chacun, parce que leur bibliothèque est éparpillée entre plusieurs launchers et consoles. Résultat : ils oublient des jeux, en rachètent ou n'y jouent jamais.

## Proposition de valeur
Pour les joueurs qui ont des jeux sur plusieurs plateformes, GAMEPLAY est une bibliothèque personnelle qui réunit tous leurs jeux au même endroit, avec la plateforme, le statut, les heures jouées, une note et un avis. Contrairement aux launchers (Steam, Epic, PlayStation…) qui ne montrent que leurs propres jeux, GAMEPLAY regroupe tout et gère aussi les jeux qui ne se « terminent » jamais grâce au statut « En rotation ».

## Fonctionnalités du MVP
1. Créer un compte, se connecter, se déconnecter
2. Ajouter, modifier et supprimer un jeu (nom, plateforme, genre, statut, heures jouées, note, avis, favori), en saisie manuelle
3. Statuts : À jouer · En cours · Terminé · En rotation · En pause · Abandonné
4. Rechercher un jeu par nom et filtrer par statut et par plateforme
5. Dashboard : nombre de jeux par statut, total d'heures et jeu le plus joué, derniers jeux ajoutés ou modifiés

Choix de données : une seule plateforme par jeu (liste fixe : PC Steam, PC Epic, PS5, Xbox, Switch, Mobile), genre en liste fixe (FPS, Battle Royale, Bac à sable, Gestion / Sport, Action-Aventure, Culture / Quiz…).

## Pistes pour après le MVP
- Should : favoris sur le dashboard, répartition par plateforme, filtres par genre et par favoris
- Could : suggestion « À quoi jouer ? » (jeu « À jouer » tiré au hasard) ; recherche de jeux via l'API RAWG (jaquette et genre remplis automatiquement) — bonus, seulement une fois le MVP fonctionnel
- Won't have (this time) : amis et profils publics, messagerie, import automatique Steam / Epic / PlayStation, suivi automatique du temps de jeu, rangs et classements en jeu

## Hors périmètre (ne pas faire)
- Pas de prix, d'alertes promo ni d'achat de jeux
- Pas de compte administrateur ni de modération
- Pas d'application mobile native (site responsive uniquement)

## Contraintes
- Projet individuel, débutant, sur Windows
- Stack : Next.js (App Router, TypeScript), Tailwind, Supabase (BDD + Auth), GitHub, Vercel
- Développé avec Claude Code, en mode « l'IA propose, je valide »
- Socle obligatoire du module : auth, BDD, au moins 2 entités reliées, CRUD, recherche / filtrage, dashboard, responsive, Design System, Git, déploiement
- Aucun secret (clé API, mot de passe) dans le code ni sur GitHub

## Critère de réussite
J'ai ajouté mes vrais jeux (CS2, Minecraft, Fortnite, FM27, GTA 6, GeoGuessr), je retrouve en moins de 10 secondes ce que j'ai sur chaque plateforme et où j'en suis, et l'application est en ligne sur Vercel.
