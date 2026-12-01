import React, { useState, useMemo, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import ProjectCard from './ProjectCard';
import { useApp } from '../AppContext';
import { UI_COPY, getLocalizedProject } from '../utils/i18n';

interface ProjectGridProps {
  onOpenProject: (projectId: string) => void;
}

const ProjectGrid: React.FC<ProjectGridProps> = ({ onOpenProject }) => {
  const { projects: rawProjects, language } = useApp();
  const copy = UI_COPY[language].projects;

  const projects = useMemo(
    () => rawProjects.map((p) => getLocalizedProject(p, language)),
    [rawProjects, language]
  );

  const [activeCategory, setActiveCategory] = useState<string>('__ALL__');
  const [searchQuery, setSearchQuery] = useState('');

  // Reset category filter cleanly if language switches
  useEffect(() => {
    setActiveCategory('__ALL__');
  }, [language]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ['__ALL__', ...Array.from(unique)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === '__ALL__' ||
        (project.category || copy.defaultCategory) === activeCategory;
      const matchesSearch =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        (project.stack || []).some((tech) => tech.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [projects, activeCategory, searchQuery, copy.defaultCategory]);

  return (
    <section
      id="projects"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-sm text-slate-400 mb-2">
              {copy.eyebrow} · <span className="tabular-nums">{filteredProjects.length}</span>{' '}
              {filteredProjects.length === 1 ? copy.singular : copy.plural}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              {copy.heading}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Interactive Category Filter Segmented Control */}
            <div
              role="tablist"
              aria-label={copy.filterAria}
              className="flex items-center gap-1 p-1 bg-[#0D121F] border border-white/[0.08] rounded-xl overflow-x-auto"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat === '__ALL__' ? copy.allCategory : cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative sm:w-56">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchAria}
                className="w-full pl-9 pr-8 py-2 text-sm bg-[#0D121F] border border-white/[0.08] focus:border-[#3B82F6] rounded-xl text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={copy.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grid or Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0D121F] py-16 px-6 text-center">
            <p className="font-display text-lg font-semibold text-white mb-2">
              {copy.emptyTitle}
            </p>
            <p className="text-sm text-slate-400 mb-6">{copy.emptyDesc}</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('__ALL__');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-lg transition-colors"
            >
              {copy.showAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={(selected) => onOpenProject(selected.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectGrid;