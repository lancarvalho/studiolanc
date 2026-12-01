-- ============================================================================
-- Lanc Studio — Schema Completo para Supabase Externo (PostgreSQL + RLS + Storage)
-- Execute este script uma única vez no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- 1. Lista de e-mails autorizados como administradores do painel
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Insere o administrador principal (adicione outros e-mails aqui se desejar)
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
  updated_at timestamptz not null default now()
);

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

insert into public.site_profile (id, name, title, subtitle, bio, location, github_url, linkedin_url, email)
values (
  'main',
  'Luiz Carvalho',
  'Criando o Futuro da Inovação Digital',
  'Desenvolvedor Fullstack & Inovação',
  'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  'Belo Horizonte, Brasil',
  'https://github.com/lancarvalho',
  'https://linkedin.com',
  'luizaugustobhz@gmail.com'
)
on conflict (id) do nothing;

-- 3. Tabela de Projetos do Portfólio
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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
  ('pautaja', 'Pauta Já', 'Engajamento cívico e monitoramento legislativo em tempo real para acompanhar proposições e votações.', 'Cívico & Dados', array['React', 'TypeScript', 'Node.js'], '2025', 'https://github.com/lancarvalho/pautaja', 'https://pautaja.vercel.app/', 'https://s0.wp.com/mshots/v1/https://pautaja.vercel.app/?w=800', true, 1),
  ('shema', 'Shema', 'Plataforma de gestão e organização inteligente projetada para fluxos operacionais ágeis.', 'Plataformas', array['React', 'Tailwind', 'APIs'], '2025', 'https://github.com/lancarvalho/shema', 'https://shemasage.vercel.app/', 'https://s0.wp.com/mshots/v1/https://shemasage.vercel.app/?w=800', true, 2),
  ('avooz', 'Avooz', 'Feedback cidadão e avaliação transparente sobre a atuação de parlamentares brasileiros.', 'Cívico & Dados', array['React', 'TypeScript', 'Dados Públicos'], '2025', 'https://github.com/lancarvalho/avooz', 'https://avooz.vercel.app/', 'https://s0.wp.com/mshots/v1/https://avooz.vercel.app/?w=800', false, 3),
  ('oldbros', 'Old Bros', 'Identidade digital, experiência visual e e-commerce sob medida para banda de rock.', 'Web & Marca', array['React', 'UI Design', 'E-commerce'], '2024', 'https://github.com/lancarvalho/oldbros', 'https://oldbros.vercel.app/', 'https://s0.wp.com/mshots/v1/https://oldbros.vercel.app/?w=800', false, 4),
  ('taqvote', 'TaqVote', 'Sistema moderno de votação e enquetes interativas com apuração instantânea.', 'Interativo', array['React', 'Vite', 'Tempo Real'], '2024', 'https://github.com/lancarvalho/taqvote', 'https://taqvote.vercel.app', 'https://s0.wp.com/mshots/v1/https://taqvote.vercel.app/?w=800', false, 5),
  ('quiz-party', 'Quiz Party', 'Gamificação e entretenimento interativo com rodadas dinâmicas para grupos.', 'Interativo', array['React', 'TypeScript', 'Gamificação'], '2024', 'https://github.com/lancarvalho/quiz-party', 'https://espectroquiz.vercel.app', 'https://s0.wp.com/mshots/v1/https://espectroquiz.vercel.app/?w=800', false, 6),
  ('bussola', 'Bússola', 'Testes de perfil e orientação interativa com diagnóstico visual imediato.', 'Interativo', array['React', 'Visualização', 'UX'], '2024', 'https://github.com/lancarvalho/bussola', 'https://euquiz.vercel.app', 'https://s0.wp.com/mshots/v1/https://euquiz.vercel.app/?w=800', false, 7),
  ('emendacidada', 'Emenda Cidadã', 'Transparência e rastreabilidade em recursos públicos para controle social.', 'Cívico & Dados', array['React', 'Dados Abertos', 'Node.js'], '2025', 'https://github.com/lancarvalho/emendacidada', 'https://emendacidada.vercel.app', 'https://s0.wp.com/mshots/v1/https://emendacidada.vercel.app/?w=800', false, 8),
  ('valeapoio', 'Vale Apoio', 'Sistema de suporte recorrente e assinaturas digitais com fluxo simplificado.', 'Plataformas', array['React', 'Pagamentos', 'Fullstack'], '2025', 'https://github.com/lancarvalho/valeapoio', 'https://valeapoio.vercel.app/', 'https://s0.wp.com/mshots/v1/https://valeapoio.vercel.app/?w=800', false, 9)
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

-- 5. Bucket de Storage para arquivos PDF do Currículo (público para leitura, restrito ao admin para escrita)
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
