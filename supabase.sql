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
