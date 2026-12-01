import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ContactMessage,
  ContactMessageStatus,
  Project,
  Profile,
  ResumeConfig,
} from './types';
import { INITIAL_PROFILE, INITIAL_PROJECTS, INITIAL_RESUME } from './constants';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  deleteContactMessageFromSupabase,
  deleteProjectFromSupabase,
  fetchContactMessagesFromSupabase,
  fetchPortfolioFromSupabase,
  getPublicResumeStorageUrl,
  removeResumePdfFromSupabaseStorage,
  saveProfileToSupabase,
  saveResumeToSupabase,
  submitContactMessageToSupabase,
  updateContactMessageStatusInSupabase,
  uploadResumePdfToSupabaseStorage,
  upsertProjectToSupabase,
} from './services/portfolioService';
import {
  resolveExternalPdfLinks,
  sanitizeFriendlySlug,
} from './utils/pdfStorage';
import { buildDefaultResumePdfBlob } from './utils/defaultResumePdf';

interface ResolvedResumeMedia {
  embedUrl: string;
  directUrl: string;
  downloadUrl: string;
  isGoogleDrive: boolean;
  isUsingAutoFallback: boolean;
  hasUploadedFile: boolean;
}

interface AppContextType {
  profile: Profile;
  projects: Project[];
  resume: ResumeConfig;
  resumeMedia: ResolvedResumeMedia;
  messages: ContactMessage[];
  unreadMessagesCount: number;
  isLoadingMessages: boolean;
  isLoadingPdf: boolean;
  isInitialLoading: boolean;
  isCloudEnabled: boolean;
  authUser: User | null;
  isAuthLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  addProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  editProject: (project: Project) => Promise<void>;
  updateResume: (resume: Partial<ResumeConfig>) => Promise<void>;
  uploadResumePdf: (file: File) => Promise<void>;
  removeUploadedResumePdf: () => Promise<void>;
  refreshMessages: () => Promise<void>;
  submitContactMessage: (input: {
    name: string;
    email: string;
    projectType: string;
    message: string;
  }) => Promise<void>;
  updateMessageStatus: (id: string, status: ContactMessageStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function hydrateProjects(raw: Project[]): Project[] {
  const initialMap = new Map(INITIAL_PROJECTS.map((p) => [p.id, p]));
  return raw.map((project) => {
    const base = initialMap.get(project.id);
    return {
      ...project,
      category: project.category || base?.category || 'Plataformas',
      stack: project.stack && project.stack.length > 0 ? project.stack : base?.stack || ['React', 'TypeScript'],
      year: project.year || base?.year || '2025',
      featured: project.featured ?? base?.featured ?? false,
      role: project.role || base?.role || '',
      challenge: project.challenge || base?.challenge || '',
      solution: project.solution || base?.solution || '',
      architecture: project.architecture || base?.architecture || '',
      results: project.results || base?.results || '',
    };
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(INITIAL_PROFILE);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [resume, setResume] = useState<ResumeConfig>(INITIAL_RESUME);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [autoPdfUrl, setAutoPdfUrl] = useState<string>('');
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(isSupabaseConfigured);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(isSupabaseConfigured);

  // Sync Supabase Auth session
  useEffect(() => {
    if (!supabase) {
      setIsAuthLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setAuthUser(data.session?.user ?? null);
      setIsAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setAuthUser(session?.user ?? null);
      setIsAuthLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load public portfolio content from external Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsInitialLoading(false);
      return;
    }

    let active = true;

    (async () => {
      setIsInitialLoading(true);
      try {
        const data = await fetchPortfolioFromSupabase();
        if (!active) return;

        if (data.profile) {
          setProfile({ ...INITIAL_PROFILE, ...data.profile });
        }
        if (data.projects && data.projects.length > 0) {
          setProjects(hydrateProjects(data.projects));
        }
        if (data.resume) {
          setResume({
            ...INITIAL_RESUME,
            ...data.resume,
            slug: sanitizeFriendlySlug(data.resume.slug || INITIAL_RESUME.slug),
          });
        }
      } catch (err) {
        console.error('Erro ao carregar dados do Supabase:', err);
      } finally {
        if (active) setIsInitialLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const refreshMessages = useCallback(async () => {
    if (!isSupabaseConfigured || !authUser) {
      setMessages([]);
      return;
    }
    setIsLoadingMessages(true);
    try {
      const list = await fetchContactMessagesFromSupabase();
      setMessages(list);
    } catch (err) {
      console.error('Erro ao buscar mensagens:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [authUser]);

  // Load admin inbox messages when authenticated
  useEffect(() => {
    if (!authUser) {
      setMessages([]);
      return;
    }
    void refreshMessages();
  }, [authUser, refreshMessages]);

  // Build automatic fallback PDF whenever profile or projects change
  useEffect(() => {
    const blob = buildDefaultResumePdfBlob(profile, projects);
    const nextUrl = URL.createObjectURL(blob);
    setAutoPdfUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [profile, projects]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return {
        error:
          'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de ambiente para ativar o login.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return {
        error: 'E-mail ou senha inválidos, ou usuário não cadastrado no Supabase Auth.',
      };
    }

    setAuthUser(data.user);
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setMessages([]);
  }, []);

  const updateProfile = useCallback(async (newProfile: Profile) => {
    await saveProfileToSupabase(newProfile);
    setProfile({ ...newProfile });
  }, []);

  const addProject = useCallback(async (project: Project) => {
    await upsertProjectToSupabase(project, 0);
    setProjects((prev) => [project, ...prev]);
  }, []);

  const deleteProject = useCallback(async (id: string) => {
    await deleteProjectFromSupabase(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const editProject = useCallback(
    async (project: Project) => {
      const idx = projects.findIndex((p) => p.id === project.id);
      await upsertProjectToSupabase(project, idx >= 0 ? idx + 1 : 0);
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, ...project } : p))
      );
    },
    [projects]
  );

  const updateResume = useCallback(
    async (partial: Partial<ResumeConfig>) => {
      const nextResume: ResumeConfig = {
        ...resume,
        ...partial,
        slug:
          partial.slug !== undefined
            ? sanitizeFriendlySlug(partial.slug)
            : resume.slug,
        updatedAt: new Date().toISOString(),
      };
      await saveResumeToSupabase(nextResume);
      setResume(nextResume);
    },
    [resume]
  );

  const uploadResumePdf = useCallback(
    async (file: File) => {
      const { storagePath } = await uploadResumePdfToSupabaseStorage(
        file,
        resume.storagePath
      );

      const nextResume: ResumeConfig = {
        ...resume,
        sourceType: 'upload',
        storagePath,
        fileName: file.name,
        fileSize: file.size,
        updatedAt: new Date().toISOString(),
      };

      await saveResumeToSupabase(nextResume);
      setResume(nextResume);
    },
    [resume]
  );

  const removeUploadedResumePdf = useCallback(async () => {
    await removeResumePdfFromSupabaseStorage(resume.storagePath);

    const nextResume: ResumeConfig = {
      ...resume,
      sourceType: resume.publicUrl.trim() ? 'url' : 'auto',
      storagePath: '',
      fileName: 'Curriculo_Luiz_Carvalho.pdf',
      fileSize: undefined,
      updatedAt: new Date().toISOString(),
    };

    await saveResumeToSupabase(nextResume);
    setResume(nextResume);
  }, [resume]);

  const submitContactMessage = useCallback(
    async (input: {
      name: string;
      email: string;
      projectType: string;
      message: string;
    }) => {
      await submitContactMessageToSupabase(input);
      if (authUser) {
        void refreshMessages();
      }
    },
    [authUser, refreshMessages]
  );

  const updateMessageStatus = useCallback(
    async (id: string, status: ContactMessageStatus) => {
      await updateContactMessageStatusInSupabase(id, status);
      setMessages((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    },
    []
  );

  const deleteMessage = useCallback(async (id: string) => {
    await deleteContactMessageFromSupabase(id);
    setMessages((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length;

  const storagePublicUrl = getPublicResumeStorageUrl(resume.storagePath);
  const useFriendlyPdfProxy = Boolean(
    import.meta.env.PROD && isSupabaseConfigured && storagePublicUrl
  );
  const friendlyPdfBase = `/${resume.slug}.pdf`;
  const friendlyPdfEmbedUrl = `${friendlyPdfBase}?v=${encodeURIComponent(resume.updatedAt)}`;
  const friendlyPdfDownloadUrl = `${friendlyPdfBase}?download=1`;

  const resumeMedia: ResolvedResumeMedia = (() => {
    if (resume.sourceType === 'upload' && storagePublicUrl) {
      return {
        embedUrl: useFriendlyPdfProxy ? friendlyPdfEmbedUrl : storagePublicUrl,
        directUrl: useFriendlyPdfProxy ? friendlyPdfBase : storagePublicUrl,
        downloadUrl: useFriendlyPdfProxy ? friendlyPdfDownloadUrl : storagePublicUrl,
        isGoogleDrive: false,
        isUsingAutoFallback: false,
        hasUploadedFile: true,
      };
    }

    if (resume.sourceType === 'url' && resume.publicUrl.trim()) {
      const resolved = resolveExternalPdfLinks(resume.publicUrl);
      if (resolved.embedUrl) {
        return {
          ...resolved,
          isUsingAutoFallback: false,
          hasUploadedFile: Boolean(storagePublicUrl),
        };
      }
    }

    if (storagePublicUrl && resume.sourceType !== 'auto') {
      return {
        embedUrl: useFriendlyPdfProxy ? friendlyPdfEmbedUrl : storagePublicUrl,
        directUrl: useFriendlyPdfProxy ? friendlyPdfBase : storagePublicUrl,
        downloadUrl: useFriendlyPdfProxy ? friendlyPdfDownloadUrl : storagePublicUrl,
        isGoogleDrive: false,
        isUsingAutoFallback: false,
        hasUploadedFile: true,
      };
    }

    return {
      embedUrl: autoPdfUrl,
      directUrl: autoPdfUrl,
      downloadUrl: autoPdfUrl,
      isGoogleDrive: false,
      isUsingAutoFallback: true,
      hasUploadedFile: Boolean(storagePublicUrl),
    };
  })();

  return (
    <AppContext.Provider
      value={{
        profile,
        projects,
        resume,
        resumeMedia,
        messages,
        unreadMessagesCount,
        isLoadingMessages,
        isLoadingPdf: isInitialLoading,
        isInitialLoading,
        isCloudEnabled: isSupabaseConfigured,
        authUser,
        isAuthLoading,
        signIn,
        signOut,
        updateProfile,
        addProject,
        deleteProject,
        editProject,
        updateResume,
        uploadResumePdf,
        removeUploadedResumePdf,
        refreshMessages,
        submitContactMessage,
        updateMessageStatus,
        deleteMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp deve ser usado dentro de um AppProvider');
  return context;
};
