# AI-LOG : GAMEPLAY

Journal des décisions prises avec l'IA. Une entrée par tâche, ajoutée juste après la vérification et avant le commit. La partie la plus importante est la décision : ce que j'ai accepté, modifié ou rejeté, et pourquoi.

Modèle d'entrée :

```
## AAAA-MM-JJ : Titre de la tâche
- **Outil** : outil et mode utilisés
- **Prompt** : résumé du prompt ou renvoi vers tache.md
- **Résultat** : fichiers produits ou modifiés
- **Vérification** : ce que j'ai contrôlé
- **Décision** : accepté, modifié ou rejeté, et pourquoi
```

## 2026-11-21 : Choix du sujet et brief
- **Outil** : Claude (conversation), méthode « Prompt Magic » : l'IA m'interviewe question par question.
- **Prompt** : je lui ai donné les liens du cours et je lui ai demandé un résumé, puis de m'interviewer pour construire le brief.
- **Résultat** : `brief.md`
- **Vérification** : relecture du brief, comparaison avec le socle obligatoire du module.
- **Décision** : accepté après plusieurs choix de ma part. Sujet GameBacklog, renommé GAMEPLAY. Cible : les joueurs multi-plateformes qui accumulent des jeux. Statut « En rotation » ajouté pour les jeux sans fin (CS2, Fortnite, GeoGuessr). Une seule plateforme par jeu pour garder le MVP simple. J'avais choisi la recherche RAWG, mais je l'ai laissée en bonus (Could), parce que le cours interdit les API externes en Must.

## 2026-11-21 : Réécriture du brief
- **Outil** : Claude, avec le skill Humanizer.
- **Prompt** : réécrire `brief.md` dans un ton naturel, sans changer le contenu.
- **Résultat** : `brief.md`
- **Vérification** : relecture ; mêmes fonctionnalités, exclusions et contraintes qu'avant.
- **Décision** : accepté. Le texte est à la première personne, avec mes vrais jeux en exemple.

## 2026-11-21 : PROJECT.md
- **Outil** : Claude (conversation), interview puis rédaction avec Humanizer.
- **Prompt** : produire PROJECT.md à partir du brief : persona, MoSCoW, hors périmètre, entités, user stories et critères d'acceptation.
- **Résultat** : `PROJECT.md`
- **Vérification** : chaque story « Must » a des critères Étant donné / Quand / Alors avec un cas d'erreur ; le tableau de couverture du socle est complet ; aucun bonus en Must.
- **Décision** : modifié. Persona basé sur moi (Matteo, 22 ans, bachelor informatique en alternance, environ 15 h de jeu par semaine sur Steam et Epic). Je n'avais pas compris le modèle de données au début : l'IA me l'a réexpliqué avec un exemple, et j'ai validé deux tables (`games` et `library_entries`, reliées à `profiles`). J'ai remplacé la note sur 10 par des étoiles, puis j'ai ajouté les demi-étoiles. Elles sont stockées en entier de 1 à 10 pour éviter les nombres à virgule.

## 2026-11-21 : DESIGN.md
- **Outil** : Claude (conversation), à partir d'une image d'inspiration (dashboard de jeu sombre).
- **Prompt** : rédiger le Design System à partir de l'image : tokens, composants, états et accessibilité.
- **Résultat** : `DESIGN.md`, et mise à jour de `PROJECT.md`
- **Vérification** : contraste WCAG AA calculé pour chaque paire texte / fond (minimum 4,8:1 pour le texte des boutons).
- **Décision** : modifié. Accent bleu au lieu du rouge de l'image, donc fond bleu nuit au lieu de bordeaux. J'ai ajouté un thème de couleur par jeu, choisi dans une palette fixe de 8 couleurs (Should). L'image du jeu dans le bandeau reste en Could, avec RAWG. La colonne d'amis, le panier et les téléchargements de l'image sont hors périmètre.

## 2026-11-21 : AGENTS.md et CLAUDE.md
- **Outil** : Claude (conversation), quatre questions puis rédaction.
- **Prompt** : définir les règles de travail de l'agent : langue, niveau de délégation, Git, interdits.
- **Résultat** : `AGENTS.md`, `CLAUDE.md` (qui contient `@AGENTS.md`)
- **Vérification** : stack, commandes, conventions, interdits et workflow présents ; aucun secret.
- **Décision** : accepté avec un ajout de ma part. Code en anglais, interface en français. Niveau N2 : l'agent propose un plan et attend mon accord. Une branche par tâche ; le push et la fusion dans `main`, c'est moi. J'ai demandé que le projet reste modulable : l'agent peut changer le design ou ajouter une fonctionnalité si je le demande, en mettant d'abord le `.md` concerné à jour. Plus tard, le système a refusé un push de l'IA à cause de ma propre règle. J'ai alors ajouté une exception : l'IA en ligne peut pousser la documentation à ma demande, mais jamais le code.

## 2026-11-21 : Wireframes, maquettes et user flow
- **Outil** : Claude, canvas Design (page de maquettes interactive).
- **Prompt** : wireframes des écrans clés avec les états vide, chargement et erreur, puis user flow en Mermaid.
- **Résultat** : page de maquettes (pages « Maquettes » et « Wireframes (gris) »), user flow dans `PROJECT.md`, captures dans `docs/screens/` citées dans `DESIGN.md`.
- **Vérification** : tous les écrans de l'arborescence et tous les états du cours sont présents ; le parcours est cliquable de bout en bout ; captures ouvertes une par une.
- **Décision** : première version rejetée, je la trouvais surchargée et mal agencée. La deuxième version est minimaliste : une action principale par écran, les filtres dans un panneau, des listes simples, et deux écrans desktop en plus. J'ai gardé une version en gris pour respecter la consigne « basse fidélité ». En plaçant mes jeux, l'IA a vu que Minecraft n'entrait dans aucune plateforme : j'ai ajouté « PC (autre) » dans `PROJECT.md`, `DESIGN.md` et `brief.md`.

## 2026-11-21 : Mise en place du Mac
- **Outil** : Claude (conversation), guidage pas à pas avec des captures d'écran.
- **Prompt** : préparer mon Mac pour le cours de lundi.
- **Résultat** : Git, Node.js, GitHub CLI (connecté à mon compte) et Claude Code installés ; dépôt cloné dans `~/Documents/gameplay`.
- **Vérification** : `gh auth login` affiche le bon compte, `claude --version` répond, et Claude Code a résumé `brief.md` sans rien modifier.
- **Décision** : accepté. Homebrew n'était pas installé, donc GitHub CLI a été installé avec le paquet officiel. J'ai ajouté `~/.local/bin` au PATH pour que la commande `claude` soit trouvée.
