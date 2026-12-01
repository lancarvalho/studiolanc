import React from 'react';
import { useApp } from '../../AppContext';
import { FolderKanban, FileText, UserCog, Mail, ArrowUpRight } from 'lucide-react';
import { AdminTab } from './AdminPanel';

interface AdminDashboardProps {
  onNavigateTab: (tab: AdminTab) => void;
  onOpenResume: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateTab,
  onOpenResume,
}) => {
  const { projects, resume, resumeMedia, profile, messages, unreadMessagesCount } = useApp();

  const categoryCount = new Set(projects.map((p) => p.category || 'Projeto Web')).size;
  const resumeSourceLabel =
    resume.sourceType === 'upload' && resumeMedia.hasUploadedFile
      ? 'PDF no Supabase Storage'
      : resume.sourceType === 'url' && resume.publicUrl.trim()
      ? 'Link público'
      : 'PDF automático';

  return (
    <div className="max-w-5xl space-y-8">
      <div className="pb-6 border-b border-white/[0.08]">
        <p className="text-xs font-mono text-slate-400 mb-1.5">Painel Administrativo</p>
        <h1 className="font-display text-3xl font-bold text-white">
          Olá, {profile.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Resumo real dos projetos publicados, mensagens de contato e currículo em PDF.
        </p>
      </div>

      {/* Real Grounded Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0D121F] border border-white/[0.08] p-6 rounded-2xl">
          <p className="text-xs text-slate-400 mb-3">Projetos & Estudos de Caso</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums">
            {String(projects.length).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Distribuídos em <span className="tabular-nums">{categoryCount}</span> categorias
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="text-left bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 p-6 rounded-2xl transition-colors"
        >
          <p className="text-xs text-slate-400 mb-3">Caixa de Mensagens</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums">
            {String(unreadMessagesCount).padStart(2, '0')}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Não lidas · <span className="tabular-nums">{messages.length}</span> recebidas no total
          </p>
        </button>

        <div className="bg-[#0D121F] border border-white/[0.08] p-6 rounded-2xl">
          <p className="text-xs text-slate-400 mb-3">Currículo em PDF</p>
          <p className="font-mono text-xl font-semibold text-[#3B82F6]">
            /{resume.slug}
          </p>
          <p className="text-xs text-slate-500 mt-3">
            Fonte ativa: {resumeSourceLabel}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <Mail size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Mensagens
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Leia contatos enviados pelo formulário do site e responda por e-mail.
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
            Gerencie capas, estudos de caso em /projetos/nome e destaques do Hero.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('resume')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <FileText size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Currículo (PDF)
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Atualize seu arquivo PDF e o link amigável /{resume.slug}.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('settings')}
          className="text-left p-6 rounded-2xl bg-[#0D121F] border border-white/[0.08] hover:border-[#3B82F6]/50 transition-colors group"
        >
          <UserCog size={20} className="text-[#3B82F6] mb-4" />
          <h2 className="font-display text-lg font-semibold text-white group-hover:text-[#3B82F6] transition-colors mb-1">
            Perfil & WhatsApp
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Edite sua bio, redes sociais e configure seu número de WhatsApp.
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
            Abre diretamente em <span className="font-mono text-slate-200">/{resume.slug}</span> com o leitor de PDF embutido.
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
