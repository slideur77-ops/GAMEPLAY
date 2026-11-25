-- T1 — Tableaux de GAMEPLAY : profils, jeux, ma bibliothèque, avec la sécurité par ligne (RLS).
-- Référence : data-model.md. À exécuter une seule fois dans le SQL Editor de Supabase.
-- Les valeurs des listes fixes sont les clés de lib/constants.ts ; les thèmes sont ceux de DESIGN.md.


-- =====================================================================
-- 1. Profils : une fiche par compte
-- =====================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null
    check (username = btrim(username) and char_length(username) between 3 and 20),
  created_at timestamptz not null default now()
);

-- Pseudo unique, majuscules ignorées (« Matteo » = « matteo »)
create unique index profiles_username_unique on public.profiles (lower(username));


-- =====================================================================
-- 2. Jeux : le catalogue de chaque joueur
-- =====================================================================
create table public.games (
  id uuid primary key default gen_random_uuid(),
  -- Le propriétaire est toujours le compte connecté, jamais un champ du formulaire
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  name text not null
    check (name = btrim(name) and char_length(name) between 1 and 100),
  genre text not null
    check (genre in (
      'fps', 'battle_royale', 'sandbox', 'management_sports',
      'action_adventure', 'culture_quiz', 'other'
    )),
  theme text not null default 'bleu'
    check (theme in ('bleu', 'rouge', 'rose', 'orange', 'jaune', 'vert', 'cyan', 'violet')),
  image_url text
    check (image_url like 'https://%'),
  created_at timestamptz not null default now()
);

-- Pas deux jeux du même nom pour un même joueur, majuscules ignorées.
-- Cet index sert aussi à retrouver vite les jeux d'un joueur.
create unique index games_user_name_unique on public.games (user_id, lower(name));


-- =====================================================================
-- 3. Ma bibliothèque : un jeu sur une plateforme, avec mon avancement
-- =====================================================================
create table public.library_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  -- Si le jeu est supprimé, ses lignes sont supprimées avec lui
  game_id uuid not null
    references public.games (id) on delete cascade,
  platform text not null
    check (platform in ('pc_steam', 'pc_epic', 'pc_other', 'ps5', 'xbox', 'switch', 'mobile')),
  status text not null default 'to_play'
    check (status in ('to_play', 'playing', 'completed', 'rotation', 'paused', 'dropped')),
  hours_played integer not null default 0
    check (hours_played >= 0),
  -- Note de 1 à 10 en base, affichée de 0,5 à 5 étoiles
  rating integer
    check (rating between 1 and 10),
  review text
    check (char_length(review) <= 1000),
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Un jeu ne peut pas être deux fois sur la même plateforme
  constraint library_entries_game_platform_unique unique (game_id, platform)
);

-- Pour retrouver vite les lignes d'un joueur
create index library_entries_user_id_idx on public.library_entries (user_id);

-- La date de modification se met à jour toute seule à chaque modification
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger library_entries_set_updated_at
  before update on public.library_entries
  for each row execute function public.set_updated_at();


-- =====================================================================
-- 4. Sécurité par ligne (RLS) : chacun ne voit et ne touche que ses données
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.library_entries enable row level security;

-- Profils : lire et modifier seulement le sien.
-- Pas de création depuis l'appli (automatique à l'inscription, ticket T2), pas de suppression.
create policy "Users can view their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Jeux : lire, ajouter, modifier et supprimer seulement les siens
create policy "Users can view their own games"
  on public.games for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can add their own games"
  on public.games for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users can update their own games"
  on public.games for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can delete their own games"
  on public.games for delete to authenticated
  using (user_id = (select auth.uid()));

-- Ma bibliothèque : pareil, et seulement pour un jeu qui m'appartient
create policy "Users can view their own library entries"
  on public.library_entries for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can add library entries for their own games"
  on public.library_entries for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.games g
      where g.id = library_entries.game_id
        and g.user_id = (select auth.uid())
    )
  );

create policy "Users can update their own library entries"
  on public.library_entries for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.games g
      where g.id = library_entries.game_id
        and g.user_id = (select auth.uid())
    )
  );

create policy "Users can delete their own library entries"
  on public.library_entries for delete to authenticated
  using (user_id = (select auth.uid()));


-- =====================================================================
-- 5. Droits des membres connectés (la RLS filtre ensuite ligne par ligne)
-- =====================================================================
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.games to authenticated;
grant select, insert, update, delete on public.library_entries to authenticated;

-- Visiteurs non connectés (anon) : aucun droit. La RLS les bloque déjà ;
-- c'est un deuxième verrou si une future règle oublie « to authenticated ».
revoke all on public.profiles from anon;
revoke all on public.games from anon;
revoke all on public.library_entries from anon;
