import React from 'react';
import { Github, Linkedin, Mail, FileText, MessageCircle } from 'lucide-react';
import { useApp } from '../AppContext';
import Logo from './Logo';
import { ViewState } from '../App';
import { buildWhatsAppUrl } from '../services/portfolioService';

interface FooterProps {
  onNavigate: (view: ViewState) => void;
  onAdminClick: () => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate, onAdminClick }) => {
  const { profile } = useApp();
  const whatsappUrl = buildWhatsAppUrl(
    profile.whatsapp,
    `Olá ${profile.name.split(' ')[0]}, vim pelo seu portfólio Lanc Studio.`
  );

  return (
    <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08] bg-[#05080F]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 pb-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 group whitespace-nowrap shrink-0"
          >
            <Logo className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-display text-lg tracking-tight flex items-center">
              <span className="font-extrabold text-white">
                <span className="text-[#3B82F6]">L</span>anc
              </span>
              <span className="font-medium text-slate-400 ml-1">Studio</span>
            </span>
          </button>

          {/* Navigation & Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Currículo
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Termos de Uso
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Privacidade
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <button
              type="button"
              onClick={onAdminClick}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Admin
            </button>
          </div>

          {/* Social & Direct Actions */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
              title="Currículo (PDF)"
              aria-label="Abrir currículo em PDF"
            >
              <FileText size={18} />
            </button>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
              title="GitHub"
              aria-label="GitHub"
            >
              <Github size={18} />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
              title="LinkedIn"
              aria-label="LinkedIn"
            >
              <Linkedin size={18} />
            </a>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-white/5 rounded-lg transition-colors"
                title="WhatsApp"
                aria-label="Conversar no WhatsApp"
              >
                <MessageCircle size={18} />
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
              title="E-mail"
              aria-label="Enviar e-mail"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {profile.name} · Lanc Studio</p>
          <p>{profile.email}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
