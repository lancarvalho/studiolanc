import React from 'react';
import { Github, Linkedin, Mail, FileText, MessageCircle } from 'lucide-react';
import { useApp } from '../AppContext';
import Logo from './Logo';
import { ViewState } from '../App';
import { buildWhatsAppUrl } from '../services/portfolioService';
import { UI_COPY, getLocalizedProfile } from '../utils/i18n';
import {
  detectSocialPlatform,
  SocialPlatformIcon,
  DetectedSocialLink,
} from '../utils/socialLinks';

interface FooterProps {
  onNavigate: (view: ViewState) => void;
  onAdminClick: () => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate, onAdminClick }) => {
  const { profile: rawProfile, resume, language } = useApp();
  const profile = getLocalizedProfile(rawProfile, language);
  const copy = UI_COPY[language].footer;
  const whatsappUrl = buildWhatsAppUrl(
    profile.whatsapp,
    copy.whatsappPrefill(profile.name.split(' ')[0])
  );

  const extraLinks = (profile.extraSocialLinks || [])
    .map((url) => detectSocialPlatform(url))
    .filter((item): item is DetectedSocialLink => item !== null);

  const showLegalLinks = profile.footerShowLegal !== false;

  const navLinks: { id: string; label: string; onClick: () => void }[] = [
    ...(resume.showInNav
      ? [{ id: 'resume', label: copy.resume, onClick: () => onNavigate('resume') }]
      : []),
    ...(showLegalLinks
      ? [
          { id: 'terms', label: copy.terms, onClick: () => onNavigate('terms') },
          { id: 'privacy', label: copy.privacy, onClick: () => onNavigate('privacy') },
        ]
      : []),
    { id: 'admin', label: copy.admin, onClick: onAdminClick },
  ];

  const copyrightText =
    profile.footerCopyright?.trim() ||
    `© ${new Date().getFullYear()} ${profile.name} · Lanc Studio`;
  const rightNote = profile.footerNote || profile.email;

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
            {navLinks.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-700">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={item.onClick}
                  className="hover:text-white transition-colors whitespace-nowrap"
                >
                  {item.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* Social & Direct Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {resume.showInNav && (
              <button
                type="button"
                onClick={() => onNavigate('resume')}
                className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
                title={copy.resume}
                aria-label={copy.resume}
              >
                <FileText size={18} />
              </button>
            )}
            {profile.githubUrl.trim() && (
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
            )}
            {profile.linkedinUrl.trim() && (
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
            )}
            {extraLinks.map((social, idx) => (
              <a
                key={`${social.id}-${idx}`}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`p-2 text-slate-400 ${social.hoverClass} hover:bg-white/5 rounded-lg transition-colors`}
                title={social.label}
                aria-label={social.label}
              >
                <SocialPlatformIcon platform={social.id} size={18} />
              </a>
            ))}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-white/5 rounded-lg transition-colors"
                title="WhatsApp"
                aria-label="WhatsApp"
              >
                <MessageCircle size={18} />
              </a>
            )}
            {profile.email.trim() && (
              <a
                href={`mailto:${profile.email}`}
                className="p-2 text-slate-400 hover:text-[#3B82F6] hover:bg-white/5 rounded-lg transition-colors"
                title="E-mail"
                aria-label="E-mail"
              >
                <Mail size={18} />
              </a>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>{copyrightText}</p>
          <p>{rightNote}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
