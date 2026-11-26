-- T4 — Ajouter un jeu : le jeu et sa ligne dans Ma bibliothèque, enregistrés en une seule fois.
-- Référence : data-model.md (Jeux, Ma bibliothèque). À exécuter une seule fois dans le SQL Editor de Supabase,
-- après 20261125210555_auth_profiles.sql.
-- Pas de nouvelle table, donc pas de nouvelle règle RLS : la fonction tourne avec les droits
-- du membre connecté (security invoker), et les règles de T1 s'appliquent à chaque écriture.


-- =====================================================================
-- Ajouter un jeu à ma bibliothèque
-- =====================================================================
-- 1. Crée le jeu dans mon catalogue (games).
-- 2. Crée sa ligne dans Ma bibliothèque (library_entries) pour la plateforme choisie.
-- Les deux écritures se font ensemble : si l'une échoue, aucune n'est gardée.
-- Jamais de jeu « fantôme » sans ligne dans Ma bibliothèque.
--
-- Le propriétaire n'est pas un paramètre : user_id prend auth.uid(), le compte connecté
-- (valeur par défaut posée en T1). Les règles RLS refusent tout autre propriétaire.
--
-- Si j'ai déjà un jeu du même nom (majuscules ignorées), l'index games_user_name_unique
-- refuse l'ajout (erreur 23505) et rien n'est enregistré : l'appli affiche « Déjà dans ta bibliothèque ».
-- Ticket T6 : cette fonction réutilisera le jeu existant pour l'ajouter sur une autre plateforme.
--
-- Renvoie l'identifiant de la nouvelle ligne de Ma bibliothèque.
create function public.add_game_to_library(
  game_name text,
  game_genre text,
  entry_platform text,
  entry_status text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_game_id uuid;
  new_entry_id uuid;
begin
  insert into public.games (name, genre)
  values (game_name, game_genre)
  returning id into new_game_id;

  insert into public.library_entries (game_id, platform, status)
  values (new_game_id, entry_platform, entry_status)
  returning id into new_entry_id;

  return new_entry_id;
end;
$$;

-- Seuls les membres connectés peuvent l'appeler. Les visiteurs (anon) n'ont aucun droit :
-- Supabase leur donne ce droit par défaut sur chaque nouvelle fonction, on le leur retire.
revoke execute on function public.add_game_to_library(text, text, text, text) from public, anon;
grant execute on function public.add_game_to_library(text, text, text, text) to authenticated;
