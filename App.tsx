import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProjectGrid from './components/ProjectGrid';
import CapabilitiesSection from './components/CapabilitiesSection';
import Footer from './components/Footer';
import ResumeViewer from './components/ResumeViewer';
import Login from './components/Admin/Login';
import AdminPanel from './components/Admin/AdminPanel';
import Terms from './components/Legal/Terms';
import Privacy from './components/Legal/Privacy';
import { useApp } from './AppContext';

export type ViewState = 'landing' | 'resume' | 'login' | 'admin' | 'terms' | 'privacy';

function normalizePathname(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
}

const App: React.FC = () => {
  const { profile, resume, authUser, isAuthLoading, signOut } = useApp();
  const isAuthenticated = Boolean(authUser);

  const resolveViewFromPath = useCallback(
    (pathname: string, authed: boolean): ViewState => {
      const path = normalizePathname(pathname);
      const customResumePath = `/${resume.slug.toLowerCase()}`;

      if (path === customResumePath || path === '/curriculo' || path === '/cv') {
        return 'resume';
      }
      if (path === '/termos') return 'terms';
      if (path === '/privacidade') return 'privacy';
      if (path === '/admin' || path === '/login') {
        return authed ? 'admin' : 'login';
      }
      return 'landing';
    },
    [resume.slug]
  );

  const [view, setView] = useState<ViewState>(() =>
    resolveViewFromPath(window.location.pathname, false)
  );

  // Re-sync route once Supabase session resolves or slug loads from database
  useEffect(() => {
    if (isAuthLoading) return;
    const resolved = resolveViewFromPath(window.location.pathname, isAuthenticated);
    setView((current) => {
      if (current === 'login' && isAuthenticated) return 'admin';
      if (current === 'admin' && !isAuthenticated) return 'login';
      if (normalizePathname(window.location.pathname) === `/${resume.slug.toLowerCase()}`) {
        return 'resume';
      }
      return resolved;
    });
  }, [isAuthenticated, isAuthLoading, resolveViewFromPath, resume.slug]);

  const getPathForView = useCallback(
    (targetView: ViewState): string => {
      switch (targetView) {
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
          // Fallback safely if History API is restricted in sandboxed contexts
        }
      }

      setView(effectiveView);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [getPathForView, isAuthenticated]
  );

  useEffect(() => {
    const onPopState = () => {
      setView(resolveViewFromPath(window.location.pathname, isAuthenticated));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [resolveViewFromPath, isAuthenticated]);

  useEffect(() => {
    if (view === 'resume') {
      document.title = `${resume.title} | Lanc Studio`;
    } else if (view === 'admin' || view === 'login') {
      document.title = `Painel Admin | Lanc Studio`;
    } else if (view === 'terms') {
      document.title = `Termos de Uso | Lanc Studio`;
    } else if (view === 'privacy') {
      document.title = `Privacidade | Lanc Studio`;
    } else {
      document.title = `Lanc Studio | ${profile.name}`;
    }
  }, [view, profile.name, resume.title]);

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
            <Hero onOpenResume={() => navigateTo('resume')} />
            <ProjectGrid />
            <CapabilitiesSection onOpenResume={() => navigateTo('resume')} />
          </>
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
