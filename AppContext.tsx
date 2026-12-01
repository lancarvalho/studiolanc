import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Project, Profile, ResumeConfig } from './types';
import { INITIAL_PROFILE, INITIAL_PROJECTS, INITIAL_RESUME } from './constants';
import {
  deleteResumePdfBlob,
  loadResumePdfBlob,
  resolveExternalPdfLinks,
  sanitizeFriendlySlug,
  saveResumePdfBlob,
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
  isLoadingPdf: boolean;
  updateProfile: (profile: Profile) => void;
  updateProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  editProject: (project: Project) => void;
  updateResume: (resume: Partial<ResumeConfig>) => void;
  uploadResumePdf: (file: File) => Promise<void>;
  removeUploadedResumePdf: () => Promise<void>;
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
    };
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(() => {
    try {
      const saved = localStorage.getItem('lanc_profile');
      if (saved) {
        return { ...INITIAL_PROFILE, ...JSON.parse(saved) };
      }
      return INITIAL_PROFILE;
    } catch (e) {
      console.error('Erro ao carregar perfil do localStorage', e);
      return INITIAL_PROFILE;
    }
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('lanc_projects');
      if (saved) {
        return hydrateProjects(JSON.parse(saved));
      }
      return INITIAL_PROJECTS;
    } catch (e) {
      console.error('Erro ao carregar projetos do localStorage', e);
      return INITIAL_PROJECTS;
    }
  });

  const [resume, setResume] = useState<ResumeConfig>(() => {
    try {
      const saved = localStorage.getItem('lanc_resume');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_RESUME,
          ...parsed,
          slug: sanitizeFriendlySlug(parsed.slug || INITIAL_RESUME.slug),
        };
      }
      return INITIAL_RESUME;
    } catch (e) {
      console.error('Erro ao carregar configuração de currículo', e);
      return INITIAL_RESUME;
    }
  });

  const [uploadedBlobUrl, setUploadedBlobUrl] = useState<string>('');
  const [autoPdfUrl, setAutoPdfUrl] = useState<string>('');
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(true);

  // Load any previously uploaded PDF from IndexedDB on mount
  useEffect(() => {
    let active = true;
    let createdUrl = '';

    (async () => {
      setIsLoadingPdf(true);
      const blob = await loadResumePdfBlob();
      if (!active) return;

      if (blob) {
        createdUrl = URL.createObjectURL(blob);
        setUploadedBlobUrl(createdUrl);
      } else {
        setUploadedBlobUrl('');
      }
      setIsLoadingPdf(false);
    })();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, []);

  // Build automatic fallback PDF whenever profile or projects change
  useEffect(() => {
    const blob = buildDefaultResumePdfBlob(profile, projects);
    const nextUrl = URL.createObjectURL(blob);
    setAutoPdfUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [profile, projects]);

  useEffect(() => {
    try {
      localStorage.setItem('lanc_profile', JSON.stringify(profile));
    } catch (e) {
      console.error('Erro ao salvar perfil no localStorage', e);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem('lanc_projects', JSON.stringify(projects));
    } catch (e) {
      console.error('Erro ao salvar projetos no localStorage', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('lanc_resume', JSON.stringify(resume));
    } catch (e) {
      console.error('Erro ao salvar currículo no localStorage', e);
    }
  }, [resume]);

  const updateProfile = useCallback((newProfile: Profile) => {
    setProfile({ ...newProfile });
  }, []);

  const updateProjects = useCallback((newProjects: Project[]) => {
    setProjects([...newProjects]);
  }, []);

  const addProject = useCallback((project: Project) => {
    setProjects((prev) => [project, ...prev]);
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const editProject = useCallback((project: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, ...project } : p)));
  }, []);

  const updateResume = useCallback((partial: Partial<ResumeConfig>) => {
    setResume((prev) => {
      const nextSlug =
        partial.slug !== undefined ? sanitizeFriendlySlug(partial.slug) : prev.slug;
      return {
        ...prev,
        ...partial,
        slug: nextSlug,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const uploadResumePdf = useCallback(async (file: File) => {
    const pdfBlob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' });
    await saveResumePdfBlob(pdfBlob);

    setUploadedBlobUrl((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return URL.createObjectURL(pdfBlob);
    });

    setResume((prev) => ({
      ...prev,
      sourceType: 'upload',
      fileName: file.name,
      fileSize: file.size,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const removeUploadedResumePdf = useCallback(async () => {
    await deleteResumePdfBlob();
    setUploadedBlobUrl((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return '';
    });

    setResume((prev) => ({
      ...prev,
      sourceType: prev.publicUrl.trim() ? 'url' : 'auto',
      fileName: 'Curriculo_Luiz_Carvalho.pdf',
      fileSize: undefined,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  // Resolve the active PDF URLs based on configured source
  const resumeMedia: ResolvedResumeMedia = (() => {
    if (resume.sourceType === 'upload' && uploadedBlobUrl) {
      return {
        embedUrl: uploadedBlobUrl,
        directUrl: uploadedBlobUrl,
        downloadUrl: uploadedBlobUrl,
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
          hasUploadedFile: Boolean(uploadedBlobUrl),
        };
      }
    }

    // If user switched back to upload mode or has a saved upload while publicUrl was cleared
    if (uploadedBlobUrl && resume.sourceType !== 'auto') {
      return {
        embedUrl: uploadedBlobUrl,
        directUrl: uploadedBlobUrl,
        downloadUrl: uploadedBlobUrl,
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
      hasUploadedFile: Boolean(uploadedBlobUrl),
    };
  })();

  return (
    <AppContext.Provider
      value={{
        profile,
        projects,
        resume,
        resumeMedia,
        isLoadingPdf,
        updateProfile,
        updateProjects,
        addProject,
        deleteProject,
        editProject,
        updateResume,
        uploadResumePdf,
        removeUploadedResumePdf,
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
