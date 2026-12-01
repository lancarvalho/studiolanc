import React, { useState } from 'react';
import { useApp } from '../../AppContext';
import {
  FolderKanban,
  Briefcase,
  FileText,
  UserCog,
  Mail,
  ArrowUpRight,
} from 'lucide-react';
import { AdminTab } from './AdminPanel';

interface AdminDashboardProps {
  onNavigateTab: (tab: AdminTab) => void;
  onOpenResume: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateTab,
  onOpenResume,
}) => {
  const {
    projects,
    experiences,
    resume,
    resumeMedia,
    profile,
    messages,
    unreadMessagesCount,
    updateResume,
  } = useApp();
  const [isTogglingResume, setIsTogglingResume] = useState(false);

  const handleToggleResume = async () => {
    try {
      setIsTogglingResume(true);
      await updateResume({ showInNav: !resume.showInNav });
    } finally {
      setIsTogglingResume(false);
    }
  };

  const categoryCount = new Set(projects.map((p) => p.category || 'Projeto Web')).size;
  const resumeSourceLabel =
    resume.sourceType === 'upload' && resumeMedia.hasUploadedFile
      ? resumeMedia.hasUploadedFileEn
        ? 'PDFs PT + EN no Storage'
        : 'PDF PT no Storage'
      : resume.sourceType === 'url' && resume.publicUrl.trim()
      ? 'Link público'
      : 'PDF automático (PT / EN)';

  return (
    <div className="max-w-5xl space-y-8">
      <div className="pb-6 border-b border-white/[0.08]">
        <p className="text-xs font-mono text-slate-400 mb-1.5">Painel Administrativo</p>
        <h1 className="font-display text-3xl font-bold text-white">
          Olá, {profile.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Resumo real dos projetos, linha do tempo, mensagens de contato e currículo bilíngue.
        </p>
      </div>

      {/* Real Grounded Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#0D121F] border border-white/[0.08] p-6 rounded-2xl">
          <p className="text-xs text-slate-400 mb-3">Projetos & Cases</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums">
            {String(projects.length).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Em <span className="tabular-nums">{categoryCount}</span> categorias
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('experiences')}
          className="text-left bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 p-6 rounded-2xl transition-colors"
        >
          <p className="text-xs text-slate-400 mb-3">Trajetória</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums">
            {String(experiences.length).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Experiências & Formação
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="text-left bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 p-6 rounded-2xl transition-colors"
        >
          <p className="text-xs text-slate-400 mb-3">Mensagens</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums">
            {String(unreadMessagesCount).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Não lidas · <span className="tabular-nums">{messages.length}</span> total
          </p>
        </button>

        <div className="bg-[#0D121F] border border-white/[0.08] p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs text-slate-400">Currículo (PT / EN)</p>
            <button
              type="button"
              role="switch"
              aria-checked={resume.showInNav}
              aria-label="Ativar ou ocultar currículo no site"
              disabled={isTogglingResume}
              onClick={() => void handleToggleResume()}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors disabled:opacity-60 ${
                resume.showInNav ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  resume.showInNav ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <p className="font-mono text-xl font-semibold text-[#3B82F6]">
            /{resume.slug}
          </p>
          <p className="text-xs text-slate-500 mt-3">
            {resume.showInNav ? `Ativo · ${resumeSourceLabel}` : 'Oculto em todo o site'}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigateTab('experiences')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <Briefcase size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Trajetória & Formação
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Atualize experiências, entregas e certificações em Português e Inglês.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <FolderKanban size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Projetos & Cases
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Gerencie capas, estudos de caso (/projetos/nome) e textos em PT / EN.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('resume')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <FileText size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Currículo Bilíngue
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Envie PDFs em Português e Inglês para o link limpo /{resume.slug}.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <Mail size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Caixa de Mensagens
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Leia contatos enviados pelo site e responda diretamente por e-mail.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('settings')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <UserCog size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Perfil, Redes & Rodapé
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Edite bio PT/EN, LinkedIn, 3 redes extras automáticas, WhatsApp e rodapé.
          </p>
        </button>
      </div>

      {/* Direct Resume Preview Banner */}
      <div className="p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Visualizar página pública do currículo
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Abre diretamente em <span className="font-mono text-slate-200">/{resume.slug}</span> com suporte automático a PT e EN.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenResume}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          Abrir /{resume.slug}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
