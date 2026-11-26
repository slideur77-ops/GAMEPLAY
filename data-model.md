# data-model.md — GAMEPLAY

## Tableaux
- Profils (`profiles`) — une fiche par compte, créée automatiquement à l'inscription
- Jeux (`games`) — les jeux de chaque joueur : chacun a son propre catalogue
- Ma bibliothèque (`library_entries`) — un jeu sur une plateforme précise, avec mon avancement (statut, heures, note, avis, favori)

## Colonnes
- Profils : identifiant (le même que celui du compte), pseudo (texte, obligatoire, unique, 3 à 20 caractères), date de création
- Jeux : identifiant unique, propriétaire (le profil, obligatoire), nom (texte, obligatoire, 100 caractères maximum), genre (valeur de la liste fixe, obligatoire), thème (valeur de la liste des 8 couleurs, `bleu` par défaut), lien de l'image (texte, facultatif, commence par `https://`), date de création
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
La sécurité par ligne (RLS) est activée sur tous les tableaux.
- Profils : chaque joueur voit et modifie uniquement son propre profil ; la création est automatique à l'inscription ; pas de suppression depuis l'appli
- Jeux : chaque joueur voit, ajoute, modifie et supprime uniquement ses propres jeux
- Ma bibliothèque : chaque joueur voit, ajoute, modifie et supprime uniquement ses propres lignes, et seulement pour un jeu qui lui appartient

## Points ouverts / décisions à noter dans AI-LOG.md
- Chacun son catalogue : pas de catalogue partagé. Les règles d'accès sont plus simples, mais le même jeu existe une fois par joueur.
- Pseudo obligatoire et unique, demandé à l'inscription.
- La vérification de l'unicité du pseudo se fait avant de créer le compte, pour ne pas créer de compte sans profil.
- Un jeu supprimé n'est pas archivé : suppression définitive, confirmée par une fenêtre.
- Isolation à tester avec deux comptes : le compte B ne voit ni ne modifie les jeux du compte A.
