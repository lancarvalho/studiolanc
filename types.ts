export interface Project {
  id: string;
  name: string;
  description: string;
  category?: string;
  stack?: string[];
  year?: string;
  githubUrl: string;
  deployUrl: string;
  thumbnailUrl: string;
  featured?: boolean;
  role?: string;
  challenge?: string;
  solution?: string;
  architecture?: string;
  results?: string;
}

export interface Profile {
  name: string;
  title: string;
  subtitle: string;
  bio: string;
  location?: string;
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  whatsapp?: string;
}

export type ResumeSourceType = 'auto' | 'upload' | 'url';

export interface ResumeConfig {
  title: string;
  subtitle: string;
  slug: string;
  sourceType: ResumeSourceType;
  publicUrl: string;
  storagePath?: string;
  fileName: string;
  fileSize?: number;
  updatedAt: string;
  showInNav: boolean;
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
}
