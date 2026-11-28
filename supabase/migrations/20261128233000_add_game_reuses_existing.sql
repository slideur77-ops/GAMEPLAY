-- T6 — Un jeu sur plusieurs plateformes : l'ajout réutilise mon jeu s'il existe déjà.
-- Référence : data-model.md (Règles métier). À exécuter une seule fois dans le SQL Editor de Supabase,
-- après 20261126232513_delete_game_without_entries.sql.
-- Pas de nouvelle table, donc pas de nouvelle règle RLS. La fonction garde les droits du membre
-- connecté (security invoker) : les règles RLS de T1 s'appliquent à chaque lecture et écriture.
--
-- Les deux règles d'unicité existent déjà depuis T1 ; cette migration ne les change pas :
-- - games_user_name_unique (user_id, lower(name)) : pas deux jeux du même nom chez un même joueur ;
-- - library_entries_game_platform_unique (game_id, platform) : pas deux fois la même plateforme pour un jeu.
-- C'est la seconde qui refuse un doublon (erreur 23505) : l'appli affiche « Déjà dans ta bibliothèque ».


-- =====================================================================
-- Ajouter un jeu à ma bibliothèque (remplace la version de T4)
-- =====================================================================
-- 1. Cherche le jeu dans MON catalogue (même nom, majuscules ignorées) ; s'il n'existe pas, le crée.
-- 2. Crée sa ligne dans Ma bibliothèque pour la plateforme choisie.
-- Tout ou rien : si la ligne est refusée (plateforme déjà prise), le jeu créé à l'étape 1 est annulé aussi.
-- Si le jeu existe déjà, il garde son nom et son genre : seule la plateforme est ajoutée.
--
-- Double-clic (deux appels en même temps) : avec « on conflict do nothing », le second appel attend
-- la fin du premier, retrouve le jeu que le premier a créé, puis sa ligne est refusée par la règle
-- (game_id, platform). Résultat : un seul jeu, une seule ligne.
--
-- Avec le déclencheur de T5 (le jeu est supprimé quand sa dernière ligne part) : le jeu retrouvé
-- est verrouillé (for key share) jusqu'à la fin de l'ajout. Si un autre onglet supprime sa dernière
-- plateforme au même moment, l'un attend l'autre : soit le jeu garde la nouvelle ligne,
-- soit il a déjà été supprimé et l'ajout le recrée (étape 1c).
--
-- Même signature qu'en T4 : l'appli garde le même appel. Renvoie l'identifiant de la nouvelle ligne.
create or replace function public.add_game_to_library(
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
  clean_name text := btrim(game_name);
  found_game_id uuid;
  new_entry_id uuid;
begin
  -- 1a. Créer le jeu, sauf si j'ai déjà un jeu de ce nom (index games_user_name_unique).
  --     user_id n'est pas envoyé : il prend auth.uid(), le compte connecté (valeur par défaut de T1).
  insert into public.games (name, genre)
  values (clean_name, game_genre)
  on conflict (user_id, lower(name)) do nothing
  returning id into found_game_id;

  -- 1b. Le jeu existait déjà : le reprendre, seulement parmi MES jeux, et le verrouiller
  if found_game_id is null then
    select id into found_game_id
    from public.games
    where user_id = (select auth.uid())
      and lower(name) = lower(clean_name)
    for key share;
  end if;

  -- 1c. Cas très rare : le jeu vient d'être supprimé par un autre onglet entre 1a et 1b
  if found_game_id is null then
    insert into public.games (name, genre)
    values (clean_name, game_genre)
    returning id into found_game_id;
  end if;

  -- 2. La ligne de Ma bibliothèque. Plateforme déjà prise pour ce jeu : erreur 23505, rien n'est gardé.
  insert into public.library_entries (game_id, platform, status)
  values (found_game_id, entry_platform, entry_status)
  returning id into new_entry_id;

  return new_entry_id;
end;
$$;

-- Mêmes droits qu'en T4, rien de plus : seuls les membres connectés peuvent l'appeler.
revoke execute on function public.add_game_to_library(text, text, text, text) from public, anon;
grant execute on function public.add_game_to_library(text, text, text, text) to authenticated;
