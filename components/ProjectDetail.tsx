import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../AppContext';
import ProjectCoverFallback from './ProjectCoverFallback';

interface ProjectDetailProps {
  projectId: string;
  onBack: () => void;
  onSelectProject: (projectId: string) => void;
  onContactClick: () => void;
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({
  projectId,
  onBack,
  onSelectProject,
  onContactClick,
}) => {
  const { projects } = useApp();
  const [imageError, setImageError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentIndex = projects.findIndex(
    (p) => p.id.toLowerCase() === projectId.toLowerCase()
  );
  const project = currentIndex >= 0 ? projects[currentIndex] : null;

  useEffect(() => {
    setImageError(false);
    setCopiedLink(false);
  }, [projectId]);

  if (!project) {
    return (
      <section className="pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto rounded-2xl bg-[#0D121F] border border-white/[0.08] p-10 text-center">
          <p className="text-xs font-mono text-slate-400 mb-2">/projetos/{projectId}</p>
          <h1 className="font-display text-3xl font-bold text-white mb-3">
            Estudo de caso não encontrado
          </h1>
          <p className="text-sm text-slate-400 mb-8">
            Este projeto pode ter sido renomeado ou removido do catálogo.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors"
          >
            <ArrowLeft size={16} />
            Voltar ao Portfólio
          </button>
        </div>
      </section>
    );
  }

  const prevProject =
    projects.length > 1
      ? projects[(currentIndex - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    projects.length > 1 ? projects[(currentIndex + 1) % projects.length] : null;

  const cleanDomain = project.deployUrl
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  const handleCopyCaseUrl = async () => {
    const shareUrl = `${window.location.origin}/projetos/${project.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const sections = [
    {
      index: '01.',
      title: 'O Desafio',
      body:
        project.challenge ||
        'Estruturar uma experiência web rápida, clara e confiável, traduzindo requisitos reais de produto em uma interface limpa e acessível.',
    },
    {
      index: '02.',
      title: 'Decisões Técnicas & Solução',
      body:
        project.solution ||
        project.description,
    },
    {
      index: '03.',
      title: 'Arquitetura & Stack',
      body:
        project.architecture ||
        `Desenvolvido com ${(project.stack || ['React', 'TypeScript']).join(', ')}, priorizando componentização modular, tipagem previsível e carregamento otimizado.`,
    },
    {
      index: '04.',
      title: 'Resultados & Impacto',
      body:
        project.results ||
        'Aplicação publicada com navegação fluida em desktop e mobile, código organizado e base preparada para evolução contínua.',
    },
  ];

  return (
    <article className="pt-24 sm:pt-28 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={16} />
            Voltar aos projetos
          </button>
          <span className="text-xs font-mono text-slate-500">
            /projetos/{project.id}
          </span>
        </div>

        {/* Editorial Header */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-400 mb-3">
              <span className="text-slate-200 font-medium">
                {project.category || 'Projeto Web'}
              </span>
              {project.year && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </>
              )}
              {project.role && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{project.role}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] mb-4 [text-wrap:balance]">
              {project.name}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {project.description}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCopyCaseUrl()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <Check size={15} className="text-emerald-400" />
              ) : (
                <Copy size={15} />
              )}
              {copiedLink ? 'Link copiado' : 'Copiar link'}
            </button>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Github size={15} />
                Código
              </a>
            )}

            {project.deployUrl && (
              <a
                href={project.deployUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Abrir Aplicação
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </header>

        {/* Showcase Frame */}
        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0D121F] border border-white/[0.09] mb-10">
          {project.thumbnailUrl && !imageError ? (
            <img
              src={project.thumbnailUrl}
              alt={`Interface do projeto ${project.name}`}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <ProjectCoverFallback project={project} large />
          )}
        </div>

        {/* Metadata Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-7 border-y border-white/[0.08] mb-14">
          <div>
            <p className="text-xs text-slate-500 mb-1">Papel</p>
            <p className="text-sm font-medium text-slate-100">
              {project.role || 'Desenvolvimento Fullstack'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Categoria · Ano</p>
            <p className="text-sm font-medium text-slate-100">
              {project.category || 'Plataformas'} ·{' '}
              <span className="tabular-nums">{project.year || '2025'}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Stack Principal</p>
            <p className="text-xs font-mono text-slate-200 leading-relaxed">
              {(project.stack && project.stack.length > 0
                ? project.stack
                : ['React', 'TypeScript']
              ).join(' · ')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Endereço</p>
            <p className="text-xs font-mono text-[#3B82F6] truncate">
              {cleanDomain || 'Projeto privado'}
            </p>
          </div>
        </div>

        {/* Structured Case Study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {sections.map((section) => (
            <section
              key={section.index}
              className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-7 sm:p-8 flex flex-col gap-3"
            >
              <p className="font-mono text-xs text-[#3B82F6]">{section.index}</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                {section.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {/* Project Inquiry Strip */}
        <div className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white mb-1.5">
              Precisa de uma solução parecida com {project.name}?
            </h2>
            <p className="text-sm text-slate-400">
              Conte o contexto do seu produto ou desafio técnico para desenharmos juntos a melhor arquitetura.
            </p>
          </div>
          <button
            type="button"
            onClick={onContactClick}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <MessageSquare size={16} />
            Iniciar conversa
          </button>
        </div>

        {/* Previous / Next Case Study Navigation */}
        {(prevProject || nextProject) && (
          <nav
            aria-label="Navegação entre estudos de caso"
            className="pt-8 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevProject ? (
              <button
                type="button"
                onClick={() => onSelectProject(prevProject.id)}
                className="text-left p-5 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                  <ArrowLeft size={13} />
                  Projeto anterior
                </span>
                <p className="font-display text-lg font-bold text-white group-hover:text-[#3B82F6] transition-colors">
                  {prevProject.name}
                </p>
              </button>
            ) : (
              <div />
            )}

            {nextProject && (
              <button
                type="button"
                onClick={() => onSelectProject(nextProject.id)}
                className="text-left sm:text-right p-5 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 mb-1 sm:justify-end">
                  Próximo projeto
                  <ArrowRight size={13} />
                </span>
                <p className="font-display text-lg font-bold text-white group-hover:text-[#3B82F6] transition-colors">
                  {nextProject.name}
                </p>
              </button>
            )}
          </nav>
        )}
      </div>
    </article>
  );
};

export default ProjectDetail;
