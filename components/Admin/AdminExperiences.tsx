import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Briefcase,
  GraduationCap,
  Award,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { Experience, ExperienceType } from '../../types';

const TYPE_LABELS: Record<ExperienceType, string> = {
  work: 'Experiência Profissional',
  education: 'Formação Acadêmica',
  certification: 'Certificação',
};

const AdminExperiences: React.FC = () => {
  const { experiences, addExperience, editExperience, deleteExperience } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showEnFields, setShowEnFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    type: 'work' as ExperienceType,
    role: '',
    roleEn: '',
    organization: '',
    location: '',
    period: '',
    periodEn: '',
    description: '',
    descriptionEn: '',
    highlightsText: '',
    highlightsEnText: '',
    current: false,
  });

  const handleOpenModal = (item?: Experience) => {
    setErrorMsg('');
    if (item) {
      setEditingItem(item);
      setFormData({
        type: item.type,
        role: item.role,
        roleEn: item.roleEn || '',
        organization: item.organization,
        location: item.location || '',
        period: item.period,
        periodEn: item.periodEn || '',
        description: item.description,
        descriptionEn: item.descriptionEn || '',
        highlightsText: (item.highlights || []).join('\n'),
        highlightsEnText: (item.highlightsEn || []).join('\n'),
        current: Boolean(item.current),
      });
      setShowEnFields(Boolean(item.roleEn || item.descriptionEn));
    } else {
      setEditingItem(null);
      setFormData({
        type: 'work',
        role: '',
        roleEn: '',
        organization: '',
        location: '',
        period: '',
        periodEn: '',
        description: '',
        descriptionEn: '',
        highlightsText: '',
        highlightsEnText: '',
        current: false,
      });
      setShowEnFields(false);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const highlights = formData.highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const highlightsEn = formData.highlightsEnText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      type: formData.type,
      role: formData.role.trim(),
      roleEn: formData.roleEn.trim(),
      organization: formData.organization.trim(),
      location: formData.location.trim(),
      period: formData.period.trim(),
      periodEn: formData.periodEn.trim(),
      description: formData.description.trim(),
      descriptionEn: formData.descriptionEn.trim(),
      highlights,
      highlightsEn,
      current: formData.current,
    };

    try {
      setIsSaving(true);
      if (editingItem) {
        await editExperience({ ...editingItem, ...payload });
      } else {
        const slugId =
          `${payload.organization}-${payload.role}`
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 48) || `exp-${Date.now()}`;
        const uniqueId = experiences.some((item) => item.id === slugId)
          ? `${slugId}-${Date.now().toString(36)}`
          : slugId;

        await addExperience({
          id: uniqueId,
          ...payload,
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível salvar o item.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      setIsSaving(true);
      await deleteExperience(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível excluir o item.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderTypeIcon = (type: ExperienceType) => {
    if (type === 'education') return <GraduationCap size={15} className="text-[#3B82F6]" />;
    if (type === 'certification') return <Award size={15} className="text-[#3B82F6]" />;
    return <Briefcase size={15} className="text-[#3B82F6]" />;
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-1.5">
            Linha do Tempo · <span className="tabular-nums">{experiences.length}</span>{' '}
            {experiences.length === 1 ? 'registro' : 'registros'}
          </p>
          <h1 className="font-display text-3xl font-bold text-white">
            Experiência & Formação
          </h1>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus size={18} />
          Novo Registro
        </button>
      </div>

      {errorMsg && !isModalOpen && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-[#0D121F] border border-white/[0.08] rounded-2xl divide-y divide-white/[0.06] overflow-hidden">
        {experiences.map((item) => (
          <div
            key={item.id}
            className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                {renderTypeIcon(item.type)}
                <span>{TYPE_LABELS[item.type]}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono text-[#3B82F6]">{item.period}</span>
                {item.current && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-emerald-400 font-medium">Atual</span>
                  </>
                )}
              </div>
              <p className="font-display text-lg font-bold text-white truncate">
                {item.role}
              </p>
              <p className="text-xs text-slate-400">
                {item.organization}
                {item.location ? ` · ${item.location}` : ''}
              </p>
            </div>

            <div className="shrink-0 self-end sm:self-center">
              {confirmDeleteId === item.id ? (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleDelete(item.id)}
                    className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(item)}
                    aria-label={`Editar ${item.role}`}
                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Excluir ${item.role}`}
                    className="p-2 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#04060B]/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0D121F] border border-white/10 rounded-2xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-2xl font-bold text-white">
                {editingItem ? 'Editar Registro' : 'Novo Registro na Trajetória'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Tipo
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value as ExperienceType })
                    }
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  >
                    <option value="work">Experiência Profissional</option>
                    <option value="education">Formação Acadêmica</option>
                    <option value="certification">Certificação</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Período (PT)
                  </label>
                  <input
                    required
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="Ex: 2024 — Atual"
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm font-mono text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Cargo / Título do Curso ou Certificação (PT)
                </label>
                <input
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="Ex: Desenvolvedor Fullstack Sênior"
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Empresa / Instituição
                  </label>
                  <input
                    required
                    value={formData.organization}
                    onChange={(e) =>
                      setFormData({ ...formData, organization: e.target.value })
                    }
                    placeholder="Ex: Lanc Studio"
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Localização (opcional)
                  </label>
                  <input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Ex: Belo Horizonte, MG · Remoto"
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Resumo (PT)
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Contexto do papel, responsabilidade principal ou foco da formação"
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Principais entregas / destaques (PT — 1 item por linha)
                </label>
                <textarea
                  rows={3}
                  value={formData.highlightsText}
                  onChange={(e) =>
                    setFormData({ ...formData, highlightsText: e.target.value })
                  }
                  placeholder={'Arquitetura em React + TypeScript\nOtimização de SEO e performance'}
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                />
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070A12] border border-white/[0.08] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.current}
                  onChange={(e) => setFormData({ ...formData, current: e.target.checked })}
                  className="w-4 h-4 accent-[#3B82F6] rounded"
                />
                <span className="text-sm text-slate-200">
                  Posição ou formação atual
                </span>
              </label>

              {/* Collapsible EN Translation Section */}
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
                  <div className="mt-3 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                          Role / Title (EN)
                        </label>
                        <input
                          value={formData.roleEn}
                          onChange={(e) =>
                            setFormData({ ...formData, roleEn: e.target.value })
                          }
                          placeholder="Ex: Fullstack Developer & Founder"
                          className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                          Period (EN)
                        </label>
                        <input
                          value={formData.periodEn}
                          onChange={(e) =>
                            setFormData({ ...formData, periodEn: e.target.value })
                          }
                          placeholder="Ex: 2024 — Present"
                          className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm font-mono text-white outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Summary (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.descriptionEn}
                        onChange={(e) =>
                          setFormData({ ...formData, descriptionEn: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Highlights (EN — 1 per line)
                      </label>
                      <textarea
                        rows={3}
                        value={formData.highlightsEnText}
                        onChange={(e) =>
                          setFormData({ ...formData, highlightsEnText: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 text-xs text-red-400">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Check size={18} />
                {isSaving
                  ? 'Salvando...'
                  : editingItem
                  ? 'Salvar Alterações'
                  : 'Adicionar à Trajetória'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminExperiences;
