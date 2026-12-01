import { supabase } from '../lib/supabase';
import { Profile, Project, ResumeConfig } from '../types';
import { sanitizeFriendlySlug } from '../utils/pdfStorage';

const RESUMES_BUCKET = 'resumes';
const PROJECT_COVERS_BUCKET = 'project-covers';

export function buildAutoThumbnailUrl(deployUrl: string): string {
  const clean = deployUrl.trim();
  if (!clean) return '';
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(clean)}?w=1200&h=750`;
}

interface ProfileRow {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  bio: string;
  location: string | null;
  github_url: string;
  linkedin_url: string;
  email: string;
}

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  category: string;
  stack: string[] | null;
  year: string;
  github_url: string;
  deploy_url: string;
  thumbnail_url: string;
  featured: boolean;
  sort_order: number;
}

interface ResumeRow {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  source_type: 'auto' | 'upload' | 'url';
  public_url: string;
  storage_path: string;
  file_name: string;
  file_size: number | null;
  show_in_nav: boolean;
  updated_at: string;
}

export function isSafeHttpOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function mapProfileFromRow(row: ProfileRow): Profile {
  return {
    name: row.name,
    title: row.title,
    subtitle: row.subtitle,
    bio: row.bio,
    location: row.location || '',
    githubUrl: row.github_url,
    linkedinUrl: row.linkedin_url,
    email: row.email,
  };
}

function mapProjectFromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    stack: row.stack || [],
    year: row.year,
    githubUrl: row.github_url,
    deployUrl: row.deploy_url,
    thumbnailUrl: row.thumbnail_url,
    featured: row.featured,
  };
}

function mapResumeFromRow(row: ResumeRow): ResumeConfig {
  return {
    title: row.title,
    subtitle: row.subtitle,
    slug: sanitizeFriendlySlug(row.slug),
    sourceType: row.source_type,
    publicUrl: row.public_url || '',
    storagePath: row.storage_path || '',
    fileName: row.file_name || 'Curriculo.pdf',
    fileSize: row.file_size ?? undefined,
    showInNav: row.show_in_nav,
    updatedAt: row.updated_at,
  };
}

export function getPublicResumeStorageUrl(storagePath?: string): string {
  if (!supabase || !storagePath) return '';
  const { data } = supabase.storage.from(RESUMES_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function fetchPortfolioFromSupabase(): Promise<{
  profile: Profile | null;
  projects: Project[] | null;
  resume: ResumeConfig | null;
}> {
  if (!supabase) {
    return { profile: null, projects: null, resume: null };
  }

  const [profileRes, projectsRes, resumeRes] = await Promise.all([
    supabase.from('site_profile').select('*').eq('id', 'main').maybeSingle(),
    supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('resume_settings').select('*').eq('id', 'main').maybeSingle(),
  ]);

  if (profileRes.error) {
    console.error('Erro ao buscar perfil no Supabase:', profileRes.error.message);
  }
  if (projectsRes.error) {
    console.error('Erro ao buscar projetos no Supabase:', projectsRes.error.message);
  }
  if (resumeRes.error) {
    console.error('Erro ao buscar currículo no Supabase:', resumeRes.error.message);
  }

  return {
    profile: profileRes.data ? mapProfileFromRow(profileRes.data as ProfileRow) : null,
    projects: projectsRes.data
      ? (projectsRes.data as ProjectRow[]).map(mapProjectFromRow)
      : null,
    resume: resumeRes.data ? mapResumeFromRow(resumeRes.data as ResumeRow) : null,
  };
}

export async function saveProfileToSupabase(profile: Profile): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  if (!isSafeHttpOrRelativeUrl(profile.githubUrl) || !isSafeHttpOrRelativeUrl(profile.linkedinUrl)) {
    throw new Error('Informe URLs válidas começando com https://.');
  }

  const { error } = await supabase.from('site_profile').upsert(
    {
      id: 'main',
      name: profile.name.trim(),
      title: profile.title.trim(),
      subtitle: profile.subtitle.trim(),
      bio: profile.bio.trim(),
      location: (profile.location || '').trim(),
      github_url: profile.githubUrl.trim(),
      linkedin_url: profile.linkedinUrl.trim(),
      email: profile.email.trim(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error('Não foi possível salvar o perfil. Verifique suas permissões de administrador.');
  }
}

export async function upsertProjectToSupabase(project: Project, sortOrder = 0): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  if (
    !isSafeHttpOrRelativeUrl(project.githubUrl) ||
    !isSafeHttpOrRelativeUrl(project.deployUrl) ||
    !isSafeHttpOrRelativeUrl(project.thumbnailUrl)
  ) {
    throw new Error('As URLs do projeto devem começar com https://.');
  }

  const { error } = await supabase.from('projects').upsert(
    {
      id: project.id,
      name: project.name.trim(),
      description: project.description.trim(),
      category: (project.category || 'Plataformas').trim(),
      stack: project.stack || [],
      year: (project.year || String(new Date().getFullYear())).trim(),
      github_url: project.githubUrl.trim(),
      deploy_url: project.deployUrl.trim(),
      thumbnail_url: project.thumbnailUrl.trim(),
      featured: Boolean(project.featured),
      sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error('Não foi possível salvar o projeto no banco de dados.');
  }
}

export async function deleteProjectFromSupabase(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) {
    throw new Error('Não foi possível excluir o projeto.');
  }
}

export async function saveResumeToSupabase(resume: ResumeConfig): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  if (resume.publicUrl && !isSafeHttpOrRelativeUrl(resume.publicUrl)) {
    throw new Error('A URL pública do PDF deve começar com https:// ou /.');
  }

  const { error } = await supabase.from('resume_settings').upsert(
    {
      id: 'main',
      title: resume.title.trim(),
      subtitle: resume.subtitle.trim(),
      slug: sanitizeFriendlySlug(resume.slug),
      source_type: resume.sourceType,
      public_url: (resume.publicUrl || '').trim(),
      storage_path: (resume.storagePath || '').trim(),
      file_name: (resume.fileName || 'Curriculo.pdf').trim(),
      file_size: resume.fileSize ?? null,
      show_in_nav: resume.showInNav,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error('Não foi possível salvar as configurações do currículo.');
  }
}

export async function uploadResumePdfToSupabaseStorage(
  file: File,
  previousStoragePath?: string
): Promise<{ storagePath: string; publicUrl: string }> {
  if (!supabase) throw new Error('Supabase não configurado.');

  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    throw new Error('Apenas arquivos PDF são aceitos.');
  }

  const safeBaseName = file.name
    .replace(/\.pdf$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'curriculo';

  const storagePath = `curriculo/${safeBaseName}-${Date.now()}.pdf`;

  const { error: uploadError } = await supabase.storage
    .from(RESUMES_BUCKET)
    .upload(storagePath, file, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error('Não foi possível enviar o PDF para o Supabase Storage. Verifique as políticas do bucket resumes.');
  }

  // Clean up previous uploaded file so bucket stays tidy
  if (previousStoragePath && previousStoragePath !== storagePath) {
    await supabase.storage.from(RESUMES_BUCKET).remove([previousStoragePath]);
  }

  return {
    storagePath,
    publicUrl: getPublicResumeStorageUrl(storagePath),
  };
}

export async function removeResumePdfFromSupabaseStorage(storagePath?: string): Promise<void> {
  if (!supabase || !storagePath) return;
  const { error } = await supabase.storage.from(RESUMES_BUCKET).remove([storagePath]);
  if (error) {
    console.error('Erro ao remover arquivo anterior no Storage:', error.message);
  }
}

export async function uploadProjectCoverToSupabaseStorage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado.');

  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Envie uma imagem JPG, PNG ou WEBP.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('A imagem excede o limite de 10 MB.');
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const safeBase =
    file.name
      .replace(/\.[^.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50) || 'cover';

  const objectPath = `covers/${safeBase}-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(PROJECT_COVERS_BUCKET)
    .upload(objectPath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(
      'Não foi possível enviar a imagem. Execute o trecho do bucket project-covers em supabase/schema.sql.'
    );
  }

  const { data } = supabase.storage.from(PROJECT_COVERS_BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}

