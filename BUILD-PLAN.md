# BUILD-PLAN.md — GAMEPLAY

## Tickets ordonnés
- [x] T1 — Brancher Supabase et créer les tableaux (profils, jeux, ma bibliothèque) avec la sécurité par ligne — terminé quand les 3 tableaux sont visibles dans Supabase, que la sécurité est activée partout, et que `.env.local` n'apparaît pas dans `git status`
- [x] T2 — Inscription (avec pseudo), connexion, déconnexion, profil automatique, pages réservées aux membres — terminé quand un nouveau compte crée son profil, qu'un pseudo déjà pris est refusé, et que /dashboard et /library renvoient vers /login si je suis déconnecté
- [x] T3 — Navigation et page d'accueil (barre en bas sur mobile, barre à gauche sur desktop, page / refaite, logo, favicon et icône de docs/brand) — terminé quand je passe d'une page à l'autre sur mobile et sur desktop, et que la page d'accueil suit DESIGN.md
- [x] T4 — Ajouter et lister mes jeux (US-02, la liste de /library vient de Supabase) — terminé quand un jeu ajouté apparaît dans /library et dans Supabase, avec les états chargement, vide, erreur et succès
- [x] T5 — Modifier et supprimer un jeu (US-03, US-04, fiche /library/[id], étoiles, favori) — terminé quand les modifications sont gardées après rechargement et que la suppression demande une confirmation
- [x] R1 — Refonte : couleurs, polices et composants de base (taches/02-refonte-r1-base.md) — terminé quand toutes les pages existantes sont sur fond noir, en Geist, avec les nouveaux boutons et champs, que les 7 logos de plateformes s'affichent, et qu'ajouter, modifier et supprimer marchent toujours
- [x] R2 — Refonte : navigation et pages publiques (taches/03-refonte-r2-navigation.md) — terminé quand la barre d'icônes (desktop) et la barre du bas (mobile) marchent, et que l'accueil, la connexion et l'inscription ressemblent aux maquettes de docs/screens/
- [x] R3 — Refonte : bibliothèque, fiche, ajout et états (taches/04-refonte-r3-pages.md) — terminé quand la bibliothèque est en jaquettes, que la fiche, l'ajout, la suppression et les états vide, chargement et erreur ressemblent aux maquettes, sans bloc d'un autre ticket
- [x] T6 — Un jeu sur plusieurs plateformes (lien entre les jeux et ma bibliothèque) — terminé quand ajouter Minecraft sur Switch réutilise mon Minecraft existant et que la même plateforme en double est refusée
- [x] T7 — Recherche par nom et filtres par statut et plateforme (US-05, US-06) — terminé quand les critères sont dans l'adresse de la page, restent après rechargement, et que « Aucun jeu pour ce filtre » s'affiche si rien ne correspond
- [x] T8 — Tableau de bord (US-07) — terminé quand les compteurs par statut, le total d'heures, le jeu le plus joué et les derniers jeux correspondent aux données de Supabase, et sont à zéro pour un second compte

Ensuite (Should, une fois le MVP fini) : couleur de thème par jeu, image du jeu par lien, favoris et répartition par plateforme sur le tableau de bord.

## Comment je vérifie chaque ticket
- Dans le navigateur : la fonctionnalité marche, sur mobile (375 px) et sur desktop
- Dans Supabase (Table Editor) : les données sont bien rangées, rien de manquant ni d'inventé
- Avec un second compte : je ne vois jamais les jeux de l'autre
- `npm run lint` puis `npm run build` passent sans erreur
- `git status` et `git diff` : seulement les fichiers prévus, aucun `.env.local`

## Mon modèle de message de sauvegarde (commit)
`feat: T4 ajouter et lister mes jeux` (type `feat`, `fix` ou `docs`, puis le numéro du ticket et ce qu'il fait)

## Ma définition de « terminé » commune à tous les tickets
- Le critère « terminé quand » du ticket est vérifié dans le navigateur
- Les critères d'acceptation de PROJECT.md concernés sont vérifiés
- Lint et build passent
- Aucune clé secrète dans le code ni sur GitHub
- Un commit par ticket, sur sa propre branche, fusionné dans `main`
- Une entrée dans AI-LOG.md, et le ticket coché dans ce fichier

## Avant la livraison (séances 5 et 6)
- [x] Tests dans le navigateur de T6, T7, T8 et "une carte par jeu" (liste dans taches/05-tests-t6-t8.md)
- [x] Audit de sécurité complet. Rappel : télécharger et utiliser l'outil d'audit de sécurité de Cloudflare.
- [x] Isolation des données testée avec deux comptes sur toutes les pages
- [x] Aucune clé secrète dans le code ni dans l'historique Git
- [x] Variables d'environnement ajoutées dans Vercel, déploiement testé sur l'URL publique
- [x] README.md complété : installation, lancement, lien de l'appli en ligne
- [x] Réactiver « Confirm email » dans Supabase (Authentication → Sign In / Providers), désactivé pendant le développement en T2
- [x] AI-LOG.md à jour

## Après le MVP
- [x] R4 — Vraies images des jeux (taches/06-images-des-jeux.md) — terminé quand « Trouver l'image » propose la jaquette Steam, qu'un lien collé marche, que l'image s'affiche sur la jaquette, la fiche et le tableau de bord, et que l'accueil montre de vraies jaquettes
- [x] R5 — Retouches des écrans, couleurs 60-30-10 et animations (taches/07-retouches-ecrans.md) — terminé quand chaque retour est corrigé, sans trou à 1280, 1440 et 1920 px, et que le test du plissement des yeux réussit
- Should de PROJECT.md : couleur de thème par jeu, image du jeu par lien
- Amis et suggestions de jeux : voir « Après le MVP : idées à garder » dans PROJECT.md
- [x] R6 — Thème tiré de l'image, pleine largeur et menus faits maison (taches/08-theme-et-pleine-largeur.md) — terminé quand la fiche de CS2 est orange et celle de Red Dead Redemption 2 rouge sans réglage, qu'il n'y a plus de `<select>` ni de bande vide à 1920 px, et que les miniatures montrent toute la jaquette
- La v2 `.exe` : voir « Après le cours » dans PROJECT.md

## Ajouts de décembre (après la fusion de R4, R5 et R6 dans main)
- [x] R7 — Fondu des bords des images et recherche de la bibliothèque (taches/09-fondu-des-images.md) — terminé quand on ne voit plus le rectangle de la bannière sur la fiche et le tableau de bord, et que « Filtrer par nom… » n'est plus coupé
- [x] R8 — Page Découvrir et recherche dans le catalogue Steam (taches/10-decouvrir.md) — terminé quand Découvrir montre Nouveautés, Populaires, À venir et « Tu y as peut-être joué ? », que la recherche trouve CS2 et que « Ajouter » pré-remplit l'ajout
- [x] R9 — Page d'un jeu du catalogue et avis Steam (taches/11-page-catalogue-et-avis.md) — terminé quand la page de CS2 dans le catalogue et ma fiche CS2 affichent la note Steam et 3 avis en français, sans aucun prix
- [x] R10 — Stats Faceit sur CS2 (taches/12-stats-faceit.md) — terminé quand je relie mon pseudo Faceit et que la fiche CS2 affiche mon niveau, mon ELO, mon K/D et mes 5 derniers matchs, avec la clé Faceit seulement côté serveur
- [x] R11 — Page du catalogue comme la fiche, avis en étoiles et fondu du bas (taches/13-catalogue-avis-etoiles.md) — terminé quand la page de Dota 2 est construite comme une fiche, sans grand vide, avec une bannière nette, la note Steam en étoiles et la courbe des 12 mois, et qu'on ne voit plus de ligne entre le bandeau et les cartes
- [x] R12 — Teinte exacte des fiches (taches/14-teinte-exacte.md) — terminé quand chaque fiche prend la teinte exacte de son image, avec des contrastes vérifiés sur les 360 teintes, et que je peux l'ajuster avec un curseur
- [x] R13 — Arrondis concentriques (taches/15-arrondis-concentriques.md) — terminé quand le tableau d'audit est validé et que tous les couples parent / enfant arrondis suivent rayon extérieur = rayon intérieur + écart
- [x] R14 — Refonte « Le Classeur » (brief en conversation : critique, 3 directions, choix C) — terminé quand la direction choisie est appliquée à tous les écrans, DESIGN.md à jour avec les contrastes AA vérifiés, relecture Impeccable faite et captures avant / après à 375 et 1440 px
- [x] R15 — Corrections de fonctionnement de la critique (taches/16-corrections-critique.md) — terminé quand le favori ne peut plus être perdu sans message, qu'il n'y a plus qu'une recherche par portée, que le mot de passe peut être affiché, et que les constats F8, F23, F25, F28, F31, F36, F38, F41, F42, F45 et F52 sont corrigés
- [x] R16 — Bandeaux façon Steam, couleur douce, Découvrir compact (taches/17-bandeaux-et-couleur-douce.md) — terminé quand le style de bandeau choisi sur maquettes est appliqué (image nette, logo officiel), que PUBG prend une couleur brune douce, que Découvrir n'a plus de grand bandeau, et que « Récemment modifiés » n'a plus de lignes étirées
- [ ] R17 — En-tête façon page Steam et tableau de bord (taches/18-entete-steam-et-tableau-de-bord.md) — terminé quand la fiche, la page du catalogue et le tableau de bord montrent la vignette du magasin Steam nette (choisie sur maquettes), sans aucune bande vide à 1920 × 1080, et que le tableau de bord suit la nouvelle disposition sans grand vide
