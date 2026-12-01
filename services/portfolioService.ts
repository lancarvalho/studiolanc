import { supabase } from '../lib/supabase';
import {
  ContactMessage,
  ContactMessageStatus,
  Profile,
  Project,
  ResumeConfig,
} from '../types';
import { sanitizeFriendlySlug } from '../utils/pdfStorage';

const RESUMES_BUCKET = 'resumes';
const PROJECT_COVERS_BUCKET = 'project-covers';

export function buildAutoThumbnailUrl(deployUrl: string): string {
  const clean = deployUrl.trim();
  if (!clean) return '';
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(clean)}?w=1200&h=750`;
}

export function buildWhatsAppUrl(rawPhone?: string, prefillText?: string): string {
  if (!rawPhone) return '';
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return '';
  const normalized = digits.length <= 11 ? `55${digits}` : digits;
  const query = prefillText ? `?text=${encodeURIComponent(prefillText)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

export function formatWhatsAppDisplay(rawPhone?: string): string {
  if (!rawPhone) return '';
  const digits = rawPhone.replace(/\D/g, '');
  const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return rawPhone.trim();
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
  whatsapp?: string | null;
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
  role?: string | null;
  challenge?: string | null;
  solution?: string | null;
  architecture?: string | null;
  results?: string | null;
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

interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  project_type: string;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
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

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST204' ||
    error.code === '42703' ||
    Boolean(error.message && /column/i.test(error.message))
  );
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
    whatsapp: row.whatsapp || '',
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
    role: row.role || '',
    challenge: row.challenge || '',
    solution: row.solution || '',
    architecture: row.architecture || '',
    results: row.results || '',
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

function mapContactMessageFromRow(row: ContactMessageRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    projectType: row.project_type || 'Novo Projeto',
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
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

  const basePayload = {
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
  };

  const whatsappClean = (profile.whatsapp || '').trim();
  const { error } = await supabase
    .from('site_profile')
    .upsert({ ...basePayload, whatsapp: whatsappClean }, { onConflict: 'id' });

  if (error) {
    if (isMissingColumnError(error)) {
      if (!whatsappClean) {
        const fallback = await supabase
          .from('site_profile')
          .upsert(basePayload, { onConflict: 'id' });
        if (!fallback.error) return;
      }
      throw new Error(
        'Para salvar o WhatsApp, execute a atualização SQL da tabela site_profile no Supabase.'
      );
    }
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

  const basePayload = {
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
  };

  const caseStudyPayload = {
    role: (project.role || '').trim(),
    challenge: (project.challenge || '').trim(),
    solution: (project.solution || '').trim(),
    architecture: (project.architecture || '').trim(),
    results: (project.results || '').trim(),
  };

  const hasCustomCaseStudy = Object.values(caseStudyPayload).some(Boolean);

  const { error } = await supabase
    .from('projects')
    .upsert({ ...basePayload, ...caseStudyPayload }, { onConflict: 'id' });

  if (error) {
    if (isMissingColumnError(error)) {
      if (!hasCustomCaseStudy) {
        const fallback = await supabase
          .from('projects')
          .upsert(basePayload, { onConflict: 'id' });
        if (!fallback.error) return;
      }
      throw new Error(
        'Para salvar os campos de Estudo de Caso, execute a atualização SQL da tabela projects no Supabase.'
      );
    }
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

  const safeBaseName =
    file.name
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
    throw new Error(
      'Não foi possível enviar o PDF para o Supabase Storage. Verifique as políticas do bucket resumes.'
    );
  }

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

export async function submitContactMessageToSupabase(input: {
  name: string;
  email: string;
  projectType: string;
  message: string;
}): Promise<void> {
  const name = input.name.trim();
  const email = input.email.trim();
  const projectType = (input.projectType || 'Novo Projeto').trim().slice(0, 80);
  const message = input.message.trim();

  if (name.length < 2 || name.length > 120) {
    throw new Error('Informe seu nome (mínimo 2 caracteres).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    throw new Error('Informe um e-mail válido.');
  }
  if (message.length < 10 || message.length > 3000) {
    throw new Error('Escreva uma mensagem com pelo menos 10 caracteres.');
  }

  if (!supabase) {
    throw new Error('Envio de mensagens requer a conexão com o Supabase.');
  }

  const { error } = await supabase.from('contact_messages').insert({
    name,
    email,
    project_type: projectType,
    message,
    status: 'unread',
  });

  if (error) {
    if (error.code === '42P01' || /contact_messages/i.test(error.message)) {
      throw new Error(
        'A tabela de mensagens ainda não foi criada no Supabase. Use o e-mail direto enquanto finaliza o SQL.'
      );
    }
    throw new Error('Não foi possível enviar sua mensagem agora. Tente novamente ou use o e-mail direto.');
  }
}

export async function fetchContactMessagesFromSupabase(): Promise<ContactMessage[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (error.code === '42P01') return [];
    throw new Error('Não foi possível carregar as mensagens de contato.');
  }

  return (data as ContactMessageRow[]).map(mapContactMessageFromRow);
}

export async function updateContactMessageStatusInSupabase(
  id: string,
  status: ContactMessageStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase
    .from('contact_messages')
    .update({ status })
    .eq('id', id);

  if (error) {
    throw new Error('Não foi possível atualizar o status da mensagem.');
  }
}

export async function deleteContactMessageFromSupabase(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) {
    throw new Error('Não foi possível excluir a mensagem.');
  }
}
