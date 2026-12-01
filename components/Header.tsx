import React, { useState } from 'react';
import { FileText, Menu, X, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../AppContext';
import { ViewState } from '../App';

interface HeaderProps {
  activeView: ViewState;
  onAdminClick: () => void;
  onHomeClick: () => void;
  onResumeClick: () => void;
}

const Header: React.FC<HeaderProps> = ({
  activeView,
  onAdminClick,
  onHomeClick,
  onResumeClick,
}) => {
  const { resume } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (activeView !== 'landing') {
      onHomeClick();
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (activeView === 'resume') {
      onHomeClick();
    } else {
      onResumeClick();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#070A12]/85 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onHomeClick();
          }}
          className="flex items-center gap-3 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg py-1"
        >
          <Logo className="w-7 h-7 transition-transform duration-200 group-hover:scale-105 shrink-0" />
          <span className="font-display text-xl tracking-tight flex items-center whitespace-nowrap">
            <span className="font-extrabold text-white">
              <span className="text-[#3B82F6]">L</span>anc
            </span>
            <span className="font-medium text-slate-400 ml-1">Studio</span>
          </span>
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, 'home')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeView === 'landing'
                ? 'border-transparent hover:border-[#3B82F6]/60'
                : 'border-transparent'
            }`}
          >
            Início
          </a>
          <a
            href="#projects"
            onClick={(e) => scrollToSection(e, 'projects')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            Projetos
          </a>
          <a
            href="#capabilities"
            onClick={(e) => scrollToSection(e, 'capabilities')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            Especialidades
          </a>
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, 'contact')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            Contato
          </a>
          <button
            type="button"
            onClick={onAdminClick}
            className="text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-white/30"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Single Primary Action (+ Mobile Menu Toggle on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          {resume.showInNav || activeView === 'resume' ? (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
            >
              {activeView === 'resume' ? (
                <>
                  <ArrowLeft size={15} />
                  Portfólio
                </>
              ) : (
                <>
                  <FileText size={15} />
                  Currículo
                </>
              )}
            </button>
          ) : (
            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Contato
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden p-2.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0A0F1A] px-4 py-4 space-y-1">
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, 'home')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            Início
          </a>
          <a
            href="#projects"
            onClick={(e) => scrollToSection(e, 'projects')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            Projetos
          </a>
          <a
            href="#capabilities"
            onClick={(e) => scrollToSection(e, 'capabilities')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            Especialidades
          </a>
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, 'contact')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            Contato
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onAdminClick();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
          >
            Painel Admin
          </button>
          <div className="pt-2 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors"
            >
              <FileText size={16} />
              {activeView === 'resume' ? 'Voltar ao Portfólio' : 'Abrir Currículo (PDF)'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
