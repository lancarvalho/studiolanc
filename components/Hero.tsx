import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../AppContext';
import ProjectCoverFallback from './ProjectCoverFallback';
import { UI_COPY, getLocalizedProfile, getLocalizedProject } from '../utils/i18n';

interface HeroProps {
  onOpenResume: () => void;
  onOpenProject: (projectId: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onOpenResume, onOpenProject }) => {
  const { profile: rawProfile, projects: rawProjects, resume, language } = useApp();
  const copy = UI_COPY[language].hero;
  const profile = getLocalizedProfile(rawProfile, language);
  const projects = rawProjects.map((p) => getLocalizedProject(p, language));

  const featuredProjects =
    projects.filter((p) => p.featured).length > 0
      ? projects.filter((p) => p.featured)
      : projects.slice(0, 3);

  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  const activeProject =
    featuredProjects[spotlightIndex % Math.max(featuredProjects.length, 1)];

  const handleScrollToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCycle = (direction: -1 | 1) => {
    if (featuredProjects.length <= 1) return;
    setSpotlightIndex(
      (prev) => (prev + direction + featuredProjects.length) % featuredProjects.length
    );
  };

  const titleWords = profile.title.trim().split(/\s+/);
  const hasSplitHighlight = titleWords.length > 2;

  return (
    <section
      id="home"
      className="relative pt-24 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden scroll-mt-20"
    >
      {/* Subtle architectural background atmosphere */}
      <div className="pointer-events-none absolute inset-0 subtle-grid opacity-60 -z-20" />
      <div className="pointer-events-none absolute -top-24 left-1/3 w-[640px] h-[360px] bg-[#3B82F6]/[0.08] blur-[130px] rounded-full -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Hierarchy */}
          <div className="lg:col-span-7 flex flex-col justify-between py-1">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-400 mb-5">
                <span className="font-medium text-slate-200">{profile.name}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{profile.subtitle}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.06] mb-5 max-w-2xl [text-wrap:balance]">
                {hasSplitHighlight ? (
                  <>
                    {titleWords.slice(0, -2).join(' ')}{' '}
                    <span className="text-[#3B82F6]">
                      {titleWords.slice(-2).join(' ')}
                    </span>
                  </>
                ) : (
                  <span className="text-[#3B82F6]">{profile.title}</span>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-300/90 max-w-xl leading-relaxed mb-7">
                {profile.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={handleScrollToProjects}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
              >
                {copy.exploreProjects}
                <ArrowRight size={16} />
              </button>

              {resume.showInNav && (
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0D121F] hover:bg-[#141C2E] text-slate-100 text-sm font-semibold rounded-xl border border-white/10 hover:border-white/20 transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <FileText size={16} className="text-[#3B82F6]" />
                  {copy.openResume}
                </button>
              )}

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                GitHub
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Featured Project Spotlight */}
          <div className="lg:col-span-5 flex flex-col">
            {activeProject && (
              <div className="flex flex-col justify-between h-full rounded-2xl bg-[#0D121F] border border-white/[0.09] overflow-hidden">
                {/* Preview Media */}
                <button
                  type="button"
                  onClick={() => onOpenProject(activeProject.id)}
                  aria-label={`${copy.viewCaseStudy}: ${activeProject.name}`}
                  className="relative aspect-[16/10] w-full bg-[#12192B] overflow-hidden border-b border-white/[0.08] block text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6]"
                >
                  {activeProject.thumbnailUrl && !failedThumbIds[activeProject.id] ? (
                    <img
                      src={activeProject.thumbnailUrl}
                      alt={`${copy.previewAlt} ${activeProject.name}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThumbIds((prev) => ({
                          ...prev,
                          [activeProject.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <ProjectCoverFallback project={activeProject} />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D121F]/80 via-transparent to-transparent" />
                </button>

                {/* Spotlight Content */}
                <div className="p-6 flex flex-col justify-between flex-1 gap-5">
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="text-xs text-slate-400">
                        {copy.spotlight}{' '}
                        {String((spotlightIndex % featuredProjects.length) + 1).padStart(2, '0')} /{' '}
                        {String(featuredProjects.length).padStart(2, '0')}
                        {activeProject.category ? ` · ${activeProject.category}` : ''}
                      </span>
                      {featuredProjects.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCycle(-1)}
                            aria-label={copy.prevProject}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCycle(1)}
                            aria-label={copy.nextProject}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}
                    </div>

                    <h2 className="font-display text-2xl font-bold text-white mb-2">
                      <button
                        type="button"
                        onClick={() => onOpenProject(activeProject.id)}
                        className="text-left hover:text-[#3B82F6] transition-colors"
                      >
                        {activeProject.name}
                      </button>
                    </h2>
                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">
                      {activeProject.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onOpenProject(activeProject.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {copy.viewCaseStudy}
                      <ArrowRight size={13} />
                    </button>
                    <a
                      href={activeProject.deployUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copy.openProject}
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Architectural Strip Below Hero Split */}
        <div
          className={`mt-14 pt-8 border-t border-white/[0.08] grid gap-8 ${
            resume.showInNav
              ? 'grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {String(projects.length).padStart(2, '0')}
            </p>
            <p className="mt-1 text-sm text-slate-400">{copy.publishedProjects}</p>
          </div>

          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white">Fullstack</p>
            <p className="mt-1 text-sm text-slate-400">React · TypeScript · Node.js</p>
          </div>

          {resume.showInNav && (
            <div>
              <button
                type="button"
                onClick={onOpenResume}
                className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-md"
              >
                <p className="font-mono text-lg sm:text-xl font-medium text-[#3B82F6] group-hover:text-blue-400 transition-colors inline-flex items-center gap-1.5">
                  /{resume.slug}
                  <ArrowUpRight size={16} />
                </p>
                <p className="mt-1 text-sm text-slate-400">{copy.resumeInSite}</p>
              </button>
            </div>
          )}

          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
              {profile.location ? profile.location.split(',')[0] : language === 'en' ? 'Brazil' : 'Brasil'}
            </p>
            <p className="mt-1 text-sm text-slate-400">{copy.webArchitecture}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
