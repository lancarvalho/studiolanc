import React, { useState, useEffect } from 'react';
import { useApp } from '../../AppContext';
import { Save, Check, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { buildWhatsAppUrl } from '../../services/portfolioService';

const AdminSettings: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const [formData, setFormData] = useState(profile);
  const [showEnFields, setShowEnFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const previewWhatsappUrl = buildWhatsAppUrl(formData.whatsapp);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setIsSaving(true);
      await updateProfile(formData);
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
        <p className="text-xs font-mono text-slate-400 mb-1.5">Identidade Pública</p>
        <h1 className="font-display text-3xl font-bold text-white">Configurações de Perfil</h1>
        <p className="text-sm text-slate-400 mt-1">
          Atualize as informações exibidas no cabeçalho, hero, seção de contato, rodapé e PDFs automáticos (PT e EN).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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

        <section className="bg-[#0D121F] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Links e Canais Diretos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                GitHub URL
              </label>
              <input
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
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
