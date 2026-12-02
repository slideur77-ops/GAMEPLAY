# AI-LOG — GAMEPLAY

Ce fichier garde une trace des décisions prises avec l'IA : une entrée par tâche, écrite juste après la vérification et avant le commit. Le plus important est la décision : ce que j'ai gardé, changé ou refusé, et pourquoi.

Chaque entrée est datée du cours Projet NoCode & IA auquel elle se rattache.

## 2026-09-28 — Choix du sujet et mini-brief (séance 1)
- **Outil** : Claude, en conversation, avec le prompt d'interview du cours (« pose-moi les questions une par une »)
- **Prompt** : je lui ai donné les supports du cours et je lui ai demandé de m'interviewer pour construire le brief
- **Résultat** :
  - brief.md
- **Vérification** :
  - Relu le brief champ par champ
  - Vérifié que les fonctionnalités couvrent le socle obligatoire du module
- **Décision** : accepté après mes choix. J'ai pris le sujet GameBacklog et je l'ai appelé GAMEPLAY. J'ai ajouté le statut « En rotation », parce que la plupart de mes jeux n'ont pas de fin. Une seule plateforme par jeu, pour rester simple. Je voulais la recherche automatique de jeux (API RAWG), mais je l'ai mise en bonus, parce que le cours interdit les API externes dans le Must. J'ai ensuite fait reformuler le brief avec des mots plus simples, sans changer le contenu.

## 2026-09-30 — PROJECT.md (séance 2)
- **Outil** : Claude, en conversation, avec le prompt de départ de l'atelier (rôle de product owner, questions une par une)
- **Prompt** : produire PROJECT.md à partir du brief : problème, persona, MoSCoW, hors périmètre, entités, user stories et critères Étant donné / Quand / Alors
- **Résultat** :
  - PROJECT.md
- **Vérification** :
  - Chaque story Must a au moins un critère d'acceptation avec un cas d'erreur
  - Aucun bonus (API externe, IA, automatisation) dans le Must
  - Le tableau de couverture du socle est complet
- **Décision** : modifié. Le persona, c'est moi (Matteo, 22 ans, environ 15 h de jeu par semaine sur Steam et Epic). Je n'avais pas compris le modèle de données au début : je l'ai fait réexpliquer avec un exemple, puis j'ai validé deux tables (`games` et `library_entries`, reliées à `profiles`). J'ai changé la note sur 10 en étoiles, puis j'ai ajouté les demi-étoiles. Elles sont stockées en entier de 1 à 10 pour éviter les nombres à virgule.

## 2026-09-30 — DESIGN.md (séance 2)
- **Outil** : Claude, en conversation, à partir d'une image d'inspiration (tableau de bord de jeu sombre)
- **Prompt** : écrire le Design System à partir de l'image : couleurs, police, espacements, rayons, composants, états vide / chargement / erreur, contraste WCAG AA
- **Résultat** :
  - DESIGN.md
  - PROJECT.md (thème par jeu ajouté en Should)
- **Vérification** :
  - Contraste calculé pour chaque paire texte / fond : tout passe le WCAG AA (au moins 4,8:1 pour le texte des boutons)
- **Décision** : modifié. J'ai pris le bleu comme couleur principale au lieu du rouge de l'image, donc le fond est bleu nuit au lieu de bordeaux. J'ai ajouté une couleur par jeu (8 couleurs au choix), que la fiche du jeu reprend. L'image du jeu dans le bandeau reste en bonus, avec RAWG. La colonne d'amis, le panier et les téléchargements de l'image sont hors périmètre.

## 2026-09-30 — AGENTS.md et CLAUDE.md (séance 2)
- **Outil** : Claude, en conversation (quatre questions, puis rédaction)
- **Prompt** : définir les règles de travail du coding agent : langue, niveau de délégation, Git, interdits
- **Résultat** :
  - AGENTS.md
  - CLAUDE.md (une seule ligne : `@AGENTS.md`)
- **Vérification** :
  - Stack, commandes, conventions, interdits et workflow présents
  - Aucun secret dans les fichiers
- **Décision** : accepté avec mes ajouts. Code en anglais, interface en français. Niveau 2 du cours : l'agent propose un plan et attend mon accord. Une branche par story ; le push et la fusion, c'est moi. J'ai demandé que le projet reste modulable : je peux changer le design ou ajouter une fonctionnalité, à condition de mettre d'abord le fichier `.md` à jour. Un push de documentation a été bloqué par ma propre règle : j'ai ajouté une exception pour la documentation uniquement, jamais pour le code.

## 2026-09-30 — User flow, wireframes et maquettes (séance 2)
- **Outil** : Claude, outil de maquettes Design (pages cliquables)
- **Prompt** : wireframes des écrans clés avec les états vide, chargement et erreur, puis user flow en Mermaid
- **Résultat** :
  - PROJECT.md (user flow Mermaid avec les branches)
  - docs/screens/ (wireframes en gris et maquettes en couleur)
  - DESIGN.md (section « Écrans de référence »)
- **Vérification** :
  - Tous les écrans de l'arborescence et tous les états du cours sont là
  - Le parcours est cliquable de bout en bout
  - Captures ouvertes une par une
- **Décision** : première version refusée, je la trouvais surchargée et mal agencée. La deuxième est minimaliste : une action principale par écran, les filtres dans un panneau, des listes simples, et deux écrans desktop en plus. J'ai gardé une version en gris pour la consigne « basse fidélité ». En plaçant mes jeux, on a vu que Minecraft n'entrait dans aucune plateforme : j'ai ajouté « PC (autre) » dans PROJECT.md, DESIGN.md et brief.md.

## 2026-11-26 — Page statique « Ma bibliothèque » (séance 3)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser tache.md : page /library avec 6 jeux fictifs, tokens de DESIGN.md, GameCard réutilisable
- **Résultat** :
  - app/globals.css, app/layout.tsx
  - lib/constants.ts, lib/types.ts, lib/games.ts
  - components/GameCard.tsx, app/library/page.tsx
  - DESIGN.md (largeur maximale du contenu, 4 colonnes en grand écran)
  - AGENTS.md (bloc ajouté par next dev)
- **Vérification** :
  - npm run lint et npm run build passent
  - 6 jeux affichés, état vide testé, aucune couleur en dur ni `any`
  - Affichage vérifié à 375 px et sur desktop
- **Décision** : Accepté. L'agent a vu que les maquettes avaient une couleur par jeu alors que la tâche demandait du bleu : j'ai choisi de rester sur la tâche et de faire le thème par jeu plus tard. 5 étoiles avec demi-étoiles au lieu du « ★ 4,5 » des maquettes. Liste compacte sur mobile, cartes sur desktop. next dev a ajouté un bloc dans AGENTS.md : je l'ai gardé dans un commit séparé, car il revient à chaque lancement et demande de lire la doc de Next.js 16. Corrigé après vérification visuelle : marges et largeur maximale oubliées sur desktop. DESIGN.md mis à jour : contenu limité à 1120 px, 4 colonnes à partir de 1280 px.

## 2026-11-26 — Image du jeu par lien (séance 3)
- **Outil** : Claude, en conversation
- **Prompt** : comparer la page /library avec mon image d'inspiration et voir comment s'en rapprocher sans casser la méthode du cours
- **Résultat** :
  - PROJECT.md (Should, entité `library_entries`, décisions)
- **Vérification** :
  - Le Must ne change pas, et aucune API externe n'est ajoutée avant le bonus
- **Décision** : ajouté en Should. Ce qui rend mon inspiration belle, ce sont surtout les images des jeux. RAWG (images automatiques) reste un bonus, mais je peux coller moi-même le lien d'une image pour chaque jeu, sans API. Le lien est gardé sur ma ligne de bibliothèque, pas dans le catalogue partagé, pour que personne ne change l'image d'un autre. Il doit commencer par `https://` ; sans image, la carte garde le dégradé. Je le ferai après le CRUD, avec la couleur par jeu.

## 2026-11-25 — Fiche des données et plan de construction (séance 4)
- **Outil** : Claude, en conversation, à partir des supports de la séance 4
- **Prompt** : préparer data-model.md et BUILD-PLAN.md à partir de PROJECT.md, au format des générateurs du cours
- **Résultat** :
  - data-model.md
  - BUILD-PLAN.md (8 tickets dans l'ordre du cours)
  - PROJECT.md (entités, critères US-01 et US-02, décisions)
  - AGENTS.md (lire data-model.md avant un ticket sur les données, suivre BUILD-PLAN.md)
- **Vérification** :
  - Chaque tableau a un identifiant unique, des colonnes claires et une règle d'accès par opération
  - Un tableau Profils lié aux comptes, créé automatiquement à l'inscription
  - Les tickets suivent l'ordre données → comptes → CRUD → lien entre entités → recherche → tableau de bord, chacun avec un « terminé quand »
- **Décision** : modifié par mes choix. Chacun son catalogue : pas de catalogue de jeux partagé, chaque joueur a ses propres jeux. Les règles de sécurité sont plus simples (chacun ne touche qu'à ses données), mais le même jeu existe une fois par joueur. Du coup, le lien de l'image est rangé sur le jeu (`games`) et non plus sur la ligne de bibliothèque comme prévu dans l'entrée précédente. Pseudo obligatoire et unique, demandé à l'inscription. Projet Supabase créé avec l'API activée, l'accès automatique aux nouvelles tables et la RLS activée automatiquement sur chaque nouvelle table. Je n'ai pas relié Supabase au dépôt GitHub : le cours ne le demande pas et les migrations sont exécutées à la main dans le SQL Editor.

## 2026-11-25 — T1 : brancher Supabase et créer les tableaux (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser le ticket T1 de BUILD-PLAN.md après lecture de data-model.md : clients Supabase, .env.example, migration SQL avec RLS
- **Résultat** :
  - package.json, package-lock.json (@supabase/supabase-js 2.119.2, @supabase/ssr 0.12.7)
  - .gitignore (`!.env.example`), .env.example
  - lib/supabase/client.ts, lib/supabase/server.ts
  - supabase/migrations/20261125011359_create_tables.sql
  - BUILD-PLAN.md (T1 coché)
- **Vérification** :
  - Script entier relu en conversation avant de l'exécuter dans Supabase
  - Migration exécutée dans le SQL Editor : 3 tableaux, RLS activée partout, 10 règles d'accès
  - Test de connexion avec la clé publique : un visiteur non connecté est refusé sur les 3 tableaux (permission denied)
  - `.env.local` ignoré par Git, aucune clé dans le code
  - npm run lint et npm run build passent
- **Décision** : accepté. Chacun son catalogue, comme dans data-model.md. Pseudo unique en ignorant les majuscules. Listes fixes en texte avec une règle de vérification plutôt qu'un type enum, plus simple à modifier. Le propriétaire vient toujours du compte connecté (`auth.uid()`), jamais du formulaire. En relisant la migration, une autre session de Claude Code (dans VS Code) a proposé d'ajouter un `revoke` pour les visiteurs non connectés (anon) : je l'ai accepté, c'est un deuxième verrou en plus de la RLS. L'agent a d'abord installé Supabase au mauvais endroit (dans le dossier de Next, parce que son terminal était resté dans la doc) : réparé avec `npm ci`, puis réinstallé à la racine du projet. La création automatique du profil et le proxy viendront en T2.

## 2026-11-25 — Rangement, vision v2 et inspirations (séance 4)
- **Outil** : Claude, en conversation
- **Prompt** : remettre le projet au propre après le cours, garder mes inspirations pour le design, et noter mon idée d'application `.exe`
- **Résultat** :
  - docs/brief.md (déplacé), taches/01-page-bibliotheque.md (déplacé)
  - DESIGN.md (section « Inspirations »)
  - PROJECT.md (section « Après le cours : la v2 en application `.exe` »)
  - BUILD-PLAN.md (« Avant la livraison » avec le rappel d'audit de sécurité, et « Après le MVP »)
  - README.md, AGENTS.md (liens mis à jour)
- **Vérification** :
  - À la racine, il ne reste que les fichiers demandés par le cours
  - Le MVP et les tickets T2 à T8 ne changent pas
- **Décision** : je voulais faire directement une application `.exe` qui détecte mes jeux toute seule. Le cours note une application web en ligne, donc je garde l'ordre : d'abord la v1 web (tickets T2 à T8, puis mise en ligne), ensuite la v2 `.exe` qui emballe la même appli. La détection automatique des jeux installés n'est possible que dans un `.exe`. Pour les images façon Red Dead Redemption 2, piste SteamGridDB. Mes inspirations et ressources sont dans DESIGN.md. À éviter : manettes, pixel art, néon.

## 2026-11-25 — Logo et charte graphique (séance 4)
- **Outil** : Claude, en conversation, avec un skill de création de logo
- **Prompt** : créer un logo symbole et une charte graphique complète ; mots de la marque : premium, joueur, rapide ; à éviter : manettes, pixel art, néon
- **Résultat** :
  - docs/brand/ (logos SVG et PNG, icônes, favicon, planche charte-graphique.png, CHARTE.md)
  - DESIGN.md (section « Logo et charte graphique »), README.md, BUILD-PLAN.md (T3 utilise le logo)
- **Vérification** :
  - Chaque version affichée et regardée de 512 px à 16 px, sur fond clair, sombre et bleu
  - Les couleurs du logo sont celles des tokens de DESIGN.md
  - Aucun texte ni image intégrée dans les SVG
- **Décision** : trois pistes proposées (A Progression, B Pile, C Cristal). J'ai choisi la C, le cristal de sauvegarde avec une flèche dans la facette : c'est la plus nette en petit et la plus « jeu » sans cliché. Le nom est en Inter Bold, la police de l'appli. Une version petite taille avec une facette plus ouverte sert sous 32 px. Recherche de marque déposée encore à faire avant de rendre l'appli publique.

## 2026-11-25 — T2 : comptes, profil automatique et pages réservées (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser le ticket T2 de BUILD-PLAN.md après lecture de PROJECT.md (US-01, sécurité), data-model.md, DESIGN.md et de la maquette 02-connexion ; proxy de Next 16 et vérification serveur avec getUser()
- **Résultat** :
  - supabase/migrations/20261125210555_auth_profiles.sql (fonction « pseudo libre ? », déclencheur qui crée le profil)
  - proxy.ts, lib/supabase/proxy.ts, lib/auth.ts, lib/actions/auth.ts, lib/validation.ts, lib/types.ts, lib/constants.ts
  - components/ui/Button.tsx, components/ui/Input.tsx, components/LoginForm.tsx, components/SignUpForm.tsx
  - app/(auth)/ (/login, /signup), app/dashboard/, app/library/ (page protégée et écrans de chargement), app/globals.css (token max-w-form)
  - BUILD-PLAN.md (T2 coché)
- **Vérification** :
  - npm run lint et npm run build passent, aussi après la correction de l'alerte Date.now()
  - Déconnecté : /dashboard, /library et /library/123 renvoient vers /login
  - Inscription : j'arrive sur /dashboard avec « Bonjour, mateo », et le profil apparaît dans profiles
  - Pseudo « mateo » et « MATEO » refusés avec « Ce pseudo est déjà pris »
  - Mauvais mot de passe : « Email ou mot de passe incorrect » ; déconnexion : retour à l'accueil
  - Second compte « matteooo » créé avec son profil
  - Test direct du déclencheur (inscription envoyée à Supabase sans passer par la vérification du formulaire, pseudo « MATEO ») : Supabase répond « Database error saving new user » (erreur 500, sans code), l'appli affiche « Ce pseudo est déjà pris », et aucun compte n'est créé
- **Décision** : accepté. Deux contrôles : le proxy fait un tri rapide avec getClaims et renouvelle la session ; chaque page réservée vérifie auprès de Supabase avec getUser(). Le pseudo est vérifié avant de créer le compte (fonction qui répond seulement oui ou non), et le déclencheur annule l'inscription si le profil ne peut pas être créé : jamais de compte sans profil. L'erreur générique « Database error saving new user » est traduite en « Ce pseudo est déjà pris » ; Supabase n'envoie pas de code pour cette erreur, donc l'appli reconnaît le texte du message. Mot de passe de 8 caractères minimum, dans l'appli et dans Supabase. La déconnexion ne concerne que l'appareil utilisé. Corrigé après mes tests : en mode dev, Next affichait « Blocking Route » sur /dashboard, parce que Supabase lit l'heure (Date.now()) pour savoir si le badge de connexion a expiré pendant que Next préparait la page à l'avance. Ajout de `await connection()` dans requireUser() : la vérification attend toujours une vraie visite. J'ai écarté `"use cache: private"`, qui aurait gardé le résultat 5 minutes sans refaire getUser(). « Confirm email » est désactivé dans Supabase pour arriver directement sur /dashboard : **la confirmation d'email est à réactiver avant de rendre l'appli publique** (il faudra alors une page qui reçoit le lien de confirmation).

## 2026-11-25 — T3 : navigation, en-tête du compte et page d'accueil (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser le ticket T3 de BUILD-PLAN.md après lecture de PROJECT.md (écrans), DESIGN.md (Inspirations, Logo), docs/brand/CHARTE.md et des maquettes 01, 03 et 13 ; icônes en SVG simples, sans nouvelle dépendance
- **Résultat** :
  - app/(member)/layout.tsx (navigation commune), app/dashboard/ et app/library/ déplacés dans app/(member)/ (adresses inchangées), app/(member)/library/new/ (page provisoire)
  - components/MemberNav.tsx, AccountMenu.tsx, PageHeader.tsx, Logo.tsx, icons.tsx, components/ui/Button.tsx
  - app/page.tsx (accueil refait), app/favicon.ico, app/icon.svg, app/apple-icon.png, app/globals.css (les 8 thèmes de jeu)
  - lib/auth.ts (une seule vérification par visite, pseudo lu une fois), lib/supabase/proxy.ts (connecté : / renvoie vers /dashboard)
  - 5 SVG du modèle Next supprimés ; DESIGN.md et CHARTE.md mis à jour dans un commit docs séparé
  - BUILD-PLAN.md (T3 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Déconnecté : /dashboard, /library et /library/new renvoient vers /login ; favicon, icône et icône iPhone servis
  - Captures à 375 px et sur desktop comparées aux maquettes 01, 03 et 13
  - Mes tests dans le navigateur sont tous réussis : accueil déconnecté avec le logo, favicon dans l'onglet, / renvoie vers /dashboard quand je suis connecté, barre du bas en mobile, barre de gauche en desktop avec les libellés au survol, menu de l'avatar (pseudo, email, Échap, déconnexion), « Bonsoir, » et mon pseudo sur /dashboard, aucune alerte « Blocking Route »
- **Décision** : accepté. La navigation est dans un layout qui ne lit aucune donnée du membre : elle s'affiche tout de suite et reste en place entre les pages. L'avatar est dans l'en-tête de chaque page, sur la ligne du titre comme sur les maquettes ; chaque page vérifie toujours qui est connecté. L'élément actif suit les maquettes (icône bleue), pas l'ancienne règle de DESIGN.md (fond bleu), pour que le bouton + reste la seule action en bleu plein ; DESIGN.md est corrigé. Icône de l'onglet : la version petite taille (favicon.svg), car le navigateur l'affiche à 16 px ; CHARTE.md est corrigé. Le logo est dessiné par un composant qui prend la couleur des tokens : aucune couleur en dur. Le bouton + mène à une page provisoire protégée jusqu'à T4. Pas de page « Mon compte » : elle n'est pas dans PROJECT.md.

## 2026-11-26 — T4 : ajouter et lister mes jeux (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser le ticket T4 de BUILD-PLAN.md après lecture de PROJECT.md (US-02), data-model.md, DESIGN.md et des maquettes 04, 05, 07, 08, 09 et 14 ; formulaire vérifié à l'écran et au serveur, liste de /library lue dans Supabase, les 4 états, propriétaire toujours pris du compte connecté ; proposer comment gérer en T4 un nom de jeu que j'ai déjà
- **Résultat** :
  - supabase/migrations/20261126230816_add_game_to_library.sql (fonction qui enregistre le jeu et sa ligne de Ma bibliothèque ensemble)
  - lib/library.ts (lecture de mes jeux), lib/actions/library.ts (ajout d'un jeu), lib/validation.ts, lib/types.ts, lib/constants.ts
  - components/AddGameForm.tsx, components/ui/Select.tsx, components/EmptyState.tsx, components/ErrorState.tsx, components/icons.tsx, components/GameCard.tsx
  - app/(member)/library/ (liste et squelette), app/(member)/library/new/ (formulaire et son squelette)
  - lib/games.ts supprimé (les 6 jeux fictifs)
  - BUILD-PLAN.md (T4 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Nom vide refusé avec un message sous le champ
  - CS2 ajouté : il apparaît en haut de /library, avec une ligne dans games et une dans library_entries, avec le même user_id
  - « cs2 » ajouté une deuxième fois : « Déjà dans ta bibliothèque », rien n'est créé
  - Squelette de chargement visible en Slow 4G
  - Compte B : bibliothèque vide, et il peut ajouter CS2 lui aussi ; aucune fuite entre A et B
  - Affichage correct à 375 px et sur desktop
  - État d'erreur (requête cassée le temps du test) et vérification au serveur seule (vérification à l'écran coupée le temps du test) testés, puis remis en place
- **Décision** : accepté. Nom déjà présent : j'ai choisi l'option A. L'ajout est refusé avec « Déjà dans ta bibliothèque » sous le nom, et rien n'est créé. C'est l'index unique de T1 (majuscules ignorées) qui décide : ça marche aussi avec un double-clic ou deux onglets ouverts. **Limite jusqu'à T6** : un jeu que j'ai déjà est refusé sur toutes les plateformes, même une autre (« minecraft » sur Switch est refusé si j'ai Minecraft sur PC). T6 modifiera seulement la fonction SQL pour réutiliser le jeu existant ; le formulaire et le message ne changeront pas. Le jeu et sa ligne de Ma bibliothèque sont enregistrés par une seule fonction SQL, en tout ou rien : sinon, une coupure entre les deux écritures pouvait laisser un jeu invisible qui bloquait son nom pour toujours. La fonction tourne avec mes droits (les règles RLS de T1 s'appliquent), prend le compte connecté comme propriétaire et n'est ouverte qu'aux membres connectés. La liste est filtrée sur mon compte en plus de la RLS, et chaque ligne reçue est vérifiée avec les mêmes listes que le formulaire. Plateforme et Genre commencent sur « Choisir… » et Statut sur « À jouer » : la maquette préremplissait PC Steam, au risque d'enregistrer une mauvaise plateforme sans la voir. Quand la maquette et DESIGN.md ne disent pas la même chose, je suis DESIGN.md : pas de manette pour l'état vide (icône Bibliothèque), bouton « Ajouter mon premier jeu », message d'erreur en danger-text. Le formulaire a son propre écran de chargement, sinon Next affichait celui de la bibliothèque. Pas de bouton « + Ajouter un jeu » en haut de la bibliothèque (maquette desktop 14) : la barre de gauche a déjà le +. L'état « succès » est la liste remplie, avec le dernier jeu ajouté en haut ; pas de message flottant, il n'est ni dans PROJECT.md ni dans DESIGN.md. Hors T4 : couleur et image par jeu (Should), recherche et filtres (T7), carte cliquable vers la fiche (T5).

## 2026-11-26 — T5 : modifier et supprimer un jeu (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser le ticket T5 de BUILD-PLAN.md après lecture de PROJECT.md (US-03, US-04), data-model.md, DESIGN.md (StarRating, ConfirmDialog, états, accessibilité) et des maquettes 06 et 12 ; cartes cliquables vers /library/[id], étoiles avec demi-étoiles utilisables au clavier, avis de 1000 caractères, favori, vérification à l'écran et au serveur, page « introuvable » pour un jeu qui n'est pas à moi, et suppression du jeu quand sa dernière plateforme est supprimée
- **Résultat** :
  - supabase/migrations/20261126232513_delete_game_without_entries.sql (déclencheur contre les jeux fantômes, ménage des fantômes existants)
  - app/(member)/library/[id]/ (fiche, squelette, page « Jeu introuvable »)
  - components/EditGameForm.tsx, DeleteGameButton.tsx, ConfirmDialog.tsx, StarRating.tsx, StarRatingInput.tsx, components/ui/Textarea.tsx
  - components/GameCard.tsx (carte cliquable, cœur des favoris), components/ui/Button.tsx (ghost, destructive, danger-ghost), components/icons.tsx
  - lib/library.ts, lib/actions/library.ts (updateGame, deleteGame), lib/validation.ts, lib/types.ts, lib/constants.ts, app/globals.css (token on-danger)
  - DESIGN.md et data-model.md (commit docs séparé), BUILD-PLAN.md (T5 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Migration exécutée deux fois par erreur dans le SQL Editor ; fonction supprimée puis recréée. Vérifié ensuite : prosecdef = true (la fonction tourne bien avec les droits de son propriétaire) et le déclencheur est présent sur library_entries
  - Fiche ouverte depuis la carte de /library
  - Statut et heures gardés après rechargement
  - Notes de 4 étoiles et de 2,5 étoiles enregistrées
  - -5 heures refusé
  - Favori enregistré
  - Suppression annulée (le jeu reste), puis confirmée : le jeu est aussi supprimé de games
  - Le même jeu rajouté ensuite, sans « Déjà dans ta bibliothèque »
  - « Jeu introuvable » pour /library/abc et pour la fiche d'un autre compte
- **Décision** : accepté. Jeux fantômes : un déclencheur dans la base supprime le jeu quand sa dernière ligne de Ma bibliothèque disparaît, dans la même opération (tout ou rien) et quel que soit le chemin (appli ou Table Editor). Il tourne avec les droits de son propriétaire (security definer) : avec les droits du membre, la suppression d'un compte depuis Supabase échouait, car le rôle interne de Supabase n'a aucun droit sur games. Il ne touche qu'au jeu de la ligne supprimée, et seulement si ce jeu a le même propriétaire. Un verrou sur le jeu évite qu'une suppression se mélange avec un ajout fait au même moment (T6). Fiche introuvable : la même page pour une adresse mal formée, une ligne inexistante ou la ligne d'un autre joueur. Un seul bouton « Enregistrer » garde tout, y compris le cœur, puis ramène sur /library. Étoiles : un curseur clavier (flèches par 0,5, Début, Fin) et un bouton « Effacer ». Dans l'avis, un retour à la ligne compte pour 1 caractère. Suppression : fenêtre native du navigateur, focus d'abord sur « Annuler », texte qui cite la plateforme. DESIGN.md aligné sur la maquette : « Enregistrer » au lieu de « Modifier », variante danger-ghost, token on-danger (texte blanc du bouton rouge, car foreground ne donnait que 4,4:1, sous le seuil AA). La fiche reste en bleu : la couleur par jeu est un Should. Hors T5 : tableau de bord (T8), un jeu sur plusieurs plateformes (T6).

## 2026-11-27 — Refonte du design : DESIGN.md et tickets R1 à R3 (séance 4)
- **Outil** : Claude (Claude Code dans le navigateur), avec un artifact de maquettes partagé (canvas)
- **Prompt** : le design ne me plaisait pas (trop vide, police pas assez moderne) ; je voulais un tableau de bord minimaliste et premium en mode sombre, avec du bleu à la navigation, inspiré de mes 5 images de référence. Plusieurs directions, puis des compositions, puis une sélection finale harmonisée ; ensuite figer le style dans DESIGN.md et découper la refonte en tickets
- **Résultat** :
  - DESIGN.md réécrit (nouvelle palette, Geist et Geist Mono, rayons, statuts, logos des plateformes, visuel sans image, états, texte trop long, animations, contrastes)
  - docs/screens/ : les 23 nouvelles maquettes (7 desktop, 6 mobile, 3 sans image, 7 états) ; les 23 anciennes (maquettes et wireframes d'avant la refonte) supprimées
  - docs/brand/platforms/ : logos Steam, Epic Games, PlayStation et Nintendo Switch (Simple Icons, CC0) et leur README
  - taches/02-refonte-r1-base.md, taches/03-refonte-r2-navigation.md, taches/04-refonte-r3-pages.md
  - BUILD-PLAN.md : tickets R1, R2 et R3 avant T6
  - Rangement de la doc : les PNG du logo regroupés dans docs/brand/logo/png/, liens mis à jour dans DESIGN.md, PROJECT.md, CHARTE.md, README.md et les tâches ; taches/01 marquée comme terminée
- **Vérification** :
  - Contrastes recalculés pour chaque paire texte / fond (tous au-dessus de 4,5:1 pour le texte, 3:1 pour les contours de champs)
  - Chaque maquette vérifiée en capture : pas de texte coupé, pas de vide, chiffres identiques d'un écran à l'autre (1 405 h, CS2 60 %, note 3,9…)
  - Maquettes relues à 390 px et à 1440 px
- **Décision** : modifié au fil des essais. J'ai comparé 4 styles (A à D), puis gardé un mélange de A et C : barre d'icônes, police Geist, cartes sombres. J'ai testé 3 compositions et pris la bibliothèque en jaquettes. Retours que j'ai donnés : pas d'anneau pour les statuts (remplacé par une liste avec miniatures), fond violet de la bibliothèque trop fort (fond noir partout, teinte seulement sur la fiche), visuel sans image avec une lettre trop moche (remplacé par un dégradé flou), arrondis trop ronds (14 px pour les cartes, 10 px pour les boutons), bande de logos sur l'accueil retirée, un vrai logo pour chaque plateforme. Le gris des petits textes est passé à `#808A9D` pour atteindre le niveau AA. Cartes pleines au lieu du verre (le verre reste seulement sur les images). Retirés des maquettes : le badge « Ctrl K » (raccourci absent de PROJECT.md) et les manettes, sauf l'icône Xbox (pas de logo libre). La refonte est coupée en 3 tickets qui ne codent aucune fonctionnalité d'un autre ticket : les blocs des maquettes qui dépendent de T6, T7, T8 ou d'un Should arrivent avec eux. Le bouton « Ajouter un jeu » revient dans l'en-tête (décision de T4 changée), et un message « Modifications enregistrées » s'affiche après un enregistrement. Amis et suggestions de jeux notés pour après le MVP.

## 2026-11-28 — R1 : couleurs, polices et composants de base (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser taches/02-refonte-r1-base.md après lecture de PROJECT.md, DESIGN.md (tokens, icônes, visuel sans image, composants, animations, accessibilité), docs/brand/platforms/ et des maquettes desktop-03, desktop-04 et sans-image-02 ; sans couleur en dur dans GameCover ; mêmes id, name, required, aria-invalid et aria-describedby dans les champs
- **Résultat** :
  - app/globals.css (nouvelles valeurs des tokens, subtle-foreground, success-text, glass, couleurs des statuts, rayons 6/10/14 px, ombres, page de 1360 px, titre de 26 px, libellés de 13 px, animations coupées par prefers-reduced-motion, visuel game-cover), app/layout.tsx (Geist et Geist Mono)
  - components/ui/Field.tsx (style commun des champs, erreur avec icône, aide validée en vert), components/ui/StatusPill.tsx, components/GameCover.tsx
  - components/ui/Button.tsx, Input.tsx, Select.tsx, Textarea.tsx, components/icons.tsx (PlatformIcon pour les 7 plateformes, CheckIcon), components/Logo.tsx
  - components/GameCard.tsx (logo de plateforme, StatusPill, GameCover, survol), EditGameForm.tsx (logo de plateforme), StarRatingInput.tsx (même erreur que les champs), ConfirmDialog.tsx (fondu et zoom)
  - lib/constants.ts (THEMES, DEFAULT_THEME, STATUS_COLOR_CLASSES), lib/types.ts (Theme)
  - BUILD-PLAN.md (R1 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Aucune valeur hexadécimale, aucun rgb() ni classe Tailwind brute hors de app/globals.css
  - Les 4 tracés de marque sont identiques aux SVG de docs/brand/platforms/
  - Accueil, connexion et inscription en captures à 375 px et à 1440 px : fond noir, Geist, rien de coupé
  - GameCover vérifié sur une page de test (captures) dans les thèmes bleu, vert, jaune, violet et orange
  - Mes tests dans le navigateur sont tous réussis : connexion, déconnexion et mauvais mot de passe ; les 7 logos s'affichent sur /library (375 px et desktop) et sur la fiche, avec 7 jeux de test supprimés ensuite ; modification gardée après rechargement ; suppression : « Annuler » garde le jeu, « Supprimer » le supprime ; nom vide : contour rouge et message sous le champ ; focus visible au Tab ; animations coupées avec prefers-reduced-motion
- **Décision** : accepté. La pastille de statut en verre (posée sur un visuel) a un libellé blanc (foreground), et seul le point garde la couleur du statut : sous le verre, le fond change d'un jeu à l'autre, et un libellé en couleur peut passer sous le contraste AA, alors que le blanc reste lisible sur tous les visuels (c'est aussi ce que montrent les maquettes). La version normale, sur une carte pleine, garde le libellé en couleur, comme le tableau des statuts de DESIGN.md. Toutes les cartes sont en bleu (DEFAULT_THEME) tant que la couleur par jeu (Should) n'existe pas ; R3 lira la colonne theme. Le texte tapé dans les champs reste en 16 px, car en dessous l'iPhone zoome sur le champ. Le contour rouge d'erreur reste visible quand le champ a le focus. GameCover et StatusPill sont déjà utilisés dans la carte de la bibliothèque pour pouvoir les tester ; le reste des écrans arrive avec R2 et R3.

## 2026-11-28 — R2 : navigation et pages publiques (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser taches/03-refonte-r2-navigation.md après lecture de PROJECT.md, DESIGN.md (navigation, en-tête, accueil, connexion, points de rupture, accessibilité, logo), docs/brand/CHARTE.md et des maquettes desktop-01, 05, 06, 07 et mobile-01, 05, 06 ; aide fixe « 3 à 20 caractères » sous le pseudo ; titre de l'accueil à 80 px dès 1024 px et 40 à 48 px sur mobile sans débordement ; aria-label sur chaque icône, aria-current="page", menu de l'avatar fermé par Échap
- **Résultat** :
  - components/MemberNav.tsx (barre d'icônes et barre du bas), AccountMenu.tsx (avatar bleu, deux placements), PageHeader.tsx (petit titre, grand titre, retour rond, « Ajouter un jeu »), MemberAccountMenu.tsx (nouveau), CoverMosaic.tsx (nouveau)
  - app/page.tsx (accueil), app/(auth)/ (cadre en deux colonnes, titres), LoginForm.tsx, SignUpForm.tsx (aide « Au moins 8 caractères »)
  - app/(member)/layout.tsx, en-tête des 4 pages membres et de leurs loading.tsx
  - components/Logo.tsx (couleur du symbole à part), icons.tsx (flèches, horloge), app/globals.css (tailles 22, 34, 44 et 80 px)
  - BUILD-PLAN.md (R2 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Aucune valeur hexadécimale, aucun rgb() ni classe Tailwind brute hors de app/globals.css
  - Accueil, connexion et inscription en captures à 375, 1024 et 1440 px : rien de coupé, titre de 80 px sans débordement à 1024 px
  - Mes tests dans le navigateur sont tous réussis :
    - à 1440 px : navigation entre tableau de bord, bibliothèque et +, page active en bleu avec le trait à gauche, infobulles ; « Ajouter un jeu » ouvre l'ajout
    - avatar : le menu s'ouvre à droite, Échap le ferme, la déconnexion ramène à l'accueil
    - à 375 px : barre du bas, avatar en haut de la page, Échap ferme le menu
    - clavier : focus visible partout avec Tab
    - compte de test créé, pseudo déjà pris refusé (« Ce pseudo est déjà pris »), reconnexion
- **Décision** : accepté. Avatar dans la barre d'icônes sur desktop et dans l'en-tête sur mobile, comme les maquettes 01. Le bouton « Ajouter un jeu » de l'en-tête n'apparaît qu'à partir de 1024 px : en dessous, c'est le + de la barre du bas, pour garder une seule action bleue par écran. Le + de la barre d'icônes a un contour en pointillés. La barre ne lit aucune donnée ; seul l'avatar lit le pseudo, avec un rond gris à sa place en attendant. Symbole de la barre en accent-text dans un carré bleu nuit (DESIGN.md, plus récent que CHARTE.md). Logo des pages publiques : symbole en Bleu clair, nom en blanc. Textes de la maquette ajoutés : les 3 cartes de l'accueil, « Gratuit… », le pied de page « © 2026 », les titres « Bon retour ! » et « Crée ton compte ». Pas de bouton « Afficher » ni de « Pseudo disponible » en direct : ce sont des fonctionnalités nouvelles. Heures écrites « 1 405 h » avec une espace fine (DESIGN.md). Titre de l'accueil à 44 px sur mobile. Fiche : l'en-tête n'a que le retour, le nom du jeu reste le titre principal jusqu'à R3. Hors R2 : recherche (T7), contenu du tableau de bord (T8), reste des pages (R3).

## 2026-11-28 — R3 : bibliothèque, fiche, ajout et états (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : réaliser taches/04-refonte-r3-pages.md après lecture de PROJECT.md, data-model.md, DESIGN.md (composants, écrans, visuel sans image, états, texte trop long, animations, accessibilité) et des maquettes desktop-02 à 04, mobile-02 à 04, sans-image-02 et 03, etat-02, 04, 05, 06 et 07 ; cœur du bandeau toujours relié au formulaire de la fiche ; message après « Enregistrer » seulement si l'id de ?saved= est dans ma liste, avec le nom pris dans la liste ; date d'ajout de Ma bibliothèque (library_entries.created_at)
- **Résultat** :
  - components/StatusPicker.tsx, PlatformPicker.tsx, HoursInput.tsx, Toast.tsx, GameBanner.tsx (nouveaux)
  - components/GameCard.tsx (jaquette), EditGameForm.tsx, AddGameForm.tsx, StarRatingInput.tsx, StarRating.tsx, ConfirmDialog.tsx, DeleteGameButton.tsx, EmptyState.tsx, ErrorState.tsx, MemberNav.tsx, PageHeader.tsx, icons.tsx
  - lib/types.ts, lib/library.ts (thème du jeu et date d'ajout lus et vérifiés), lib/validation.ts (isTheme, ordre des champs de l'ajout), lib/actions/library.ts (retour sur /library?saved=<id>)
  - app/(member)/library/ : page.tsx, loading.tsx, [id]/page.tsx, [id]/loading.tsx, [id]/not-found.tsx, new/loading.tsx, new/page.tsx (commentaire seulement)
  - BUILD-PLAN.md (R3 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Aucune valeur hexadécimale, aucun rgb() ni classe Tailwind brute hors de app/globals.css
  - Mes tests dans le navigateur sont tous réussis :
    - /library : 2 colonnes à 375 px, 6 à 1440 px, petit titre correct, une jaquette ouvre la fiche
    - fiche : statut, heures, étoiles et cœur gardés après « Enregistrer » ; le message s'affiche puis disparaît, et il est absent après rechargement et avec ?saved=abc
    - suppression : « Annuler », Échap et « Supprimer » marchent, sur desktop et avec la poubelle mobile
    - ajout : nom vide et plateforme manquante refusés au nouveau style, ajout complet réussi, « cs2 » en double refusé
    - clavier : flèches dans les pastilles et les tuiles, boutons − et +, étoiles
    - états : vide (compte de test), chargement (Slow 4G), erreur (requête cassée le temps du test, puis remise en place)
    - « The Legend of Zelda: Tears of the Kingdom » avec 12 345 h : rien ne casse
- **Décision** : accepté. Pastilles de statut et boutons − / + de 44 px de haut (règle des zones cliquables de DESIGN.md, plutôt que 34 à 38 px). Statut et plateforme sont de vrais boutons radio (flèches au clavier), et l'erreur est portée par le groupe (role="radiogroup"). Cœur des jaquettes : une simple marque sur les favoris, pas un bouton (mettre en favori depuis la liste serait une nouvelle fonction). État vide : textes de DESIGN.md et de T4 gardés, seul le style change. Cœur de la fiche : une case à cocher dans le bandeau, reliée au formulaire par l'attribut form, avec le même nom et la même valeur ; « Enregistrer » la garde toujours. Message après « Enregistrer » : /library?saved=<id> ; affiché seulement si la ligne est dans ma liste, avec le nom pris dans la liste ; le paramètre est effacé de l'adresse après l'affichage. Date d'ajout : celle de la ligne de Ma bibliothèque. Le petit titre compte les cartes (une par plateforme, le même nombre que les jeux avant T6). La fiche prend le thème du jeu (bleu pour tous aujourd'hui), mais son en-tête reste bleu. Fiche sur mobile sans en-tête : le retour et le cœur sont sur le bandeau. Barre du bas masquée sur la fiche et l'ajout, remplacée par une barre d'action fixe. La barre de la fiche est hors du formulaire, car la fenêtre de suppression a son propre formulaire et deux formulaires ne s'emboîtent pas. « Annuler » revient à la bibliothèque sans enregistrer. Ajout : mêmes champs ; pas d'heures ni de note ; pas d'aide sur les doublons (vraie seulement avec T6). Fenêtre de suppression centrée aussi sur mobile, avec la même phrase (elle cite la plateforme). Erreur : phrase plus rassurante et bouton « Retour au tableau de bord ». Hors R3 : T6, T7, T8, Should et Could.

## 2026-11-28 — T6 : un jeu sur plusieurs plateformes (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code, T6, T7 et T8 regroupés)
- **Prompt** : regrouper T6, T7 et T8 après lecture de PROJECT.md (US-05 à US-07), data-model.md, DESIGN.md et des maquettes desktop-01 à 04, mobile-01 et 02, etat-01 et 03 ; pour T6 : la fonction d'ajout réutilise mon jeu (même nom, majuscules ignorées, seulement parmi mes jeux), refuse la même plateforme en double par une règle de la base, tout ou rien, sûre en cas de double-clic, sans élargir les droits, déclencheur de T5 toujours valable ; aide « seule la plateforme est ajoutée » ; carte « Mes plateformes » avec « Ajouter une plateforme » (nom prérempli)
- **Résultat** :
  - supabase/migrations/20261128233000_add_game_reuses_existing.sql (nouvelle version de add_game_to_library : on conflict do nothing sur games_user_name_unique, reprise du jeu verrouillé avec for key share, recréation si un autre onglet vient de le supprimer, mêmes droits qu'en T4)
  - lib/actions/library.ts (« Déjà dans ta bibliothèque » sous les tuiles de plateforme)
  - components/AddGameForm.tsx (aide sous le nom, nom et genre préremplis), app/(member)/library/new/page.tsx (lit et vérifie ?name= et ?genre=)
  - lib/types.ts (GamePlatformEntry), lib/library.ts (la fiche lit aussi toutes mes lignes du même jeu, dans la même requête)
  - components/GamePlatforms.tsx (nouveau), app/(member)/library/[id]/page.tsx et loading.tsx
  - app/(member)/library/page.tsx (commentaire du petit titre seulement)
  - BUILD-PLAN.md (T6 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - La lecture imbriquée games → library_entries est acceptée par Supabase (relation trouvée)
  - Migration à exécuter dans le SQL Editor, puis requête de contrôle ; tests dans le navigateur à faire
  - Tests dans le navigateur à faire sur main avant la mise en ligne.
- **Décision** : accepté. Un « jeu » compté = une carte = un jeu sur une plateforme, partout (Minecraft sur PC et Switch = 2), pour que les chiffres concordent. Le jeu réutilisé garde son nom et son genre : le genre choisi dans le formulaire est ignoré. « Ajouter une plateforme » préremplit le nom et le genre. « Déjà dans ta bibliothèque » s'affiche sous les plateformes, puisque c'est la plateforme qui est en double. Les deux règles d'unicité existaient déjà depuis T1 : la migration ne remplace que la fonction. Le bouton « Ajouter une plateforme » disparaît quand les 7 plateformes sont prises. Pas de « part de ton temps » sur la fiche (hors de la liste de T8).

## 2026-11-28 — T7 : recherche et filtres de la bibliothèque (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code, T6, T7 et T8 regroupés)
- **Prompt** : recherche par nom et filtres statut (tuiles de statut avec compteurs) et plateforme, dans l'adresse de la page, gardés après rechargement, « Aucun jeu pour ce filtre » avec « Effacer les filtres » ; barre de recherche de l'en-tête qui ouvre /library avec la recherche ; pas de genre, favoris ni tri (Should et Could)
- **Résultat** :
  - lib/library-filters.ts (nouveau : lire et écrire les critères de l'adresse, filtrer sans majuscules ni accents, compter par statut), lib/types.ts (LibraryFilters), lib/constants.ts (ordre d'affichage des statuts, noms des paramètres q, status et platform)
  - components/LibraryBrowser.tsx (nouveau : tuiles de statut, « Filtrer par nom… », menu « Plateforme », grille filtrée, « Aucun jeu trouvé » et « Aucun jeu pour ce filtre »)
  - components/HeaderSearch.tsx et components/ui/SearchInput.tsx (nouveaux), components/PageHeader.tsx (recherche à droite, showSearch), components/ui/Select.tsx (labelHidden, icon, active), components/EmptyState.tsx (bouton secondaire, icône du bouton principal), components/icons.tsx (loupe)
  - app/(member)/library/page.tsx et loading.tsx (tuiles et filtres en gris pendant le chargement)
  - BUILD-PLAN.md (T7 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Page de test temporaire (supprimée ensuite) : le rendu serveur filtre bien « ?q=geo », « ?q=POKEMON » (trouve « Pokémon »), « ?status=rotation », la combinaison des trois, ignore « ?status=nope », et affiche « Aucun jeu trouvé » (recherche seule) ou « Aucun jeu pour ce filtre » (avec une plateforme)
  - Tests dans le navigateur à faire
  - Tests dans le navigateur à faire sur main avant la mise en ligne.
- **Décision** : accepté. Le filtrage se fait dans le navigateur sur la liste déjà chargée : résultat immédiat, sans nouvel appel à Supabase. Les critères sont recopiés dans l'adresse avec history.replaceState (pris en charge par Next) ; la recherche après 300 ms sans frappe, car les navigateurs limitent le nombre de replaceState. Si l'adresse change sans la page (lien « Bibliothèque » de la navigation), les filtres reprennent ceux de l'adresse. Les compteurs des tuiles comptent toute la bibliothèque. Recherche seule sans résultat : « Aucun jeu trouvé » et « Ajouter ce jeu » avec le nom prérempli (US-06) ; avec un statut ou une plateforme : « Aucun jeu pour ce filtre » avec la recherche et les filtres rappelés (US-05). Un clic sur le statut déjà choisi revient à « Tous ». Les tuiles sont des boutons avec aria-pressed ; le nombre de jeux affichés est annoncé aux lecteurs d'écran. Pas de barre de recherche dans l'en-tête de /library. Sur mobile, la loupe de l'en-tête ouvre le champ dans un panneau sous l'en-tête (Échap le ferme). Bibliothèque vide : état vide seul, sans tuiles ni filtres.

## 2026-11-28 — T8 : tableau de bord (séance 4)
- **Outil** : Claude Code, niveau 2 (plan validé avant le code, T6, T7 et T8 regroupés ; T8 repris dans une nouvelle session à partir des lectures et calculs déjà écrits)
- **Prompt** : finir T8 sans refaire lib/types.ts, getDashboardEntries ni lib/dashboard.ts, après lecture de PROJECT.md (US-07), DESIGN.md (tableau de bord, états, texte trop long) et des maquettes desktop-01, mobile-01 et etat-01 ; lib/format.ts ; bloc de chiffres sorti de GameBanner ; bandeau (versions bibliothèque vide et pas encore d'heures), À reprendre, trois cartes de statistiques, Récemment modifiés, Statuts ; icônes lecture, pause et signet ; page et chargement, 2 colonnes à partir de 1280 px ; un jeu sur une plateforme compte pour 1 partout, pas de faux « jeu le plus joué » à 0 h
- **Résultat** :
  - lib/types.ts (DashboardEntry, DashboardStatusRow, DashboardData), lib/library.ts (getDashboardEntries : mes lignes en une seule requête, vérifiées, la plus récemment modifiée en premier), lib/dashboard.ts (buildDashboard et getPercent : tous les chiffres calculés une seule fois)
  - lib/format.ts (nouveau : « 1 405 h » avec espace fine, « 60 % », « 6 jeux », « il y a 2 h »)
  - components/FigureBlock.tsx (nouveau : bloc de chiffres, utilisé par la fiche et le tableau de bord), components/GameBanner.tsx (utilise FigureBlock, même rendu)
  - components/DashboardHero.tsx, DashboardResume.tsx, DashboardStatCards.tsx, DashboardRecent.tsx, DashboardStatuses.tsx (nouveaux), components/icons.tsx (lecture, pause, signet)
  - app/(member)/dashboard/page.tsx et loading.tsx
  - BUILD-PLAN.md (T8 coché)
- **Vérification** :
  - npm run lint et npm run build passent
  - Aucune valeur hexadécimale, aucun rgb(), aucune classe Tailwind brute, aucun any
  - Page de test temporaire avec des données inventées (supprimée ensuite), captures de Chrome à 375, 800, 1100, 1280 et 1440 px : bibliothèque remplie, vide (etat-01), sans heures, et noms longs avec 12 345 h : rien ne déborde, le nom du bandeau tient sur 2 lignes puis « … »
  - Tests dans le navigateur avec Supabase à faire (chiffres comparés au Table Editor, second compte à 0)
  - Tests dans le navigateur à faire sur main avant la mise en ligne.
- **Décision** : accepté. Jeu le plus joué : une ligne (un jeu sur une plateforme) ; à égalité d'heures, la plus récemment modifiée ; aucun jeu avec des heures : « Pas encore d'heures. » et « Ouvrir ma bibliothèque » (bouton secondaire), jamais un faux jeu à 0 h. Bibliothèque vide : tout à 0, « Ta bibliothèque est vide. » et « Ajouter mon premier jeu » dans le bandeau. Le bandeau prend le thème du jeu ; cœur = simple marque sur un favori, comme la jaquette. Puce « Le plus joué » sur mobile, « Ton jeu le plus joué » sur desktop ; genre et plateforme affichés aussi sur mobile (la plateforme dit quelle ligne est comptée). Bloc de chiffres : statut seulement à partir de 1024 px ; marges réduites sur mobile (compact) pour que « 1 405 h » tienne à 375 px. La part de ton temps (bandeau, carte Temps de jeu, Récemment modifiés) vient toujours de getPercent. À reprendre : rotation ou en cours, sans le jeu du bandeau, 3 au plus ; visuels qui défilent de côté sur mobile ; pas de « Tout voir » (la bibliothèque ne filtre qu'un statut à la fois). Cartes de statistiques sur mobile : libellé et chiffre seulement (« Note moy. »), sans mini-graphique ni phrase ; à partir de 1024 px, le mini-graphique rétrécit avant le chiffre. Carte Jeux : mini-graphique des plateformes et « Sur 4 plateformes », comme la maquette desktop-01. Récemment modifiés : tableau à partir de 1024 px (le nom mène à la fiche), liste en dessous (toute la ligne mène à la fiche), « il y a 2 h » calculé avec l'heure de la visite, « Tout voir » vers /library. Statuts : lignes simples (pas des liens), barre décorative, nombres écrits. Grille desktop : la dernière rangée prend la hauteur en trop, les cartes de statistiques ne s'étirent pas. Erreur : ErrorState inchangé (son bouton « Retour au tableau de bord » recharge la page). La fiche garde ses chiffres sans « part de ton temps ».

## 2026-11-29 — Fix : une carte par jeu dans la bibliothèque et le tableau de bord
- **Outil** : Claude Code, niveau 2 (plan validé avant le code)
- **Prompt** : après mes tests, à l'écran un jeu est UNE seule carte, même sur plusieurs plateformes (remplace la décision de T6, T7 et T8 « un jeu sur une plateforme compte pour 1 ») ; bibliothèque : une jaquette par jeu (heures totales, statut et note de la plateforme principale, logos de toutes ses plateformes, clic vers la fiche de la plateforme principale), en-tête « N jeux » ; filtres et tuiles de T7 comptés en jeux ; tableau de bord de T8 compté par jeu, un jeu sur 2 plateformes compte dans les 2 pour la répartition ; chaque chiffre calculé une seule fois ; pas de « Retour au tableau de bord » dans l'erreur du tableau de bord ; fiche et « Mes plateformes » inchangées ; aucune migration
- **Résultat** :
  - lib/games.ts (nouveau : groupEntriesByGame, le seul endroit qui regroupe mes lignes en jeux et choisit la plateforme principale ; sumHours ; comparePlatforms)
  - lib/types.ts (LibraryRow et LibraryGame à la place de DashboardEntry ; DashboardData compté en jeux)
  - lib/library.ts (getLibraryGames remplace getLibraryEntries et getDashboardEntries : une seule lecture pour les deux pages)
  - lib/library-filters.ts (filterLibraryGames), lib/dashboard.ts (buildDashboard à partir des jeux)
  - components/PlatformLogos.tsx (nouveau), components/GameCard.tsx, components/LibraryBrowser.tsx, app/(member)/library/page.tsx
  - components/DashboardHero.tsx, DashboardResume.tsx, DashboardRecent.tsx, DashboardStatuses.tsx, DashboardStatCards.tsx, app/(member)/dashboard/page.tsx
  - components/ErrorState.tsx (showDashboardLink), lib/format.ts (commentaire)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any
  - Page de test temporaire avec des données inventées (supprimée ensuite), rendue par next build et next start : 11 lignes donnent 5 jeux ; Minecraft PC (autre) 300 h + Switch 50 h = une carte de 350 h avec le statut et la note de PC (autre), et le favori posé sur la Switch ; GeoGuessr à égalité d'heures : la plateforme modifiée le plus récemment ; filtre Switch : 2 jaquettes ; tuiles : 5 jeux en tout ; CS2 le plus joué à 66 % ; répartition PC Steam 3, Switch 2, Mobile 2… ; « +2 » au-delà de 3 logos ; un seul « Retour au tableau de bord » (celui de l'erreur de la bibliothèque)
  - Le serveur de dev déjà lancé gardait l'ancien lib/library-filters.ts en mémoire : à relancer avant les tests
  - Les sections « Un jeu, plusieurs plateformes » (DESIGN.md) et « Une carte par jeu » (PROJECT.md) n'étaient pas dans le dépôt : les règles appliquées sont les hypothèses validées en conversation, à comparer avec ces sections
  - Tests dans le navigateur avec Supabase à faire
- **Décision** : accepté. Remplace la décision de T6, T7 et T8 « un jeu sur une plateforme compte pour 1 » : un jeu = une carte, partout. Plateforme principale : le plus d'heures ; à égalité, la plus récemment modifiée ; puis l'ordre de PROJECT.md. Elle donne le statut, la note et le lien de la carte. Heures : toutes les plateformes additionnées. Favori : si une des plateformes est en favori (sinon US-03 échoue quand la plateforme mise en favori n'est pas la principale). Ordre de la bibliothèque : le jeu qui a reçu une plateforme le plus récemment en premier. Filtre plateforme : une des plateformes du jeu ; filtre statut : le statut du jeu (un jeu « À jouer » sur Steam mais « En cours » sur sa plateforme principale n'apparaît pas avec « À jouer » + « PC Steam »). Tableau de bord : jeu le plus joué au total d'heures (à égalité, le plus récemment modifié) ; note moyenne : une note par jeu, celle de sa carte ; date de modification d'un jeu : celle de sa ligne la plus récente ; « À reprendre » : statut du jeu en rotation ou en cours, sans le jeu du bandeau ; répartition : un jeu sur 2 plateformes compte dans les 2 (la somme peut dépasser le nombre de jeux). Une seule lecture (getLibraryGames) et un seul regroupement (groupEntriesByGame) pour les deux pages. Logos : une plateforme = logo et nom ; plusieurs = logos seuls (3 au plus, puis « +N »), noms dans l'infobulle et pour les lecteurs d'écran. « Modifications enregistrées » : nom, plateforme, heures et statut de la plateforme enregistrée. Erreur du tableau de bord : « Réessayer » seulement. Fiche et « Mes plateformes » inchangées. Aucune migration.

## 2026-11-29 — Audit de sécurité
- **Outil** : Claude Code avec l'outil d'audit Cloudflare security-audit (mode audit complet), puis niveau 2 pour les corrections (plan validé avant le code)
- **Prompt** : audit complet du dépôt, analyse du code seulement (sans exécuter le projet, sans interroger le site ni Supabase), résultats hors du dépôt. Points suivis : isolation des données entre comptes (RLS, filtres sur user_id), authentification et proxy, Server Actions, paramètres d'adresse (?saved=, ?q=, ?name=), clés d'environnement. Ensuite, corriger les renforcements 2, 3 et 4.
- **Résultat** :
  - Audit : **0 faille confirmée**, 7 unités couvertes, critique final sans oubli. Une piste a été examinée puis **rejetée** par un vérificateur indépendant : la pré-inscription avec l'email d'une autre personne. Elle ne donne accès à aucune donnée, car la connexion se fait seulement par mot de passe et aucun droit ne dépend de l'email.
  - docs/securite/audit-2026-11-29.md (copie du rapport, avec une section « Suite donnée »)
  - Renforcement 1 : « Confirm email » réactivé dans Supabase et testé (fait par moi dans le tableau de bord)
  - Renforcement 2 : next.config.ts, en-têtes Content-Security-Policy `frame-ancestors 'none'`, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin
  - Renforcement 3 : lib/actions/auth.ts, un seul message neutre (SIGN_UP_DONE) que l'email soit nouveau ou déjà inscrit
  - Renforcement 4 : supabase/migrations/20261129220000_tighten_grants.sql (revoke all, puis droits au plus juste ; game_id n'est plus modifiable) ; data-model.md (Règles d'accès alignées sur les droits réels)
- **Vérification** :
  - npm run lint et npm run build passent
  - Fonction d'ajout de T6 et déclencheur de T5 relus avec les nouveaux droits : INSERT (name, genre) et UPDATE (theme) suffisent sur games (le verrou « for key share » exige un droit UPDATE) ; le déclencheur de T5 est security definer et ne dépend pas des droits d'authenticated
  - À faire dans Supabase : exécuter la migration, puis la requête de contrôle en lecture seule (has_column_privilege / has_table_privilege)
  - À faire dans le navigateur : inscription avec un email déjà inscrit (même message qu'un nouvel email) ; ajout d'un nouveau jeu ; ajout d'une 2ᵉ plateforme à un jeu existant ; modification ; suppression de la dernière plateforme d'un jeu ; pseudo du tableau de bord ; en-têtes visibles dans l'onglet Réseau
- **Décision** : accepté. Les droits GRANT se limitent à ce que l'appli utilise. Profil en lecture seule ; sur games, seul theme est modifiable (nécessaire au verrou de T6) ; sur library_entries, seuls les champs de « Mon avancement » sont modifiables. Les règles RLS de modification et de suppression restent en double verrou. Toute nouvelle colonne modifiable (par exemple l'image du jeu, Should) devra aussi être ajoutée aux droits GRANT dans une migration. La CSP ne contient que frame-ancestors, pour ne gêner ni Supabase ni next/font.

## 2026-11-29 — Mise en ligne, Confirm email, README et tests finaux
- **Outil** : Claude (Claude Code dans le navigateur), en guidage pas à pas ; Vercel et Supabase utilisés à la main
- **Prompt** : mettre l'appli en ligne sur Vercel, réactiver la confirmation d'email, compléter le README, exécuter la migration de l'audit, puis faire tous les tests de T6 à T8 et l'isolation avec deux comptes sur le site en ligne
- **Résultat** :
  - Site en ligne : https://gameplay-blue.vercel.app (projet Vercel relié au dépôt GitHub, branche main)
  - Vercel : 2 variables seulement, NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (valeurs publiques, marquées « Config ») ; aucune clé secrète
  - Supabase : Site URL et Redirect URLs réglées sur l'adresse en ligne et sur localhost ; « Confirm email » réactivé
  - README.md : lien de l'appli, prérequis, installation (migrations dans l'ordre, .env.local), lancement et mise en ligne
  - Migration 20261129220000_tighten_grants.sql exécutée dans le SQL Editor
  - BUILD-PLAN.md : toutes les cases « Avant la livraison » cochées
- **Vérification** :
  - Historique Git complet fouillé : seul .env.example a été commité, aucune clé secrète ni jeton
  - Fenêtre privée : l'accueil s'affiche sans connexion à Vercel, /dashboard renvoie vers /login
  - Inscription avec confirmation : message « confirme ton email », connexion refusée avant la confirmation, lien reçu, connexion acceptée ensuite
  - Droits de la base après la migration (has_column_privilege, has_table_privilege) : exactement ceux prévus, game_id non modifiable, aucun droit pour anon, pas de TRUNCATE
  - En-têtes de sécurité présents sur / et /login (Content-Security-Policy frame-ancestors 'none', X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
  - En local après la migration : ajout, 2ᵉ plateforme (verrou de T6), modification, suppression de la dernière plateforme, pseudo du tableau de bord, inscription avec un email déjà inscrit (message neutre)
  - Sur le site en ligne : les 29 tests de taches/05-tests-t6-t8.md passent (T6, T7, « une carte par jeu », T8, mobile 375 px, desktop, Slow 4G), chiffres comparés avec la requête de contrôle dans Supabase
  - Isolation avec deux comptes : le second compte a tout à 0, ne voit aucun jeu du premier, et l'adresse d'une fiche du premier compte affiche « Jeu introuvable »
- **Décision** : accepté. Pas d'intégration Supabase de Vercel (elle aurait créé une nouvelle base vide) : la base existante est branchée par les 2 variables publiques. Le préfixe NEXT_PUBLIC_ est gardé malgré l'avertissement de Vercel, car l'URL et la clé publishable sont faites pour le navigateur et la RLS protège les données. Les tests de T6 à T8 ont été faits en une fois, sur le site en ligne, après la mise en ligne plutôt qu'avant : le site n'était pas encore partagé. Après la confirmation d'email, l'appli ne connecte pas automatiquement : on se connecte avec son mot de passe, comme le dit le message. Le MVP est terminé ; les Should (couleur par jeu, image par lien) et les idées « après le MVP » (amis, suggestions, version .exe) restent pour la suite.

## 2026-11-30 — R4 : vraies images des jeux
- **Outil** : Claude Code, niveau 2 (plan validé avant le code, R4 et R5 enchaînés)
- **Prompt** : vraies images des jeux (taches/06-images-des-jeux.md) : identifiant Steam ou lien collé, recherche Steam faite par le serveur sans clé, une migration qui ajoute steam_app_id et ne rend modifiables que image_url et steam_app_id (plus theme), un composant d'image unique avec fondu et dégradé de secours, images sur les jaquettes, la fiche, le tableau de bord, l'accueil et la connexion. Précisions : appeler shared.steamstatic.com directement ; l'image choisie à l'ajout remplace celle d'un jeu existant seulement si une image a vraiment été choisie ; choix revérifié côté serveur ; erreurs de Steam en message français dans le sélecteur.
- **Résultat** :
  - supabase/migrations/20261130120000_game_images.sql : colonne steam_app_id (entier positif), lien de 500 caractères au plus, une seule source d'image à la fois, GRANT UPDATE (image_url, steam_app_id), RLS active et règle de modification réécrite à l'identique dans le même fichier
  - lib/steam.ts (recherche Steam : adresse fixe, texte encodé, 5 s au plus, 12 résultats, réponse vérifiée champ par champ, cache de quelques heures avec "use cache", erreurs jamais en cache) ; lib/actions/images.ts (searchSteamImages réservé aux membres, updateGameImage : seulement image_url et steam_app_id d'un jeu à moi) ; lib/game-images.ts (adresses dans l'ordre de DESIGN.md, colonnes à enregistrer) ; lib/motion.ts (délai d'apparition 40 ms, 8 au plus)
  - lib/actions/library.ts (addGame enregistre l'image choisie à l'étape 1 sur le jeu de la ligne créée), lib/validation.ts (validateImageUrl, isSteamAppId, validateSteamSearchTerm, checkImageChoice, readAddGameImage), lib/library.ts, lib/games.ts, lib/types.ts, lib/constants.ts (adresses Steam, limites, 8 jeux connus SHOWCASE_GAMES)
  - components/GameImage.tsx (image ou dégradé, fondu, images de secours, fondu croisé), components/ImagePicker.tsx (recherche, grille, lien collé, Retirer l'image), components/GameImageDialog.tsx (fiche), components/AddGameImageField.tsx (étape 1 de l'ajout), components/ui/Modal.tsx (fenêtre de base), icônes Image et Lien
  - Images branchées : GameCard, GameBanner (bannière et « Changer l'image »), DashboardHero, DashboardResume, DashboardRecent, DashboardStatuses, CoverMosaic, éventail de l'accueil ; fondu sombre à gauche sous le nom des deux bandeaux (contraste sur une vraie image)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance ajoutée
  - Steam vérifié depuis le PC : la recherche répond en JSON (10 résultats au plus) ; shared.cloudflare.steamstatic.com redirige (301) vers shared.steamstatic.com, où library_600x900, library_hero et header répondent 200 pour les 8 jeux connus et 6 autres
  - Page de test temporaire (supprimée) rendue par next build et next start : la recherche « cs2 » renvoie Counter-Strike 2 (730) en premier ; jaquette Steam, lien collé, lien cassé et identifiant inconnu (dégradé, pas d'icône cassée), bannière ; validation : http:// refusé, lien de plus de 500 caractères refusé, identifiant négatif refusé, Steam et lien en même temps refusés, rien de choisi = aucune modification
  - Captures à 375 et 1440 px (accueil, connexion, inscription, bandeaux et jaquettes avec données inventées) dans ../gameplay-captures/r4/ ; Chrome sans fenêtre impose 500 px minimum, d'où un petit script de capture par le protocole DevTools pour les vraies largeurs de 375 px
  - Bug trouvé et corrigé pendant les captures : les bandeaux restaient noirs (le cadre de l'image recevait « relative » et « absolute »)
  - À faire dans Supabase : exécuter la migration, puis la requête de contrôle des droits. Tant qu'elle n'est pas exécutée, la bibliothèque, la fiche et le tableau de bord affichent l'état d'erreur (colonne steam_app_id absente)
  - À faire dans le navigateur : « Trouver l'image » sur CS2 depuis la fiche et à l'ajout, rechargement, lien collé, lien en http://, Retirer l'image, second compte
- **Décision** : accepté. Adresse des images : shared.steamstatic.com directement (DESIGN.md sera corrigé à part). Une seule source d'image par jeu (contrainte en base en plus de l'appli). Sur la fiche, un choix d'image est enregistré tout de suite, indépendamment de « Enregistrer » ; à l'ajout, il part avec le formulaire et remplace l'image d'un jeu existant seulement si une image a été choisie. Si l'enregistrement de l'image échoue après l'ajout, le jeu reste ajouté sans image. Les images ne sont pas optimisées par Vercel (unoptimized) et sont chargées sans referrer. Texte alternatif « Jaquette de <nom> » sur la jaquette de la bibliothèque, vide sur les miniatures dont le nom est écrit à côté et sur les illustrations. Jeux connus : CS2, Red Dead Redemption 2, Cyberpunk 2077, Elden Ring, Baldur's Gate 3, Stardew Valley, Hollow Knight, Football Manager 2024.

## 2026-11-30 — R5 : retouches des écrans, couleurs 60-30-10 et animations
- **Outil** : Claude Code, niveau 2 (plan validé avant le code, enchaîné après R4), avec un sous-agent pour les captures et le test du plissement des yeux
- **Prompt** : corriger mes retours (taches/07-retouches-ecrans.md) en suivant les skills « couleurs 60-30-10 » et « animations et UX » : tokens de durée et de courbe, accent-hover et accent-active, bleu seulement sur l'élément qui compte, fenêtre « Vérifie ta boîte mail », menu des plateformes fait maison et utilisable au clavier, fiche sans trou, ajout en 2 colonnes, accueil jusqu'à 1440 px ; garder 1360 px sur les pages membres avec un bandeau et un fond teinté pleine largeur ; l'adresse tapée reste en mémoire React seulement.
- **Résultat** :
  - app/globals.css : tokens --duration-fast/base/slow (120, 200, 300 ms) et --duration-exit (140 ms), courbes ease-out, ease-in et ease-spring, durée et courbe par défaut des transitions ; accent-hover et accent-active pour chaque thème (color-mix en oklab, plus sombres) ; success-tint ; container-wide (1440 px), container-auth (440 px), shadow-auth-card ; animations fade-in, dialog-in, toast-in, reveal et pulse-once sur les tokens
  - Accueil (app/page.tsx, réécrit) : contenu jusqu'à 1440 px, mur de vraies jaquettes inclinées jusqu'au bord droit avec le bloc de chiffres en verre, « Une seule liste. » en gris, icônes neutres, « Créer un compte » de l'en-tête en secondaire (un seul bouton bleu)
  - Connexion et inscription : app/(auth)/layout.tsx (réécrit : carte de 440 px avec halo, 3 avantages, mur de jaquettes), components/CoverMosaic.tsx (réécrit), ui/Input.tsx (icône à gauche, champ de 52 px), LoginForm, SignUpForm, components/EmailSentDialog.tsx (fenêtre « Vérifie ta boîte mail »), lib/actions/auth.ts (emailSent à la place du message rouge), icônes Mail et Cadenas
  - Bibliothèque : components/LibraryBrowser.tsx (réécrit : une seule barre de filtres, pastilles compactes avec seulement les statuts qui ont des jeux, carte « Ajouter un jeu » en pointillés, apparition dans l'ordre à l'arrivée seulement), components/PlatformMenu.tsx (listbox fait maison), lib/library-filters.ts (countByPlatform), loading.tsx
  - Ajout : components/AddGameForm.tsx (réécrit : 2 colonnes, bouton sous l'étape 3, fond flouté avec la jaquette choisie), components/AddGamePreview.tsx (aperçu vivant, emplacement neutre sans image), loading.tsx
  - Fiche : page (bandeau pleine largeur, grille sans trou, plus de carte rouge, pas de « Ajouter un jeu » dans l'en-tête), components/GameInfo.tsx (Infos), EditGameForm (lien « Supprimer ce jeu » en bas de la carte), DeleteGameButton (forme « link »), GameBanner (contenu aligné sur la grille, cœur Favori en fondu avec flou), loading.tsx
  - Couleurs : MemberNav (logo et « + » de la barre d'icônes neutres), AccountMenu (avatar neutre, panneau qui sort de l'avatar), EmptyState, DashboardHero, DashboardRecent, DashboardStatCards (répartition en gris), SearchInput et Select (contour actif neutre), Button (accent-hover, accent-active), Toast (coche sur success-tint avec pulsation)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune valeur hexadécimale ni rgb() hors de app/globals.css, aucun any, aucune dépendance ajoutée
  - Contrastes calculés par un script (pas estimés) : blanc sur accent-hover 6,87:1 au minimum (rouge) et sur accent-active 5,81:1 au minimum (jaune, texte sombre) ; sur surface : foreground 17,45, muted-foreground 7,44, subtle-foreground 5,43, accent-text 7,42 ; border-input 3,38 sur surface-2 ; success-text sur success-tint 9,40 ; foreground sur l'élément actif de la navigation 13,79
  - Menu des plateformes testé avec de vraies touches (DevTools) : Flèche bas ouvre, flèches et Fin déplacent, Entrée choisit (?platform=pc_epic, 1 jaquette), Échap ferme, le focus revient au bouton, anneau de focus de 2 px ; avec prefers-reduced-motion, apparition des cartes et ouverture du menu coupées
  - Captures (pages de test temporaires avec données inventées, supprimées) à 375, 768, 1280, 1440 et 1920 px pour chaque écran, plus les versions floutées à 1440 px, dans ../gameplay-captures/r5/ ; aucun débordement horizontal
  - Mesures : fiche, les deux colonnes finissent à la même hauteur (écart 0 px) à 1280, 1440 et 1920, bandeau collé à la barre de 80 px et au bord droit, titre du bandeau aligné sur la grille ; bibliothèque, grille pleine largeur du contenu et les 7 pastilles sur une ligne à 1280, 1440 et 1920
  - Corrigé pendant les captures : débordement de l'ajout à 375 px (grille sans colonne définie), barre du bas de l'ajout qui n'était plus fixée (backdrop-blur de la carte), bloc de chiffres de la fiche caché par le fond teinté sur mobile, adresse coupée dans la fenêtre, pastilles et « Toutes les platefor… » coupés à 1280 px, vide en bas de la carte Infos, décalage de 32 px du bandeau à 1920 px
  - Test du plissement des yeux (flou de 6 px, 1440 px) : fiche, la bannière ; tableau de bord, la bannière (puis le bouton blanc « Ouvrir la fiche ») ; ajout, le bouton « Ajouter à ma bibliothèque » seul, après le remplacement du dégradé bleu de l'aperçu ; accueil, le mur de jaquettes (image principale), le titre blanc juste après ; bibliothèque : aucun élément unique, les jaquettes colorées se font concurrence
  - À faire dans le navigateur : inscription réelle (fenêtre, Échap, Aller à la connexion), menu des plateformes au doigt, changer d'image sur l'ajout et la fiche (fondu croisé), suppression depuis le lien et la poubelle mobile, cœur Favori
- **Décision** : accepté. Compte rendu des skills. Palette (token → rôle) : background = fond (60 %) ; surface, surface-2, border = cartes, champs, puces (30 %) ; accent = bouton principal ; accent-hover et accent-active = survol et clic du bouton principal ; accent à 20-25 % + accent-text = élément actif de la navigation, pastille ou tuile choisie, plateforme ouverte ; accent-text = liens texte et anneau de focus ; foreground, muted-foreground, subtle-foreground, border-input = icônes, textes et graphiques neutres ; couleurs de statut = points et textes courts ; danger-text = lien « Supprimer ce jeu » ; success-text sur success-tint = succès. Animations ajoutées : apparition des jaquettes et des résultats d'image dans l'ordre (40 ms, 8 au plus, à l'arrivée seulement), panneau du compte et menu des plateformes qui sortent de leur bouton (échelle 0,96 → 1, 200 ms, sortie 140 ms), cœur Favori en fondu avec flou (ease-spring), pulsation de la coche du toast et de l'enveloppe (250 ms, une fois), fondu croisé de l'image (300 ms), fondu de l'image chargée (200 ms). Changé ou retiré : durées écrites à la main remplacées par les tokens, halo bleu retiré des pastilles, des carrés d'icône et des états vides, fenêtre qui grandit avec ease-spring. Bibliothèque : le test du plissement des yeux n'isole pas un seul élément, parce que c'est une galerie de jaquettes ; le bleu n'y est que sur l'élément actif de la navigation, la pastille choisie et le bouton « Ajouter un jeu ». Le menu des plateformes affiche « Plateformes » quand rien n'est choisi, pour tenir sans « … ». Sur la fiche, « Enregistrer » est la seule action principale. Les pastilles défilent de côté sous 1280 px, avec un fondu à droite.

## 2026-11-30 — R6 : thème tiré de l'image, pleine largeur et menus faits maison
- **Outil** : Claude Code, niveau 2 (plan validé avant le code), avec un sous-agent pour les captures et les mesures
- **Prompt** : corriger mes retours après R4 et R5 (taches/08-theme-et-pleine-largeur.md) : la fiche prend la couleur de son image (CS2 orange, RDR2 rouge), « Couleur de la fiche » dans Infos, toute la fiche au thème du jeu (en-tête compris), menu déroulant fait maison à la place du `<select>` du genre, page d'ajout sans jaquette floutée, pages membres en pleine largeur, miniatures du tableau de bord en 3:4 sans grande zone vide. Réponses au plan : étoiles gardées en jaune (star), tableau de bord à partir de 1600 px avec le bandeau en haut puis 3 colonnes (statistiques empilées | Récemment modifiés | À reprendre puis Statuts), barres de navigation qui restent bleues, ui/Select.tsx laissé en place.
- **Résultat** :
  - En-tête CORS vérifié avant le code : shared.steamstatic.com répond `Access-Control-Allow-Origin: *` (jaquette, bannière et header)
  - lib/image-theme.ts : image chargée avec crossOrigin="anonymous" et sans referrer, dessinée en 32 × 32, pixels trop sombres, trop clairs ou gris ignorés, histogramme des teintes pondéré par la saturation et lissé sur ±12°, tranches du ticket (rouge 345-15°, orange 15-40°…) ; image presque grise, illisible (pas de CORS) ou plus lente que 4 s : null, le thème ne change pas
  - Thème enregistré avec l'image : lib/actions/images.ts (updateGameImage avec le thème, nouvelle action updateGameTheme, revérifiés avec isTheme et filtrés sur user_id en plus de la RLS), lib/actions/library.ts et lib/validation.ts (champ caché theme à l'ajout, vide ou un des 8 thèmes) ; aucune migration (le droit UPDATE (theme) existait déjà)
  - components/ThemePicker.tsx : « Couleur de la fiche » dans GameInfo, 8 pastilles rondes (data-theme + bg-accent, aucune couleur en dur) avec leur nom écrit, groupe de boutons radio, enregistrement immédiat (useOptimistic), « Couleur enregistrée » ou message d'erreur ; THEME_LABELS dans lib/constants.ts
  - components/ui/SelectMenu.tsx : menu déroulant fait maison (bouton de 48 px, liste surface rayon lg, choix de 40 px avec coche, flèches, Début/Fin, Entrée/Espace, Échap, Tab, lettre tapée, champ caché, erreur et aide) ; PlatformMenu devient une enveloppe de SelectMenu ; il remplace le `<select>` du genre dans AddGameForm
  - Fiche : data-theme sur toute la page (l'en-tête bleu forcé est retiré), fond teinté plein derrière l'en-tête et le bandeau, bannière calée à droite (GameImage align="right"), fondus en accent-tint en haut, en bas et à gauche (plus de gris ni de bordure), 3 colonnes à partir de 1600 px (1,5 / 1 / 1), « Mon avis » qui s'étire jusqu'à « Supprimer ce jeu », « Ajouter une plateforme » qui remplit le bas de sa carte à partir de 1600 px ; chargement de la fiche en fond neutre
  - Ajout : plus de jaquette floutée en fond, halo doux du thème lu derrière l'aperçu, aperçu au thème lu avec « Couleur de la fiche : Orange », colonne d'aperçu de 480 px à partir de 1600 px
  - Pleine largeur : plus de largeur maximale de 1360 px sur les pages membres, marge de 28 px (40 px à partir de 1600 px), points de rupture 3xl (1600 px) et 4xl (1840 px) dans app/globals.css ; bibliothèque en 7 puis 8 colonnes, recherche plus large à partir de 1600 px
  - Tableau de bord : « À reprendre » et « Statuts » dans une même colonne (À reprendre à sa hauteur, Statuts jusqu'en bas), 3 colonnes à partir de 1600 px, cartes de statistiques empilées avec chiffre et graphique centrés, « Récemment modifiés » jusqu'à 8 jeux à partir de 1600 px (5 en dessous) ; miniatures en jaquette 3:4 (À reprendre, Statuts, Récemment modifiés)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance, aucune migration
  - Thème lu par le vrai module dans Chrome sur 16 jaquettes Steam : CS2 orange, RDR2 rouge, Cyberpunk 2077 jaune, Elden Ring orange, Baldur's Gate 3 bleu, Stardew Valley cyan, Hollow Knight inchangé (gris), Football Manager 2024 vert, GTA V orange, Dota 2 orange, Hades rouge, Terraria cyan, The Witcher 3 vert, Apex Legends vert, Rust inchangé (gris), Spider-Man Remastered rouge ; tranches du ticket gardées telles quelles
  - Pages de test temporaires avec données inventées (supprimées), build de production, captures du sous-agent dans ../gameplay-captures/r6/ à 375, 1280, 1440, 1600 et 1920 px (fiche CS2, fiche RDR2, ajout avec image, bibliothèque, tableau de bord) ; j'ai regardé 375 et 1920 px
  - Bandes vides : marges gauche / droite de 28 / 28 px à 1280 et 1440, 40 / 40 px à 1600 et 1920 sur les 5 écrans ; aucun débordement horizontal (375 compris) ; bibliothèque en 6, 6, 7 et 8 colonnes ; bandeau de la fiche d'un bord à l'autre
  - Colonnes : fiche et tableau de bord, bas des colonnes à 0 px d'écart (2 colonnes à 1280 et 1440, 3 à 1600 et 1920) ; aucune zone vide de plus de 60 px dans les cartes ; miniatures au rapport 0,75 ; aucun paragraphe de plus de 75 caractères par ligne
  - Couleurs calculées : Enregistrer rgb(194,65,12) sur CS2 et rgb(220,38,38) sur RDR2, dégradés du bandeau de accent-tint vers transparent ; élément actif de la barre de navigation desktop toujours bleu ; sur mobile la barre du bas reste masquée sur la fiche et la barre d'action prend le thème
  - Menu du genre avec de vraies touches : Flèche bas ouvre, flèches, Fin, Début, lettre (g → Gestion / Sport, b → Battle Royale puis Bac à sable), Entrée choisit (champ caché genre = fps), Échap ferme et rend le focus au bouton ; 0 `<select>` dans l'appli ; prefers-reduced-motion : transitions à 0 s
  - Ajout : lien Steam de CS2 collé → theme = orange, halo et « Couleur de la fiche : Orange » ; lien d'une image sans CORS (Google) → aucune erreur affichée, theme vide
  - Corrigé après la 1re mesure : débordement de 12 px de l'ajout à 1280 et 1440 (halo), trou de 439 px dans « Mes plateformes » et champ des heures coupé à 1600 px, trou de 115 px dans « Mon avancement » à 1280 et 1440, trou de 167 px dans les cartes de statistiques à 1600 px, recherche coupée à 1920 px
  - Reste : « Filtrer par nom… » encore coupé à 1280 et 1440 (champ de 192 px, comme en R5) ; carte « Infos » aérée à 1600 px et plus (lignes réparties sur la hauteur, moins de 60 px de vide)
  - À faire dans le navigateur avec un vrai compte : « Trouver l'image » à l'ajout (CS2 → fiche orange), « Changer l'image » sur la fiche (RDR2 → rouge), « Couleur de la fiche » puis rechargement, lien collé sans CORS sur la fiche, menus au doigt sur mobile, second compte
- **Décision** : accepté. Thème calculé seulement quand on choisit une image (jamais en arrière-plan sur les jeux qui ont déjà une image) ; SHOWCASE_GAMES garde ses thèmes fixes. Étoiles gardées en star (jaune) : seuls leur focus et leur survol suivent le thème. Seule la page de la fiche prend le thème : la barre de navigation reste bleue, et le bouton « Ajouter à ma bibliothèque » de l'ajout aussi (seul l'aperçu prend le thème lu). Bouton retour de l'en-tête neutre (surface), comme sur les autres pages. Menu déroulant : data-invalid à la place de aria-invalid (non permis sur un bouton), message relié par aria-describedby. ui/Select.tsx n'est plus utilisé nulle part et reste en place. Miniatures en 3:4 alors que les jaquettes Steam sont en 2:3 : environ 5 % coupés en haut et en bas, comme sur les jaquettes de la bibliothèque.

## 2026-12-01 — R7 : fondu des bords des images et recherche de la bibliothèque
- **Outil** : Claude Code, niveau 2 (un seul plan validé pour R7 à R10, puis enchaîné), avec un sous-agent pour les captures et les mesures
- **Prompt** : on voit le rectangle de la bannière sur la fiche et le tableau de bord (taches/09-fondu-des-images.md) : fondre ses bords dans la page avec un masque en dégradé (35 % à gauche, 20 % en haut et en bas, 8 % à droite), sur l'image seule, avec une utilité réutilisable pour R8 et R9 ; texte sur l'image à 4,5:1 au moins ; « Filtrer par nom… » entier de 1280 à 1920 px.
- **Résultat** :
  - Utilité `image-fade` dans app/globals.css : deux dégradés de masque croisés (`mask-image` et `-webkit-mask-image`, intersection), sans couleur en dur (token `--mask-solid`, dont seule l'opacité compte). Bord droit sur 8 %, et 48 px au moins (sur mobile, 8 % laissaient voir le bord d'une image claire)
  - GameImage : option `fade`. Le masque est posé sur l'image seule ; une fois l'image chargée, le dégradé de secours du dessous s'efface, pour ne pas réapparaître dans les bords fondus. Sans image ou si aucune ne charge, le dégradé garde son rendu
  - Fiche : bannière en fondu sur une couche `accent-tint` elle-même fondue ; plus de halo sous le bandeau (il dessinait un rectangle)
  - Tableau de bord : le bandeau du jeu le plus joué n'est plus une carte (ni bordure, ni coins, ni halo) quand le jeu a une image : fond `accent-tint` du thème et image, tous deux fondus. Sans image, la carte reste comme avant
  - Bibliothèque : de 1024 à 1599 px, la barre de filtres passe sur deux lignes (recherche de 384 px au plus, puis pastilles et menu des plateformes) ; à partir de 1600 px, une ligne avec une recherche de 288 px. L'ordre à l'écran reste celui du clavier
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur dans les composants, aucun any, aucune dépendance, aucune migration
  - Page de test temporaire avec données inventées (supprimée), captures avant / après du sous-agent dans ../gameplay-captures/r7/ (fiche CS2, RDR2 et Stardew Valley, tableau de bord CS2 et Stardew, bibliothèque) à 375, 1440 et 1920 px, plus 1280 et 1600 pour la bibliothèque ; j'ai regardé 1440 px
  - « Filtrer par nom… » (117 px de texte) : coupé de 15 px avant à 1280 et 1440 ; après, entier à 1280, 1440 (294 px de place), 1600 et 1920 (198 px) ; aucun débordement horizontal
  - Bords des bandeaux (écart de luminance entre 2 px dedans et 2 px dehors, invisible sous 12) : tous les bords d'image entre 0,7 et 9,0 après correction (le bord droit du tableau de bord CS2 à 375 px était à 14,8 avec 8 % seulement)
  - Contraste du texte sur l'image, mesuré sur le fond réel (captures avec le texte rendu transparent) : 4,82:1 au pire pixel pour le titre de la fiche Stardew Valley à 375 px, 6,98:1 et plus ailleurs ; « Ajouté le » à 8,05:1 et plus
  - Reste : sur desktop, le bord gauche du bandeau de la fiche ressort contre la barre de navigation (écart 14,6 à 18,1). Ce n'est pas l'image : c'est le fond teinté de la fiche (R6), déjà ainsi avant R7
- **Décision** : accepté. Le fondu est posé sur l'image et sur la couche de couleur, jamais sur le texte. Le tableau de bord perd sa carte seulement quand le jeu a une image. `max(8%, 3rem)` est passé par une variable CSS : écrit dans le dégradé, le compilateur CSS le réduisait à 8 %.

## 2026-12-01 — R8 : page Découvrir et recherche dans le catalogue Steam
- **Outil** : Claude Code, niveau 2 (même plan que R7, enchaîné), avec un sous-agent pour les captures et les vérifications
- **Prompt** : une page Découvrir (taches/10-decouvrir.md) : Nouveautés, Populaires, À venir et « Tu y as peut-être joué ? » tirés du catalogue public de Steam, recherche dans le catalogue, « Ajouter » qui pré-remplit l'ajout (nom, image, thème) sans rien enregistrer, « Dans ta bibliothèque » pour mes jeux, aucun prix. Réponses au plan : Populaires vient de GetMostPlayedGames (sans rang ni nombre de joueurs) ; appdetails pour la date et le type de chaque jeu, 5 appels en même temps au plus, un jeu en erreur retiré de sa rangée sans casser la page. Pendant le travail : image d'en-tête de Steam (header_image) en secours des jaquettes des jeux récents.
- **Résultat** :
  - lib/steam.ts (`import "server-only"`) : Nouveautés et À venir (featuredcategories, seulement les jeux de type 0, sans doublon), Populaires (GetMostPlayedGames, seulement les identifiants), infos de chaque jeu (appdetails : type, nom, date de sortie, image d'en-tête). Adresses fixes, 5 secondes au plus, réponses vérifiées champ par champ, cache d'une heure, erreurs jamais mises en cache. Les prix ne sont jamais lus
  - Toutes les rangées passent par un seul lot : 5 appels à appdetails en même temps au plus, un jeu présent dans deux rangées demandé une fois ; seuls les vrais jeux restent (pas de DLC, de démo, de bande-son ni de matériel) ; « Bientôt » pour une date à venir sans chiffre
  - Page /discover (protégée dans le proxy comme les autres pages membres) : bandeau en fondu (utilité de R7) avec le premier jeu populaire et la recherche « Chercher un jeu… », puis 4 rangées horizontales ; états chargement (rangées en gris), erreur (« Découvrir est indisponible pour le moment » et Réessayer) et vide ; « Données : Steam » en bas
  - Rangées : liste avec un libellé, flèches précédent / suivant sur desktop (désactivées au bout), défilement au doigt calé sur les jaquettes sur mobile, chaque jaquette et bouton atteignables au Tab, apparition dans l'ordre (40 ms, 8 au plus), défilement doux coupé si le système demande moins d'animations
  - Carte d'un jeu : jaquette, nom, date ; « Ajouter » (bouton secondaire) ou « Dans ta bibliothèque » (coche, mène à ma fiche). Mes jeux sont comparés par identifiant Steam, puis par nom (majuscules ignorées). Tant que R9 n'est pas fait, la jaquette mène au même endroit que le bouton
  - Recherche : la Server Action de R4 (membres connectés, 2 à 100 caractères), 400 ms après la dernière frappe ou avec Entrée ; résultats en grille à la place des rangées, « Effacer » ; états chargement, aucun résultat et erreur
  - Navigation : Découvrir (boussole) dans la barre d'icônes ; barre du bas en 5 cases (Accueil, Découvrir, +, Bibliothèque, Rechercher → /discover?focus=search, curseur dans la recherche)
  - Ajout pré-rempli : /library/new?name=…&steam_app_id=… ; l'identifiant est vérifié par la page (parseSteamAppId) puis par le serveur à l'envoi ; le thème est lu sur l'image à l'arrivée, comme un choix d'image normal ; plateforme, genre et statut restent à choisir
  - Jaquettes des jeux récents : Steam range leurs images dans un dossier à empreinte, et les adresses construites à partir de l'identifiant (R4) renvoient 404. La carte essaie alors l'image d'en-tête donnée par appdetails, gardée seulement si c'est une image .jpg du CDN de Steam, en https, dans le dossier de ce jeu (GameImage : option fallbackUrl)
  - Retouche de R7 : le chargement de la bibliothèque a la même barre de filtres en deux lignes que la page
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance, aucune migration, aucune clé
  - Page de test temporaire (supprimée) avec mes jeux inventés et les vraies données de Steam, captures du sous-agent dans ../gameplay-captures/r8/ (Découvrir à 375, 1440 et 1920 px, chargement, ajout pré-rempli, recherche) ; j'ai regardé 1440 px
  - Rangées : Nouveautés 12, Populaires 12, À venir 9 (démos et artbooks retirés), « Tu y as peut-être joué ? » 12 (sans CS2, Cyberpunk 2077 ni RDR2, qui sont dans mes jeux) ; 45 jaquettes sur 45 chargées après défilement (21 par l'image d'en-tête) ; 2,2 s au premier chargement, puis en cache
  - Aucun prix : ni « € », ni « EUR », ni « prix », ni « Gratuit » dans le texte de la page
  - « Dans ta bibliothèque » sur CS2, Cyberpunk 2077 et RDR2, avec le lien vers ma fiche ; « Ajouter » mène à /library/new?name=Emery+Hearts&steam_app_id=2732480
  - Recherche « counter » (côté serveur) : Counter-Strike 2 (730) en premier ; dans l'interface sans session, le message « Ta session a expiré » s'affiche comme prévu
  - Ajout pré-rempli CS2 : nom « Counter-Strike 2 », steam_app_id 730, theme « orange » lu sur l'image, aperçu « Couleur de la fiche : Orange »
  - Clavier : les 24 liens de « Populaires » sont atteignables, la rangée défile jusqu'au dernier ; flèche « suivants » : 0 → 992 px, « précédents » activée ensuite ; à 375 px, flèches cachées et défilement au doigt
  - Aucun débordement horizontal à 375, 1440 et 1920 px ; barre du bas : 5 libellés entiers ; ?focus=search met le curseur dans la recherche
  - Corrigé pendant les captures : « Dans ta bibliothèque » coupé à 375 px (maintenant sur 2 lignes, 44 px)
  - À faire avec un vrai compte : la recherche dans l'interface, « Ajouter » jusqu'à l'enregistrement, « Rechercher » de la barre du bas
- **Décision** : accepté. Populaires = jeux les plus joués sur Steam, sans rang ni nombre de joueurs. Image d'en-tête de Steam en secours (écart validé : adresse lue dans la réponse d'appdetails, vérifiée, rien en base). La date est le texte de Steam (« 21 aout 2012 », sans accent chez Steam). Limite connue : un jeu récent ajouté depuis Découvrir garde l'identifiant Steam ; dans la bibliothèque, sa jaquette reste le dégradé si Steam n'a pas d'image à l'adresse simple (règle de R4, rien de nouveau en base).

## 2026-12-01 — R9 : page d'un jeu du catalogue et avis Steam
- **Outil** : Claude Code, niveau 2 (même plan que R7 et R8, enchaîné), avec un sous-agent pour les captures et les mesures
- **Prompt** : une page pour chaque jeu de Découvrir (taches/11-page-catalogue-et-avis.md) : infos de Steam (nom, sortie, développeur, genres, plateformes, description courte), page au thème de la jaquette, « Ajouter à ma bibliothèque » ou « Voir ma fiche », carte « Avis Steam » (note globale et 3 avis en français) sur cette page et sur ma fiche, sans prix ni lien d'achat, aucun HTML de Steam interprété. Réponse au plan : appreviews redirige depuis ce PC (302 vers l'accueil de Steam, même avec un User-Agent de navigateur et Accept-Language: fr) ; plan B : appreviews d'abord, puis l'histogramme des avis et « Lire les avis sur Steam » ; les 3 avis en français seront vérifiés sur Vercel.
- **Résultat** :
  - lib/steam.ts : appdetails complet (type, nom, sortie, développeurs, genres, plateformes, description courte en texte simple, image d'en-tête), un seul appel en cache une heure partagé avec Découvrir. Jamais le prix, les packages ni la description longue (HTML)
  - Avis : appreviews (note, total positif, total, et pour chaque avis : pouce, texte, heures de jeu de l'auteur, date ; jamais le nom ni l'avatar), en cache 30 minutes, redirection traitée comme une erreur (redirect "manual") ; en secours, appreviewhistogram additionné (avis positifs et négatifs, toutes langues). Erreurs jamais mises en cache ; le secours est un avertissement, pas une erreur
  - Texte des avis (lib/format.ts) : balises BBCode de Steam retirées, espaces resserrées, 300 caractères au plus en tout, coupé au mot près avec « … » ; toujours affiché comme du texte
  - Page /discover/[steamAppId] : identifiant vérifié (parseSteamAppId), « Jeu introuvable » si mal formé ou inconnu de Steam, erreur si Steam ne répond pas, chargement aux mêmes places ; page au thème lu sur la jaquette dans le navigateur (DetectedThemeScope, bleu en attendant) ; bannière en fondu (utilité de R7), genres, nom, date · développeur ; « Ajouter à ma bibliothèque » (ajout pré-rempli de R8) ou « Voir ma fiche », et « Voir sur Steam » (nouvel onglet, rel="noopener noreferrer") ; carte « Infos » ; « Données : Steam »
  - Carte « Avis Steam » (composant serveur réutilisable, chargé à part avec un skeleton) : note en grand, pourcentage et nombre d'avis, barre positif / négatif avec les pouces et les pourcentages écrits, 3 avis (pouce et « Recommandé » ou « Pas recommandé », heures, date, texte, « Lire la suite sur Steam ») ; « Pas encore d'avis en français » ; secours de l'histogramme ; message court si Steam ne répond pas
  - Ma fiche : la carte « Avis Steam » sous la grille quand le jeu a un identifiant Steam, dans un Suspense (la fiche ne l'attend pas)
  - Découvrir : la jaquette d'une carte mène maintenant à la page du jeu dans le catalogue
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance, aucune migration, aucune clé ; aucun dangerouslySetInnerHTML
  - Page de test temporaire (supprimée) avec les vraies données de Steam, captures du sous-agent dans ../gameplay-captures/r9/ (catalogue CS2 et RDR2, ma fiche CS2, à 375, 1440 et 1920 px ; Dota 2 et chargement à 1440) ; j'ai regardé 1440 px
  - Thème lu : CS2 orange, RDR2 rouge, Dota 2 orange. Bouton principal : « Voir ma fiche » pour CS2 et RDR2 (dans mes jeux inventés), « Ajouter à ma bibliothèque » → /library/new?name=Dota+2&steam_app_id=570
  - Liens externes : tous en https://store.steampowered.com/app/<id>/, nouvel onglet, rel="noopener noreferrer", « (nouvel onglet) » lu par les lecteurs d'écran
  - Aucun prix ni achat : ni « € », ni « prix », ni « Acheter » ; seule occurrence de « free », le genre Steam « Free-to-play »
  - Avis (secours, appreviews redirigé) : CS2 86 % sur 10 796 152 avis, RDR2 92 %, Dota 2 80 % ; positifs + négatifs = 100 % ; pouces avec les mots « positifs » et « négatifs »
  - Texte des avis testé : [h1], [b], [url=…], [spoiler], [list][*] retirés ; « <script>alert(1)</script> » affiché comme du texte (aucune balise créée) ; texte long coupé à 296 caractères au mot près, texte sans espace à 300
  - Nom sur la bannière : 2 lignes au plus à 375 px (RDR2) ; contraste mesuré sur le fond réel : 6,36:1 au pire pixel (CS2 à 375 px), 8,28:1 et plus ailleurs
  - Ma fiche CS2 : carte « Avis Steam » sous la grille, pleine largeur ; aucun débordement horizontal sur aucune page ni largeur ; identifiant inconnu (999999999) : aucun jeu
  - Corrigé pendant les mesures : nom de RDR2 sur le soleil de l'image à 2,23:1 par endroits (fondus sous le texte renforcés sur cette bannière) ; badge d'erreur de Next causé par le message de secours (passé en avertissement)
  - Reste : les 3 avis en français et le libellé « Très positives » ne se vérifient qu'en ligne (appreviews redirige depuis ce PC)
- **Décision** : accepté. Plan B validé : la carte essaie appreviews puis l'histogramme, toutes langues dans ce cas (c'est écrit sur la carte). Le nombre d'avis affiché avec appreviews est celui de Steam pour la langue demandée (français). Les jeux « à moi » sont reconnus comme dans Découvrir (identifiant Steam, puis nom).

## 2026-12-01 — R10 : stats Faceit sur CS2
- **Outil** : Claude Code, niveau 2 (même plan que R7 à R9, enchaîné), avec un sous-agent pour les captures et les vérifications
- **Prompt** : relier mon pseudo Faceit une fois, et voir sur la fiche de CS2 mon niveau, mon ELO, mon K/D, mon % de victoires, mon nombre de matchs et mes 5 derniers résultats (taches/12-stats-faceit.md) ; clé FACEIT_API_KEY seulement côté serveur (jamais NEXT_PUBLIC_, jamais dans le code, un log ou une capture) ; migration avec une colonne faceit_nickname, le droit de modifier seulement cette colonne et la règle RLS réécrite. Réponses au plan : « matchs » = Matches (tous les matchs) ; un seul appel de vérification à /history pour l'ordre des résultats, rien dans le code.
- **Résultat** :
  - Migration 20261201120000_faceit_nickname.sql : colonne faceit_nickname (facultative, 2 à 32 caractères, lettres, chiffres, _ et -), `grant update (faceit_nickname)` seulement, RLS active et règle de modification de son propre profil réécrite dans le même fichier ; requête de contrôle des droits en commentaire
  - lib/faceit.ts (`import "server-only"`) : clé lue dans process.env.FACEIT_API_KEY et envoyée seulement à Faceit (Authorization: Bearer) ; adresse fixe, pseudo vérifié et encodé ; joueur (/players : niveau et ELO CS2, avatar) puis stats (/players/<id>/stats/cs2 : Average K/D Ratio, Win Rate %, Matches, Recent Results) ; réponses vérifiées champ par champ ; 5 secondes au plus ; cache de 10 minutes par pseudo ; erreurs (et 404) jamais mises en cache ; lien du profil construit par l'appli, avatar gardé seulement s'il vient de *.faceit-cdn.net
  - Ordre des résultats : Faceit les donne du plus ancien au plus récent (vérifié une fois avec /history : historique 0,1,1,0,1 = Recent Results 1,0,1,1,0 à l'envers) ; la carte les montre du plus récent au plus ancien
  - Server Actions (lib/actions/faceit.ts) : « Relier » et « Changer de pseudo » revérifient le pseudo et ne modifient que mon profil (filtre sur mon identifiant, en plus de la RLS) ; « Délier » remet la colonne à vide
  - Carte « Mes stats Faceit » (fiche de CS2 seulement : identifiant Steam 730, ou nom Counter-Strike 2, CS2 ou CSGO) : sans pseudo, le champ « Ton pseudo Faceit » et « Relier » ; avec pseudo, avatar, pseudo, « Voir sur Faceit » (nouvel onglet), niveau en pastille ronde, ELO en grand (Geist Mono), K/D, % de victoires, matchs, 5 pastilles V / D avec la lettre écrite (et « Victoire » / « Défaite » pour les lecteurs d'écran), « Changer de pseudo » et « Délier » ; « Aucun joueur Faceit avec ce pseudo », « Stats Faceit indisponibles, réessaie plus tard », « Stats Faceit pas configurées » si la clé manque ; « Données : FACEIT ». Chargée à part avec un skeleton, à côté de la carte « Avis Steam » (1 colonne sur 3)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance
  - Clé : présente dans .env.local (oui / non seulement, jamais affichée) ; absente des 54 réponses reçues par le navigateur (HTML et JavaScript), des 204 fichiers suivis par Git et de tout l'historique ; aucune variable NEXT_PUBLIC_FACEIT ; aucune requête du navigateur vers open.faceit.com (seulement l'avatar sur distribution.faceit-cdn.net)
  - Page de test temporaire (supprimée) avec la vraie API Faceit et un pseudo public (donk666), captures du sous-agent dans ../gameplay-captures/r10/ (sans pseudo, avec pseudo, pseudo introuvable, à 375 et 1440 px ; chargement ; fiche RDR2) ; j'ai regardé 1440 px
  - Avec pseudo : niveau 10, ELO 5 299, K/D 1,45, 61 % de victoires, 7 324 matchs, D V V D V ; pseudo introuvable : « Aucun joueur Faceit avec ce pseudo » ; fiche RDR2 : pas de carte Faceit
  - Contrastes : pastilles V 10,1:1 et D 6,4:1, « niv. » 6,4:1, lien 8,3:1 ; zones cliquables de 44 px et plus ; maxlength 32 ; aucun débordement horizontal
  - Corrigé pendant les vérifications : le focus clavier se perdait à l'ouverture de « Changer de pseudo » (il va maintenant dans le champ)
  - À faire avec un vrai compte : exécuter la migration dans Supabase et sa requête de contrôle, relier mon pseudo, changer de pseudo, délier, vérifier qu'un second compte ne voit pas mon pseudo, ajouter FACEIT_API_KEY dans Vercel (Production et Preview)
- **Décision** : accepté. Le pseudo est enregistré sans appeler Faceit (la carte affiche ensuite « Aucun joueur Faceit avec ce pseudo » si besoin). « Matchs » = tous les matchs CS2 (Matches). Un compte Faceit sans CS2 est traité comme un pseudo introuvable. Avatar non optimisé (image de Faceit telle quelle, comme les images de R4). Après « Annuler », le focus n'est pas replacé sur « Changer de pseudo » (petite limite connue).

## 2026-12-02 — R11 : page du catalogue comme la fiche, avis en étoiles et fondu du bas
- **Outil** : Claude Code, niveau 2 (plan unique R11 + R12 validé, enchaîné), avec un sous-agent pour les captures et les mesures
- **Prompt** : page d'un jeu du catalogue construite comme la fiche, bannière nette, part d'avis positifs en étoiles (tous les avis, 30 derniers jours) avec une courbe des 12 mois, jamais d'avis inventé, plus de ligne entre le bandeau et les cartes ni de bord contre la barre de navigation, jaquette des jeux récents (taches/13-catalogue-avis-etoiles.md). Réponse au plan : ok pour HeroBanner, ThemeBackdrop et l'interprétation du bord gauche ; getSteamFallbackImage ne répond que pour un jeu du membre connecté (requête sur games avec user_id), les cartes de Découvrir gardent leur fallbackUrl.
- **Résultat** :
  - HeroBanner (nouveau) : bandeau commun de la fiche et de la page du catalogue (même hauteur, mêmes fondus accent-tint, nom en bas, puces en haut à gauche sur desktop, retour rond sur mobile). Couche accent-tint unie (plus de fondu à gauche : aucun bord contre la barre de navigation) ; tout le visuel s'efface sur les 160 derniers px (utilité hero-fade-bottom) ; la grille chevauche le bas du bandeau sur desktop (HERO_OVERLAP_CLASSES)
  - ThemeBackdrop (nouveau) : fond teinté uni derrière l'en-tête et le bandeau, puis dégradé de 192 px vers le fond ; remplace le fond recopié dans les deux pages
  - Page du catalogue : même en-tête que la fiche (desktop seulement), « À propos » puis « Avis Steam » sur 2 parts sur 3 à partir de 1280 px, colonnes de même hauteur ; chargement aux mêmes places
  - GameImage : un bandeau n'est jamais agrandi (taille réelle comparée au cadre, au chargement et au redimensionnement : sinon posé à droite à sa taille, centré en hauteur) ; un jeu Steam sans fallbackUrl dont aucune image ne charge demande son image d'en-tête au serveur une fois par visite (getSteamFallbackImage : membre connecté, identifiant vérifié, jeu à lui, appdetails en cache, image vérifiée comme en R8)
  - Avis : histogramme et appreviews appelés en même temps ; carte avec 2 lignes d'étoiles (pourcentage ÷ 20 à la demi-étoile, StarRow extrait de StarRating, texte « 4 / 5 · 80 % d'avis positifs · 3 060 186 avis » à côté), courbe des 12 mois (ReviewTrend : trait accent-text de 2 px, bornes écrites, survol par mois, résumé et liste pour les lecteurs d'écran), puis « Avis en français » (libellé de Steam et 3 vrais avis) ou « Lire les avis sur Steam ». Barre positif / négatif retirée
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance, aucune migration, aucun prix
  - Page de test temporaire avec un jeu inventé et les vraies données de Steam, captures du sous-agent dans ../gameplay-captures/r11/ (catalogue Dota 2 et CS2, fiche RDR2, à 375, 1440 et 1920 px ; jeu récent à 1440) ; j'ai regardé 1440 px
  - Dota 2 : bandeau de 384 px, nom 138 px sous le haut du bandeau (puces au-dessus), library_hero 1920×620 affichée en 1360×384 (pas agrandie) ; aucun filter: blur sur une image
  - Étoiles Dota 2 : tous les avis 4 / 5 (80 %, 3 060 186 avis), 30 derniers jours 4 / 5 (75 %, 33 872 avis) ; courbe de 70 % (janv. 2026) à 78 % (déc. 2026), plus bas 65 % en mars ; RDR2 4,5 / 5 (92 %) et 5 / 5 sur 30 jours (97 %)
  - Fiche RDR2 : plus de ligne entre le bandeau et les cartes, bord uni contre la barre de navigation
  - Jeu récent (3527290) sans compte : un seul POST de Server Action, réponse vide, le dégradé reste (attendu)
  - Corrigé pendant les mesures : débordement horizontal de 17 px à 375 et 5 px à 1440 (bulles de survol des derniers mois de la courbe, maintenant calées à droite) ; plus aucun débordement
  - Reste : les 3 vrais avis en français (appreviews redirige toujours depuis ce PC), et la jaquette d'un jeu récent avec un vrai compte
- **Décision** : à valider. Les étoiles et la courbe viennent de l'histogramme (toutes langues, écrit sur la carte) ; le libellé de Steam est celui des avis en français, affiché à côté de « Avis en français ».

## 2026-12-02 — R12 : teinte exacte des fiches
- **Outil** : Claude Code, niveau 2 (plan unique R11 + R12 validé, enchaîné), avec un sous-agent pour les captures
- **Prompt** : chaque fiche prend la teinte exacte de son image (pas seulement l'un des 8 thèmes), avec des contrastes vérifiés sur les 360 teintes, et un curseur « Teinte » pour l'ajuster
- **Résultat** :
  - Migration 20261202120000_theme_hue.sql : colonne games.theme_hue (smallint, 0 à 359, facultative, contrainte games_theme_hue_range), droit UPDATE sur cette seule colonne, règle UPDATE réécrite à l'identique ; requête de contrôle en commentaire
  - Lecture de l'image : la teinte OKLCH moyenne des pixels proches du pic (detectImageColors remplace detectImageTheme et rend le thème nommé et la teinte) ; enregistrée à l'ajout d'un jeu (champ caché theme_hue) et au changement d'image ; sans couleur lue, le thème et la teinte ne changent pas
  - app/globals.css : bloc [data-hue] qui calcule accent, on-accent, accent-text et accent-tint depuis --game-hue (accent plus clair et texte sombre autour du jaune) ; lib/theme-scope.ts pose data-theme, data-hue et --game-hue sur la fiche, la page du catalogue, l'aperçu de l'ajout, la bannière du tableau de bord, GameCover et la fenêtre de suppression
  - « Couleur de la fiche » : choix « Couleur de l'image » (coché quand le jeu a une teinte), 8 pastilles (remettent la teinte à vide), curseur « Teinte » de 0 à 359 (flèches, Début, Fin, aria-valuetext) ; la page suit en direct, enregistrement au relâchement, ou une demi-seconde après la dernière touche au clavier
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur hors de app/globals.css, aucun any, aucune dépendance ; data-model.md décrivait déjà theme_hue comme codé (pas modifié)
  - Contrastes sur les 360 teintes (script de contrôle, tout passe), pire ratio par rôle : on-accent / accent 4,62:1 (190°), sur survol 6,60:1 (190°), sur pressé 5,76:1 (70°) ; accent-text sur background 9,54:1, surface 8,89:1, surface-2 8,26:1, accent-tint 8,28:1 (353°)
  - Page de test temporaire (supprimée), captures du sous-agent dans ../gameplay-captures/r12/ à 1440 px : teintes lues Dota 2 65°, CS2 59°, RDR2 29°, Stardew Valley 239° (bouton Enregistrer oklch(0.52 0.16 H), texte blanc, « Couleur de l'image » cochée) ; Hollow Knight : aucune couleur lue (image très sombre), la page garde le bleu ; j'ai regardé Dota 2
  - Corrigé pendant les vérifications : au clavier, chaque flèche lançait un enregistrement (10 appuis = 10 enregistrements) ; maintenant 10 appuis = un seul, la page suit en direct
  - À faire avec un vrai compte : exécuter la migration et sa requête de contrôle dans Supabase AVANT de déployer (la bibliothèque lit theme_hue), puis vérifier que le curseur, les pastilles et « Couleur de l'image » restent après rechargement
- **Décision** : à valider. Teinte en degrés OKLCH ; une pastille remet la teinte à vide ; une image sans couleur lisible ne change rien.

## 2026-12-02 — R13 : arrondis concentriques
- **Outil** : Claude Code, niveau 2 (enchaîné après R12, arrêt obligatoire sur le tableau d'audit), avec un sous-agent pour les captures avant / après
- **Prompt** : auditer les couples parent / enfant arrondis et appliquer rayon extérieur = rayon intérieur + écart (padding + bordure), avec des variables et des tokens, sans toucher aux couleurs, tailles ni mise en page
- **Résultat** :
  - Règle validée : **les cartes de la page restent à lg (14 px) partout ; dans une carte, ce sont les enfants qui s'adaptent ; les éléments flottants (menu, fenêtre, message, panneau) grandissent selon le calcul**. Les champs restent à md et leurs enfants s'adaptent.
  - app/globals.css : utilités rounded-nest (conteneur : calc(--radius-inner + --pad)) et rounded-nest-in (enfant : max(0, --radius-outer − --pad)) ; chaque composant pose ses variables avec les tokens (--radius-md, --radius-lg, --spacing(n) + 1 px de bordure)
  - Éléments flottants : menu déroulant 17 px (SelectMenu), fenêtre 19 px (Modal), message 23 px (Toast), panneau de recherche mobile 23 px (HeaderSearch)
  - Enfants dans une carte de 14 px avec 13 px d'écart : 1 px pour les jaquettes de l'aperçu de l'ajout (compact et carte), l'icône et les mini-jaquettes des lignes « Statuts », la jaquette de « À reprendre » à partir de 768 px
  - Enfants de champs : boutons − et + des heures 3 px, zone des étoiles 5 px (visible au focus), bouton Effacer de la recherche 8 px (visible au focus)
  - Non concernés : couples avec un écart de 14 px ou plus (cartes en p-4, p-5, p-6), cercles et pastilles rondes ; déjà conformes : GameCard, CatalogCard, images coupées par overflow-hidden
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur, taille ni mise en page modifiée ; aucune dépendance ; variables compilées à partir des tokens (vérifié dans le CSS de production)
  - Page de test temporaire (supprimée), captures avant / après du sous-agent dans ../gameplay-captures/r13/ (page entière, menu ouvert, fenêtre, message à 1440 px ; panneau de recherche à 375 px) ; rayons mesurés : 14 → 17, 19, 23 et 23 pour les éléments flottants ; 10 ou 14 → 1 pour les jaquettes et icônes ; 6 → 3, 10 → 5 et 10 → 8 pour les enfants des champs
- **Décision** : acceptée (tableau validé). Les jaquettes et icônes à 1 px paraissent carrées : c'est voulu (les cartes ne changent pas).

## 2026-12-02 — R14 : refonte « Le Classeur »
- **Outil** : Claude Code, niveau 2 (arrêt 3 sur la critique et 3 maquettes, choix de l'utilisateur, puis application), skills Impeccable et ui-ux-pro-max, sous-agents pour la critique, les directions A, B et C, les captures et la relecture finale
- **Prompt** : critique Impeccable écran par écran, 3 directions (ui-ux-pro-max seul, Impeccable seul, les deux ensemble) montrées en maquettes, puis appliquer la direction choisie à tous les écrans, sans changer données ni fonctionnement
- **Résultat** :
  - Critique : 27/40, 52 constats (3 graves : F23, F24, F45). Direction choisie : C « Le Classeur » ; arbitrages de l'utilisateur : fond légèrement bleu, contour teinté discret (45 %) plein au survol et au focus, pastilles pleines, écart de 16 px, au survol un reflet seul sans montée ; DESIGN.md : plus de petit titre au-dessus du titre de page, plus de trait à gauche de l'élément actif
  - app/globals.css : neutres à l'encre bleu nuit en oklch, statuts recalculés, --card-hue par thème, couleurs calculées frame, frame-tint, frame-muted, frame-subtle ; [data-hue] avec accent-text 0,79 et accent-tint 0,215 / 0,06 ; classes card-frame (carte de collection, image en retrait de 4 px, reflet holographique), card-frame-neutral, card-frame-dropped, tinted-page ; plus aucun halo sans décalage (shadow-nav-active supprimée) ; sélection, curseur, barre de défilement et accent-color aux couleurs de l'appli
  - Police : Archivo (axe de largeur, next/font, aucune dépendance) remplace Geist ; noms de jeux élargis (stretch-card), Geist Mono gardée pour les chiffres
  - Cartes encadrées de la couleur du jeu : bibliothèque (GameCard, ligne de stats fixe, cœur sans disque), Découvrir (cadre neutre, bleu si le jeu est déjà là), « À reprendre », miniatures de « Récemment modifiés », aperçu de l'ajout (cadre neutre puis teinte de l'image), mur de l'accueil ; fiche et page catalogue teintées (tinted-page)
  - En-tête de page sans petit titre (la donnée de la bibliothèque passe dessous) ; navigation : tuile et contour complet ; accueil : une carte annotée remplace les 3 cartes d'icônes
  - Corrections visuelles et de texte de la critique : F5, F9, F11, F14, F15, F19, F22, F24 (en partie), F33, F40, F44, F51
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur hors de app/globals.css, aucun any, aucune dépendance ; app/r14-maquettes et app/r14-test (pages temporaires) supprimées
  - Contrastes par script (deux réductions de gamut, le pire gardé), 8 thèmes et 360 teintes : texte au moins 4,5:1 partout (pires : subtle-foreground 5,77:1 sur accent-tint jaune, frame-subtle 6,35:1), on-accent 4,59:1, contour plein frame 4,83:1, border-input 3,72:1 ; contour au repos à 45 % décoratif
  - Captures dans ../gameplay-captures/r14/ : maquettes A, B, C (1440 px), avant / après de 7 écrans à 375 et 1440 px, aucun débordement
  - Relecture finale Impeccable : 7 corrections proposées, 6 faites (pastille neutre sur carte neutre ou Abandonnée, petites mentions teintées, légendes de l'accueil, cœur, « Pas noté » aligné, pastille « Dans ta bibliothèque ») ; reste à trancher : le badge « Ton jeu le plus joué » au-dessus du nom du bandeau
  - Hors R14 (fonctionnement), pour un ticket R15 : F8, F23, F25, F28, F31, F36, F38, F39, F41, F42, F45, F52. CHARTE.md (Inter) contredit DESIGN.md (Archivo) : signalé, pas modifié
- **Décision** : à valider sur les vraies pages connectées (cadres sur une bibliothèque de 30+ jeux, fiche CS2 avec Faceit).

## 2026-12-02 — R15 : corrections de fonctionnement de la critique
- **Outil** : Claude Code, niveau 2 (plan validé, puis enchaîné jusqu'au commit), captures sans sous-agent (un script, une passe)
- **Prompt** : corriger les constats de la critique Impeccable de R14 qui changent le fonctionnement (F8, F23, F25, F28, F31, F36, F38, F41, F42, F45, F52) et retirer les derniers petits titres du bandeau du tableau de bord
- **Résultat** :
  - Fiche (F23, F25, F28, F52) : brouillon partagé GameEditDraft entre « Mon avancement », le cœur du bandeau (GameFavoriteToggle) et le bloc de chiffres (LiveFigureBlock). « Modifications non enregistrées » à côté d'Enregistrer (pastille sur la barre mobile, annonce role="status") ; « Annuler les modifications » (type="reset", désactivé sans changement) remet tout, cœur compris ; le bloc de chiffres suit statut, heures et note ; Ctrl+Entrée / Cmd+Entrée enregistre ; quitter avec des changements : alerte du navigateur (onglet, rechargement) ou fenêtre « Quitter sans enregistrer ? » (liens de l'appli et recherche de l'en-tête). HoursInput, StarRatingInput et StatusPicker acceptent une valeur venue de l'extérieur (l'ajout ne change pas)
  - Recherche (F45, F42, F52) : « Rechercher » retiré de la barre du bas (4 cases) ; loupe de l'en-tête « Rechercher dans ma bibliothèque… », masquée sur la page d'un jeu du catalogue ; « / » met le curseur dans la recherche de la page (en-tête, « Filtrer par nom… » sur la bibliothèque, catalogue sur Découvrir ; sous 1024 px, ouvre le panneau), jamais pendant une saisie ; « / » indiqué à droite du champ sur desktop
  - Connexion et inscription (F8) : PasswordInput, bouton œil de 44 px (aria-pressed, « Afficher / Masquer le mot de passe »), icônes EyeIcon et EyeOffIcon dessinées à la main
  - Faceit (F31) : « Retirer ce pseudo » avec la fenêtre de confirmation (bande à la couleur de la fiche), attente « Retrait… » ; ConfirmDialog accepte une autre icône et un autre libellé d'annulation
  - Ajout (F36) : l'aide n'apparaît que si le nom est celui d'un de mes jeux (majuscules ignorées) : « Déjà sur PC Steam : on ajoutera seulement la nouvelle plateforme »
  - Découvrir (F38, F41) : « Tu y as peut-être joué ? » prend les populaires et nouveautés suivants, jamais affichés plus haut et que je n'ai pas, et disparaît s'il en reste moins de 4 (jusqu'à 18 appels Steam de plus, en cache une heure) ; « À venir » : « Aujourd'hui » pour la date du jour (Paris), « Bientôt » sans jour précis
  - Tableau de bord : plus de petit titre au-dessus du titre du bandeau vide (« Bienvenue sur GAMEPLAY », « Ton jeu le plus joué »)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance, aucune migration
  - Page de test temporaire (supprimée), captures dans ../gameplay-captures/r15/ (fiche modifiée et connexion à 375 et 1440 px, barre du bas à 375 px), avec contrôles dans la page : bandeau à « 121 h · Terminé » après la saisie, message annoncé, « Annuler les modifications » actif, 4 cases dans la barre du bas, mot de passe en texte et aria-pressed="true" ; aucun débordement
  - Dates de « À venir » testées sur 11 cas (« 2 déc. 2026 » → Aujourd'hui le 02/12, « décembre 2026 », « T1 2027 », « 2027 » → Bientôt)
  - À tester avec un vrai compte : enregistrer après « Annuler les modifications », la fenêtre « Quitter sans enregistrer ? » depuis la navigation, « Retirer ce pseudo » Faceit, la rangée « Tu y as peut-être joué ? » avec les vraies données de Steam. Le bouton « Précédent » du navigateur n'est pas intercepté (limite de Next.js)
- **Décision** : à valider. « / » va aussi dans la recherche propre à la bibliothèque et à Découvrir (validé avec le plan).

## 2026-12-02 — R16 : bandeaux façon Steam, couleur douce et Découvrir compact
- **Outil** : Claude Code, niveau 2 (maquettes, choix du style, plan validé, puis enchaîné jusqu'au commit), captures sans sous-agent (un script, une passe)
- **Prompt** : choisir sur maquettes un style de bandeau façon bibliothèque Steam (A, B ou C) avec le logo officiel, l'appliquer à la fiche, au catalogue et au tableau de bord ; donner aux images ternes une couleur douce (intensité) ; Découvrir sans grand bandeau ; « Récemment modifiés » sans lignes étirées
- **Résultat** :
  - Maquettes (étape A) : 3 styles × 4 jeux (CS2, RDR2, PUBG, Dota 2) et Découvrir compact, captures à 1440 px dans ../gameplay-captures/r16/maquettes/ ; logos Steam vérifiés (logo.png et logo_2x.png en 200 pour les 4 jeux, PNG transparents ; CS2, RDR2 et PUBG dans un cadre 16:9 aux grandes marges, Dota 2 serré). Style choisi : A, « Bibliothèque Steam »
  - Bandeau (HeroBanner refait, DashboardHero) : image entière et nette, hauteur = largeur ÷ 3,1 (320 à 560 px), sous l'en-tête transparent ; un dégradé accent-tint à gauche (45 %) et un court en bas (96 px) ; plus de fondu des bords (option fade de GameImage, utilités image-fade et hero-fade-bottom retirées). Mobile : bande d'image de 220 px, le reste dessous
  - Logo officiel (GameLogo, h1 ou h2, texte alternatif = nom) : cadre 16:9 recadré au milieu, logo serré en entier ; lisibilité mesurée dans le navigateur : tel quel si la moitié des pixels atteint 3:1 sur accent-tint, sinon halo clair (token --logo-halo, utilité logo-halo), sinon le nom en texte ; nom en texte sans logo, en cas de 404 ou de lenteur. Mesuré : CS2 halo, BG3 halo, RDR2, PUBG, Dota 2, Stardew tels quels
  - Couleur douce : colonne games.theme_intensity (migration 20261202180000_theme_intensity.sql, droit UPDATE sur cette colonne seulement, règle RLS réécrite à l'identique) ; détection (lib/image-theme.ts) qui garde les pixels peu saturés et mesure l'intensité (3e quartile de la saturation OKLCH, racine carrée, 25 à 100). Mesuré sur 16 jaquettes : CS2, RDR2, Cyberpunk 100 ; Dota 2 75 ; ELDEN RING 65 ; PUBG 45 (teinte 70°, brun) ; Hollow Knight 40 ; Limbo toujours sans teinte. CSS : la saturation de chaque rôle est multipliée par --game-intensity, la clarté ne change pas. Enregistrée avec la teinte (ajout, « Changer l'image », « Couleur de l'image ») ; curseur « Intensité » sous « Teinte » ; les pastilles remettent teinte et intensité à vide ; la page du catalogue utilise l'intensité détectée
  - Découvrir : une ligne titre + recherche (PageHeader, nouvel emplacement besideTitle, 480 px), « À la une » (3 populaires que je n'ai pas, capsule 616 × 353 jamais agrandie, 2 sur tablette, 1 sur mobile), la rangée Populaires commence après eux
  - Tableau de bord : « Récemment modifiés » à hauteur naturelle (le tableau ne s'étire plus, la carte reste plus courte) ; dates relatives en Archivo ; Geist Mono seulement sur les nombres (« 7 jeux », « 64 h de jeu », « aucun avis »)
- **Vérification** :
  - npm run lint et npm run build passent ; aucune couleur en dur, aucun any, aucune dépendance
  - scripts/check-theme-contrast.mjs : 360 teintes × intensités 25 à 100 % (pas de 5), réduction de gamut par canal et CSS Color 4 : toutes les paires passent (pire : bouton principal 4,62:1 à 190°, intensité 100 %)
  - Captures avant / après à 375 et 1440 px dans ../gameplay-captures/r16/ (fiche CS2 avec halo, fiche PUBG brune, catalogue RDR2, tableau de bord, Découvrir), page de test temporaire supprimée, aucun débordement
  - À tester avec un vrai compte : lancer la migration puis la requête de contrôle ; « Couleur de l'image » sur PUBG (les jeux déjà enregistrés gardent une intensité vide = 100 %) ; le curseur « Intensité » ; un jeu sans logo Steam (lien collé)
- **Décision** : style A « Bibliothèque Steam » ; halo clair pour un logo sombre, sinon le nom en texte ; bandeau mobile avec le texte sous l'image ; PageHeader reçoit un emplacement besideTitle (non prévu au plan : la recherche de Découvrir sur la ligne du titre)
