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

-- V7 (à exécuter une fois) : marché et échanges entre joueurs
create table if not exists public.market(
  id bigint generated always as identity primary key,
  seller uuid not null references auth.users(id) on delete cascade,
  seller_pseudo text not null,
  card int not null,
  price int not null check (price between 10 and 1000000),
  buyer uuid,
  buyer_pseudo text,
  status text not null default 'open' check (status in ('open','sold','cancelled')),
  collected boolean not null default false,
  created_at timestamptz not null default now(),
  sold_at timestamptz
);
create index if not exists market_open on public.market(status, card);
create index if not exists market_seller on public.market(seller, status);
alter table public.market enable row level security;
drop policy if exists market_read on public.market;
create policy market_read on public.market for select to authenticated using (true);
grant select on public.market to authenticated;

create or replace function public.market_list(p_card int, p_price int, p_pseudo text) returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  if (select count(*) from market where seller = auth.uid() and status = 'open') >= 8 then raise exception 'limite de 8 annonces'; end if;
  insert into market(seller, seller_pseudo, card, price) values (auth.uid(), left(p_pseudo, 24), p_card, p_price) returning id into v;
  return v;
end $$;

create or replace function public.market_buy(p_id bigint, p_pseudo text) returns table(card int, price int)
language plpgsql security definer set search_path = public as $$
begin
  return query update market m set status = 'sold', buyer = auth.uid(), buyer_pseudo = left(p_pseudo, 24), sold_at = now()
    where m.id = p_id and m.status = 'open' and m.seller <> auth.uid() returning m.card, m.price;
  if not found then raise exception 'annonce indisponible'; end if;
end $$;

create or replace function public.market_cancel(p_id bigint) returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  update market set status = 'cancelled', collected = true where id = p_id and seller = auth.uid() and status = 'open' returning card into v;
  if v is null then raise exception 'annonce introuvable'; end if;
  return v;
end $$;

create or replace function public.market_collect() returns table(id bigint, card int, price int, buyer_pseudo text)
language sql security definer set search_path = public as $$
  update market m set collected = true where m.seller = auth.uid() and m.status = 'sold' and not m.collected
  returning m.id, m.card, m.price, m.buyer_pseudo;
$$;

create table if not exists public.trades(
  id bigint generated always as identity primary key,
  from_uid uuid not null references auth.users(id) on delete cascade,
  from_pseudo text not null,
  to_uid uuid not null references auth.users(id) on delete cascade,
  to_pseudo text not null,
  give int not null,
  want int not null,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  collected boolean not null default false,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists trades_to on public.trades(to_uid, status);
create index if not exists trades_from on public.trades(from_uid, status);
alter table public.trades enable row level security;
drop policy if exists trades_read on public.trades;
create policy trades_read on public.trades for select to authenticated using (from_uid = auth.uid() or to_uid = auth.uid());
grant select on public.trades to authenticated;

create or replace function public.trade_propose(p_to text, p_give int, p_want int, p_pseudo text) returns bigint
language plpgsql security definer set search_path = public as $$
declare t uuid; tp text; v bigint;
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  select user_id, pseudo into t, tp from saves where lower(pseudo) = lower(trim(p_to));
  if t is null then raise exception 'joueur introuvable'; end if;
  if t = auth.uid() then raise exception 'pas avec toi-même'; end if;
  if (select count(*) from trades where from_uid = auth.uid() and status = 'pending') >= 10 then raise exception 'limite de 10 propositions'; end if;
  insert into trades(from_uid, from_pseudo, to_uid, to_pseudo, give, want) values (auth.uid(), left(p_pseudo, 24), t, tp, p_give, p_want) returning id into v;
  return v;
end $$;

create or replace function public.trade_answer(p_id bigint, p_ok boolean) returns table(give int, want int)
language plpgsql security definer set search_path = public as $$
begin
  return query update trades t set status = case when p_ok then 'accepted' else 'declined' end, done_at = now()
    where t.id = p_id and t.to_uid = auth.uid() and t.status = 'pending' returning t.give, t.want;
  if not found then raise exception 'proposition indisponible'; end if;
end $$;

create or replace function public.trade_cancel(p_id bigint) returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  update trades set status = 'cancelled', collected = true, done_at = now() where id = p_id and from_uid = auth.uid() and status = 'pending' returning give into v;
  if v is null then raise exception 'proposition introuvable'; end if;
  return v;
end $$;

create or replace function public.trade_collect() returns table(id bigint, status text, give int, want int, to_pseudo text)
language sql security definer set search_path = public as $$
  update trades t set collected = true where t.from_uid = auth.uid() and t.status in ('accepted','declined') and not t.collected
  returning t.id, t.status, t.give, t.want, t.to_pseudo;
$$;

revoke all on function public.market_list(int,int,text), public.market_buy(bigint,text), public.market_cancel(bigint), public.market_collect(),
  public.trade_propose(text,int,int,text), public.trade_answer(bigint,boolean), public.trade_cancel(bigint), public.trade_collect() from public, anon;
grant execute on function public.market_list(int,int,text), public.market_buy(bigint,text), public.market_cancel(bigint), public.market_collect(),
  public.trade_propose(text,int,int,text), public.trade_answer(bigint,boolean), public.trade_cancel(bigint), public.trade_collect() to authenticated;

-- ===== V8 : le serveur vérifie que la carte est bien dans ta sauvegarde en ligne =====
create or replace function public.owns_card(p_uid uuid, p_card int) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (data->'own'->>(p_card::text))::int from saves where user_id = p_uid), 0) >= 1;
$$;
revoke all on function public.owns_card(uuid,int) from public, anon, authenticated;

create or replace function public.market_list(p_card int, p_price int, p_pseudo text) returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  if not owns_card(auth.uid(), p_card) then raise exception 'carte non possédée (synchronisation en cours, réessaie)'; end if;
  if (select count(*) from market where seller = auth.uid() and status = 'open') >= 8 then raise exception 'limite de 8 annonces'; end if;
  insert into market(seller, seller_pseudo, card, price) values (auth.uid(), left(p_pseudo, 24), p_card, p_price) returning id into v;
  return v;
end $$;

create or replace function public.trade_propose(p_to text, p_give int, p_want int, p_pseudo text) returns bigint
language plpgsql security definer set search_path = public as $$
declare t uuid; tp text; v bigint;
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  if not owns_card(auth.uid(), p_give) then raise exception 'carte non possédée (synchronisation en cours, réessaie)'; end if;
  select user_id, pseudo into t, tp from saves where lower(pseudo) = lower(trim(p_to));
  if t is null then raise exception 'joueur introuvable'; end if;
  if t = auth.uid() then raise exception 'pas avec toi-même'; end if;
  if (select count(*) from trades where from_uid = auth.uid() and status = 'pending') >= 10 then raise exception 'limite de 10 propositions'; end if;
  insert into trades(from_uid, from_pseudo, to_uid, to_pseudo, give, want) values (auth.uid(), left(p_pseudo, 24), t, tp, p_give, p_want) returning id into v;
  return v;
end $$;

create or replace function public.trade_answer(p_id bigint, p_ok boolean) returns table(give int, want int)
language plpgsql security definer set search_path = public as $$
begin
  if p_ok and not owns_card(auth.uid(), (select t.want from trades t where t.id = p_id and t.to_uid = auth.uid())) then
    raise exception 'carte non possédée (synchronisation en cours, réessaie)'; end if;
  return query update trades t set status = case when p_ok then 'accepted' else 'declined' end, done_at = now()
    where t.id = p_id and t.to_uid = auth.uid() and t.status = 'pending' returning t.give, t.want;
  if not found then raise exception 'proposition indisponible'; end if;
end $$;
