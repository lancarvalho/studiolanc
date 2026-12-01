export type Language = 'pt' | 'en';

export interface Project {
  id: string;
  name: string;
  description: string;
  descriptionEn?: string;
  category?: string;
  categoryEn?: string;
  stack?: string[];
  year?: string;
  githubUrl: string;
  deployUrl: string;
  thumbnailUrl: string;
  featured?: boolean;
  role?: string;
  roleEn?: string;
  challenge?: string;
  challengeEn?: string;
  solution?: string;
  solutionEn?: string;
  architecture?: string;
  architectureEn?: string;
  results?: string;
  resultsEn?: string;
}

export interface Profile {
  name: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
  bio: string;
  bioEn?: string;
  location?: string;
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  whatsapp?: string;
  extraSocialLinks?: string[];
  footerCopyright?: string;
  footerNote?: string;
  footerNoteEn?: string;
  footerShowLegal?: boolean;
}

export type ResumeSourceType = 'auto' | 'upload' | 'url';

export interface ResumeConfig {
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
  slug: string;
  sourceType: ResumeSourceType;
  publicUrl: string;
  publicUrlEn?: string;
  storagePath?: string;
  storagePathEn?: string;
  fileName: string;
  fileNameEn?: string;
  fileSize?: number;
  fileSizeEn?: number;
  updatedAt: string;
  showInNav: boolean;
}

export type ExperienceType = 'work' | 'education' | 'certification';

export interface Experience {
  id: string;
  type: ExperienceType;
  role: string;
  roleEn?: string;
  organization: string;
  location?: string;
  period: string;
  periodEn?: string;
  description: string;
  descriptionEn?: string;
  highlights?: string[];
  highlightsEn?: string[];
  current?: boolean;
}

export type ContactMessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface AppState {
  profile: Profile;
  projects: Project[];
  resume: ResumeConfig;
  experiences: Experience[];
}
