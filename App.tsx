import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProjectGrid from './components/ProjectGrid';
import CapabilitiesSection from './components/CapabilitiesSection';
import ExperienceSection from './components/ExperienceSection';
import ContactSection from './components/ContactSection';
import ProjectDetail from './components/ProjectDetail';
import Footer from './components/Footer';
import ResumeViewer from './components/ResumeViewer';
import Login from './components/Admin/Login';
import AdminPanel from './components/Admin/AdminPanel';
import Terms from './components/Legal/Terms';
import Privacy from './components/Legal/Privacy';
import { useApp } from './AppContext';
import {
  UI_COPY,
  getLocalizedProject,
  getLocalizedResumeMeta,
} from './utils/i18n';

export type ViewState =
  | 'landing'
  | 'project'
  | 'resume'
  | 'login'
  | 'admin'
  | 'terms'
  | 'privacy';

function normalizePathname(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
}

function extractProjectSlug(pathname: string): string | null {
  const match = pathname.replace(/\/+$/, '').match(/^\/projetos\/([^/]+)$/i);
  return match ? decodeURIComponent(match[1]) : null;
}

function updateMetaTag(selector: string, attribute: 'content' | 'href', value: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute(attribute, value);
  }
}

const App: React.FC = () => {
  const { profile, projects, resume, language, authUser, isAuthLoading, signOut } = useApp();
  const isAuthenticated = Boolean(authUser);

  const resolveRouteFromPath = useCallback(
    (pathname: string, authed: boolean): { view: ViewState; projectId: string | null } => {
      const path = normalizePathname(pathname);
      const customResumePath = `/${resume.slug.toLowerCase()}`;
      const projectSlug = extractProjectSlug(pathname);

      if (projectSlug) {
        return { view: 'project', projectId: projectSlug };
      }
      if (
        path === customResumePath ||
        path === '/curriculo' ||
        path === '/cv' ||
        path === '/resume'
      ) {
        return { view: 'resume', projectId: null };
      }
      if (path === '/termos') return { view: 'terms', projectId: null };
      if (path === '/privacidade') return { view: 'privacy', projectId: null };
      if (path === '/admin' || path === '/login') {
        return { view: authed ? 'admin' : 'login', projectId: null };
      }
      return { view: 'landing', projectId: null };
    },
    [resume.slug]
  );

  const initialRoute = resolveRouteFromPath(window.location.pathname, false);
  const [view, setView] = useState<ViewState>(initialRoute.view);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(initialRoute.projectId);

  // Re-sync route once Supabase session resolves or resume slug loads
  useEffect(() => {
    if (isAuthLoading) return;
    const resolved = resolveRouteFromPath(window.location.pathname, isAuthenticated);
    setView((current) => {
      if (current === 'login' && isAuthenticated) return 'admin';
      if (current === 'admin' && !isAuthenticated) return 'login';
      return resolved.view;
    });
    setActiveProjectId(resolved.projectId);
  }, [isAuthenticated, isAuthLoading, resolveRouteFromPath]);

  const getPathForView = useCallback(
    (targetView: ViewState, projectId?: string | null): string => {
      switch (targetView) {
        case 'project':
          return projectId ? `/projetos/${encodeURIComponent(projectId)}` : '/';
        case 'resume':
          return `/${resume.slug}`;
        case 'terms':
          return '/termos';
        case 'privacy':
          return '/privacidade';
        case 'admin':
        case 'login':
          return '/admin';
        case 'landing':
        default:
          return '/';
      }
    },
    [resume.slug]
  );

  const navigateTo = useCallback(
    (newView: ViewState) => {
      const effectiveView = newView === 'admin' && !isAuthenticated ? 'login' : newView;
      const targetPath = getPathForView(effectiveView);

      if (normalizePathname(window.location.pathname) !== normalizePathname(targetPath)) {
        try {
          window.history.pushState({ view: effectiveView }, '', targetPath);
        } catch {
          // Ignore if History API is restricted
        }
      }

      setActiveProjectId(null);
      setView(effectiveView);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [getPathForView, isAuthenticated]
  );

  const navigateToProject = useCallback((projectId: string) => {
    const targetPath = `/projetos/${encodeURIComponent(projectId)}`;
    if (normalizePathname(window.location.pathname) !== normalizePathname(targetPath)) {
      try {
        window.history.pushState({ view: 'project', projectId }, '', targetPath);
      } catch {
        // Ignore if History API is restricted
      }
    }

    setActiveProjectId(projectId);
    setView('project');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const navigateToContact = useCallback(() => {
    navigateTo('landing');
    setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  }, [navigateTo]);

  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromPath(window.location.pathname, isAuthenticated);
      setView(resolved.view);
      setActiveProjectId(resolved.projectId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [resolveRouteFromPath, isAuthenticated]);

  // Dynamic bilingual SEO title, description, OpenGraph, Twitter & canonical URL sync
  useEffect(() => {
    const seoCopy = UI_COPY[language].seo;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let pageTitle = seoCopy.defaultTitle(profile.name);
    let pageDesc: string = seoCopy.defaultDesc;

    if (view === 'project' && activeProjectId) {
      const rawMatch = projects.find(
        (p) => p.id.toLowerCase() === activeProjectId.toLowerCase()
      );
      if (rawMatch) {
        const localized = getLocalizedProject(rawMatch, language);
        pageTitle = seoCopy.caseStudyTitle(localized.name);
        pageDesc = seoCopy.caseStudyDesc(localized.description, profile.name);
      } else {
        pageTitle = seoCopy.notFoundTitle;
      }
    } else if (view === 'resume') {
      const localizedResume = getLocalizedResumeMeta(resume, language);
      pageTitle = `${localizedResume.title} | Lanc Studio`;
      pageDesc = seoCopy.resumeDesc(profile.name);
    } else if (view === 'admin' || view === 'login') {
      pageTitle = seoCopy.adminTitle;
    } else if (view === 'terms') {
      pageTitle = seoCopy.termsTitle;
    } else if (view === 'privacy') {
      pageTitle = seoCopy.privacyTitle;
    }

    document.title = pageTitle;
    updateMetaTag('link[rel="canonical"]', 'href', canonicalUrl);
    updateMetaTag('meta[name="description"]', 'content', pageDesc);
    updateMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
    updateMetaTag('meta[property="og:title"]', 'content', pageTitle);
    updateMetaTag('meta[property="og:description"]', 'content', pageDesc);
    updateMetaTag('meta[name="twitter:title"]', 'content', pageTitle);
    updateMetaTag('meta[name="twitter:description"]', 'content', pageDesc);
  }, [view, activeProjectId, profile.name, projects, resume, language]);

  const handleLogout = async () => {
    await signOut();
    navigateTo('landing');
  };

  if (view === 'login' || (view === 'admin' && !isAuthenticated)) {
    if (isAuthLoading) {
      return (
        <div className="min-h-screen bg-[#070A12] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        </div>
      );
    }
    return <Login onSuccess={() => navigateTo('admin')} onBack={() => navigateTo('landing')} />;
  }

  if (view === 'admin') {
    return (
      <AdminPanel
        onLogout={handleLogout}
        onExit={() => navigateTo('landing')}
        onOpenResume={() => navigateTo('resume')}
        onOpenProject={navigateToProject}
      />
    );
  }

  return (
    <div className="min-h-screen text-slate-100 selection:bg-[#3B82F6] selection:text-white bg-[#070A12] flex flex-col">
      <Header
        activeView={view}
        onAdminClick={() => navigateTo(isAuthenticated ? 'admin' : 'login')}
        onHomeClick={() => navigateTo('landing')}
        onResumeClick={() => navigateTo('resume')}
      />

      <main className="flex-grow">
        {view === 'landing' && (
          <>
            <Hero
              onOpenResume={() => navigateTo('resume')}
              onOpenProject={navigateToProject}
            />
            <ProjectGrid onOpenProject={navigateToProject} />
            <CapabilitiesSection />
            <ExperienceSection onOpenResume={() => navigateTo('resume')} />
            <ContactSection onOpenResume={() => navigateTo('resume')} />
          </>
        )}
        {view === 'project' && activeProjectId && (
          <ProjectDetail
            projectId={activeProjectId}
            onBack={() => navigateTo('landing')}
            onSelectProject={navigateToProject}
            onContactClick={navigateToContact}
          />
        )}
        {view === 'resume' && (
          <ResumeViewer
            onBack={() => navigateTo('landing')}
            onOpenAdmin={() => navigateTo(isAuthenticated ? 'admin' : 'login')}
          />
        )}
        {view === 'terms' && <Terms onBack={() => navigateTo('landing')} />}
        {view === 'privacy' && <Privacy onBack={() => navigateTo('landing')} />}
      </main>

      <Footer
        onNavigate={navigateTo}
        onAdminClick={() => navigateTo(isAuthenticated ? 'admin' : 'login')}
      />
    </div>
  );
};

export default App;
