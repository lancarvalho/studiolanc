import { supabase } from '../lib/supabase';
import {
  ContactMessage,
  ContactMessageStatus,
  Experience,
  ExperienceType,
  Language,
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
  title_en?: string | null;
  subtitle: string;
  subtitle_en?: string | null;
  bio: string;
  bio_en?: string | null;
  location: string | null;
  github_url: string;
  linkedin_url: string;
  email: string;
  whatsapp?: string | null;
  extra_social_links?: string[] | null;
  footer_copyright?: string | null;
  footer_note?: string | null;
  footer_note_en?: string | null;
  footer_show_legal?: boolean | null;
}

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  description_en?: string | null;
  category: string;
  category_en?: string | null;
  stack: string[] | null;
  year: string;
  github_url: string;
  deploy_url: string;
  thumbnail_url: string;
  featured: boolean;
  sort_order: number;
  role?: string | null;
  role_en?: string | null;
  challenge?: string | null;
  challenge_en?: string | null;
  solution?: string | null;
  solution_en?: string | null;
  architecture?: string | null;
  architecture_en?: string | null;
  results?: string | null;
  results_en?: string | null;
}

interface ResumeRow {
  id: string;
  title: string;
  title_en?: string | null;
  subtitle: string;
  subtitle_en?: string | null;
  slug: string;
  source_type: 'auto' | 'upload' | 'url';
  public_url: string;
  public_url_en?: string | null;
  storage_path: string;
  storage_path_en?: string | null;
  file_name: string;
  file_name_en?: string | null;
  file_size: number | null;
  file_size_en?: number | null;
  show_in_nav: boolean;
  updated_at: string;
}

interface ExperienceRow {
  id: string;
  type: ExperienceType;
  role: string;
  role_en?: string | null;
  organization: string;
  location?: string | null;
  period: string;
  period_en?: string | null;
  description: string;
  description_en?: string | null;
  highlights: string[] | null;
  highlights_en?: string[] | null;
  is_current: boolean;
  sort_order: number;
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

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(
      error.message &&
        (/could not find the table/i.test(error.message) ||
          /relation .* does not exist/i.test(error.message))
    )
  );
}

function mapProfileFromRow(row: ProfileRow): Profile {
  const rawExtras = Array.isArray(row.extra_social_links) ? row.extra_social_links : [];
  const paddedExtras = [rawExtras[0] || '', rawExtras[1] || '', rawExtras[2] || ''];
  return {
    name: row.name,
    title: row.title,
    titleEn: row.title_en || '',
    subtitle: row.subtitle,
    subtitleEn: row.subtitle_en || '',
    bio: row.bio,
    bioEn: row.bio_en || '',
    location: row.location || '',
    githubUrl: row.github_url,
    linkedinUrl: row.linkedin_url,
    email: row.email,
    whatsapp: row.whatsapp || '',
    extraSocialLinks: paddedExtras,
    footerCopyright: row.footer_copyright || '',
    footerNote: row.footer_note || '',
    footerNoteEn: row.footer_note_en || '',
    footerShowLegal: row.footer_show_legal ?? true,
  };
}

function mapProjectFromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    descriptionEn: row.description_en || '',
    category: row.category,
    categoryEn: row.category_en || '',
    stack: row.stack || [],
    year: row.year,
    githubUrl: row.github_url,
    deployUrl: row.deploy_url,
    thumbnailUrl: row.thumbnail_url,
    featured: row.featured,
    role: row.role || '',
    roleEn: row.role_en || '',
    challenge: row.challenge || '',
    challengeEn: row.challenge_en || '',
    solution: row.solution || '',
    solutionEn: row.solution_en || '',
    architecture: row.architecture || '',
    architectureEn: row.architecture_en || '',
    results: row.results || '',
    resultsEn: row.results_en || '',
  };
}

function mapResumeFromRow(row: ResumeRow): ResumeConfig {
  return {
    title: row.title,
    titleEn: row.title_en || '',
    subtitle: row.subtitle,
    subtitleEn: row.subtitle_en || '',
    slug: sanitizeFriendlySlug(row.slug),
    sourceType: row.source_type,
    publicUrl: row.public_url || '',
    publicUrlEn: row.public_url_en || '',
    storagePath: row.storage_path || '',
    storagePathEn: row.storage_path_en || '',
    fileName: row.file_name || 'Curriculo.pdf',
    fileNameEn: row.file_name_en || 'Resume_EN.pdf',
    fileSize: row.file_size ?? undefined,
    fileSizeEn: row.file_size_en ?? undefined,
    showInNav: row.show_in_nav,
    updatedAt: row.updated_at,
  };
}

function mapExperienceFromRow(row: ExperienceRow): Experience {
  return {
    id: row.id,
    type: row.type || 'work',
    role: row.role,
    roleEn: row.role_en || '',
    organization: row.organization,
    location: row.location || '',
    period: row.period,
    periodEn: row.period_en || '',
    description: row.description,
    descriptionEn: row.description_en || '',
    highlights: row.highlights || [],
    highlightsEn: row.highlights_en || [],
    current: Boolean(row.is_current),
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
  experiences: Experience[] | null;
}> {
  if (!supabase) {
    return { profile: null, projects: null, resume: null, experiences: null };
  }

  const [profileRes, projectsRes, resumeRes, experiencesRes] = await Promise.all([
    supabase.from('site_profile').select('*').eq('id', 'main').maybeSingle(),
    supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('resume_settings').select('*').eq('id', 'main').maybeSingle(),
    supabase
      .from('experiences')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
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
  if (experiencesRes.error && !isMissingTableError(experiencesRes.error)) {
    console.error('Erro ao buscar trajetória no Supabase:', experiencesRes.error.message);
  }

  return {
    profile: profileRes.data ? mapProfileFromRow(profileRes.data as ProfileRow) : null,
    projects: projectsRes.data
      ? (projectsRes.data as ProjectRow[]).map(mapProjectFromRow)
      : null,
    resume: resumeRes.data ? mapResumeFromRow(resumeRes.data as ResumeRow) : null,
    experiences: experiencesRes.data
      ? (experiencesRes.data as ExperienceRow[]).map(mapExperienceFromRow)
      : null,
  };
}

export async function saveProfileToSupabase(profile: Profile): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const extraSocialLinks = (profile.extraSocialLinks || [])
    .slice(0, 3)
    .map((u) => u.trim());

  if (
    !isSafeHttpOrRelativeUrl(profile.githubUrl) ||
    !isSafeHttpOrRelativeUrl(profile.linkedinUrl) ||
    extraSocialLinks.some((url) => url && !isSafeHttpOrRelativeUrl(url))
  ) {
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
    whatsapp: (profile.whatsapp || '').trim(),
    updated_at: new Date().toISOString(),
  };

  const enPayload = {
    title_en: (profile.titleEn || '').trim(),
    subtitle_en: (profile.subtitleEn || '').trim(),
    bio_en: (profile.bioEn || '').trim(),
  };

  const footerPayload = {
    extra_social_links: extraSocialLinks,
    footer_copyright: (profile.footerCopyright || '').trim(),
    footer_note: (profile.footerNote || '').trim(),
    footer_note_en: (profile.footerNoteEn || '').trim(),
    footer_show_legal: profile.footerShowLegal ?? true,
  };

  const { error } = await supabase
    .from('site_profile')
    .upsert({ ...basePayload, ...enPayload, ...footerPayload }, { onConflict: 'id' });

  if (error) {
    if (isMissingColumnError(error)) {
      const hasFooterCustom =
        extraSocialLinks.some(Boolean) ||
        Boolean(footerPayload.footer_copyright) ||
        Boolean(footerPayload.footer_note) ||
        Boolean(footerPayload.footer_note_en) ||
        footerPayload.footer_show_legal === false;

      if (!hasFooterCustom) {
        const tryWithoutFooter = await supabase
          .from('site_profile')
          .upsert({ ...basePayload, ...enPayload }, { onConflict: 'id' });
        if (!tryWithoutFooter.error) return;

        if (isMissingColumnError(tryWithoutFooter.error)) {
          const hasEn = Object.values(enPayload).some(Boolean);
          if (!hasEn) {
            const fallback = await supabase
              .from('site_profile')
              .upsert(basePayload, { onConflict: 'id' });
            if (!fallback.error) return;
          }
        }
      }

      throw new Error(
        'Para salvar as redes extras e opções do rodapé no banco, execute o SQL de atualização no Supabase.'
      );
    }
    throw new Error(
      'Não foi possível salvar o perfil. Verifique suas permissões de administrador.'
    );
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
    role: (project.role || '').trim(),
    challenge: (project.challenge || '').trim(),
    solution: (project.solution || '').trim(),
    architecture: (project.architecture || '').trim(),
    results: (project.results || '').trim(),
    updated_at: new Date().toISOString(),
  };

  const enPayload = {
    description_en: (project.descriptionEn || '').trim(),
    category_en: (project.categoryEn || '').trim(),
    role_en: (project.roleEn || '').trim(),
    challenge_en: (project.challengeEn || '').trim(),
    solution_en: (project.solutionEn || '').trim(),
    architecture_en: (project.architectureEn || '').trim(),
    results_en: (project.resultsEn || '').trim(),
  };

  const { error } = await supabase
    .from('projects')
    .upsert({ ...basePayload, ...enPayload }, { onConflict: 'id' });

  if (error) {
    if (isMissingColumnError(error)) {
      const hasEn = Object.values(enPayload).some(Boolean);
      if (!hasEn) {
        const fallback = await supabase
          .from('projects')
          .upsert(basePayload, { onConflict: 'id' });
        if (!fallback.error) return;
      }
      throw new Error(
        'Para salvar os textos em inglês do projeto, execute o SQL do Bloco 2 no Supabase.'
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

export async function upsertExperienceToSupabase(
  experience: Experience,
  sortOrder = 0
): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');

  const { error } = await supabase.from('experiences').upsert(
    {
      id: experience.id,
      type: experience.type,
      role: experience.role.trim(),
      role_en: (experience.roleEn || '').trim(),
      organization: experience.organization.trim(),
      location: (experience.location || '').trim(),
      period: experience.period.trim(),
      period_en: (experience.periodEn || '').trim(),
      description: experience.description.trim(),
      description_en: (experience.descriptionEn || '').trim(),
      highlights: experience.highlights || [],
      highlights_en: experience.highlightsEn || [],
      is_current: Boolean(experience.current),
      sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    if (isMissingTableError(error) || /experiences/i.test(error.message)) {
      throw new Error(
        'A tabela experiences ainda não foi criada. Execute o SQL do Bloco 2 no Supabase.'
      );
    }
    throw new Error('Não foi possível salvar o item da trajetória.');
  }
}

export async function deleteExperienceFromSupabase(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('experiences').delete().eq('id', id);
  if (error) {
    throw new Error('Não foi possível excluir o item da trajetória.');
  }
}

export async function saveResumeToSupabase(resume: ResumeConfig): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado.');
  if (
    (resume.publicUrl && !isSafeHttpOrRelativeUrl(resume.publicUrl)) ||
    (resume.publicUrlEn && !isSafeHttpOrRelativeUrl(resume.publicUrlEn))
  ) {
    throw new Error('A URL pública do PDF deve começar com https:// ou /.');
  }

  const basePayload = {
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
  };

  const enPayload = {
    title_en: (resume.titleEn || '').trim(),
    subtitle_en: (resume.subtitleEn || '').trim(),
    public_url_en: (resume.publicUrlEn || '').trim(),
    storage_path_en: (resume.storagePathEn || '').trim(),
    file_name_en: (resume.fileNameEn || 'Resume_EN.pdf').trim(),
    file_size_en: resume.fileSizeEn ?? null,
  };

  const { error } = await supabase
    .from('resume_settings')
    .upsert({ ...basePayload, ...enPayload }, { onConflict: 'id' });

  if (error) {
    if (isMissingColumnError(error)) {
      const hasEnPdf = Boolean(
        enPayload.public_url_en || enPayload.storage_path_en
      );
      if (!hasEnPdf) {
        const fallback = await supabase
          .from('resume_settings')
          .upsert(basePayload, { onConflict: 'id' });
        if (!fallback.error) return;
      }
      throw new Error(
        'Para salvar o currículo em inglês, execute o SQL do Bloco 2 no Supabase.'
      );
    }
    throw new Error('Não foi possível salvar as configurações do currículo.');
  }
}

export async function uploadResumePdfToSupabaseStorage(
  file: File,
  previousStoragePath?: string,
  lang: Language = 'pt'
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

  const prefix = lang === 'en' ? 'en-' : '';
  const storagePath = `curriculo/${prefix}${safeBaseName}-${Date.now()}.pdf`;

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
    if (isMissingTableError(error) || /contact_messages/i.test(error.message)) {
      throw new Error(
        'A tabela de mensagens ainda não foi criada no Supabase. Use o e-mail direto enquanto finaliza o SQL.'
      );
    }
    throw new Error(
      'Não foi possível enviar sua mensagem agora. Tente novamente ou use o e-mail direto.'
    );
  }
}

export async function fetchContactMessagesFromSupabase(): Promise<ContactMessage[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingTableError(error)) return [];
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
