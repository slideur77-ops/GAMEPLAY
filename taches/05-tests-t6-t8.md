# Tests — T6, T7, T8 et « une carte par jeu »

À faire sur `main`, avant la mise en ligne, avec `npm run dev` relancé (l'ancien serveur garde du vieux code en mémoire). Sur desktop (1440 px) et sur mobile (375 px). Il faut le compte principal et un second compte. Règles de référence : DESIGN.md, « Un jeu, plusieurs plateformes ».

Quand tout passe : cocher la case de BUILD-PLAN.md (« Avant la livraison ») et noter les résultats dans AI-LOG.md.

## Requête de contrôle (SQL Editor de Supabase, lecture seule)
Le SQL Editor voit tous les comptes : remplace `matteo` par ton pseudo.

```sql
select g.name, e.platform, e.status, e.hours_played, e.rating, e.is_favorite, e.updated_at, e.game_id
from public.library_entries e
join public.games g on g.id = e.game_id
join public.profiles p on p.id = e.user_id
where p.username = 'matteo'
order by lower(g.name), e.hours_played desc, e.updated_at desc;
```

Dans chaque jeu, la première ligne est la plateforme principale (le plus d'heures, puis la plus récemment modifiée).

## T6 — Un jeu sur plusieurs plateformes
1. La migration de T6 est passée : `select position('for key share' in prosrc) > 0 as t6_ok from pg_proc where proname = 'add_game_to_library';` renvoie `true`. Sinon, exécuter `supabase/migrations/20261128233000_add_game_reuses_existing.sql`.
2. Ajout : sous le nom, l'aide « Si ce jeu est déjà dans ta bibliothèque, seule la plateforme est ajoutée. » s'affiche.
3. J'ai Minecraft sur PC (autre). J'ajoute « minecraft » sur Switch : réussi. **Supabase** : un seul Minecraft dans `games` (nom et genre d'origine), 2 lignes dans `library_entries` avec le même `game_id`.
4. J'ajoute encore Minecraft sur Switch : « Déjà dans ta bibliothèque » sous les plateformes. **Supabase** : aucune ligne en plus.
5. Nouveau jeu, double-clic rapide sur « Ajouter à ma bibliothèque ». **Supabase** : un seul jeu et une seule ligne.
6. Fiche de Minecraft : « Mes plateformes » liste PC (autre) et Switch (statut · heures, étoiles), la plateforme ouverte est encadrée, l'autre ouvre sa fiche.
7. « Ajouter une plateforme » : l'ajout s'ouvre avec le nom et le genre préremplis.
8. Je supprime la Switch de Minecraft : Minecraft reste sur PC. Je supprime la dernière plateforme d'un jeu de test. **Supabase** : le jeu a aussi disparu de `games`.

## T7 — Recherche et filtres
9. Je tape « geo » : GeoGuessr apparaît, l'adresse devient `/library?q=geo`. Un nom absent : « Aucun jeu trouvé » et « Ajouter ce jeu » (nom prérempli).
10. Filtre « PC Epic » : seuls les jeux qui ont PC Epic parmi leurs plateformes. **Supabase** : même liste que la requête filtrée sur `pc_epic`.
11. « À jouer » + « PC Steam » : seuls les jeux dont la carte est « À jouer » et qui ont PC Steam. Limite voulue : un jeu « À jouer » sur Steam mais « En cours » sur sa plateforme principale n'apparaît pas.
12. Filtres sans résultat : « Aucun jeu pour ce filtre », recherche et filtres rappelés, « Effacer les filtres » remet tout.
13. Je recharge la page avec des filtres : ils restent. Un clic sur la tuile de statut déjà choisie revient à « Tous ». `?status=nope` est ignoré.
14. Recherche de l'en-tête du tableau de bord : elle ouvre /library avec la recherche. Sur mobile, la loupe ouvre le champ sous l'en-tête, Échap le ferme.

## Une carte par jeu
15. Minecraft sur PC (autre) et Switch : une seule jaquette, heures = total des 2 lignes, statut et note de la plateforme principale, logos des 2 plateformes, clic vers la fiche de la principale. **Supabase** : comparer avec la première ligne de Minecraft dans la requête.
16. En-tête de la bibliothèque « N jeux » = nombre de lignes de `games` du compte (pas de `library_entries`). Les tuiles de statut font le même total.
17. Je mets en favori la plateforme qui n'est pas la principale : le cœur s'affiche sur la jaquette.
18. Je donne plus d'heures à l'autre plateforme : elle devient principale (statut, note et lien de la carte changent). À égalité d'heures : la plateforme modifiée en dernier gagne.
19. Un jeu sur 4 plateformes ou plus : 3 logos puis « +1 » (« +2 » avec 5) ; tous les noms dans l'infobulle.
20. J'enregistre la Switch de Minecraft : le message « Modifications enregistrées » cite « Minecraft · Switch », avec les heures et le statut de la Switch (pas le total).
21. J'ajoute une plateforme à un vieux jeu : il remonte en haut de la bibliothèque.

## T8 — Tableau de bord
22. Total d'heures = somme de `hours_played` de toutes mes lignes (**Supabase**). Le nombre de jeux = l'en-tête de la bibliothèque.
23. Jeu le plus joué = le plus d'heures au total (Minecraft compte ses 2 plateformes) ; sa part = ses heures / total d'heures. Sans aucune heure : « Pas encore d'heures. », pas de faux jeu à 0 h.
24. Carte « Statuts » : mêmes chiffres que les tuiles de la bibliothèque (statut de la plateforme principale de chaque jeu).
25. Carte « Jeux » : « Sur N plateformes » ; un jeu sur 2 plateformes compte dans les 2 (la somme peut dépasser le nombre de jeux).
26. Note moyenne : une note par jeu, celle de sa carte ; « Aucun jeu noté » si aucune note.
27. « Récemment modifiés » : les 5 jeux dont une ligne a le `updated_at` le plus récent (**Supabase**) ; « Tout voir » ouvre /library. « À reprendre » : jeux en rotation ou en cours, sans celui du bandeau, 3 au plus.
28. Second compte vide : tout à 0, « Ta bibliothèque est vide. » et « Ajouter mon premier jeu ». Il ne voit aucun jeu du premier compte, même en collant l'adresse d'une de ses fiches (page introuvable).
29. Mobile 375 px et desktop 1440 px : rien ne déborde. Chargement (Slow 4G) : blocs gris à la place des vrais, rien ne saute.
