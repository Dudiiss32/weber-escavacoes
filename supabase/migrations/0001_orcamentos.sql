-- Weber Escavações — banco de orçamentos
-- Rodar uma vez no SQL Editor do Supabase (ou via `supabase db push`).

-- ---------------------------------------------------------------- tabelas

create type public.orcamento_status as enum ('novo', 'em_contato', 'orcado', 'fechado', 'descartado');

create table public.orcamentos (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  nome        text not null check (char_length(nome) between 2 and 120),
  telefone    text not null check (char_length(telefone) between 10 and 20),
  email       text check (email is null or char_length(email) <= 160),
  servico     text not null check (char_length(servico) between 1 and 80),
  local       text not null check (char_length(local) between 2 and 200),
  descricao   text not null check (char_length(descricao) between 10 and 2000),
  fotos       text[] not null default '{}',
  status      public.orcamento_status not null default 'novo',
  observacoes text,
  ip_hash     text  -- hash do IP, usado só para limitar spam
);

create index orcamentos_created_at_idx on public.orcamentos (created_at desc);
create index orcamentos_ip_idx on public.orcamentos (ip_hash, created_at desc);

-- Quem pode entrar no painel /admin. Usuários são criados no painel do Supabase
-- (Authentication > Users) e depois inseridos aqui pelo SQL Editor.
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------------- RLS

alter table public.orcamentos enable row level security;
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Visitantes (anon) não têm NENHUMA política: não leem nem gravam direto.
-- A gravação acontece só pela Edge Function `orcamento` (service role).
revoke all on public.orcamentos from anon, authenticated;
revoke all on public.admins from anon, authenticated;

grant select on public.orcamentos to authenticated;
grant update (status, observacoes) on public.orcamentos to authenticated;
grant select on public.admins to authenticated;

create policy "admin le orcamentos" on public.orcamentos
  for select to authenticated using (public.is_admin());

create policy "admin atualiza orcamentos" on public.orcamentos
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "usuario ve o proprio cadastro de admin" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- storage

-- Bucket PRIVADO para as fotos anexadas ao pedido de orçamento.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('orcamentos', 'orcamentos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin le fotos de orcamentos" on storage.objects
  for select to authenticated
  using (bucket_id = 'orcamentos' and public.is_admin());
