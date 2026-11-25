# Mini-brief — GAMEPLAY

## Problème
J'ai des jeux sur plusieurs plateformes : Steam, Epic, consoles, téléphone. Avec les promos et les jeux gratuits, j'en ai beaucoup et je ne sais plus ce que j'ai, ni sur quelle plateforme, ni où j'en suis. Du coup, j'oublie des jeux, il m'arrive d'en racheter un que j'avais déjà, et je finis toujours par relancer le même.

## Utilisateurs cibles
Les joueurs comme moi, qui ont des jeux sur plusieurs plateformes. Je joue à CS2, Minecraft, Fortnite, Football Manager 27, GeoGuessr et GTA 6. La plupart de ces jeux n'ont pas de fin : on y revient tout le temps. GTA 6, lui, a une vraie fin.

## Proposition de valeur
GAMEPLAY met tous mes jeux dans une seule liste, peu importe la plateforme. Pour chaque jeu, je vois où je l'ai, où j'en suis, combien d'heures j'y ai joué, ma note et mon avis. Steam ne montre que les jeux Steam, Epic que les jeux Epic : ici, tout est au même endroit. Et comme beaucoup de jeux n'ont pas de fin, il y a un statut « En rotation » pour ceux auxquels je reviens souvent.

## Fonctionnalités du MVP
- Créer un compte, me connecter et me déconnecter
- Ajouter, modifier et supprimer un jeu (nom, plateforme, genre, statut, heures, note, avis, favori), en le tapant à la main
- Choisir un statut : À jouer, En cours, Terminé, En rotation, En pause, Abandonné
- Chercher un jeu par son nom et filtrer ma liste par statut ou par plateforme
- Voir un tableau de bord : nombre de jeux par statut, total d'heures, jeu le plus joué, derniers ajouts

## Hors périmètre
- Pas de prix, d'alertes promo ni d'achat de jeux
- Pas de compte administrateur ni de modération
- Pas d'appli mobile à télécharger : le site s'adapte au téléphone
- Pas pour cette version : amis, messagerie, import automatique depuis Steam ou Epic, suivi automatique du temps de jeu, rangs en jeu

## Contraintes
- Je travaille seul et je débute, sur Windows et sur Mac.
- Stack du cours : Next.js avec TypeScript, Tailwind, Supabase (base de données et comptes), GitHub et Vercel.
- Je travaille avec un coding agent : il propose, je relis, puis je valide.
- Je dois couvrir tout le socle du module : comptes, base de données avec au moins deux tables liées, ajout / modification / suppression, recherche et filtres, tableau de bord, affichage mobile, Design System, Git et mise en ligne.
- Une plateforme par jeu, choisie dans une liste : PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile.
- Aucun mot de passe ni aucune clé secrète dans le code ou sur GitHub.

## Critère de réussite
L'appli est en ligne sur Vercel, j'y ai mis mes vrais jeux, et je retrouve en moins de 10 secondes ce que j'ai sur chaque plateforme et où j'en suis.
