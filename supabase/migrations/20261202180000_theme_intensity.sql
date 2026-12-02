-- R16 — Intensité de la couleur des fiches (02/12/2026). Référence : data-model.md (Jeux, Règles d'accès).
-- À exécuter une seule fois dans le SQL Editor de Supabase, après 20261202120000_theme_hue.sql.
-- L'intensité (25 à 100) est la part de la saturation utilisée avec la teinte exacte (theme_hue).
-- Facultative : vide = 100 (la couleur entière, comme avant R16).

begin;

-- 1. Intensité lue dans l'image du jeu, ou réglée au curseur : entier de 25 à 100, facultatif
alter table public.games
  add column theme_intensity smallint
    constraint games_theme_intensity_range check (theme_intensity between 25 and 100);

-- 2. Droits : en plus de theme, theme_hue, image_url et steam_app_id, seulement theme_intensity
--    devient modifiable. Aucun autre droit n'est ajouté (pas d'INSERT ni de DELETE en plus).
grant update (theme_intensity) on public.games to authenticated;

-- 3. RLS (même fichier) : la sécurité par ligne reste active et la règle de modification
--    est réécrite à l'identique, pour qu'elle soit visible ici : un joueur ne modifie que ses jeux.
alter table public.games enable row level security;

drop policy if exists "Users can update their own games" on public.games;
create policy "Users can update their own games"
  on public.games for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;

-- Requête de contrôle (à lancer après la migration) :
-- attendu : rls = true ; table SELECT seulement pour authenticated ; colonnes UPDATE theme, image_url,
-- steam_app_id, theme_hue et theme_intensity, rien d'autre ; la règle UPDATE limitée à auth.uid() ;
-- aucun droit pour anon ; la contrainte games_theme_intensity_range.
--
-- select 'rls' as quoi, relrowsecurity::text as detail, null as colonne
--   from pg_class where oid = 'public.games'::regclass
-- union all
-- select 'table ' || grantee, privilege_type, null
--   from information_schema.role_table_grants
--   where table_schema = 'public' and table_name = 'games' and grantee in ('authenticated', 'anon')
-- union all
-- select 'colonne ' || grantee, privilege_type, column_name
--   from information_schema.column_privileges
--   where table_schema = 'public' and table_name = 'games'
--     and grantee in ('authenticated', 'anon') and privilege_type = 'UPDATE'
-- union all
-- select 'règle ' || cmd, policyname, coalesce(qual, '') || ' / ' || coalesce(with_check, '')
--   from pg_policies where schemaname = 'public' and tablename = 'games' and cmd = 'UPDATE'
-- union all
-- select 'contrainte', conname, pg_get_constraintdef(oid)
--   from pg_constraint where conrelid = 'public.games'::regclass and conname like '%theme_intensity%';
