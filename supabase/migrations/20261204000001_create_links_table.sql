create table if not exists public.links (
  id bigint generated always as identity primary key,
  original_url text not null,
  slug text not null,
  clicks bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'links_slug_unique'
      and conrelid = 'public.links'::regclass
  ) then
    alter table public.links
      add constraint links_slug_unique unique (slug);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'links_original_url_http_check'
      and conrelid = 'public.links'::regclass
  ) then
    alter table public.links
      add constraint links_original_url_http_check check (original_url ~* '^https?://');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'links_slug_not_empty'
      and conrelid = 'public.links'::regclass
  ) then
    alter table public.links
      add constraint links_slug_not_empty check (char_length(slug) > 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'links_clicks_non_negative'
      and conrelid = 'public.links'::regclass
  ) then
    alter table public.links
      add constraint links_clicks_non_negative check (clicks >= 0);
  end if;
end $$;

create or replace function public.set_links_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_links_set_updated_at on public.links;
create trigger trg_links_set_updated_at
  before update on public.links
  for each row
  execute function public.set_links_updated_at();

alter table public.links enable row level security;

revoke all on table public.links from public, anon, authenticated;
grant select, insert, update, delete on table public.links to service_role;

create or replace function public.resolve_short_link(p_slug text)
returns table (
  id bigint,
  original_url text,
  slug text,
  clicks bigint,
  created_at timestamptz
)
language sql
security invoker
set search_path = ''
as $$
  update public.links as l
  set clicks = l.clicks + 1
  where l.slug = p_slug
  returning l.id, l.original_url, l.slug, l.clicks, l.created_at;
$$;

revoke all on function public.resolve_short_link(text) from public, anon, authenticated;
grant execute on function public.resolve_short_link(text) to service_role;
