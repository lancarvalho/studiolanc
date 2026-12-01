import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Save,
  AlertCircle,
  Download,
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { ResumeSourceType } from '../../types';
import {
  formatFileSize,
  resolveExternalPdfLinks,
  sanitizeFriendlySlug,
} from '../../utils/pdfStorage';

interface AdminResumeProps {
  onOpenResume: () => void;
}

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25MB

const AdminResume: React.FC<AdminResumeProps> = ({ onOpenResume }) => {
  const {
    resume,
    resumeMedia,
    updateResume,
    uploadResumePdf,
    removeUploadedResumePdf,
  } = useApp();

  const [title, setTitle] = useState(resume.title);
  const [subtitle, setSubtitle] = useState(resume.subtitle);
  const [slugInput, setSlugInput] = useState(resume.slug);
  const [publicUrlInput, setPublicUrlInput] = useState(resume.publicUrl);
  const [showInNav, setShowInNav] = useState(resume.showInNav);
  const [activeMode, setActiveMode] = useState<ResumeSourceType>(resume.sourceType);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitle(resume.title);
    setSubtitle(resume.subtitle);
    setSlugInput(resume.slug);
    setPublicUrlInput(resume.publicUrl);
    setShowInNav(resume.showInNav);
    setActiveMode(resume.sourceType);
  }, [resume]);

  const cleanSlugPreview = sanitizeFriendlySlug(slugInput);
  const fullFriendlyUrl = `${window.location.origin}/${cleanSlugPreview}`;

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (activeMode === 'url') {
      const resolved = resolveExternalPdfLinks(publicUrlInput);
      if (!publicUrlInput.trim() || !resolved.embedUrl) {
        setErrorMsg('Informe uma URL válida começando com https:// ou um caminho local como /curriculo.pdf.');
        return;
      }
    }

    const sanitized = sanitizeFriendlySlug(slugInput);
    setSlugInput(sanitized);

    try {
      setIsSaving(true);
      await updateResume({
        title: title.trim() || 'Currículo',
        subtitle: subtitle.trim() || 'Documento profissional',
        slug: sanitized,
        sourceType: activeMode,
        publicUrl: publicUrlInput.trim(),
        showInNav,
      });

      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2600);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar as configurações no banco.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const processPdfFile = async (file: File) => {
    setErrorMsg('');
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setErrorMsg('Selecione apenas arquivos no formato PDF (.pdf).');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setErrorMsg('O arquivo excede o limite de 25 MB. Comprima o PDF e tente novamente.');
      return;
    }

    try {
      setIsUploading(true);
      await uploadResumePdf(file);
      setActiveMode('upload');
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2600);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar o PDF para o Supabase Storage.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processPdfFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processPdfFile(file);
    }
  };

  const handleCopyFriendlyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullFriendlyUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleRemoveUpload = async () => {
    setErrorMsg('');
    try {
      setIsUploading(true);
      await removeUploadedResumePdf();
      setActiveMode(publicUrlInput.trim() ? 'url' : 'auto');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível remover o PDF.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const activeSourceLabel =
    resume.sourceType === 'upload' && resumeMedia.hasUploadedFile
      ? 'PDF hospedado no Supabase Storage'
      : resume.sourceType === 'url' && resume.publicUrl.trim()
      ? 'Link público externo'
      : 'PDF gerado automaticamente do perfil';

  return (
    <div className="max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-1.5">
            Documento · /{resume.slug}
          </p>
          <h1 className="font-display text-3xl font-bold text-white">Currículo (PDF)</h1>
          <p className="text-sm text-slate-400 mt-1">
            Envie seu currículo para a nuvem e abra-o diretamente dentro do site com URL amigável.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyFriendlyUrl}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {copiedUrl ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
            {copiedUrl ? 'URL copiada' : 'Copiar URL'}
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink size={15} />
            Abrir no Site
          </button>
        </div>
      </div>

      {/* Friendly URL & Metadata Form */}
      <form onSubmit={handleSaveMeta} className="space-y-6">
        <section className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                URL Amigável e Apresentação
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Fonte ativa: <span className="text-slate-200">{activeSourceLabel}</span>
              </p>
            </div>
            <span className="font-mono text-xs text-[#3B82F6] break-all">
              {fullFriendlyUrl}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Título da página do currículo
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Currículo — Luiz Carvalho"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Subtítulo exibido abaixo do título
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Ex: Desenvolvedor Fullstack & Inovação"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Slug da URL amigável (sem códigos ou UUIDs)
              </label>
              <div className="flex items-center bg-[#070A12] border border-white/10 focus-within:border-[#3B82F6] rounded-xl overflow-hidden transition-colors">
                <span className="pl-4 pr-1 text-xs font-mono text-slate-500 select-none">
                  /
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  placeholder="curriculo"
                  className="w-full bg-transparent pr-4 py-2.5 text-sm font-mono text-white outline-none"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Resultado limpo: <span className="font-mono text-slate-300">/{cleanSlugPreview}</span>
              </p>
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070A12] border border-white/[0.08] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showInNav}
                onChange={(e) => setShowInNav(e.target.checked)}
                className="w-4 h-4 accent-[#3B82F6] rounded"
              />
              <span className="text-sm text-slate-200">
                Exibir botão &ldquo;Currículo&rdquo; no cabeçalho do site
              </span>
            </label>
          </div>
        </section>

        {/* PDF Source Selector */}
        <section className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Arquivo PDF do Currículo
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Envie um PDF para o Supabase Storage (público para todos os visitantes) ou informe um link externo.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#070A12] border border-white/[0.08] rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveMode('upload')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeMode === 'upload'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Upload size={13} />
                Enviar PDF
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('url')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeMode === 'url'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LinkIcon size={13} />
                Link Público
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('auto')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeMode === 'auto'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles size={13} />
                Automático
              </button>
            </div>
          </div>

          {activeMode === 'upload' && (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-xl border border-dashed p-8 text-center transition-colors ${
                  isDragging
                    ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                    : 'border-white/15 bg-[#070A12]/60 hover:border-white/25'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload size={28} className="mx-auto text-[#3B82F6] mb-3" />
                <p className="text-sm font-medium text-white mb-1">
                  {isUploading
                    ? 'Enviando PDF para a nuvem...'
                    : 'Arraste seu currículo em PDF aqui ou clique para selecionar'}
                </p>
                <p className="text-xs text-slate-400 mb-5">
                  PDF até 25 MB · Hospedado no bucket <span className="font-mono text-slate-300">resumes</span> e publicado imediatamente
                </p>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  <FileText size={15} />
                  {resumeMedia.hasUploadedFile ? 'Substituir arquivo PDF' : 'Selecionar PDF'}
                </button>
              </div>

              {resumeMedia.hasUploadedFile && (
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#070A12] border border-white/[0.08]">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText size={18} className="text-[#3B82F6] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{resume.fileName}</p>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {formatFileSize(resume.fileSize)} · Disponível publicamente na nuvem
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => void handleRemoveUpload()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                    Remover arquivo
                  </button>
                </div>
              )}
            </div>
          )}

          {activeMode === 'url' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  URL direta do PDF, link do Google Drive ou caminho na pasta public
                </label>
                <input
                  type="text"
                  value={publicUrlInput}
                  onChange={(e) => setPublicUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view  ou  /curriculo.pdf"
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm font-mono text-white outline-none transition-colors"
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Links do Google Drive compartilhados como &ldquo;Qualquer pessoa com o link&rdquo; são convertidos automaticamente para exibição embutida na página <span className="font-mono text-slate-200">/{cleanSlugPreview}</span> e download direto.
              </p>
            </div>
          )}

          {activeMode === 'auto' && (
            <div className="p-5 rounded-xl bg-[#070A12] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white mb-1">
                  Currículo em PDF gerado automaticamente
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Monta um PDF real com seus dados de Perfil e Projetos salvos no banco, garantindo que <span className="font-mono text-slate-200">/{cleanSlugPreview}</span> funcione sempre.
                </p>
              </div>
              {resumeMedia.downloadUrl && (
                <a
                  href={resumeMedia.downloadUrl}
                  download={resume.fileName}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download size={14} />
                  Baixar PDF gerado
                </a>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 text-xs text-red-400 pt-1">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-4 border-t border-white/[0.06]">
            {savedFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <Check size={14} />
                Salvo na nuvem
              </span>
            )}
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <Save size={16} />
              {isSaving ? 'Salvando...' : 'Salvar Configurações'}
            </button>
          </div>
        </section>
      </form>

      {/* Live Embedded Preview inside Admin */}
      <section className="rounded-2xl bg-[#0D121F] border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 bg-[#0A0F1A] border-b border-white/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText size={16} className="text-[#3B82F6] shrink-0" />
            <h2 className="font-display text-sm font-semibold text-white truncate">
              Pré-visualização embutida — {resume.title}
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-400 shrink-0">/{resume.slug}</span>
        </div>

        <div className="w-full h-[540px] bg-[#1C212E]">
          {resumeMedia.embedUrl ? (
            <iframe
              key={resumeMedia.embedUrl}
              src={resumeMedia.embedUrl}
              title="Pré-visualização do currículo em PDF"
              className="w-full h-full border-0 block"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-slate-400 p-6">
              Adicione um PDF acima para visualizar aqui.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminResume;
