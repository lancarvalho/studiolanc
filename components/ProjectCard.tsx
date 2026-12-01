import React, { useState } from 'react';
import { Project } from '../types';
import { Github, ArrowUpRight, ArrowRight } from 'lucide-react';
import ProjectCoverFallback from './ProjectCoverFallback';
import { useApp } from '../AppContext';
import { UI_COPY } from '../utils/i18n';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const { language } = useApp();
  const copy = UI_COPY[language].projects;
  const [imageError, setImageError] = useState(false);

  return (
    <article className="group relative flex flex-col bg-[#0D121F] border border-white/[0.08] rounded-2xl overflow-hidden transition-all duration-200 ease-out hover:scale-[1.025] hover:-translate-y-1 hover:border-[#3B82F6]/60 hover:shadow-[0_0_30px_-6px_rgba(59,130,246,0.38)]">
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent group-hover:ring-[#3B82F6]/30 transition-all duration-200 z-10" />

      {/* Preview Thumbnail Trigger */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`${copy.caseStudyBadge}: ${project.name}`}
        className="aspect-[16/10] w-full overflow-hidden bg-[#12192B] relative block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6]"
      >
        {project.thumbnailUrl && !imageError ? (
          <img
            src={project.thumbnailUrl}
            alt={project.name}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <ProjectCoverFallback project={project} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D121F]/80 via-transparent to-transparent" />
        <span className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg bg-[#070A12]/80 text-[11px] font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-sm inline-flex items-center gap-1">
          {copy.caseStudyBadge}
          <ArrowRight size={12} />
        </span>
      </button>

      {/* Card Body */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
            <span>{project.category || copy.defaultCategory}</span>
            {project.year && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="tabular-nums">{project.year}</span>
              </>
            )}
          </div>

          <h3 className="font-display text-xl font-bold text-white mb-2 group-hover:text-[#3B82F6] transition-colors">
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="text-left focus-visible:outline-none focus-visible:underline"
            >
              {project.name}
            </button>
          </h3>

          <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">
            {project.description}
          </p>

          {project.stack && project.stack.length > 0 && (
            <p className="mt-4 text-xs font-mono text-slate-500 truncate">
              {project.stack.join(' · ')}
            </p>
          )}
        </div>

        {/* Action Row */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1.5"
            >
              {copy.details}
              <ArrowRight size={13} />
            </button>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1.5"
            >
              <Github size={14} />
              {copy.code}
            </a>
          </div>

          <a
            href={project.deployUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#3B82F6]/10 hover:bg-[#3B82F6] text-xs font-semibold text-[#3B82F6] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copy.visit}
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
