# PROJECT.md — GAMEPLAY

## Proposition de valeur
Pour les joueurs qui ont des jeux sur plusieurs plateformes, GAMEPLAY est une bibliothèque perso qui met tous leurs jeux dans une seule liste, avec la plateforme, le statut, les heures, une note et un avis. Contrairement à Steam ou Epic, qui ne montrent que leurs propres jeux, GAMEPLAY regroupe tout et gère aussi les jeux sans fin avec le statut « En rotation ».

## Énoncé du problème
Les joueurs qui ont des jeux sur plusieurs plateformes ne savent plus ce qu'ils ont ni où ils en sont, parce que leurs jeux sont répartis entre plusieurs launchers et que les jeux gratuits ou en promo s'accumulent. Résultat : ils oublient des jeux, en rachètent parfois un qu'ils avaient déjà, et relancent toujours le même.

## Persona principal
**Matteo, 22 ans, en bachelor informatique en alternance (support IT).**
- Contexte : il joue environ 15 heures par semaine sur PC, surtout le soir et le week-end. Ses jeux sont sur Steam et Epic. Il joue à CS2, Minecraft, Fortnite, Football Manager 27, GeoGuessr et GTA 6.
- Objectifs : savoir d'un coup d'œil quels jeux il a et où, suivre où il en est, ne pas perdre son temps libre à chercher quoi lancer.
- Frustrations : les jeux gratuits d'Epic qu'il récupère sans jamais les ouvrir, une bibliothèque Steam qui déborde, aucune trace de ce qu'il a pensé d'un jeu.
- Citation : « Entre les jeux gratuits d'Epic et mes promos Steam, j'ai plus de 100 jeux et je ne sais même plus ce que j'ai, alors je relance toujours CS. »

## Must have
- Inscription, connexion et déconnexion (Supabase Auth, email et mot de passe)
- Ajouter un jeu : nom, plateforme, genre, statut (saisie à la main)
- Modifier un jeu : statut, heures, note, avis, favori
- Supprimer un jeu
- Filtrer la bibliothèque par statut et par plateforme
- Chercher un jeu par son nom
- Tableau de bord : nombre de jeux par statut, total d'heures, jeu le plus joué, derniers jeux ajoutés ou modifiés
- Site responsive, pensé d'abord pour le mobile, qui suit DESIGN.md
- Chaque joueur ne voit que ses propres jeux (RLS)

## Should / Could have
- S : une couleur de thème par jeu, choisie dans la palette de DESIGN.md ; la fiche du jeu prend cette couleur. Elle est proposée automatiquement d'après l'image du jeu (orange pour CS2, rouge pour Red Dead Redemption 2) et je peux la changer.
- S : vraies images des jeux : un bouton « Trouver l'image » cherche le jeu dans le catalogue public de Steam (sans clé ni compte) et me propose les jaquettes trouvées ; pour un jeu absent de Steam, je colle le lien d'une image (`https://`). La jaquette, la fiche (bandeau), le tableau de bord, l'accueil et les pages de connexion affichent ces images.
- S : favoris et répartition par plateforme sur le tableau de bord
- S : filtres par genre et par favoris
- C : bouton « À quoi je joue ce soir ? » qui tire au hasard un jeu « À jouer »
- C : recherche dans la base RAWG pour remplir le genre tout seul et trouver les images des jeux absents de Steam (API externe avec clé, bonus)
- C : trier la bibliothèque par date d'ajout, par note ou par heures

Ajouts après le MVP (décembre 2026, inspirés d'une appli de collection de jeux) :
- S : page **Découvrir** : nouveautés, jeux populaires et sorties à venir, tirés du catalogue public de Steam (sans clé). Chaque jeu montre sa jaquette, son nom et sa date de sortie, avec « Ajouter » (la page d'ajout est pré-remplie avec le nom et l'image) ou « Dans ta bibliothèque ». Une ligne « Tu y as peut-être joué » reprend les jeux populaires que je n'ai pas encore, pour me rappeler ceux auxquels j'ai joué.
- S : **recherche dans le catalogue Steam** depuis Découvrir, et une page pour chaque jeu du catalogue (jaquette, bannière, description courte, date de sortie, genres, plateformes Steam, avis Steam).
- S : **avis Steam** : sur la page d'un jeu du catalogue et sur ma fiche (si le jeu a un identifiant Steam), la note globale Steam (« Très positives, 87 % ») et 3 avis en français, avec un lien vers Steam. Ce sont les avis publics de Steam, pas ceux des membres de GAMEPLAY.
- S : **stats Faceit sur CS2** : je relie mon pseudo Faceit, et la fiche de CS2 montre mon niveau, mon ELO, mon K/D, mon pourcentage de victoires et mes 5 derniers matchs (lecture seule, API officielle de Faceit avec une clé gardée côté serveur).

## Won't have (pas cette fois)
- Amis et profils publics
- Messagerie entre joueurs
- Import automatique depuis Steam, Epic ou PlayStation (importer la liste de mes jeux et mes heures ; chercher l'image d'un jeu que j'ai ajouté moi-même est le Should « vraies images des jeux »)
- Suivi automatique du temps de jeu
- Rangs et classements en jeu (seule exception : l'affichage en lecture seule de mes stats Faceit sur CS2, voir Should)
- Avis et notes des autres membres de GAMEPLAY (il faudrait des profils publics et de la modération) : les avis affichés sont ceux de Steam

## Hors périmètre
- Pas de prix, d'alertes promo ni d'achat de jeux (même si les données de Steam contiennent des prix, ils ne sont jamais affichés)
- Pas de compte administrateur ni de modération
- Pas d'appli mobile à installer : le site responsive suffit
- Rien de ce qui est listé dans « Won't have »

## Entités métier et relations
- **profiles** : le joueur connecté, relié à `auth.users` de Supabase. Il a un pseudo obligatoire et unique, demandé à l'inscription. Le profil est créé tout seul à l'inscription.
- **games** : un jeu de MON catalogue. Chaque joueur a son propre catalogue : il n'y a pas de catalogue partagé. Un jeu a un nom, un genre, une couleur de thème (`bleu` par défaut, Should) et un lien d'image (facultatif, Should).
- **library_entries** : un jeu sur une plateforme précise. Elle garde la plateforme, le statut, les heures, la note, l'avis, le favori, la date d'ajout et la date de modification.
- Relations : un profil a plusieurs `games` (un-à-plusieurs). Un `game` a une ou plusieurs `library_entries`, une par plateforme (un-à-plusieurs).

Exemple : Matteo a Minecraft une seule fois dans ses `games`. S'il l'a sur PC et sur Switch, il a deux lignes dans `library_entries`, chacune avec ses heures, son statut et sa note. Un autre joueur qui ajoute Minecraft a son propre « Minecraft », sans lien avec celui de Matteo.

Règles sur les données :
- Un joueur ne peut pas avoir deux fois le même jeu sur la même plateforme.
- À l'ajout, si j'ai déjà un jeu du même nom dans mes `games` (majuscules ignorées), on le réutilise au lieu d'en créer un deuxième.
- Chaque joueur ne voit et ne modifie que ses propres `games` et `library_entries`.
- Plateformes (liste fixe) : PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile. « PC (autre) » sert aux jeux PC qui ont leur propre launcher, comme Minecraft ou les jeux Battle.net, Riot et EA.
- Genres (liste fixe) : FPS, Battle Royale, Bac à sable, Gestion / Sport, Action-Aventure, Culture / Quiz, Autre.
- Statuts : À jouer, En cours, Terminé, En rotation, En pause, Abandonné. « En rotation » sert aux jeux sans fin auxquels on revient souvent (CS2, Fortnite, GeoGuessr).
- Heures : nombre entier, 0 ou plus.
- Note : facultative, de 0,5 à 5 étoiles, par demi-étoile. En base, elle est stockée en nombre entier de 1 à 10 (1 = une demi-étoile, donc 2,5 étoiles = 5).

## User stories Must
- **US-01** — En tant que joueur, je veux créer un compte et me connecter, afin de retrouver ma bibliothèque sur tous mes appareils.
- **US-02** — En tant que joueur, je veux ajouter un jeu (nom, plateforme, genre, statut), afin de ne plus oublier ce que j'ai.
- **US-03** — En tant que joueur, je veux modifier un jeu (statut, heures, note, avis, favori), afin de suivre où j'en suis.
- **US-04** — En tant que joueur, je veux supprimer un jeu, afin de garder une liste à jour.
- **US-05** — En tant que joueur, je veux filtrer ma bibliothèque par statut et par plateforme, afin de voir vite ce que j'ai sur Steam ou ce qu'il me reste à jouer.
- **US-06** — En tant que joueur, je veux chercher un jeu par son nom, afin de le retrouver en quelques secondes.
- **US-07** — En tant que joueur, je veux un tableau de bord, afin d'avoir une vue d'ensemble de ma bibliothèque.

## Critères d'acceptation clés

### US-01 — Compte et connexion
- Étant donné que je n'ai pas de compte, quand je m'inscris avec un pseudo, un email et un mot de passe valides, alors mon compte et mon profil sont créés et j'arrive sur /dashboard.
- Étant donné que le pseudo « matteo » est déjà pris, quand je m'inscris avec ce pseudo, alors le message « Ce pseudo est déjà pris » s'affiche et aucun compte n'est créé.
- Étant donné que je me trompe de mot de passe, quand je valide, alors le message « Email ou mot de passe incorrect » s'affiche et je reste sur /login.
- Étant donné que je suis connecté, quand je clique sur « Se déconnecter », alors je reviens à l'accueil et /dashboard n'est plus accessible.

### US-02 — Ajouter un jeu
- Étant donné que je suis connecté, quand je remplis le nom, la plateforme, le genre et le statut puis valide, alors le jeu apparaît dans ma bibliothèque.
- Étant donné que CS2 est déjà dans ma bibliothèque sur PC Steam, quand je l'ajoute encore sur PC Steam, alors le message « Déjà dans ta bibliothèque » s'affiche et rien n'est créé.
- Étant donné que le nom est vide, quand je valide, alors un message d'erreur s'affiche sous le champ et rien n'est enregistré.
- Étant donné que j'ai déjà Minecraft sur PC (autre), quand j'ajoute « minecraft » sur Switch, alors une nouvelle ligne est créée pour la Switch et aucun doublon de Minecraft n'est créé dans mes `games`.

### US-03 — Modifier un jeu
- Étant donné un jeu de ma bibliothèque, quand je mets le statut « En rotation » et 850 heures puis j'enregistre, alors la fiche et la liste montrent les nouvelles valeurs.
- Étant donné un jeu sans note, quand je clique sur la quatrième étoile puis j'enregistre, alors le jeu affiche 4 étoiles sur 5.
- Étant donné un jeu sans note, quand je clique sur la moitié gauche de la troisième étoile puis j'enregistre, alors le jeu affiche 2,5 étoiles.
- Étant donné que je mets -5 heures, quand j'enregistre, alors un message d'erreur s'affiche et rien n'est modifié.
- Étant donné que je mets un jeu en favori, quand je reviens sur ma bibliothèque, alors il est marqué comme favori.

### US-04 — Supprimer un jeu
- Étant donné un jeu de ma bibliothèque, quand je clique sur « Supprimer » puis je confirme, alors il disparaît de ma liste et du tableau de bord.
- Étant donné que j'annule la confirmation, quand la fenêtre se ferme, alors le jeu est toujours là.

### US-05 — Filtrer
- Étant donné des jeux sur plusieurs plateformes, quand je choisis le filtre « PC Epic », alors seuls mes jeux Epic s'affichent.
- Étant donné que je combine « À jouer » et « PC Steam », quand j'applique les filtres, alors seuls les jeux Steam à jouer s'affichent.
- Étant donné qu'aucun jeu ne correspond, quand j'applique un filtre, alors le message « Aucun jeu pour ce filtre » s'affiche avec un lien pour effacer les filtres.

### US-06 — Rechercher
- Étant donné que GeoGuessr est dans ma bibliothèque, quand je tape « geo », alors GeoGuessr apparaît.
- Étant donné que je tape un nom qui n'est pas dans ma bibliothèque, quand la recherche se lance, alors le message « Aucun jeu trouvé » s'affiche avec un bouton « Ajouter ce jeu ».

### US-07 — Tableau de bord
- Étant donné une bibliothèque remplie, quand j'ouvre /dashboard, alors je vois le nombre de jeux par statut, le total d'heures, le jeu le plus joué et les 5 derniers jeux ajoutés ou modifiés.
- Étant donné une bibliothèque vide, quand j'ouvre /dashboard, alors le message « Ta bibliothèque est vide » s'affiche avec un bouton « Ajouter mon premier jeu ».

### Sécurité (toutes les stories)
- Étant donné que je ne suis pas connecté, quand j'ouvre /dashboard ou /library, alors je suis renvoyé vers /login.
- Étant donné deux comptes différents, quand l'un regarde sa bibliothèque, alors il ne voit jamais les jeux de l'autre.

## Écrans et parcours
| Page | Adresse | Contenu |
|---|---|---|
| Accueil | `/` | Présentation, boutons « Créer un compte » et « J'ai déjà un compte » |
| Connexion | `/login` | Formulaire de connexion |
| Inscription | `/signup` | Formulaire d'inscription |
| Tableau de bord | `/dashboard` | Jeu le plus joué, total d'heures, jeux par statut, derniers jeux |
| Bibliothèque | `/library` | Liste de mes jeux, recherche et filtres |
| Ajouter un jeu | `/library/new` | Formulaire d'ajout |
| Fiche d'un jeu | `/library/[id]` | Voir, modifier ou supprimer un jeu |

Parcours principal : Accueil → Connexion → Tableau de bord → Ajouter un jeu → Bibliothèque filtrée → Fiche du jeu.

Chaque liste prévoit trois états : vide, chargement et erreur avec un bouton « Réessayer » (voir DESIGN.md). Les maquettes (desktop, mobile, états) sont dans `docs/screens/`.

### User flow
On entre par l'accueil (`/`) ou par un lien direct vers une page protégée. On sort quand le jeu est enregistré et à jour. Les branches : pas connecté, mauvais mot de passe, formulaire invalide, jeu déjà présent, filtre sans résultat, suppression.

```mermaid
flowchart TD
    A(["Entrée : accueil /"]) --> B{"Connecté ?"}
    Z(["Entrée : lien direct vers /dashboard ou /library"]) --> B
    B -->|Non| C["/login : Connexion"]
    C --> D{"Identifiants valides ?"}
    D -->|Non| E["Message « Email ou mot de passe incorrect »"]
    E --> C
    D -->|Oui| F["/dashboard : Tableau de bord"]
    B -->|Oui| F
    F --> G["/library/new : Ajouter un jeu"]
    G --> H{"Formulaire valide ?"}
    H -->|"Non : nom vide"| I["Erreur sous le champ"]
    I --> G
    H -->|Oui| J{"Déjà présent sur cette plateforme ?"}
    J -->|Oui| K["Message « Déjà dans ta bibliothèque »"]
    K --> G
    J -->|Non| L["/library : Bibliothèque"]
    F --> L
    L --> M{"Recherche ou filtre"}
    M -->|Aucun résultat| N["« Aucun jeu pour ce filtre » et bouton Effacer les filtres"]
    N --> L
    M -->|Résultats| O["/library/[id] : Fiche du jeu"]
    O --> P["Modifier statut, heures, note, avis, favori"]
    P --> Q(["Sortie : jeu à jour dans la bibliothèque"])
    O --> R{"Supprimer ce jeu ?"}
    R -->|Annuler| O
    R -->|Confirmer| L
```

## Couverture du socle
| Exigence | Couverture |
|---|---|
| Authentification | US-01, Supabase Auth |
| BDD et 2 entités reliées | `games` et `library_entries`, reliées à `profiles` |
| CRUD | US-02, US-03, US-04 |
| Recherche et filtrage | US-05, US-06 |
| Espace personnel | US-07, tableau de bord |
| Responsive et Design System | DESIGN.md, mobile d'abord |
| Git et déploiement | GitHub et Vercel |

## Décisions et hypothèses
- Saisie à la main pour le MVP. La recherche RAWG reste un bonus, à faire seulement quand le MVP marche.
- Une seule plateforme par ligne : si j'ai Minecraft sur PC et sur Switch, ça fait deux lignes dans la base, chacune avec son statut, ses heures et sa note.
- Une carte par jeu : à l'écran, Minecraft sur PC et sur Switch reste un seul jeu (une carte, compté une fois partout). Ses heures sont le total de ses plateformes ; son statut et sa note sont ceux de sa plateforme principale (celle qui a le plus d'heures). Le détail de chaque plateforme se règle sur la fiche (« Mes plateformes »). Règles complètes dans DESIGN.md, « Un jeu, plusieurs plateformes ».
- Note en étoiles, avec des demi-étoiles. Heures tapées à la main.
- Hypothèse à vérifier avec trois joueurs : le filtre par plateforme sert plus que la recherche par nom.
- Chacun son catalogue : pas de catalogue de jeux partagé. Chaque joueur crée et modifie ses propres jeux. Les règles de sécurité sont plus simples (chacun ne touche qu'à ses données), et personne ne peut changer le jeu d'un autre. Le même jeu peut donc exister une fois par joueur. Découvrir et la page d'un jeu du catalogue (Should) affichent le catalogue public de **Steam** en lecture seule : ce n'est pas un catalogue GAMEPLAY partagé, rien n'est enregistré en base, et un jeu n'entre dans `games` que quand je l'ajoute moi-même.
- Pseudo obligatoire et unique, demandé à l'inscription.
- Images des jeux (Should) : gardées sur le jeu (`games`), qui appartient au joueur : soit l'identifiant Steam du jeu (`steam_app_id`, d'où l'appli tire la jaquette et la bannière), soit un lien collé (`image_url`, qui doit commencer par `https://`). La recherche passe par le catalogue public de Steam, appelé depuis le serveur, sans clé : rien de secret à protéger. Sans image, ou si l'image ne charge pas, la carte garde le dégradé aux couleurs du jeu. Sur l'accueil et les pages de connexion, quelques jaquettes officielles de jeux connus servent d'illustration (projet d'école, non commercial). RAWG reste un bonus (Could).
- Découvrir, page du catalogue et avis Steam (Should) : mêmes règles que les images. Adresses publiques de Steam, appelées depuis le serveur, sans clé, avec un cache ; les prix ne sont jamais lus ni affichés.
- Stats Faceit (Should) : c'est la **seule API avec une clé**. La clé est gardée côté serveur (variable `FACEIT_API_KEY`, jamais `NEXT_PUBLIC_`, jamais dans le code). L'appli lit seulement mes propres stats publiques, en lecture seule ; c'est l'exception à « Rangs et classements en jeu » (Won't have), qui reste exclu pour tout le reste (aucun classement entre joueurs, aucun rang calculé par l'appli).

## Après le MVP : idées à garder
Rien de cette partie n'entre dans le MVP noté. Ces idées restent pour après la livraison.
- Amis : ajouter un ami avec son pseudo et voir sa collection, sans pouvoir la modifier. Il faudra une table des amitiés, des demandes à accepter et de nouvelles règles d'accès pour lire les jeux d'un ami. « Amis et profils publics » reste dans « Won't have » pour le MVP.
- Suggestions : une page qui propose des jeux qui pourraient me plaire, d'après les genres et les notes de ma bibliothèque. Il faudra une base de jeux externe (RAWG ou SteamGridDB), car l'appli ne connaît que mes jeux. La page Découvrir (Should) en est la première étape : nouveautés, populaires et à venir, sans personnalisation.

## Après le cours : la v2 en application `.exe`
Le cours note une application web en ligne (Vercel). La v2 transformera la même appli en logiciel Windows, une fois le MVP livré. Rien de cette partie n'entre dans le MVP noté.
- Emballer l'appli web en `.exe` avec Tauri ou Electron (choix à faire au moment de la v2).
- Détecter automatiquement les jeux installés sur le PC en lisant les dossiers de Steam, d'Epic et des autres launchers. Seul un `.exe` peut le faire : un site n'a pas accès au disque.
- Lancer un jeu depuis sa fiche (bouton « Jouer »).
- Importer ses jeux et ses heures depuis l'API officielle de Steam (possible aussi dans la version web, avec une clé d'API). Epic n'a pas d'API publique.
- Images des jeux (bannières, logos, jaquettes) via l'API de SteamGridDB, pour avoir des fiches comme ma référence Red Dead Redemption 2. À comparer avec RAWG.
- Si la base de données doit changer pour la v2, on le décidera à ce moment-là.
