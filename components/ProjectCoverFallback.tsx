import React from 'react';
import { Project } from '../types';

interface ProjectCoverFallbackProps {
  project: Project;
  large?: boolean;
}

const ProjectCoverFallback: React.FC<ProjectCoverFallbackProps> = ({
  project,
  large = false,
}) => {
  const cleanDomain = project.deployUrl
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  const initials = project.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 bg-[#0B1020] overflow-hidden select-none">
      {/* Subtle architectural grid & cobalt radial highlight */}
      <div className="pointer-events-none absolute inset-0 subtle-grid opacity-75" />
      <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#3B82F6]/15 blur-3xl" />

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-slate-400">
          {project.category || 'Projeto Web'}
          {project.year ? ` · ${project.year}` : ''}
        </span>
        <span className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center font-display text-xs font-bold text-[#3B82F6]">
          {initials || 'LS'}
        </span>
      </div>

      <div className="relative z-10">
        <p
          className={`font-display font-bold text-white tracking-tight leading-tight ${
            large ? 'text-2xl sm:text-3xl' : 'text-xl'
          }`}
        >
          {project.name}
        </p>
        <p className="mt-1.5 font-mono text-xs text-slate-400 truncate">
          {cleanDomain}
        </p>
      </div>
    </div>
  );
};

export default ProjectCoverFallback;
