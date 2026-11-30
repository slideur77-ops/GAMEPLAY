-- R4 — Vraies images des jeux (30/11/2026). Référence : data-model.md (colonnes de games, règles d'accès).
-- À exécuter une seule fois dans le SQL Editor de Supabase, après 20261129220000_tighten_grants.sql.
-- Une image de jeu vient soit du catalogue Steam (steam_app_id), soit d'un lien collé (image_url).

begin;

-- 1. Identifiant Steam du jeu : entier positif, facultatif
alter table public.games
  add column steam_app_id integer
    constraint games_steam_app_id_positive check (steam_app_id > 0);

-- 2. Lien collé : 500 caractères au plus (le « commence par https:// » existe depuis T1).
--    Une seule source à la fois : choisir une image Steam efface le lien, et l'inverse.
alter table public.games
  add constraint games_image_url_length check (char_length(image_url) <= 500),
  add constraint games_single_image_source check (image_url is null or steam_app_id is null);

-- 3. Droits : en plus de theme (audit), seulement image_url et steam_app_id sont modifiables.
--    Aucun autre droit n'est ajouté (pas d'INSERT ni de DELETE en plus).
grant update (image_url, steam_app_id) on public.games to authenticated;

-- 4. RLS (même fichier) : la sécurité par ligne reste active et la règle de modification
--    est réécrite à l'identique, pour qu'elle soit visible ici : un joueur ne modifie que ses jeux.
alter table public.games enable row level security;

drop policy if exists "Users can update their own games" on public.games;
create policy "Users can update their own games"
  on public.games for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
