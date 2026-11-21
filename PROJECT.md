# PROJECT.md : GAMEPLAY

GAMEPLAY est mon projet fil rouge (sujet GameBacklog) : une appli web où je range tous mes jeux, quelle que soit la plateforme, et où je note où j'en suis sur chacun.

## Proposition de valeur
Pour les joueurs qui ont des jeux sur plusieurs launchers et consoles, GAMEPLAY est une bibliothèque personnelle qui réunit tous leurs jeux dans une seule liste, avec la plateforme, le statut, les heures jouées, une note et un avis. Contrairement à Steam ou Epic, qui n'affichent que leurs propres jeux, GAMEPLAY regroupe tout et gère aussi les jeux sans fin grâce au statut « En rotation ».

## Énoncé du problème
Les joueurs qui ont des jeux sur plusieurs plateformes ne savent plus ce qu'ils possèdent ni où ils en sont, parce que leur bibliothèque est répartie entre plusieurs launchers et que les jeux gratuits ou en promo s'accumulent. Ils oublient des jeux, en rachètent parfois un qu'ils avaient déjà, et finissent par relancer toujours le même.

## Persona principal
Matteo, 22 ans, en bachelor informatique en alternance (support IT).

Il joue environ 15 heures par semaine sur PC, surtout le soir et le week-end. Ses jeux sont sur Steam et sur Epic, et il joue à CS2, Minecraft, Fortnite, Football Manager 27, GeoGuessr et GTA 6. La plupart de ces jeux ne se terminent jamais : il y revient régulièrement.

Il veut savoir en un coup d'œil quels jeux il a et sur quel launcher, suivre où il en est, et ne pas perdre son temps libre à chercher quoi lancer. Ce qui l'agace : les jeux gratuits d'Epic qu'il récupère sans jamais les ouvrir, une bibliothèque Steam qui déborde, et aucune trace de ce qu'il a pensé d'un jeu.

> « Entre les jeux gratuits d'Epic et mes promos Steam, j'ai plus de 100 jeux et je ne sais même plus ce que j'ai, alors je relance toujours CS. »

## MVP : priorisation MoSCoW

### Must have
- Inscription, connexion et déconnexion (Supabase Auth, email et mot de passe)
- Ajouter un jeu à sa bibliothèque : nom, plateforme, genre, statut (saisie manuelle)
- Modifier un jeu : statut, heures jouées, note, avis, favori
- Supprimer un jeu de sa bibliothèque
- Filtrer la bibliothèque par statut et par plateforme
- Rechercher un jeu par son nom
- Tableau de bord : nombre de jeux par statut, total d'heures, jeu le plus joué, derniers jeux ajoutés ou modifiés
- Interface responsive, pensée d'abord pour le mobile, conforme à DESIGN.md
- Données protégées : chaque utilisateur ne voit que sa propre bibliothèque (RLS)

### Should have
- Thème visuel par jeu : chaque jeu a une couleur choisie dans la palette de DESIGN.md (bleu, rouge, rose, orange, jaune, vert, cyan, violet), et sa fiche prend cette couleur
- Afficher les favoris sur le tableau de bord
- Répartition des jeux par plateforme sur le tableau de bord
- Filtrer par genre et par favoris

### Could have
- Bouton « À quoi je joue ce soir ? » qui tire au hasard un jeu « À jouer »
- Recherche dans la base RAWG pour remplir la jaquette et le genre automatiquement (API externe, bonus), et afficher l'image du jeu dans le bandeau de sa fiche
- Trier la bibliothèque par date d'ajout, par note ou par heures

### Won't have (this time)
- Amis et profils publics
- Messagerie entre joueurs
- Import automatique depuis Steam, Epic ou PlayStation
- Suivi automatique du temps de jeu
- Rangs et classements en jeu

## Hors périmètre (ne pas implémenter)
- Pas de prix, d'alertes promo ni d'achat de jeux
- Pas de compte administrateur ni de modération
- Pas d'application mobile native : le site responsive suffit
- Aucune des fonctionnalités listées en « Won't have »

## Entités métier

- **profiles** : l'utilisateur connecté, relié à `auth.users` de Supabase. Il a un pseudo et il est créé automatiquement à l'inscription.
- **games** : un jeu, enregistré une seule fois pour tout le monde. Il a un nom, un genre et un thème de couleur (`bleu` par défaut, Should) ; la jaquette RAWG viendra plus tard (Could).
- **library_entries** : un jeu dans la bibliothèque d'un utilisateur. Une entrée garde la plateforme, le statut, les heures jouées, la note, l'avis, le favori, la date d'ajout et la date de modification.

Un profil a plusieurs `library_entries`. Chaque `library_entry` pointe vers un seul `game`, et un même `game` peut se trouver dans la bibliothèque de plusieurs utilisateurs.

Règles sur les données :
- Un utilisateur ne peut pas avoir deux fois le même jeu sur la même plateforme.
- À l'ajout, si un jeu du même nom existe déjà dans `games` (sans tenir compte des majuscules), on le réutilise au lieu d'en créer un deuxième.
- Plateformes (liste fixe) : PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile. « PC (autre) » couvre les jeux PC qui ont leur propre launcher, comme Minecraft ou les jeux Battle.net, Riot et EA.
- Genres (liste fixe) : FPS, Battle Royale, Bac à sable, Gestion / Sport, Action-Aventure, Culture / Quiz, Autre.
- Statuts : À jouer, En cours, Terminé, En rotation, En pause, Abandonné. « En rotation » sert aux jeux sans fin auxquels on revient régulièrement (CS2, Fortnite, GeoGuessr).
- Heures jouées : nombre entier, 0 ou plus.
- Note : facultative, de 0,5 à 5 étoiles par demi-étoile (0,5, 1, 1,5… 5). En base, elle est stockée en nombre entier de 1 à 10, où 1 vaut une demi-étoile : 2,5 étoiles donnent 5.

## User stories (Must)
- **US-01** : En tant que joueur, je veux créer un compte et me connecter, afin de retrouver ma bibliothèque sur tous mes appareils.
- **US-02** : En tant que joueur, je veux ajouter un jeu (nom, plateforme, genre, statut), afin de ne plus oublier ce que je possède.
- **US-03** : En tant que joueur, je veux modifier un jeu (statut, heures, note, avis, favori), afin de suivre où j'en suis.
- **US-04** : En tant que joueur, je veux supprimer un jeu, afin de garder une liste à jour.
- **US-05** : En tant que joueur, je veux filtrer ma bibliothèque par statut et par plateforme, afin de voir vite ce que j'ai sur Steam ou ce qui reste à jouer.
- **US-06** : En tant que joueur, je veux chercher un jeu par son nom, afin de le retrouver en quelques secondes.
- **US-07** : En tant que joueur, je veux un tableau de bord de ma bibliothèque, afin d'en avoir une vue d'ensemble.

## Critères d'acceptation

### US-01 : Compte et connexion
- Étant donné que je n'ai pas de compte, quand je m'inscris avec un email et un mot de passe valides, alors mon compte et mon profil sont créés et j'arrive sur /dashboard.
- Étant donné que je me trompe de mot de passe, quand je valide la connexion, alors le message « Email ou mot de passe incorrect » s'affiche et je reste sur /login.
- Étant donné que je suis connecté, quand je clique sur « Se déconnecter », alors je reviens sur l'accueil et /dashboard n'est plus accessible.

### US-02 : Ajouter un jeu
- Étant donné que je suis connecté, quand je remplis le nom, la plateforme, le genre et le statut puis valide, alors le jeu apparaît dans ma bibliothèque avec ces informations.
- Étant donné que CS2 est déjà dans ma bibliothèque sur PC Steam, quand je l'ajoute une deuxième fois sur PC Steam, alors le message « Déjà dans ta bibliothèque » s'affiche et rien n'est créé.
- Étant donné que le champ nom est vide, quand je valide, alors un message d'erreur s'affiche sous le champ et rien n'est enregistré.
- Étant donné que Minecraft existe déjà dans `games`, quand j'ajoute « minecraft », alors mon entrée pointe vers ce jeu existant et aucun doublon n'est créé dans `games`.

### US-03 : Modifier un jeu
- Étant donné un jeu dans ma bibliothèque, quand je change son statut en « En rotation » et ses heures en 850 puis enregistre, alors la fiche et la liste affichent les nouvelles valeurs.
- Étant donné un jeu sans note, quand je clique sur la quatrième étoile puis enregistre, alors le jeu affiche 4 étoiles sur 5 dans la fiche et dans la liste.
- Étant donné un jeu sans note, quand je clique sur la moitié gauche de la troisième étoile puis enregistre, alors le jeu affiche 2,5 étoiles.
- Étant donné que je saisis -5 heures, quand j'enregistre, alors un message d'erreur s'affiche et rien n'est modifié.
- Étant donné que je marque un jeu en favori, quand je reviens sur ma bibliothèque, alors il est signalé comme favori.

### US-04 : Supprimer un jeu
- Étant donné un jeu dans ma bibliothèque, quand je clique sur « Supprimer » puis confirme, alors il disparaît de ma liste et du tableau de bord.
- Étant donné que j'annule la confirmation, quand je ferme la fenêtre, alors le jeu est toujours là.

### US-05 : Filtrer
- Étant donné une bibliothèque avec des jeux sur plusieurs plateformes, quand je choisis le filtre « PC Epic », alors seuls mes jeux Epic s'affichent.
- Étant donné que je combine « À jouer » et « PC Steam », quand j'applique les filtres, alors seuls les jeux Steam à jouer s'affichent.
- Étant donné qu'aucun jeu ne correspond, quand j'applique un filtre, alors le message « Aucun jeu pour ce filtre » s'affiche avec un lien pour réinitialiser.

### US-06 : Rechercher
- Étant donné que GeoGuessr est dans ma bibliothèque, quand je tape « geo », alors GeoGuessr apparaît dans les résultats.
- Étant donné que je tape un nom absent de ma bibliothèque, quand la recherche s'exécute, alors le message « Aucun jeu trouvé » s'affiche avec un bouton « Ajouter ce jeu ».

### US-07 : Tableau de bord
- Étant donné une bibliothèque remplie, quand j'ouvre /dashboard, alors je vois le nombre de jeux par statut, le total d'heures, le jeu le plus joué et les 5 derniers jeux ajoutés ou modifiés.
- Étant donné une bibliothèque vide, quand j'ouvre /dashboard, alors le message « Ta bibliothèque est vide » s'affiche avec un bouton « Ajouter mon premier jeu ».

### Sécurité (toutes les stories)
- Étant donné que je ne suis pas connecté, quand j'ouvre /dashboard ou /library, alors je suis redirigé vers /login.
- Étant donné deux comptes différents, quand l'un consulte sa bibliothèque, alors il ne voit jamais les jeux de l'autre.

## Écrans et parcours
| Page | Adresse | Contenu |
|---|---|---|
| Accueil | `/` | Présentation de GAMEPLAY, boutons « Se connecter » et « Créer un compte » |
| Connexion | `/login` | Formulaire de connexion |
| Inscription | `/signup` | Formulaire d'inscription |
| Tableau de bord | `/dashboard` | Jeux par statut, total d'heures, jeu le plus joué, derniers ajouts |
| Bibliothèque | `/library` | Liste de mes jeux avec recherche et filtres |
| Ajouter un jeu | `/library/new` | Formulaire d'ajout |
| Fiche d'un jeu | `/library/[id]` | Voir, modifier ou supprimer un jeu |

Parcours principal : Accueil, Connexion, Tableau de bord, Ajouter un jeu, Bibliothèque filtrée, Fiche du jeu.

### User flow
Le joueur entre par l'accueil (`/`) ou par un lien direct vers une page protégée. Il sort du parcours quand son jeu est enregistré et à jour dans sa bibliothèque. Les branches couvrent la redirection vers la connexion, les identifiants faux, le formulaire invalide, le doublon, le filtre sans résultat et la suppression.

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

Chaque liste prévoit trois états : vide, chargement et erreur avec un bouton « Réessayer » (voir DESIGN.md).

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
- Saisie manuelle des jeux pour le MVP. La recherche RAWG reste un bonus, à faire seulement quand le MVP fonctionne.
- Une seule plateforme par entrée. Si j'ai Minecraft sur PC et sur Switch, ce sont deux entrées.
- Note en étoiles, de 0,5 à 5 avec des demi-étoiles, stockée en entier de 1 à 10 pour éviter les nombres à virgule en base. Heures saisies à la main.
- Hypothèse à vérifier auprès de trois joueurs : le filtre par plateforme sert plus que la recherche par nom.
