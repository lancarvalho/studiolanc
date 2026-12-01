import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  FileText,
  Mail,
  UserCog,
  LogOut,
  ChevronLeft,
  Menu,
  X,
} from 'lucide-react';
import AdminDashboard from './AdminDashboard';
import AdminProjects from './AdminProjects';
import AdminExperiences from './AdminExperiences';
import AdminResume from './AdminResume';
import AdminMessages from './AdminMessages';
import AdminSettings from './AdminSettings';
import Logo from '../Logo';
import { useApp } from '../../AppContext';

interface AdminPanelProps {
  onLogout: () => void | Promise<void>;
  onExit: () => void;
  onOpenResume: () => void;
  onOpenProject: (projectId: string) => void;
}

export type AdminTab =
  | 'dashboard'
  | 'projects'
  | 'experiences'
  | 'resume'
  | 'messages'
  | 'settings';

const AdminPanel: React.FC<AdminPanelProps> = ({
  onLogout,
  onExit,
  onOpenResume,
  onOpenProject,
}) => {
  const { authUser, unreadMessagesCount } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Visão Geral', icon: <LayoutDashboard size={18} /> },
    { id: 'projects', label: 'Projetos', icon: <FolderKanban size={18} /> },
    { id: 'experiences', label: 'Trajetória', icon: <Briefcase size={18} /> },
    { id: 'resume', label: 'Currículo (PDF)', icon: <FileText size={18} /> },
    {
      id: 'messages',
      label: 'Mensagens',
      icon: <Mail size={18} />,
      count: unreadMessagesCount,
    },
    { id: 'settings', label: 'Perfil & Rodapé', icon: <UserCog size={18} /> },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 h-16 bg-[#0A0F1A] border-b border-white/[0.08] sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <Logo className="w-7 h-7" />
          <span className="font-display font-bold text-base text-white">Admin Lanc</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Alternar menu administrativo"
          className="p-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0A0F1A] border-b border-white/[0.08] p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </span>
              {item.count !== undefined && item.count > 0 && (
                <span className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/15 text-white">
                  {item.count}
                </span>
              )}
            </button>
          ))}
          <div className="pt-3 mt-3 border-t border-white/[0.08] flex items-center gap-2">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 bg-white/5"
            >
              <ChevronLeft size={16} />
              Voltar ao Site
            </button>
            <button
              type="button"
              onClick={() => void onLogout()}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-red-400 bg-red-500/10"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-white/[0.08] bg-[#0A0F1A] flex-col sticky top-0 h-screen">
        <div className="px-6 h-[72px] flex items-center gap-3 border-b border-white/[0.08]">
          <Logo className="w-7 h-7" />
          <span className="font-display font-bold tracking-tight text-white">
            Admin <span className="text-slate-400 font-medium">Lanc</span>
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </span>
              {item.count !== undefined && item.count > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded ${
                    activeTab === item.id
                      ? 'bg-white/20 text-white'
                      : 'bg-[#3B82F6]/20 text-[#3B82F6]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-1.5">
          {authUser?.email && (
            <p className="px-4 py-1.5 text-xs text-slate-500 truncate" title={authUser.email}>
              {authUser.email}
            </p>
          )}
          <button
            type="button"
            onClick={onExit}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ChevronLeft size={18} />
            Voltar ao Site
          </button>
          <button
            type="button"
            onClick={() => void onLogout()}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-10">
        {activeTab === 'dashboard' && (
          <AdminDashboard
            onNavigateTab={setActiveTab}
            onOpenResume={onOpenResume}
          />
        )}
        {activeTab === 'projects' && <AdminProjects onOpenProject={onOpenProject} />}
        {activeTab === 'experiences' && <AdminExperiences />}
        {activeTab === 'resume' && <AdminResume onOpenResume={onOpenResume} />}
        {activeTab === 'messages' && <AdminMessages />}
        {activeTab === 'settings' && <AdminSettings />}
      </main>
    </div>
  );
};

export default AdminPanel;
