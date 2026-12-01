import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Github, ArrowUpRight, Globe } from 'lucide-react';
import ProjectCard from './ProjectCard';
import { useApp } from '../AppContext';
import { Project } from '../types';

const ProjectGrid: React.FC = () => {
  const { projects } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalImageError, setModalImageError] = useState(false);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ['Todos', ...Array.from(unique)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'Todos' || (project.category || 'Projeto Web') === activeCategory;
      const matchesSearch =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        (project.stack || []).some((tech) => tech.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [projects, activeCategory, searchQuery]);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedProject) return;
    setModalImageError(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section id="projects" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-sm text-slate-400 mb-2">
              Portfólio · <span className="tabular-nums">{filteredProjects.length}</span>{' '}
              {filteredProjects.length === 1 ? 'projeto' : 'projetos'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Projetos Selecionados
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Interactive Category Filter Segmented Control */}
            <div
              role="tablist"
              aria-label="Filtrar projetos por categoria"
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
                  {cat}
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
                placeholder="Buscar projeto..."
                aria-label="Buscar projetos"
                className="w-full pl-9 pr-8 py-2 text-sm bg-[#0D121F] border border-white/[0.08] focus:border-[#3B82F6] rounded-xl text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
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
              Nenhum projeto encontrado
            </p>
            <p className="text-sm text-slate-400 mb-6">
              Tente outro termo de busca ou volte para todas as categorias.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Todos');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-lg transition-colors"
            >
              Mostrar todos os projetos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#04060B]/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl bg-[#0D121F] border border-white/10 overflow-hidden shadow-2xl shadow-black/60"
          >
            <div className="relative aspect-[16/9] w-full bg-[#12192B] border-b border-white/[0.08]">
              {selectedProject.thumbnailUrl && !modalImageError ? (
                <img
                  src={selectedProject.thumbnailUrl}
                  alt={`Prévia ampliada de ${selectedProject.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setModalImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#0A0F1A] p-8 text-center">
                  <Globe size={36} className="text-[#3B82F6] mb-3" />
                  <p className="font-display text-2xl font-bold text-white">
                    {selectedProject.name}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Fechar prévia"
                className="absolute top-4 right-4 p-2 rounded-xl bg-[#070A12]/85 hover:bg-[#070A12] text-slate-200 hover:text-white border border-white/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
                <span>{selectedProject.category || 'Projeto Web'}</span>
                {selectedProject.year && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="tabular-nums">{selectedProject.year}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono text-slate-300">
                  {selectedProject.deployUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
              </div>

              <h3 id="project-modal-title" className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                {selectedProject.name}
              </h3>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                {selectedProject.description}
              </p>

              {selectedProject.stack && selectedProject.stack.length > 0 && (
                <p className="text-xs font-mono text-slate-400 mb-6">
                  Stack: {selectedProject.stack.join(' · ')}
                </p>
              )}

              <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3">
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Github size={16} />
                  Ver no GitHub
                </a>
                <a
                  href={selectedProject.deployUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Abrir Aplicação
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProjectGrid;