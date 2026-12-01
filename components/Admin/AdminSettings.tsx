import React, { useState, useEffect } from 'react';
import { useApp } from '../../AppContext';
import {
  Save,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Globe,
  Github,
  Linkedin,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../services/portfolioService';
import {
  detectSocialPlatform,
  SocialPlatformIcon,
  DetectedSocialLink,
} from '../../utils/socialLinks';

function normalizeExtraSlots(links?: string[]): [string, string, string] {
  return [links?.[0] || '', links?.[1] || '', links?.[2] || ''];
}

const AdminSettings: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const [formData, setFormData] = useState({
    ...profile,
    extraSocialLinks: normalizeExtraSlots(profile.extraSocialLinks),
    footerShowLegal: profile.footerShowLegal ?? true,
  });
  const [showEnFields, setShowEnFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setFormData({
      ...profile,
      extraSocialLinks: normalizeExtraSlots(profile.extraSocialLinks),
      footerShowLegal: profile.footerShowLegal ?? true,
    });
  }, [profile]);

  const previewWhatsappUrl = buildWhatsAppUrl(formData.whatsapp);
  const extraSlots = normalizeExtraSlots(formData.extraSocialLinks);
  const detectedExtras = extraSlots.map((url) => detectSocialPlatform(url));
  const validDetectedExtras = detectedExtras.filter(
    (item): item is DetectedSocialLink => item !== null
  );

  const handleExtraSocialChange = (index: 0 | 1 | 2, value: string) => {
    const next: [string, string, string] = [...extraSlots] as [string, string, string];
    next[index] = value;
    setFormData({ ...formData, extraSocialLinks: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setIsSaving(true);
      const normalizedExtras = extraSlots.map((url) => {
        const trimmed = url.trim();
        if (!trimmed) return '';
        return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      });
      await updateProfile({
        ...formData,
        extraSocialLinks: normalizedExtras,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2600);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível salvar o perfil.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="pb-6 border-b border-white/[0.08]">
        <p className="text-xs font-mono text-slate-400 mb-1.5">
          Identidade, Redes & Rodapé
        </p>
        <h1 className="font-display text-3xl font-bold text-white">
          Perfil & Rodapé
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Atualize sua apresentação, redes sociais (com detecção automática de ícones) e configurações do rodapé exibidas em todo o site.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identity */}
        <section className="bg-[#0D121F] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Identidade</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Nome Público
              </label>
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                E-mail de Contato
              </label>
              <input
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Localização
              </label>
              <input
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Belo Horizonte, Brasil"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
          </div>
        </section>

        {/* Hero Copy */}
        <section className="bg-[#0D121F] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Conteúdo do Hero (PT)</h2>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Título Principal
            </label>
            <input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Subtítulo (Cargo / Especialidade)
            </label>
            <input
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Bio / Resumo Profissional
            </label>
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors resize-none"
            />
          </div>

          <div className="pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => setShowEnFields((prev) => !prev)}
              className="w-full flex items-center justify-between text-left py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <span>Tradução em Inglês (EN — opcional)</span>
              {showEnFields ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showEnFields && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Headline (EN)
                  </label>
                  <input
                    value={formData.titleEn || ''}
                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                    placeholder="Building the Future of Digital Innovation"
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Subtitle / Role (EN)
                  </label>
                  <input
                    value={formData.subtitleEn || ''}
                    onChange={(e) => setFormData({ ...formData, subtitleEn: e.target.value })}
                    placeholder="Fullstack Developer & Product Innovation"
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Bio (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.bioEn || ''}
                    onChange={(e) => setFormData({ ...formData, bioEn: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Social Links + 3 Auto-Detected Extra Networks */}
        <section className="bg-[#0D121F] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Redes Sociais & Canais Diretos
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Links exibidos no rodapé e na seção de contato. Nos 3 campos extras, basta colar a URL que a plataforma e o ícone são identificados automaticamente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                GitHub URL
              </label>
              <input
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                placeholder="https://github.com/lancarvalho"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                LinkedIn URL
              </label>
              <input
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                placeholder="https://www.linkedin.com/in/luizancarvalho/"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              WhatsApp (opcional — exibe botão direto na seção de contato e rodapé)
            </label>
            <input
              value={formData.whatsapp || ''}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              placeholder="Ex: (31) 99999-9999 ou 5531999999999"
              className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm font-mono text-white outline-none transition-colors"
            />
            {previewWhatsappUrl && (
              <p className="text-xs font-mono text-emerald-400/90 mt-2">
                Link ativo: {previewWhatsappUrl}
              </p>
            )}
          </div>

          {/* 3 Auto-Detected Extra Social Slots */}
          <div className="pt-4 border-t border-white/[0.08] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-mono text-slate-300">
                Outras Redes (até 3 — ícone e plataforma automáticos)
              </p>
              <p className="text-[11px] text-slate-500">
                Instagram, X, YouTube, TikTok, Behance, Dribbble, Figma, Telegram, Discord, etc.
              </p>
            </div>

            <div className="space-y-3.5">
              {([0, 1, 2] as const).map((idx) => {
                const value = extraSlots[idx];
                const detected = detectedExtras[idx];
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-400">
                        Rede Extra {idx + 1}
                      </label>
                      {detected ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6]">
                          <SocialPlatformIcon platform={detected.id} size={13} />
                          {detected.label}
                        </span>
                      ) : value.trim() ? (
                        <span className="text-[11px] text-amber-400">
                          Informe uma URL completa (ex: https://instagram.com/usuario)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Opcional</span>
                      )}
                    </div>
                    <div className="flex items-center bg-[#070A12] border border-white/10 focus-within:border-[#3B82F6] rounded-xl overflow-hidden transition-colors">
                      <div className="pl-3.5 pr-2 text-slate-400 shrink-0">
                        {detected ? (
                          <SocialPlatformIcon
                            platform={detected.id}
                            size={16}
                            className="text-[#3B82F6]"
                          />
                        ) : (
                          <Globe size={16} className="text-slate-600" />
                        )}
                      </div>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => handleExtraSocialChange(idx, e.target.value)}
                        placeholder={
                          idx === 0
                            ? 'https://instagram.com/seu-perfil'
                            : idx === 1
                            ? 'https://x.com/seu-perfil'
                            : 'https://youtube.com/@seu-canal'
                        }
                        className="w-full bg-transparent pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Footer Section Controls */}
        <section className="bg-[#0D121F] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Rodapé do Site
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Personalize textos e links exibidos na barra inferior do portfólio. Campos vazios usam o padrão automático.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Texto de Copyright (opcional)
              </label>
              <input
                value={formData.footerCopyright || ''}
                onChange={(e) =>
                  setFormData({ ...formData, footerCopyright: e.target.value })
                }
                placeholder={`© ${new Date().getFullYear()} ${formData.name || 'Luiz Carvalho'} · Lanc Studio`}
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Nota / Texto à direita (PT — opcional)
              </label>
              <input
                value={formData.footerNote || ''}
                onChange={(e) =>
                  setFormData({ ...formData, footerNote: e.target.value })
                }
                placeholder={formData.email || 'luizaugustobhz@gmail.com'}
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Nota / Texto à direita em Inglês (EN — opcional)
              </label>
              <input
                value={formData.footerNoteEn || ''}
                onChange={(e) =>
                  setFormData({ ...formData, footerNoteEn: e.target.value })
                }
                placeholder="Ex: Crafted in Belo Horizonte, Brazil"
                className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition-colors"
              />
            </div>

            <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#070A12] border border-white/[0.08]">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200">Links legais no rodapé</p>
                <p className="text-xs text-slate-500">Termos de Uso e Privacidade</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formData.footerShowLegal !== false}
                onClick={() =>
                  setFormData({
                    ...formData,
                    footerShowLegal: !(formData.footerShowLegal !== false),
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  formData.footerShowLegal !== false ? 'bg-[#3B82F6]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    formData.footerShowLegal !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Live Footer Icons Preview */}
          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Prévia dos ícones ativos no rodapé:
            </span>
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              {formData.githubUrl.trim() && (
                <span className="p-2 rounded-lg bg-[#070A12] border border-white/[0.08]" title="GitHub">
                  <Github size={15} />
                </span>
              )}
              {formData.linkedinUrl.trim() && (
                <span className="p-2 rounded-lg bg-[#070A12] border border-white/[0.08]" title="LinkedIn">
                  <Linkedin size={15} />
                </span>
              )}
              {validDetectedExtras.map((social, idx) => (
                <span
                  key={`${social.id}-${idx}`}
                  className="p-2 rounded-lg bg-[#070A12] border border-[#3B82F6]/30 text-[#3B82F6]"
                  title={social.label}
                >
                  <SocialPlatformIcon platform={social.id} size={15} />
                </span>
              ))}
              {previewWhatsappUrl && (
                <span className="p-2 rounded-lg bg-[#070A12] border border-white/[0.08] text-emerald-400" title="WhatsApp">
                  <MessageCircle size={15} />
                </span>
              )}
              {formData.email.trim() && (
                <span className="p-2 rounded-lg bg-[#070A12] border border-white/[0.08]" title="E-mail">
                  <Mail size={15} />
                </span>
              )}
            </div>
          </div>
        </section>

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-red-400">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-4">
          {isSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <Check size={14} />
              Salvo no Supabase
            </span>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Save size={16} />
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
