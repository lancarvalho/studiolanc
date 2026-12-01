-- ============================================================================
-- Lanc Studio — Schema Completo para Supabase Externo (PostgreSQL + RLS + Storage)
-- Execute este script no SQL Editor do seu projeto Supabase (100% idempotente).
-- ============================================================================

-- 1. Lista de e-mails autorizados como administradores do painel
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

insert into public.admin_users (email)
values ('luizaugustobhz@gmail.com')
on conflict (email) do nothing;

-- Função segura de verificação de administrador para políticas RLS
create or replace function public.is_portfolio_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and exists (
      select 1
      from public.admin_users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

-- 2. Tabela de Perfil Público (registro único 'main')
create table if not exists public.site_profile (
  id text primary key default 'main',
  name text not null,
  title text not null,
  subtitle text not null,
  bio text not null,
  location text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  email text not null default '',
  whatsapp text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_profile add column if not exists whatsapp text not null default '';

alter table public.site_profile enable row level security;

drop policy if exists "Leitura pública do perfil" on public.site_profile;
create policy "Leitura pública do perfil"
  on public.site_profile for select
  using (true);

drop policy if exists "Admin insere perfil" on public.site_profile;
create policy "Admin insere perfil"
  on public.site_profile for insert
  with check (public.is_portfolio_admin());

drop policy if exists "Admin atualiza perfil" on public.site_profile;
create policy "Admin atualiza perfil"
  on public.site_profile for update
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

insert into public.site_profile (id, name, title, subtitle, bio, location, github_url, linkedin_url, email, whatsapp)
values (
  'main',
  'Luiz Carvalho',
  'Criando o Futuro da Inovação Digital',
  'Desenvolvedor Fullstack & Inovação',
  'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  'Belo Horizonte, Brasil',
  'https://github.com/lancarvalho',
  'https://linkedin.com',
  'luizaugustobhz@gmail.com',
  ''
)
on conflict (id) do nothing;

-- 3. Tabela de Projetos do Portfólio (com campos de Estudo de Caso)
create table if not exists public.projects (
  id text primary key,
  name text not null,
  description text not null,
  category text not null default 'Plataformas',
  stack text[] not null default '{}',
  year text not null default '2025',
  github_url text not null,
  deploy_url text not null,
  thumbnail_url text not null,
  featured boolean not null default false,
  sort_order integer not null default 0,
  role text not null default '',
  challenge text not null default '',
  solution text not null default '',
  architecture text not null default '',
  results text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects add column if not exists role text not null default '';
alter table public.projects add column if not exists challenge text not null default '';
alter table public.projects add column if not exists solution text not null default '';
alter table public.projects add column if not exists architecture text not null default '';
alter table public.projects add column if not exists results text not null default '';

alter table public.projects enable row level security;

drop policy if exists "Leitura pública dos projetos" on public.projects;
create policy "Leitura pública dos projetos"
  on public.projects for select
  using (true);

drop policy if exists "Admin cria projetos" on public.projects;
create policy "Admin cria projetos"
  on public.projects for insert
  with check (public.is_portfolio_admin());

drop policy if exists "Admin edita projetos" on public.projects;
create policy "Admin edita projetos"
  on public.projects for update
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin remove projetos" on public.projects;
create policy "Admin remove projetos"
  on public.projects for delete
  using (public.is_portfolio_admin());

insert into public.projects (id, name, description, category, stack, year, github_url, deploy_url, thumbnail_url, featured, sort_order)
values
  ('avooz', 'Avooz', 'Feedback cidadão e avaliação transparente sobre a atuação de parlamentares brasileiros.', 'Cívico & Dados', array['React', 'TypeScript', 'Dados Públicos'], '2025', 'https://github.com/lancarvalho/avooz', 'https://avooz.vercel.app/', 'https://s0.wp.com/mshots/v1/https%3A%2F%2Favooz.vercel.app%2F?w=1200&h=750', true, 1),
  ('emendacidada', 'Emenda Cidadã', 'Transparência e rastreabilidade em recursos públicos para controle social.', 'Cívico & Dados', array['React', 'Dados Abertos', 'Node.js'], '2025', 'https://github.com/lancarvalho/emendacidada', 'https://emendacidada.vercel.app', 'https://s0.wp.com/mshots/v1/https%3A%2F%2Femendacidada.vercel.app?w=1200&h=750', true, 2),
  ('oldbros', 'Old Bros', 'Identidade digital, experiência visual e e-commerce sob medida para banda de rock.', 'Web & Marca', array['React', 'UI Design', 'E-commerce'], '2024', 'https://github.com/lancarvalho/oldbros', 'https://oldbros.vercel.app/', 'https://s0.wp.com/mshots/v1/https%3A%2F%2Foldbros.vercel.app%2F?w=1200&h=750', true, 3),
  ('quiz-party', 'Quiz Party', 'Gamificação e entretenimento interativo com rodadas dinâmicas para grupos.', 'Interativo', array['React', 'TypeScript', 'Gamificação'], '2024', 'https://github.com/lancarvalho/quiz-party', 'https://espectroquiz.vercel.app', 'https://s0.wp.com/mshots/v1/https%3A%2F%2Fespectroquiz.vercel.app?w=1200&h=750', false, 4),
  ('bussola', 'Bússola', 'Testes de perfil e orientação interativa com diagnóstico visual imediato.', 'Interativo', array['React', 'Visualização', 'UX'], '2024', 'https://github.com/lancarvalho/bussola', 'https://euquiz.vercel.app', 'https://s0.wp.com/mshots/v1/https%3A%2F%2Feuquiz.vercel.app?w=1200&h=750', false, 5),
  ('pautaja', 'Pauta Já', 'Engajamento cívico e monitoramento legislativo em tempo real para acompanhar proposições e votações.', 'Cívico & Dados', array['React', 'TypeScript', 'Node.js'], '2025', 'https://github.com/lancarvalho/pautaja', 'https://pautaja.vercel.app/', '', false, 6),
  ('shema', 'Shema', 'Plataforma de gestão e organização inteligente projetada para fluxos operacionais ágeis.', 'Plataformas', array['React', 'Tailwind', 'APIs'], '2025', 'https://github.com/lancarvalho/shema', 'https://shemasage.vercel.app/', '', false, 7),
  ('taqvote', 'TaqVote', 'Sistema moderno de votação e enquetes interativas com apuração instantânea.', 'Interativo', array['React', 'Vite', 'Tempo Real'], '2024', 'https://github.com/lancarvalho/taqvote', 'https://taqvote.vercel.app', '', false, 8),
  ('valeapoio', 'Vale Apoio', 'Sistema de suporte recorrente e assinaturas digitais com fluxo simplificado.', 'Plataformas', array['React', 'Pagamentos', 'Fullstack'], '2025', 'https://github.com/lancarvalho/valeapoio', 'https://valeapoio.vercel.app/', '', false, 9)
on conflict (id) do nothing;

-- 4. Tabela de Configurações do Currículo (registro único 'main')
create table if not exists public.resume_settings (
  id text primary key default 'main',
  title text not null default 'Currículo — Luiz Carvalho',
  subtitle text not null default 'Desenvolvedor Fullstack & Inovação',
  slug text not null default 'curriculo',
  source_type text not null default 'auto' check (source_type in ('auto', 'upload', 'url')),
  public_url text not null default '',
  storage_path text not null default '',
  file_name text not null default 'Curriculo_Luiz_Carvalho.pdf',
  file_size bigint,
  show_in_nav boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.resume_settings enable row level security;

drop policy if exists "Leitura pública do currículo" on public.resume_settings;
create policy "Leitura pública do currículo"
  on public.resume_settings for select
  using (true);

drop policy if exists "Admin insere currículo" on public.resume_settings;
create policy "Admin insere currículo"
  on public.resume_settings for insert
  with check (public.is_portfolio_admin());

drop policy if exists "Admin atualiza currículo" on public.resume_settings;
create policy "Admin atualiza currículo"
  on public.resume_settings for update
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

insert into public.resume_settings (id, title, subtitle, slug, source_type, file_name, show_in_nav)
values (
  'main',
  'Currículo — Luiz Carvalho',
  'Desenvolvedor Fullstack & Inovação',
  'curriculo',
  'auto',
  'Curriculo_Luiz_Carvalho.pdf',
  true
)
on conflict (id) do nothing;

-- 5. Bucket de Storage para arquivos PDF do Currículo
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', true, 26214400, array['application/pdf'])
on conflict (id) do update set
  public = true,
  file_size_limit = 26214400,
  allowed_mime_types = array['application/pdf'];

drop policy if exists "Leitura pública de currículos PDF" on storage.objects;
create policy "Leitura pública de currículos PDF"
  on storage.objects for select
  using (bucket_id = 'resumes');

drop policy if exists "Admin envia currículo PDF" on storage.objects;
create policy "Admin envia currículo PDF"
  on storage.objects for insert
  with check (bucket_id = 'resumes' and public.is_portfolio_admin());

drop policy if exists "Admin substitui currículo PDF" on storage.objects;
create policy "Admin substitui currículo PDF"
  on storage.objects for update
  using (bucket_id = 'resumes' and public.is_portfolio_admin())
  with check (bucket_id = 'resumes' and public.is_portfolio_admin());

drop policy if exists "Admin remove currículo PDF" on storage.objects;
create policy "Admin remove currículo PDF"
  on storage.objects for delete
  using (bucket_id = 'resumes' and public.is_portfolio_admin());

-- 6. Bucket de Storage para capas personalizadas de Projetos (JPG, PNG, WEBP)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-covers', 'project-covers', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Leitura pública de capas de projetos" on storage.objects;
create policy "Leitura pública de capas de projetos"
  on storage.objects for select
  using (bucket_id = 'project-covers');

drop policy if exists "Admin envia capa de projeto" on storage.objects;
create policy "Admin envia capa de projeto"
  on storage.objects for insert
  with check (bucket_id = 'project-covers' and public.is_portfolio_admin());

drop policy if exists "Admin atualiza capa de projeto" on storage.objects;
create policy "Admin atualiza capa de projeto"
  on storage.objects for update
  using (bucket_id = 'project-covers' and public.is_portfolio_admin())
  with check (bucket_id = 'project-covers' and public.is_portfolio_admin());

drop policy if exists "Admin remove capa de projeto" on storage.objects;
create policy "Admin remove capa de projeto"
  on storage.objects for delete
  using (bucket_id = 'project-covers' and public.is_portfolio_admin());

-- 7. Tabela de Mensagens de Contato (envio público validado, leitura/gestão exclusiva do Admin)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  project_type text not null default 'Novo Projeto',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Visitante envia mensagem de contato" on public.contact_messages;
create policy "Visitante envia mensagem de contato"
  on public.contact_messages for insert
  with check (
    status = 'unread'
    and char_length(trim(name)) between 2 and 120
    and char_length(trim(email)) between 5 and 180
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and char_length(trim(project_type)) <= 80
    and char_length(trim(message)) between 10 and 3000
  );

drop policy if exists "Admin lê mensagens de contato" on public.contact_messages;
create policy "Admin lê mensagens de contato"
  on public.contact_messages for select
  using (public.is_portfolio_admin());

drop policy if exists "Admin atualiza mensagens de contato" on public.contact_messages;
create policy "Admin atualiza mensagens de contato"
  on public.contact_messages for update
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin remove mensagens de contato" on public.contact_messages;
create policy "Admin remove mensagens de contato"
  on public.contact_messages for delete
  using (public.is_portfolio_admin());
