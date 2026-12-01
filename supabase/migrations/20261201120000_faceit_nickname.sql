-- R10 — Stats Faceit sur CS2 (01/12/2026). Référence : data-model.md (Profils, Règles d'accès).
-- À exécuter une seule fois dans le SQL Editor de Supabase, après 20261130120000_game_images.sql.
-- Le pseudo Faceit est facultatif ; seul le joueur peut le modifier, et seulement sur son profil.

begin;

-- 1. Pseudo Faceit : texte facultatif, 2 à 32 caractères, lettres, chiffres, _ et -
alter table public.profiles
  add column faceit_nickname text
    constraint profiles_faceit_nickname_format check (
      char_length(faceit_nickname) between 2 and 32
      and faceit_nickname ~ '^[A-Za-z0-9_-]+$'
    );

-- 2. Droits : en plus de la lecture (audit), seulement faceit_nickname est modifiable.
--    Le pseudo GAMEPLAY (username), l'identifiant et la date restent non modifiables.
grant update (faceit_nickname) on public.profiles to authenticated;

-- 3. RLS (même fichier) : la sécurité par ligne reste active et la règle de modification
--    est réécrite à l'identique, pour qu'elle soit visible ici : un joueur ne modifie que son profil.
alter table public.profiles enable row level security;

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

commit;

-- Requête de contrôle (à lancer après la migration) :
-- attendu : rls = true ; table SELECT pour authenticated ; colonne UPDATE faceit_nickname seulement ;
-- la règle UPDATE limitée à auth.uid() ; aucun droit pour anon ; la contrainte du pseudo Faceit.
--
-- select 'rls' as quoi, relrowsecurity::text as detail, null as colonne
--   from pg_class where oid = 'public.profiles'::regclass
-- union all
-- select 'table ' || grantee, privilege_type, null
--   from information_schema.role_table_grants
--   where table_schema = 'public' and table_name = 'profiles' and grantee in ('authenticated', 'anon')
-- union all
-- select 'colonne ' || grantee, privilege_type, column_name
--   from information_schema.column_privileges
--   where table_schema = 'public' and table_name = 'profiles'
--     and grantee in ('authenticated', 'anon') and privilege_type = 'UPDATE'
-- union all
-- select 'règle ' || cmd, policyname, coalesce(qual, '') || ' / ' || coalesce(with_check, '')
--   from pg_policies where schemaname = 'public' and tablename = 'profiles'
-- union all
-- select 'contrainte', conname, pg_get_constraintdef(oid)
--   from pg_constraint where conrelid = 'public.profiles'::regclass and conname like '%faceit%';
