import React, { useState } from 'react';
import { FileText, Menu, X, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../AppContext';
import { ViewState } from '../App';
import { UI_COPY } from '../utils/i18n';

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
  const { resume, language, setLanguage } = useApp();
  const copy = UI_COPY[language].nav;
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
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
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, 'home')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            {copy.home}
          </a>
          <a
            href="#projects"
            onClick={(e) => scrollToSection(e, 'projects')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            {copy.projects}
          </a>
          <a
            href="#experience"
            onClick={(e) => scrollToSection(e, 'experience')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            {copy.experience}
          </a>
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, 'contact')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#3B82F6]/60"
          >
            {copy.contact}
          </a>
          <button
            type="button"
            onClick={onAdminClick}
            className="text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-white/30"
          >
            {copy.admin}
          </button>
        </nav>

        {/* Zone 3: Language Switcher + Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#0D121F] border border-white/[0.08] text-xs font-mono"
          >
            <button
              type="button"
              onClick={() => setLanguage('pt')}
              aria-pressed={language === 'pt'}
              className={`px-2 py-1 rounded-md transition-colors ${
                language === 'pt'
                  ? 'bg-white/10 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2 py-1 rounded-md transition-colors ${
                language === 'en'
                  ? 'bg-white/10 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {resume.showInNav || activeView === 'resume' ? (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
            >
              {activeView === 'resume' ? (
                <>
                  <ArrowLeft size={15} />
                  {copy.portfolio}
                </>
              ) : (
                <>
                  <FileText size={15} />
                  {copy.resume}
                </>
              )}
            </button>
          ) : (
            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {copy.contact}
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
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
            {copy.home}
          </a>
          <a
            href="#projects"
            onClick={(e) => scrollToSection(e, 'projects')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            {copy.projects}
          </a>
          <a
            href="#capabilities"
            onClick={(e) => scrollToSection(e, 'capabilities')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            {copy.capabilities}
          </a>
          <a
            href="#experience"
            onClick={(e) => scrollToSection(e, 'experience')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            {copy.experience}
          </a>
          <a
            href="#contact"
            onClick={(e) => scrollToSection(e, 'contact')}
            className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 rounded-lg"
          >
            {copy.contact}
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onAdminClick();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
          >
            {copy.adminPanel}
          </button>
          {(resume.showInNav || activeView === 'resume') && (
            <div className="pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors"
              >
                <FileText size={16} />
                {activeView === 'resume' ? copy.backToPortfolio : copy.openResumePdf}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
