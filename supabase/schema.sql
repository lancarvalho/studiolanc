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
  title_en text not null default '',
  subtitle text not null,
  subtitle_en text not null default '',
  bio text not null,
  bio_en text not null default '',
  location text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  email text not null default '',
  whatsapp text not null default '',
  extra_social_links text[] not null default '{}',
  footer_copyright text not null default '',
  footer_note text not null default '',
  footer_note_en text not null default '',
  footer_show_legal boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.site_profile add column if not exists whatsapp text not null default '';
alter table public.site_profile add column if not exists title_en text not null default '';
alter table public.site_profile add column if not exists subtitle_en text not null default '';
alter table public.site_profile add column if not exists bio_en text not null default '';
alter table public.site_profile add column if not exists extra_social_links text[] not null default '{}';
alter table public.site_profile add column if not exists footer_copyright text not null default '';
alter table public.site_profile add column if not exists footer_note text not null default '';
alter table public.site_profile add column if not exists footer_note_en text not null default '';
alter table public.site_profile add column if not exists footer_show_legal boolean not null default true;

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

insert into public.site_profile (id, name, title, title_en, subtitle, subtitle_en, bio, bio_en, location, github_url, linkedin_url, email, whatsapp)
values (
  'main',
  'Luiz Carvalho',
  'Criando o Futuro da Inovação Digital',
  'Building the Future of Digital Innovation',
  'Desenvolvedor Fullstack & Inovação',
  'Fullstack Developer & Product Innovation',
  'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  'Fullstack Developer focused on crafting scalable, modern, high-impact digital products. Specialized in React, TypeScript, Node.js, and modern cloud architecture.',
  'Belo Horizonte, Brasil',
  'https://github.com/lancarvalho',
  'https://www.linkedin.com/in/luizancarvalho/',
  'luizaugustobhz@gmail.com',
  ''
)
on conflict (id) do nothing;

update public.site_profile
set linkedin_url = 'https://www.linkedin.com/in/luizancarvalho/'
where id = 'main'
  and coalesce(trim(linkedin_url), '') in ('', 'https://linkedin.com', 'https://www.linkedin.com', 'https://linkedin.com/');

-- 3. Tabela de Projetos do Portfólio (Estudos de Caso + Bilíngue PT/EN)
create table if not exists public.projects (
  id text primary key,
  name text not null,
  description text not null,
  description_en text not null default '',
  category text not null default 'Plataformas',
  category_en text not null default '',
  stack text[] not null default '{}',
  year text not null default '2025',
  github_url text not null,
  deploy_url text not null,
  thumbnail_url text not null,
  featured boolean not null default false,
  sort_order integer not null default 0,
  role text not null default '',
  role_en text not null default '',
  challenge text not null default '',
  challenge_en text not null default '',
  solution text not null default '',
  solution_en text not null default '',
  architecture text not null default '',
  architecture_en text not null default '',
  results text not null default '',
  results_en text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects add column if not exists role text not null default '';
alter table public.projects add column if not exists challenge text not null default '';
alter table public.projects add column if not exists solution text not null default '';
alter table public.projects add column if not exists architecture text not null default '';
alter table public.projects add column if not exists results text not null default '';
alter table public.projects add column if not exists description_en text not null default '';
alter table public.projects add column if not exists category_en text not null default '';
alter table public.projects add column if not exists role_en text not null default '';
alter table public.projects add column if not exists challenge_en text not null default '';
alter table public.projects add column if not exists solution_en text not null default '';
alter table public.projects add column if not exists architecture_en text not null default '';
alter table public.projects add column if not exists results_en text not null default '';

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

-- 4. Tabela de Configurações do Currículo (PT + versão opcional EN)
create table if not exists public.resume_settings (
  id text primary key default 'main',
  title text not null default 'Currículo — Luiz Carvalho',
  title_en text not null default 'Resume — Luiz Carvalho',
  subtitle text not null default 'Desenvolvedor Fullstack & Inovação',
  subtitle_en text not null default 'Fullstack Developer & Product Innovation',
  slug text not null default 'curriculo',
  source_type text not null default 'auto' check (source_type in ('auto', 'upload', 'url')),
  public_url text not null default '',
  public_url_en text not null default '',
  storage_path text not null default '',
  storage_path_en text not null default '',
  file_name text not null default 'Curriculo_Luiz_Carvalho.pdf',
  file_name_en text not null default 'Resume_Luiz_Carvalho_EN.pdf',
  file_size bigint,
  file_size_en bigint,
  show_in_nav boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.resume_settings add column if not exists title_en text not null default 'Resume — Luiz Carvalho';
alter table public.resume_settings add column if not exists subtitle_en text not null default 'Fullstack Developer & Product Innovation';
alter table public.resume_settings add column if not exists public_url_en text not null default '';
alter table public.resume_settings add column if not exists storage_path_en text not null default '';
alter table public.resume_settings add column if not exists file_name_en text not null default 'Resume_Luiz_Carvalho_EN.pdf';
alter table public.resume_settings add column if not exists file_size_en bigint;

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

-- 8. Tabela de Trajetória (Experiência Profissional, Formação & Certificações)
create table if not exists public.experiences (
  id text primary key,
  type text not null default 'work' check (type in ('work', 'education', 'certification')),
  role text not null,
  role_en text not null default '',
  organization text not null,
  location text not null default '',
  period text not null,
  period_en text not null default '',
  description text not null,
  description_en text not null default '',
  highlights text[] not null default '{}',
  highlights_en text[] not null default '{}',
  is_current boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiences enable row level security;

drop policy if exists "Leitura pública da trajetória" on public.experiences;
create policy "Leitura pública da trajetória"
  on public.experiences for select
  using (true);

drop policy if exists "Admin cria trajetória" on public.experiences;
create policy "Admin cria trajetória"
  on public.experiences for insert
  with check (public.is_portfolio_admin());

drop policy if exists "Admin edita trajetória" on public.experiences;
create policy "Admin edita trajetória"
  on public.experiences for update
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin remove trajetória" on public.experiences;
create policy "Admin remove trajetória"
  on public.experiences for delete
  using (public.is_portfolio_admin());

insert into public.experiences (id, type, role, role_en, organization, location, period, period_en, description, description_en, highlights, highlights_en, is_current, sort_order)
values
  (
    'lanc-studio-founder',
    'work',
    'Desenvolvedor Fullstack & Fundador',
    'Fullstack Developer & Founder',
    'Lanc Studio',
    'Belo Horizonte, MG · Remoto',
    '2024 — Atual',
    '2024 — Present',
    'Concepção, arquitetura e entrega ponta a ponta de plataformas web, aplicações de dados públicos e produtos digitais sob medida com foco em performance e UX.',
    'End-to-end design, architecture, and delivery of custom web platforms, civic-data tools, and digital products focused on speed and crisp UX.',
    array[
      'Arquitetura React, TypeScript, Node.js e PostgreSQL/Supabase com RLS e deploy contínuo na Vercel',
      'Desenvolvimento de produtos cívicos e interativos (Avooz, Emenda Cidadã, Old Bros e Quiz Party)',
      'Estruturação de SEO técnico, Open Graph, sistemas de gestão administrativa e entrega de alta performance'
    ],
    array[
      'Architected React, TypeScript, Node.js, and PostgreSQL/Supabase apps with strict RLS and Vercel CI/CD',
      'Shipped civic-tech and interactive web products (Avooz, Emenda Cidadã, Old Bros, and Quiz Party)',
      'Implemented technical SEO, Open Graph, custom admin dashboards, and performance optimization'
    ],
    true,
    1
  ),
  (
    'product-engineering-commercial',
    'work',
    'Consultor de Soluções Digitais & Desenvolvimento Web',
    'Digital Solutions Consultant & Web Developer',
    'Projetos Independentes & Empresas',
    'Belo Horizonte, MG',
    '2022 — 2024',
    '2022 — 2024',
    'Atuação na ponte entre visão de negócio, conversão comercial e engenharia front-end/back-end para lançar plataformas enxutas orientadas a resultado.',
    'Bridged business strategy, commercial conversion, and fullstack web engineering to launch lean, outcome-oriented platforms.',
    array[
      'Criação de landing pages de alta conversão, portais institucionais e fluxos de captação integrados',
      'Integração de APIs REST, automação de rotinas operacionais e melhoria contínua de usabilidade'
    ],
    array[
      'Built high-conversion landing pages, brand websites, and integrated lead-capture workflows',
      'Integrated REST APIs, automated operational flows, and elevated interface usability'
    ],
    false,
    2
  ),
  (
    'fullstack-architecture-track',
    'education',
    'Formação Contínua em Engenharia Web Fullstack',
    'Continuous Studies in Fullstack Web Engineering',
    'Ecossistema React, TypeScript & Node.js',
    'Remoto',
    '2021 — Atual',
    '2021 — Present',
    'Especialização prática em arquitetura front-end moderna, modelagem relacional com PostgreSQL/Supabase, segurança web e design systems.',
    'Hands-on specialization in modern front-end architecture, relational modeling with PostgreSQL/Supabase, web security, and design systems.',
    array[
      'TypeScript avançado, React 19, Vite, Tailwind CSS e padrões de acessibilidade',
      'Autenticação JWT, Row Level Security (RLS), serverless functions e performance web'
    ],
    array[
      'Advanced TypeScript, React 19, Vite, Tailwind CSS, and accessibility best practices',
      'JWT authentication, Row Level Security (RLS), serverless functions, and Core Web Vitals'
    ],
    false,
    3
  )
on conflict (id) do nothing;
