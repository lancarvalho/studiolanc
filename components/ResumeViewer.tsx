import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Download,
  Copy,
  Check,
  FileText,
  Maximize2,
  Minimize2,
  Settings,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { formatFileSize } from '../utils/pdfStorage';

interface ResumeViewerProps {
  onBack: () => void;
  onOpenAdmin: () => void;
}

const ResumeViewer: React.FC<ResumeViewerProps> = ({ onBack, onOpenAdmin }) => {
  const { resume, resumeMedia, isLoadingPdf } = useApp();
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const friendlyPath = `/${resume.slug}`;
  const shareUrl = `${window.location.origin}${friendlyPath}`;

  const formattedDate = (() => {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(resume.updatedAt));
    } catch {
      return 'Recente';
    }
  })();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className={`${isExpanded ? 'max-w-[1440px]' : 'max-w-6xl'} mx-auto transition-all duration-200`}>
        {/* Back link */}
        <div className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-md py-1"
          >
            <ArrowLeft size={16} />
            Voltar ao Portfólio
          </button>
        </div>

        {/* Document Header Row — inspired by clean embedded document viewers */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              {resume.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-400">
              <span>{resume.subtitle}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Atualizado em {formattedDate}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono text-xs text-slate-300">{friendlyPath}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>

            {resumeMedia.directUrl && (
              <a
                href={resumeMedia.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <ExternalLink size={16} />
                Online
              </a>
            )}

            {resumeMedia.downloadUrl && (
              <a
                href={resumeMedia.downloadUrl}
                download={resume.fileName || 'Curriculo.pdf'}
                target={resumeMedia.isGoogleDrive ? '_blank' : undefined}
                rel={resumeMedia.isGoogleDrive ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
              >
                <Download size={16} />
                Baixar PDF
              </a>
            )}
          </div>
        </div>

        {/* Embedded PDF Viewer Container */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0D121F] overflow-hidden shadow-2xl shadow-black/40">
          {/* Document Meta Strip */}
          <div className="px-5 py-3.5 bg-[#0A0F1A] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <FileText size={16} className="text-[#3B82F6] shrink-0" />
              <span className="text-sm font-medium text-slate-200 truncate">
                {resume.fileName}
              </span>
              {resume.fileSize ? (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    {formatFileSize(resume.fileSize)}
                  </span>
                </>
              ) : null}
              {resumeMedia.isUsingAutoFallback && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs text-slate-400">Versão automática do perfil</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title={isExpanded ? 'Largura padrão' : 'Expandir visualizador'}
              >
                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {isExpanded ? 'Reduzir' : 'Expandir'}
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="Gerenciar currículo no painel admin"
              >
                <Settings size={14} />
                Gerenciar
              </button>
            </div>
          </div>

          {/* Native Embedded PDF Frame */}
          <div className="relative w-full bg-[#1C212E] h-[76vh] min-h-[620px]">
            {isLoadingPdf ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                <div className="w-8 h-8 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
                <p className="text-sm">Carregando documento PDF...</p>
              </div>
            ) : resumeMedia.embedUrl ? (
              <iframe
                key={resumeMedia.embedUrl}
                src={resumeMedia.embedUrl}
                title={resume.title}
                className="w-full h-full border-0 block"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <FileText size={40} className="text-slate-500 mb-4" />
                <h2 className="font-display text-xl font-semibold text-white mb-2">
                  Nenhum PDF configurado
                </h2>
                <p className="text-sm text-slate-400 max-w-md mb-6">
                  Envie seu arquivo PDF ou informe um link público na seção Currículo do painel administrativo.
                </p>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  Configurar no Admin
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile / Browser fallback helper */}
        <p className="mt-4 text-xs text-slate-500 text-center">
          Caso seu navegador móvel não exiba o PDF diretamente acima, utilize os botões{' '}
          <a
            href={resumeMedia.directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 underline underline-offset-4 hover:text-[#3B82F6]"
          >
            Online
          </a>{' '}
          ou{' '}
          <a
            href={resumeMedia.downloadUrl}
            download={resume.fileName || 'Curriculo.pdf'}
            className="text-slate-300 underline underline-offset-4 hover:text-[#3B82F6]"
          >
            Baixar PDF
          </a>
          .
        </p>
      </div>
    </section>
  );
};

export default ResumeViewer;
