-- HexPocket : table des sauvegardes (à coller dans Supabase > SQL Editor > Run)
create table if not exists public.saves (
  user_id uuid primary key references auth.users on delete cascade,
  pseudo text,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
create policy "lire sa sauvegarde" on public.saves for select using (auth.uid() = user_id);
create policy "créer sa sauvegarde" on public.saves for insert with check (auth.uid() = user_id);
create policy "modifier sa sauvegarde" on public.saves for update using (auth.uid() = user_id);

-- Pseudos uniques + vérification de disponibilité
create unique index if not exists saves_pseudo_unique on public.saves (lower(pseudo));
create or replace function public.pseudo_dispo(p text) returns boolean
language sql security definer set search_path = public as $$
  select not exists (
    select 1 from auth.users u where lower(u.raw_user_meta_data->>'pseudo') = lower(p)
  );
$$;
grant execute on function public.pseudo_dispo(text) to anon, authenticated;

-- Classement public (pseudo, rang, LP, cartes, victoires)
create or replace function public.classement()
returns table(pseudo text, rang int, lp int, cartes int, victoires int)
language sql security definer set search_path = public as $$
  select s.pseudo,
    coalesce((s.data->'rank'->>'s')::int,0),
    coalesce((s.data->'rank'->>'lp')::int,0),
    (select count(*) from jsonb_each_text(coalesce(s.data->'own','{}'::jsonb)) e where e.value::int > 0)::int,
    coalesce((s.data->'stats'->>'wins')::int,0)
  from public.saves s where s.pseudo is not null
  order by 2 desc, 3 desc limit 200;
$$;
grant execute on function public.classement() to anon, authenticated;

-- V6 (à exécuter une fois) : classement avec vitrine, équipe (duels) et nombre de succès
drop function if exists public.classement();
create function public.classement()
returns table(pseudo text, rang int, lp int, cartes int, victoires int, vitrine jsonb, equipe jsonb, succes int)
language sql security definer set search_path = public as $$
  select s.pseudo,
    coalesce((s.data->'rank'->>'s')::int,0),
    coalesce((s.data->'rank'->>'lp')::int,0),
    (select count(*) from jsonb_each_text(coalesce(s.data->'own','{}'::jsonb)) e where e.value::int > 0)::int,
    coalesce((s.data->'stats'->>'wins')::int,0),
    coalesce(s.data->'vitrine','[]'::jsonb),
    coalesce(s.data->'team','[]'::jsonb),
    (select count(*) from jsonb_object_keys(case when jsonb_typeof(s.data->'ach')='object' then s.data->'ach' else '{}'::jsonb end))::int
  from public.saves s where s.pseudo is not null
  order by 2 desc, 3 desc limit 200;
$$;
grant execute on function public.classement() to anon, authenticated;
