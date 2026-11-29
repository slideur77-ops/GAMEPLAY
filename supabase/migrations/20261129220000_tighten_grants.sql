-- Audit de sécurité (29/11/2026) — droits au plus juste pour les membres connectés (authenticated).
-- Référence : data-model.md (Règles d'accès). À exécuter une seule fois dans le SQL Editor de Supabase,
-- après 20261128233000_add_game_reuses_existing.sql.
-- Pas de nouvelle table : les règles RLS de T1 ne changent pas. Seuls les droits (GRANT) changent.
--
-- Pourquoi : T1 ajoutait des droits sans retirer ceux que Supabase donne par défaut à authenticated
-- (TRUNCATE, REFERENCES, TRIGGER…), et laissait modifier toutes les colonnes, y compris game_id.
-- On repart de zéro et on ne rend que ce que l'appli utilise.

begin;

-- 1. Tout retirer à authenticated, y compris les droits par défaut de Supabase
revoke all on public.profiles from authenticated;
revoke all on public.games from authenticated;
revoke all on public.library_entries from authenticated;

-- 2. Profils : lecture seulement (pseudo du tableau de bord, requireProfile).
--    La création passe par le déclencheur handle_new_user (security definer, T2) : aucun droit nécessaire.
grant select on public.profiles to authenticated;

-- 3. Jeux
-- Lecture : bibliothèque, fiche, tableau de bord.
grant select on public.games to authenticated;
-- Ajout : add_game_to_library (security invoker, T6) n'envoie que le nom et le genre ;
-- le propriétaire, le thème et l'identifiant prennent leur valeur par défaut.
grant insert (name, genre) on public.games to authenticated;
-- add_game_to_library verrouille le jeu retrouvé (« for key share », étape 1b) : Postgres exige
-- le droit UPDATE sur au moins une colonne. theme est la colonne la plus inoffensive
-- (liste fixe de 8 couleurs, seulement sur ses propres jeux grâce à la RLS).
grant update (theme) on public.games to authenticated;
-- Pas de DELETE : l'appli ne supprime jamais un jeu directement. C'est le déclencheur
-- delete_game_without_entries (security definer, T5) qui le fait, avec les droits de son propriétaire.

-- 4. Ma bibliothèque
-- Lecture et suppression (fiche : Supprimer ce jeu).
grant select, delete on public.library_entries to authenticated;
-- Ajout : add_game_to_library n'envoie que le jeu, la plateforme et le statut.
grant insert (game_id, platform, status) on public.library_entries to authenticated;
-- Modification : seulement les champs de « Mon avancement » (updateGame).
-- game_id, user_id, platform et les dates ne sont plus modifiables.
-- updated_at reste mis à jour : un déclencheur n'a pas besoin de droit sur la colonne qu'il change.
grant update (is_favorite, status, hours_played, rating, review) on public.library_entries to authenticated;

commit;
