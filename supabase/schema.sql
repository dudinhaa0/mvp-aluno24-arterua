-- ArteRua Galeria | Execute no SQL Editor do Supabase
create extension if not exists pgcrypto;

create table if not exists public.obras_urbanas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  titulo_obra text not null,
  artista text,
  foto_base64 text,
  latitude float8,
  longitude float8,
  created_at timestamptz not null default now()
);

alter table public.obras_urbanas enable row level security;

-- Qualquer pessoa autenticada pode visualizar o catálogo.
drop policy if exists "Obras visíveis para usuários autenticados" on public.obras_urbanas;
create policy "Obras visíveis para usuários autenticados"
on public.obras_urbanas for select to authenticated using (true);

-- Cada usuário cadastra, altera e exclui somente as próprias obras.
drop policy if exists "Usuário cadastra suas obras" on public.obras_urbanas;
create policy "Usuário cadastra suas obras"
on public.obras_urbanas for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Usuário atualiza suas obras" on public.obras_urbanas;
create policy "Usuário atualiza suas obras"
on public.obras_urbanas for update to authenticated
using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Usuário exclui suas obras" on public.obras_urbanas;
create policy "Usuário exclui suas obras"
on public.obras_urbanas for delete to authenticated using (auth.uid() = user_id);

-- Observação: foto_base64 é armazenada diretamente na tabela para este MVP.
-- Para uma versão de produção, prefira Supabase Storage para imagens.
