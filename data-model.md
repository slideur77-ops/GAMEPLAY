# data-model.md — GAMEPLAY

## Tableaux
- Profils (`profiles`) — une fiche par compte, créée automatiquement à l'inscription
- Jeux (`games`) — les jeux de chaque joueur : chacun a son propre catalogue
- Ma bibliothèque (`library_entries`) — un jeu sur une plateforme précise, avec mon avancement (statut, heures, note, avis, favori)

## Colonnes
- Profils : identifiant (le même que celui du compte), pseudo (texte, obligatoire, unique, 3 à 20 caractères), date de création, pseudo Faceit (texte, facultatif, 2 à 32 caractères : lettres, chiffres, `_` et `-` ; ajouté en R10)
- Jeux : identifiant unique, propriétaire (le profil, obligatoire), nom (texte, obligatoire, 100 caractères maximum), genre (valeur de la liste fixe, obligatoire), thème (valeur de la liste des 8 couleurs, `bleu` par défaut), lien de l'image (texte, facultatif, commence par `https://`), identifiant Steam (nombre entier positif, facultatif : sert à afficher la jaquette et la bannière du catalogue Steam), teinte (`theme_hue`, nombre entier de 0 à 359, facultatif : la couleur exacte lue dans l'image ; vide = le thème nommé ; ajoutée en R12), intensité (`theme_intensity`, nombre entier de 25 à 100, facultatif : la part de saturation utilisée avec la teinte, basse pour une image terne ; ajoutée en R16), date de création
- Ma bibliothèque : identifiant unique, propriétaire (le profil, obligatoire), jeu (obligatoire), plateforme (valeur de la liste fixe, obligatoire), statut (valeur de la liste fixe, « À jouer » par défaut), heures (nombre entier, 0 ou plus, 0 par défaut), note (nombre entier de 1 à 10, facultatif), avis (texte de 1000 caractères maximum, facultatif), favori (oui/non, « non » par défaut), date d'ajout, date de modification

## Liens entre tableaux
- Chaque compte a exactement un profil
- Un profil a plusieurs jeux (un-à-plusieurs)
- Un jeu a une ou plusieurs lignes dans Ma bibliothèque, une par plateforme (un-à-plusieurs)
- Si je supprime un jeu, ses lignes de Ma bibliothèque sont supprimées avec lui
- Si je supprime la dernière ligne d'un jeu dans Ma bibliothèque, le jeu est supprimé aussi : pas de jeu sans ligne (déclencheur ajouté en T5)

## Règles métier
- Un joueur ne peut pas avoir deux jeux du même nom (majuscules ignorées) : à l'ajout, on réutilise le jeu existant
- Un jeu ne peut pas être deux fois sur la même plateforme
- Plateformes : PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile
- Genres : FPS, Battle Royale, Bac à sable, Gestion / Sport, Action-Aventure, Culture / Quiz, Autre
- Statuts : À jouer, En cours, Terminé, En rotation, En pause, Abandonné
- Note de 1 à 10 en base, affichée de 0,5 à 5 étoiles (2,5 étoiles = 5)
- Le propriétaire d'une ligne vient toujours du compte connecté, jamais d'un champ du formulaire
- Les valeurs sont vérifiées deux fois : à l'écran et au serveur

## Règles d'accès
La sécurité par ligne (RLS) est activée sur tous les tableaux. En plus, les droits (GRANT) des membres connectés se limitent à ce que l'appli utilise (migration de l'audit de sécurité, 29/11/2026) :
- Profils : chaque joueur voit uniquement son propre profil ; la création est automatique à l'inscription ; seul le pseudo Faceit est modifiable (R10), et seulement sur son propre profil ; pas de suppression depuis l'appli
- Données de Steam et de Faceit : elles ne sont pas enregistrées dans la base. Elles sont lues par le serveur à des adresses fixes et gardées en cache quelques minutes ou quelques heures
- Jeux : chaque joueur voit uniquement ses propres jeux ; un jeu est ajouté avec son nom et son genre (le reste prend sa valeur par défaut) ; il est supprimé par la base quand sa dernière ligne de Ma bibliothèque disparaît ; seuls le thème (droit nécessaire au verrou de l'ajout d'un jeu), la teinte (R12), l'intensité (R16), le lien de l'image et l'identifiant Steam sont modifiables
- Ma bibliothèque : chaque joueur voit, ajoute et supprime uniquement ses propres lignes, et seulement pour un jeu qui lui appartient ; seuls les champs de « Mon avancement » se modifient (favori, statut, heures, note, avis) : le jeu, la plateforme, le propriétaire et les dates ne changent pas
- Les règles RLS de modification et de suppression restent en place pour les profils et les jeux : c'est un double verrou si un droit revient un jour.
- Toute nouvelle colonne modifiable devra aussi être ajoutée aux droits GRANT dans une migration (c'est le cas de l'image du jeu et de l'identifiant Steam).

## Points ouverts / décisions à noter dans AI-LOG.md
- Chacun son catalogue : pas de catalogue partagé. Les règles d'accès sont plus simples, mais le même jeu existe une fois par joueur.
- Pseudo obligatoire et unique, demandé à l'inscription.
- La vérification de l'unicité du pseudo se fait avant de créer le compte, pour ne pas créer de compte sans profil.
- Un jeu supprimé n'est pas archivé : suppression définitive, confirmée par une fenêtre.
- Isolation à tester avec deux comptes : le compte B ne voit ni ne modifie les jeux du compte A.
