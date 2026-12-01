import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ContactMessage,
  ContactMessageStatus,
  Experience,
  Language,
  Project,
  Profile,
  ResumeConfig,
} from './types';
import {
  INITIAL_EXPERIENCES,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_RESUME,
} from './constants';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  deleteContactMessageFromSupabase,
  deleteExperienceFromSupabase,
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
  upsertExperienceToSupabase,
  upsertProjectToSupabase,
} from './services/portfolioService';
import {
  resolveExternalPdfLinks,
  sanitizeFriendlySlug,
} from './utils/pdfStorage';
import { buildDefaultResumePdfBlob } from './utils/defaultResumePdf';

const LANG_STORAGE_KEY = 'lanc_studio_lang';

interface ResolvedResumeMedia {
  embedUrl: string;
  directUrl: string;
  downloadUrl: string;
  isGoogleDrive: boolean;
  isUsingAutoFallback: boolean;
  hasUploadedFile: boolean;
  hasUploadedFileEn: boolean;
  activeFileName: string;
  activeFileSize?: number;
  isShowingPtFallbackInEn: boolean;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  profile: Profile;
  projects: Project[];
  experiences: Experience[];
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
  addExperience: (experience: Experience) => Promise<void>;
  editExperience: (experience: Experience) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  updateResume: (resume: Partial<ResumeConfig>) => Promise<void>;
  uploadResumePdf: (file: File, lang?: Language) => Promise<void>;
  removeUploadedResumePdf: (lang?: Language) => Promise<void>;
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

function detectInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'pt';
}

function hydrateProjects(raw: Project[]): Project[] {
  const initialMap = new Map(INITIAL_PROJECTS.map((p) => [p.id, p]));
  return raw.map((project) => {
    const base = initialMap.get(project.id);
    return {
      ...project,
      descriptionEn: project.descriptionEn || base?.descriptionEn || '',
      category: project.category || base?.category || 'Plataformas',
      categoryEn: project.categoryEn || base?.categoryEn || '',
      stack:
        project.stack && project.stack.length > 0
          ? project.stack
          : base?.stack || ['React', 'TypeScript'],
      year: project.year || base?.year || '2025',
      featured: project.featured ?? base?.featured ?? false,
      role: project.role || base?.role || '',
      roleEn: project.roleEn || base?.roleEn || '',
      challenge: project.challenge || base?.challenge || '',
      challengeEn: project.challengeEn || base?.challengeEn || '',
      solution: project.solution || base?.solution || '',
      solutionEn: project.solutionEn || base?.solutionEn || '',
      architecture: project.architecture || base?.architecture || '',
      architectureEn: project.architectureEn || base?.architectureEn || '',
      results: project.results || base?.results || '',
      resultsEn: project.resultsEn || base?.resultsEn || '',
    };
  });
}

function hydrateExperiences(raw: Experience[]): Experience[] {
  const initialMap = new Map(INITIAL_EXPERIENCES.map((e) => [e.id, e]));
  return raw.map((item) => {
    const base = initialMap.get(item.id);
    return {
      ...item,
      roleEn: item.roleEn || base?.roleEn || '',
      periodEn: item.periodEn || base?.periodEn || '',
      descriptionEn: item.descriptionEn || base?.descriptionEn || '',
      highlights: item.highlights || base?.highlights || [],
      highlightsEn:
        item.highlightsEn && item.highlightsEn.length > 0
          ? item.highlightsEn
          : base?.highlightsEn || [],
    };
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);
  const [profile, setProfile] = useState<Profile>(INITIAL_PROFILE);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [experiences, setExperiences] = useState<Experience[]>(INITIAL_EXPERIENCES);
  const [resume, setResume] = useState<ResumeConfig>(INITIAL_RESUME);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [autoPdfUrl, setAutoPdfUrl] = useState<string>('');
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(isSupabaseConfigured);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(isSupabaseConfigured);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage restriction
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'pt' ? 'en' : 'pt');
  }, [language, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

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
          const rawLinkedin = (data.profile.linkedinUrl || '').trim();
          const isPlaceholderLinkedin =
            !rawLinkedin ||
            /^https?:\/\/(www\.)?linkedin\.com\/?$/i.test(rawLinkedin);

          setProfile({
            ...INITIAL_PROFILE,
            ...data.profile,
            linkedinUrl: isPlaceholderLinkedin
              ? INITIAL_PROFILE.linkedinUrl
              : rawLinkedin,
            titleEn: data.profile.titleEn || INITIAL_PROFILE.titleEn,
            subtitleEn: data.profile.subtitleEn || INITIAL_PROFILE.subtitleEn,
            bioEn: data.profile.bioEn || INITIAL_PROFILE.bioEn,
            extraSocialLinks:
              data.profile.extraSocialLinks && data.profile.extraSocialLinks.length === 3
                ? data.profile.extraSocialLinks
                : INITIAL_PROFILE.extraSocialLinks,
            footerShowLegal: data.profile.footerShowLegal ?? true,
          });
        }
        if (data.projects && data.projects.length > 0) {
          setProjects(hydrateProjects(data.projects));
        }
        if (data.experiences && data.experiences.length > 0) {
          setExperiences(hydrateExperiences(data.experiences));
        }
        if (data.resume) {
          setResume({
            ...INITIAL_RESUME,
            ...data.resume,
            titleEn: data.resume.titleEn || INITIAL_RESUME.titleEn,
            subtitleEn: data.resume.subtitleEn || INITIAL_RESUME.subtitleEn,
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

  // Build automatic fallback PDF whenever profile, projects, experiences, or language change
  useEffect(() => {
    const blob = buildDefaultResumePdfBlob(profile, projects, experiences, language);
    const nextUrl = URL.createObjectURL(blob);
    setAutoPdfUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [profile, projects, experiences, language]);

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

  const addExperience = useCallback(async (experience: Experience) => {
    await upsertExperienceToSupabase(experience, 0);
    setExperiences((prev) => [experience, ...prev]);
  }, []);

  const editExperience = useCallback(
    async (experience: Experience) => {
      const idx = experiences.findIndex((e) => e.id === experience.id);
      await upsertExperienceToSupabase(experience, idx >= 0 ? idx + 1 : 0);
      setExperiences((prev) =>
        prev.map((item) => (item.id === experience.id ? { ...item, ...experience } : item))
      );
    },
    [experiences]
  );

  const deleteExperience = useCallback(async (id: string) => {
    await deleteExperienceFromSupabase(id);
    setExperiences((prev) => prev.filter((item) => item.id !== id));
  }, []);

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
    async (file: File, lang: Language = 'pt') => {
      const prevPath = lang === 'en' ? resume.storagePathEn : resume.storagePath;
      const { storagePath } = await uploadResumePdfToSupabaseStorage(
        file,
        prevPath,
        lang
      );

      const nextResume: ResumeConfig =
        lang === 'en'
          ? {
              ...resume,
              sourceType: resume.sourceType === 'auto' ? 'upload' : resume.sourceType,
              storagePathEn: storagePath,
              fileNameEn: file.name,
              fileSizeEn: file.size,
              updatedAt: new Date().toISOString(),
            }
          : {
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

  const removeUploadedResumePdf = useCallback(
    async (lang: Language = 'pt') => {
      if (lang === 'en') {
        await removeResumePdfFromSupabaseStorage(resume.storagePathEn);
        const nextResume: ResumeConfig = {
          ...resume,
          storagePathEn: '',
          fileNameEn: 'Resume_Luiz_Carvalho_EN.pdf',
          fileSizeEn: undefined,
          updatedAt: new Date().toISOString(),
        };
        await saveResumeToSupabase(nextResume);
        setResume(nextResume);
        return;
      }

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
    },
    [resume]
  );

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

  const storagePublicUrlPt = getPublicResumeStorageUrl(resume.storagePath);
  const storagePublicUrlEn = getPublicResumeStorageUrl(resume.storagePathEn);
  const useFriendlyPdfProxy = Boolean(import.meta.env.PROD && isSupabaseConfigured);

  const buildProxyLinks = (isEnFile: boolean, fallbackDirectUrl: string) => {
    const base = `/${resume.slug}.pdf`;
    if (!useFriendlyPdfProxy) {
      return {
        embedUrl: fallbackDirectUrl,
        directUrl: fallbackDirectUrl,
        downloadUrl: fallbackDirectUrl,
      };
    }
    const langParam = isEnFile ? 'lang=en' : '';
    const vParam = `v=${encodeURIComponent(resume.updatedAt)}`;
    return {
      embedUrl: `${base}?${langParam ? `${langParam}&` : ''}${vParam}`,
      directUrl: langParam ? `${base}?${langParam}` : base,
      downloadUrl: `${base}?${langParam ? `${langParam}&` : ''}download=1`,
    };
  };

  const resumeMedia: ResolvedResumeMedia = (() => {
    const hasPtUpload = Boolean(storagePublicUrlPt);
    const hasEnUpload = Boolean(storagePublicUrlEn);

    // 1. Prefer English uploaded PDF when language is EN
    if (language === 'en' && resume.sourceType === 'upload' && hasEnUpload) {
      const links = buildProxyLinks(true, storagePublicUrlEn);
      return {
        ...links,
        isGoogleDrive: false,
        isUsingAutoFallback: false,
        hasUploadedFile: hasPtUpload,
        hasUploadedFileEn: true,
        activeFileName: resume.fileNameEn || 'Resume_EN.pdf',
        activeFileSize: resume.fileSizeEn,
        isShowingPtFallbackInEn: false,
      };
    }

    // 2. Prefer English external URL when language is EN
    if (language === 'en' && resume.sourceType === 'url' && resume.publicUrlEn?.trim()) {
      const resolved = resolveExternalPdfLinks(resume.publicUrlEn);
      if (resolved.embedUrl) {
        return {
          ...resolved,
          isUsingAutoFallback: false,
          hasUploadedFile: hasPtUpload,
          hasUploadedFileEn: hasEnUpload,
          activeFileName: resume.fileNameEn || 'Resume_EN.pdf',
          activeFileSize: resume.fileSizeEn,
          isShowingPtFallbackInEn: false,
        };
      }
    }

    // 3. Primary uploaded PDF (PT or fallback for EN)
    if (resume.sourceType === 'upload' && hasPtUpload) {
      const links = buildProxyLinks(false, storagePublicUrlPt);
      return {
        ...links,
        isGoogleDrive: false,
        isUsingAutoFallback: false,
        hasUploadedFile: true,
        hasUploadedFileEn: hasEnUpload,
        activeFileName: resume.fileName,
        activeFileSize: resume.fileSize,
        isShowingPtFallbackInEn: language === 'en' && !hasEnUpload,
      };
    }

    // 4. Primary external URL
    if (resume.sourceType === 'url' && resume.publicUrl.trim()) {
      const resolved = resolveExternalPdfLinks(resume.publicUrl);
      if (resolved.embedUrl) {
        return {
          ...resolved,
          isUsingAutoFallback: false,
          hasUploadedFile: hasPtUpload,
          hasUploadedFileEn: hasEnUpload,
          activeFileName: resume.fileName,
          activeFileSize: resume.fileSize,
          isShowingPtFallbackInEn: language === 'en' && !resume.publicUrlEn?.trim(),
        };
      }
    }

    // 5. Auto-generated PDF in the active language
    return {
      embedUrl: autoPdfUrl,
      directUrl: autoPdfUrl,
      downloadUrl: autoPdfUrl,
      isGoogleDrive: false,
      isUsingAutoFallback: true,
      hasUploadedFile: hasPtUpload,
      hasUploadedFileEn: hasEnUpload,
      activeFileName:
        language === 'en'
          ? resume.fileNameEn || 'Resume_Luiz_Carvalho_EN.pdf'
          : resume.fileName,
      activeFileSize: undefined,
      isShowingPtFallbackInEn: false,
    };
  })();

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        profile,
        projects,
        experiences,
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
        addExperience,
        editExperience,
        deleteExperience,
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
