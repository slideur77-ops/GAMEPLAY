-- T5 — Supprimer un jeu : quand la dernière ligne d'un jeu quitte Ma bibliothèque,
-- le jeu est aussi supprimé de mon catalogue (games).
-- Référence : data-model.md (Liens entre tableaux). À exécuter une seule fois dans le SQL Editor de Supabase,
-- après 20261126230816_add_game_to_library.sql.
-- Pas de nouvelle table, donc pas de nouvelle règle RLS.
--
-- Pourquoi : sans ça, il resterait un jeu « fantôme » sans aucune ligne. Il ne s'affiche nulle part,
-- mais son nom reste pris : « Déjà dans ta bibliothèque » pour toujours.


-- =====================================================================
-- 1. Supprimer le jeu quand sa dernière ligne disparaît
-- =====================================================================
-- « security definer » : la fonction tourne avec les droits de son propriétaire, comme handle_new_user (T2).
-- Pourquoi : quand un compte est supprimé depuis Supabase (Authentication → Users), ses lignes partent
-- en cascade et ce déclencheur tourne avec le rôle interne de Supabase (supabase_auth_admin),
-- qui n'a aucun droit sur games. Avec les droits du membre (security invoker), la suppression
-- du compte échouerait.
-- Pas de risque pour les autres joueurs : la fonction ne touche qu'au jeu de la ligne qui vient
-- d'être supprimée (old.game_id), et seulement s'il a le même propriétaire que cette ligne.
-- Or une ligne ne peut être supprimée que par son propriétaire (règles RLS de T1).
create function public.delete_game_without_entries()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Verrouiller le jeu le temps de la vérification : si un autre onglet l'ajoute
  -- sur une autre plateforme au même moment (T6), l'un attend la fin de l'autre.
  perform 1 from public.games where id = old.game_id for update;

  -- Supprimer le jeu seulement s'il est au même joueur et n'a plus aucune ligne dans Ma bibliothèque
  delete from public.games
  where id = old.game_id
    and user_id = old.user_id
    and not exists (
      select 1 from public.library_entries where game_id = old.game_id
    );

  return null;
end;
$$;

-- Personne ne peut appeler cette fonction directement ; le déclencheur, lui, fonctionne toujours.
revoke execute on function public.delete_game_without_entries() from public, anon, authenticated;

-- Après chaque suppression d'une ligne de Ma bibliothèque, dans la même opération (tout ou rien)
create trigger library_entries_delete_game_without_entries
  after delete on public.library_entries
  for each row execute function public.delete_game_without_entries();


-- =====================================================================
-- 2. Ménage unique : les jeux fantômes déjà présents
-- =====================================================================
-- Le SQL Editor passe outre la RLS : ce ménage concerne tous les comptes.
delete from public.games g
where not exists (
  select 1 from public.library_entries e where e.game_id = g.id
);
