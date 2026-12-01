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
import { UI_COPY, getLocalizedResumeMeta } from '../utils/i18n';

interface ResumeViewerProps {
  onBack: () => void;
  onOpenAdmin: () => void;
}

const ResumeViewer: React.FC<ResumeViewerProps> = ({ onBack, onOpenAdmin }) => {
  const { resume, resumeMedia, isLoadingPdf, language, authUser } = useApp();
  const copy = UI_COPY[language].resumeViewer;
  const localizedMeta = getLocalizedResumeMeta(resume, language);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const friendlyPath = `/${resume.slug}`;
  const shareUrl = `${window.location.origin}${friendlyPath}`;

  const formattedDate = (() => {
    try {
      return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(resume.updatedAt));
    } catch {
      return copy.recent;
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

  if (!resume.showInNav && !authUser) {
    return (
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto rounded-2xl border border-white/[0.08] bg-[#0D121F] p-8 sm:p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-slate-400 flex items-center justify-center mx-auto mb-5">
            <FileText size={22} />
          </div>
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            {copy.hiddenTitle}
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed mb-7">
            {copy.hiddenDesc}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <ArrowLeft size={16} />
            {copy.backToPortfolio}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div
        className={`${
          isExpanded ? 'max-w-[1440px]' : 'max-w-6xl'
        } mx-auto transition-all duration-200`}
      >
        {!resume.showInNav && authUser && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3">
            <span>{copy.hiddenAdminBanner}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-semibold text-amber-300 hover:text-white underline underline-offset-4"
            >
              {copy.manage}
            </button>
          </div>
        )}

        {/* Back link */}
        <div className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-md py-1"
          >
            <ArrowLeft size={16} />
            {copy.backToPortfolio}
          </button>
        </div>

        {/* Document Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              {localizedMeta.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-400">
              <span>{localizedMeta.subtitle}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                {copy.updatedOn} {formattedDate}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono text-xs text-slate-300">{friendlyPath}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
              {copied ? copy.linkCopied : copy.copyLink}
            </button>

            {resumeMedia.directUrl && (
              <a
                href={resumeMedia.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <ExternalLink size={16} />
                {copy.online}
              </a>
            )}

            {resumeMedia.downloadUrl && (
              <a
                href={resumeMedia.downloadUrl}
                download={resumeMedia.activeFileName || 'Curriculo.pdf'}
                target={resumeMedia.isGoogleDrive ? '_blank' : undefined}
                rel={resumeMedia.isGoogleDrive ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
              >
                <Download size={16} />
                {copy.downloadPdf}
              </a>
            )}
          </div>
        </div>

        {/* Embedded PDF Viewer Container */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0D121F] overflow-hidden shadow-2xl shadow-black/40">
          {/* Document Meta Strip */}
          <div className="px-5 py-3.5 bg-[#0A0F1A] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <FileText size={16} className="text-[#3B82F6] shrink-0" />
              <span className="text-sm font-medium text-slate-200 truncate">
                {resumeMedia.activeFileName}
              </span>
              {resumeMedia.activeFileSize ? (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    {formatFileSize(resumeMedia.activeFileSize)}
                  </span>
                </>
              ) : null}
              {resumeMedia.isUsingAutoFallback && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs text-slate-400">{copy.autoVersion}</span>
                </>
              )}
              {resumeMedia.isShowingPtFallbackInEn && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs text-slate-400">{copy.enFallbackNote}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {isExpanded ? copy.reduce : copy.expand}
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Settings size={14} />
                {copy.manage}
              </button>
            </div>
          </div>

          {/* Native Embedded PDF Frame */}
          <div className="relative w-full bg-[#1C212E] h-[76vh] min-h-[620px]">
            {isLoadingPdf ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                <div className="w-8 h-8 border-2 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
                <p className="text-sm">{copy.loadingPdf}</p>
              </div>
            ) : resumeMedia.embedUrl ? (
              <iframe
                key={resumeMedia.embedUrl}
                src={resumeMedia.embedUrl}
                title={localizedMeta.title}
                className="w-full h-full border-0 block"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <FileText size={40} className="text-slate-500 mb-4" />
                <h2 className="font-display text-xl font-semibold text-white mb-2">
                  {copy.noPdfTitle}
                </h2>
                <p className="text-sm text-slate-400 max-w-md mb-6">{copy.noPdfDesc}</p>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  {copy.configureAdmin}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile / Browser fallback helper */}
        <p className="mt-4 text-xs text-slate-500 text-center">
          {copy.mobileFallbackBefore}{' '}
          <a
            href={resumeMedia.directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 underline underline-offset-4 hover:text-[#3B82F6]"
          >
            {copy.online}
          </a>{' '}
          {copy.mobileFallbackOr}{' '}
          <a
            href={resumeMedia.downloadUrl}
            download={resumeMedia.activeFileName || 'Curriculo.pdf'}
            className="text-slate-300 underline underline-offset-4 hover:text-[#3B82F6]"
          >
            {copy.downloadPdf}
          </a>
          .
        </p>
      </div>
    </section>
  );
};

export default ResumeViewer;
