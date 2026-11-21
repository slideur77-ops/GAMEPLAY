# Brief : GAMEPLAY

## Le projet
GAMEPLAY, c'est mon projet fil rouge sur le sujet GameBacklog : une appli web pour ranger tous mes jeux au même endroit.

## Pour qui
Pour les joueurs comme moi qui ont des jeux un peu partout : Steam, Epic, PS5, Xbox, Switch, mobile. On en achète en promo, on en récupère des gratuits, et au bout d'un moment on ne sait plus trop ce qu'on a.

Moi par exemple, je joue à CS2, Minecraft, Fortnite, Football Manager 27, GeoGuessr et GTA 6. La plupart de ces jeux ne se terminent jamais vraiment, on y revient tout le temps. GTA 6, lui, a une vraie fin.

## Le problème
Quand on joue sur plusieurs plateformes, notre bibliothèque est éparpillée entre plein de launchers et de consoles. On oublie certains jeux, ou sur quelle plateforme on les a pris, et on perd le fil de là où on en est. Du coup, il y a des jeux qu'on ne lance jamais, et il arrive même qu'on en rachète un qu'on avait déjà.

## Ce que l'appli apporte
GAMEPLAY regroupe tous mes jeux dans une seule liste, peu importe la plateforme. Pour chaque jeu, je vois où je l'ai, où j'en suis, combien d'heures j'y ai passé, la note que je lui donne et ce que j'en pense.

Steam ne montre que les jeux Steam et le PlayStation Store que les jeux PlayStation, alors que GAMEPLAY les met tous dans la même liste. Comme beaucoup de jeux n'ont pas de fin, j'ai aussi prévu un statut « En rotation » pour ceux auxquels je reviens régulièrement.

## Ce que je veux dans la première version (MVP)
1. Créer un compte, me connecter et me déconnecter.
2. Ajouter, modifier et supprimer un jeu. Pour chaque jeu : le nom, la plateforme, le genre, le statut, les heures jouées, une note, un avis et un favori. Je remplis tout à la main.
3. Choisir un statut parmi : À jouer, En cours, Terminé, En rotation, En pause, Abandonné.
4. Chercher un jeu par son nom et filtrer ma liste par statut ou par plateforme.
5. Avoir un tableau de bord avec le nombre de jeux par statut, mon total d'heures, mon jeu le plus joué et mes derniers ajouts.

Pour rester simple, chaque jeu a une seule plateforme, que je choisis dans une liste (PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile). Pareil pour le genre : FPS, Battle Royale, Bac à sable, Gestion / Sport, Action-Aventure, Culture / Quiz, etc.

## Si j'ai le temps après
- Afficher mes favoris et la répartition par plateforme sur le tableau de bord, et pouvoir filtrer par genre ou par favoris.
- Un bouton « À quoi je joue ce soir ? » qui tire au hasard un jeu « À jouer ».
- Chercher un jeu dans la base RAWG pour remplir la jaquette et le genre automatiquement. C'est un bonus, je ne le fais que si tout le reste marche.

Les idées que je garde pour plus tard (pas dans cette version) : les amis et les profils publics, une messagerie, l'import automatique depuis Steam, Epic ou PlayStation, le suivi automatique du temps de jeu et les rangs en jeu.

## Ce que l'appli ne fera pas
- Pas de prix, d'alertes promo ou d'achat de jeux.
- Pas de compte administrateur ni de modération.
- Pas d'appli mobile à télécharger : le site s'adapte au téléphone, ça suffit.

## Mes contraintes
- Je travaille seul et je débute. Je code sur Windows et sur Mac.
- J'utilise Next.js avec TypeScript, Tailwind, Supabase pour la base de données et les comptes, GitHub pour le code et Vercel pour la mise en ligne.
- Je développe avec Claude Code : il propose le code et je le relis avant de le valider.
- Je dois couvrir tout le socle du module : comptes, base de données avec au moins deux tables liées, ajout / modification / suppression, recherche et filtres, tableau de bord, affichage mobile, Design System, Git et mise en ligne.
- Aucun mot de passe ni aucune clé secrète dans le code ou sur GitHub.

## Comment je saurai que c'est réussi
C'est réussi si l'appli est en ligne sur Vercel, que j'y ai ajouté mes vrais jeux (CS2, Minecraft, Fortnite, FM27, GTA 6, GeoGuessr) et que je retrouve en moins de 10 secondes ce que j'ai sur chaque plateforme et où j'en suis.
