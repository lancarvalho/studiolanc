import React, { useState, useEffect } from 'react';
import {
  Send,
  Check,
  Copy,
  Mail,
  MessageCircle,
  FileText,
  ArrowUpRight,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../AppContext';
import {
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
} from '../services/portfolioService';
import { UI_COPY } from '../utils/i18n';

interface ContactSectionProps {
  onOpenResume: () => void;
}

const ContactSection: React.FC<ContactSectionProps> = ({ onOpenResume }) => {
  const { profile, resume, language, submitContactMessage } = useApp();
  const copy = UI_COPY[language].contact;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState<string>(copy.projectTypes[0]);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setProjectType(copy.projectTypes[0]);
  }, [language, copy.projectTypes]);

  const whatsappUrl = buildWhatsAppUrl(
    profile.whatsapp,
    copy.whatsappPrefill(profile.name.split(' ')[0])
  );
  const whatsappDisplay = formatWhatsAppDisplay(profile.whatsapp);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (honeypot.trim()) {
      setSentSuccess(true);
      return;
    }

    try {
      setIsSending(true);
      await submitContactMessage({
        name,
        email,
        projectType,
        message,
      });
      setSentSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
      setProjectType(copy.projectTypes[0]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-sm text-slate-400 mb-2">{copy.eyebrow}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4 [text-wrap:balance]">
                {copy.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {/* Direct Email */}
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 mb-0.5">{copy.directEmail}</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm font-medium text-slate-100 hover:text-[#3B82F6] transition-colors truncate block"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedEmail ? (
                    <Check size={13} className="text-emerald-400" />
                  ) : (
                    <Copy size={13} />
                  )}
                  {copiedEmail ? copy.copied : copy.copy}
                </button>
              </div>

              {/* Optional WhatsApp Direct Channel */}
              {whatsappUrl && (
                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 mb-0.5">{copy.whatsapp}</p>
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {whatsappDisplay}
                    </p>
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-500/10 hover:bg-emerald-600 border border-emerald-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle size={13} />
                    {copy.chatNow}
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              )}

              {/* Embedded Resume Link */}
              {resume.showInNav && (
                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 mb-0.5">{copy.resumePdf}</p>
                    <p className="text-xs font-mono text-slate-300 truncate">
                      /{resume.slug}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenResume}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#3B82F6] hover:text-white bg-[#3B82F6]/10 hover:bg-[#3B82F6] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText size={13} />
                    {copy.openPdf}
                  </button>
                </div>
              )}
            </div>

            {profile.location && (
              <p className="text-xs text-slate-500">
                {copy.basedIn} <span className="text-slate-300">{profile.location}</span> ·{' '}
                {copy.remoteNote}
              </p>
            )}
          </div>

          {/* Right Column: Supabase-Backed Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-6 sm:p-8">
              {sentSuccess ? (
                <div className="py-10 text-center max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto mb-5">
                    <Check size={22} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">
                    {copy.successTitle}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-7">
                    {copy.successDesc}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSentSuccess(false)}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors"
                    >
                      {copy.sendAnother}
                    </button>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl transition-colors"
                      >
                        <MessageCircle size={15} />
                        {copy.chatWhatsapp}
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-slate-400 mb-2"
                      >
                        {copy.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={copy.namePlaceholder}
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-slate-400 mb-2"
                      >
                        {copy.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={180}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={copy.emailPlaceholder}
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      {copy.subjectLabel}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {copy.projectTypes.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors text-center whitespace-nowrap ${
                            projectType === type
                              ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                              : 'bg-[#070A12] border-white/[0.08] text-slate-400 hover:text-white hover:border-white/20'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-400 mb-2"
                    >
                      {copy.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      minLength={10}
                      maxLength={3000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={copy.messagePlaceholder}
                      className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition-colors resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300">
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      <Mail size={14} />
                      {copy.openMailApp}
                    </a>

                    <button
                      type="submit"
                      disabled={isSending}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send size={15} />
                      {isSending ? copy.sending : copy.submit}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
