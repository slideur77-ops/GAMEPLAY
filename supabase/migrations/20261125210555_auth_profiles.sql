-- T2 — Inscription : vérification du pseudo et création automatique du profil.
-- Référence : data-model.md (Profils). À exécuter une seule fois dans le SQL Editor de Supabase,
-- après 20261125011359_create_tables.sql.
-- Pas de nouvelle règle RLS : la table profiles garde celles de T1 (lire et modifier seulement le sien).
-- Le profil n'est jamais créé par l'appli : c'est le déclencheur ci-dessous qui s'en charge.


-- =====================================================================
-- 1. Savoir si un pseudo est libre, AVANT de créer le compte
-- =====================================================================
-- Répond seulement oui (true) ou non (false), majuscules ignorées (« Matteo » = « matteo »).
-- « security definer » : la fonction lit profiles avec les droits de son propriétaire,
-- car le visiteur qui s'inscrit n'a pas encore le droit de lire cette table.
-- Elle ne renvoie jamais de ligne : seulement oui ou non.
create function public.is_username_available(username_to_check text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.profiles
    where lower(username) = lower(btrim(username_to_check))
  );
$$;

-- Le visiteur qui s'inscrit n'est pas encore connecté (anon) : il doit pouvoir l'appeler.
revoke execute on function public.is_username_available(text) from public;
grant execute on function public.is_username_available(text) to anon, authenticated;


-- =====================================================================
-- 2. Créer le profil automatiquement quand un compte est créé
-- =====================================================================
-- Le pseudo vient des données envoyées à l'inscription (options.data.username).
-- Si l'insertion échoue (pseudo absent, trop court ou trop long, déjà pris),
-- Supabase annule aussi la création du compte : jamais de compte sans profil.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, btrim(new.raw_user_meta_data ->> 'username'));
  return new;
end;
$$;

-- Personne ne peut appeler cette fonction directement depuis l'appli.
-- Le déclencheur, lui, fonctionne toujours : ce droit n'est pas vérifié quand il se déclenche.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
