# AI-LOG — GAMEPLAY

Ce fichier garde une trace des décisions prises avec l'IA : une entrée par tâche, écrite juste après la vérification et avant le commit. Le plus important est la décision : ce que j'ai gardé, changé ou refusé, et pourquoi.

Les entrées du 21/11 correspondent aux séances 1 et 2 du cours Projet NoCode & IA. Je les ai faites en autonomie, avant le cours suivant.

## 2026-11-21 — Choix du sujet et mini-brief (séance 1)
- **Outil** : Claude, en conversation, avec le prompt d'interview du cours (« pose-moi les questions une par une »)
- **Prompt** : je lui ai donné les supports du cours et je lui ai demandé de m'interviewer pour construire le brief
- **Résultat** :
  - brief.md
- **Vérification** :
  - Relu le brief champ par champ
  - Vérifié que les fonctionnalités couvrent le socle obligatoire du module
- **Décision** : accepté après mes choix. J'ai pris le sujet GameBacklog et je l'ai appelé GAMEPLAY. J'ai ajouté le statut « En rotation », parce que la plupart de mes jeux n'ont pas de fin. Une seule plateforme par jeu, pour rester simple. Je voulais la recherche automatique de jeux (API RAWG), mais je l'ai mise en bonus, parce que le cours interdit les API externes dans le Must. J'ai ensuite fait reformuler le brief avec des mots plus simples, sans changer le contenu.

## 2026-11-21 — PROJECT.md (séance 2)
- **Outil** : Claude, en conversation, avec le prompt de départ de l'atelier (rôle de product owner, questions une par une)
- **Prompt** : produire PROJECT.md à partir du brief : problème, persona, MoSCoW, hors périmètre, entités, user stories et critères Étant donné / Quand / Alors
- **Résultat** :
  - PROJECT.md
- **Vérification** :
  - Chaque story Must a au moins un critère d'acceptation avec un cas d'erreur
  - Aucun bonus (API externe, IA, automatisation) dans le Must
  - Le tableau de couverture du socle est complet
- **Décision** : modifié. Le persona, c'est moi (Matteo, 22 ans, environ 15 h de jeu par semaine sur Steam et Epic). Je n'avais pas compris le modèle de données au début : je l'ai fait réexpliquer avec un exemple, puis j'ai validé deux tables (`games` et `library_entries`, reliées à `profiles`). J'ai changé la note sur 10 en étoiles, puis j'ai ajouté les demi-étoiles. Elles sont stockées en entier de 1 à 10 pour éviter les nombres à virgule.

## 2026-11-21 — DESIGN.md (séance 2)
- **Outil** : Claude, en conversation, à partir d'une image d'inspiration (tableau de bord de jeu sombre)
- **Prompt** : écrire le Design System à partir de l'image : couleurs, police, espacements, rayons, composants, états vide / chargement / erreur, contraste WCAG AA
- **Résultat** :
  - DESIGN.md
  - PROJECT.md (thème par jeu ajouté en Should)
- **Vérification** :
  - Contraste calculé pour chaque paire texte / fond : tout passe le WCAG AA (au moins 4,8:1 pour le texte des boutons)
- **Décision** : modifié. J'ai pris le bleu comme couleur principale au lieu du rouge de l'image, donc le fond est bleu nuit au lieu de bordeaux. J'ai ajouté une couleur par jeu (8 couleurs au choix), que la fiche du jeu reprend. L'image du jeu dans le bandeau reste en bonus, avec RAWG. La colonne d'amis, le panier et les téléchargements de l'image sont hors périmètre.

## 2026-11-21 — AGENTS.md et CLAUDE.md (séance 2)
- **Outil** : Claude, en conversation (quatre questions, puis rédaction)
- **Prompt** : définir les règles de travail du coding agent : langue, niveau de délégation, Git, interdits
- **Résultat** :
  - AGENTS.md
  - CLAUDE.md (une seule ligne : `@AGENTS.md`)
- **Vérification** :
  - Stack, commandes, conventions, interdits et workflow présents
  - Aucun secret dans les fichiers
- **Décision** : accepté avec mes ajouts. Code en anglais, interface en français. Niveau 2 du cours : l'agent propose un plan et attend mon accord. Une branche par story ; le push et la fusion, c'est moi. J'ai demandé que le projet reste modulable : je peux changer le design ou ajouter une fonctionnalité, à condition de mettre d'abord le fichier `.md` à jour. Un push de documentation a été bloqué par ma propre règle : j'ai ajouté une exception pour la documentation uniquement, jamais pour le code.

## 2026-11-21 — User flow, wireframes et maquettes (séance 2)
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
