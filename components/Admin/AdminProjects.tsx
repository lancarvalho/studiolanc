import React, { useState, useRef } from 'react';
import { useApp } from '../../AppContext';
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  Star,
  AlertCircle,
  Upload,
  RefreshCw,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Project } from '../../types';
import {
  buildAutoThumbnailUrl,
  uploadProjectCoverToSupabaseStorage,
} from '../../services/portfolioService';

interface AdminProjectsProps {
  onOpenProject?: (projectId: string) => void;
}

const AdminProjects: React.FC<AdminProjectsProps> = ({ onOpenProject }) => {
  const { projects, addProject, deleteProject, editProject } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showEnFields, setShowEnFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    descriptionEn: '',
    category: 'Plataformas',
    categoryEn: '',
    stackText: 'React, TypeScript, Node.js',
    year: String(new Date().getFullYear()),
    githubUrl: '',
    deployUrl: '',
    thumbnailUrl: '',
    featured: false,
    role: '',
    roleEn: '',
    challenge: '',
    challengeEn: '',
    solution: '',
    solutionEn: '',
    architecture: '',
    architectureEn: '',
    results: '',
    resultsEn: '',
  });

  const handleOpenModal = (project?: Project) => {
    setErrorMsg('');
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name,
        description: project.description,
        descriptionEn: project.descriptionEn || '',
        category: project.category || 'Plataformas',
        categoryEn: project.categoryEn || '',
        stackText: (project.stack || []).join(', '),
        year: project.year || String(new Date().getFullYear()),
        githubUrl: project.githubUrl,
        deployUrl: project.deployUrl,
        thumbnailUrl: project.thumbnailUrl || '',
        featured: Boolean(project.featured),
        role: project.role || '',
        roleEn: project.roleEn || '',
        challenge: project.challenge || '',
        challengeEn: project.challengeEn || '',
        solution: project.solution || '',
        solutionEn: project.solutionEn || '',
        architecture: project.architecture || '',
        architectureEn: project.architectureEn || '',
        results: project.results || '',
        resultsEn: project.resultsEn || '',
      });
      setShowEnFields(false);
    } else {
      setEditingProject(null);
      setFormData({
        name: '',
        description: '',
        descriptionEn: '',
        category: 'Plataformas',
        categoryEn: '',
        stackText: 'React, TypeScript',
        year: String(new Date().getFullYear()),
        githubUrl: '',
        deployUrl: '',
        thumbnailUrl: '',
        featured: false,
        role: '',
        roleEn: '',
        challenge: '',
        challengeEn: '',
        solution: '',
        solutionEn: '',
        architecture: '',
        architectureEn: '',
        results: '',
        resultsEn: '',
      });
      setShowEnFields(false);
    }
    setIsModalOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    try {
      setIsUploadingCover(true);
      const uploadedUrl = await uploadProjectCoverToSupabaseStorage(file);
      setFormData((prev) => ({ ...prev, thumbnailUrl: uploadedUrl }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível enviar a imagem de capa.'
      );
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const deployUrl = formData.deployUrl.trim();
    const thumbnail = formData.thumbnailUrl.trim();
    const stack = formData.stackText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      descriptionEn: formData.descriptionEn.trim(),
      category: formData.category.trim() || 'Plataformas',
      categoryEn: formData.categoryEn.trim(),
      stack,
      year: formData.year.trim() || String(new Date().getFullYear()),
      githubUrl: formData.githubUrl.trim(),
      deployUrl,
      featured: formData.featured,
      thumbnailUrl: thumbnail,
      role: formData.role.trim(),
      roleEn: formData.roleEn.trim(),
      challenge: formData.challenge.trim(),
      challengeEn: formData.challengeEn.trim(),
      solution: formData.solution.trim(),
      solutionEn: formData.solutionEn.trim(),
      architecture: formData.architecture.trim(),
      architectureEn: formData.architectureEn.trim(),
      results: formData.results.trim(),
      resultsEn: formData.resultsEn.trim(),
    };

    try {
      setIsSaving(true);
      if (editingProject) {
        await editProject({ ...editingProject, ...payload });
      } else {
        const slugId =
          payload.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `proj-${Date.now()}`;
        const uniqueId = projects.some((p) => p.id === slugId)
          ? `${slugId}-${Date.now().toString(36)}`
          : slugId;

        await addProject({
          id: uniqueId,
          ...payload,
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível salvar o projeto.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      setIsSaving(true);
      await deleteProject(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível excluir o projeto.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-1.5">
            Catálogo · <span className="tabular-nums">{projects.length}</span> projetos
          </p>
          <h1 className="font-display text-3xl font-bold text-white">Projetos & Estudos de Caso</h1>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus size={18} />
          Novo Projeto
        </button>
      </div>

      {errorMsg && !isModalOpen && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-[#0D121F] border border-white/[0.08] rounded-2xl overflow-x-auto">
        <table className="w-full text-left min-w-[640px]">
          <thead className="bg-[#0A0F1A] border-b border-white/[0.08]">
            <tr>
              <th className="px-6 py-3.5 text-xs font-medium text-slate-400">Capa</th>
              <th className="px-6 py-3.5 text-xs font-medium text-slate-400">Projeto & Rota</th>
              <th className="px-6 py-3.5 text-xs font-medium text-slate-400">Categoria · Ano</th>
              <th className="px-6 py-3.5 text-xs font-medium text-slate-400 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="w-20 aspect-[16/10] rounded-lg overflow-hidden bg-[#12192B] border border-white/[0.08] flex items-center justify-center">
                    {project.thumbnailUrl ? (
                      <img
                        src={project.thumbnailUrl}
                        alt={project.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Globe size={16} className="text-[#3B82F6]/70" />
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white text-sm">{project.name}</p>
                    {project.featured && (
                      <Star size={13} className="text-[#3B82F6] fill-[#3B82F6]" />
                    )}
                  </div>
                  <p className="text-xs font-mono text-[#3B82F6]/85 mt-0.5">
                    /projetos/{project.id}
                  </p>
                </td>
                <td className="px-6 py-4 text-xs text-slate-400">
                  <span>{project.category || 'Plataformas'}</span>
                  <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                  <span className="tabular-nums">{project.year || '2025'}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  {confirmDeleteId === project.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleDelete(project.id)}
                        className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-white"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1">
                      {onOpenProject && (
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.id)}
                          aria-label={`Abrir estudo de caso ${project.name}`}
                          title={`Abrir /projetos/${project.id}`}
                          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-[#3B82F6] transition-colors"
                        >
                          <ExternalLink size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenModal(project)}
                        aria-label={`Editar ${project.name}`}
                        className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        aria-label={`Remover ${project.name}`}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {editingProject ? 'Editar Projeto' : 'Novo Projeto'}
                </h2>
                {editingProject && (
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    /projetos/{editingProject.id}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Nome do Projeto
                </label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  placeholder="Ex: Avooz"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Descrição Curta (PT)
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                  placeholder="Resumo claro do propósito e impacto do projeto"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Categoria (PT)
                  </label>
                  <input
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                    placeholder="Ex: Plataformas"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Ano
                  </label>
                  <input
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm font-mono text-white outline-none transition-colors"
                    placeholder="2025"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Seu Papel (PT)
                  </label>
                  <input
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                    placeholder="Ex: Fullstack & Arquitetura"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Tecnologias (separadas por vírgula)
                </label>
                <input
                  value={formData.stackText}
                  onChange={(e) => setFormData({ ...formData, stackText: e.target.value })}
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm font-mono text-white outline-none transition-colors"
                  placeholder="React, TypeScript, Node.js"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    GitHub URL
                  </label>
                  <input
                    required
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Deploy URL
                  </label>
                  <input
                    required
                    value={formData.deployUrl}
                    onChange={(e) => setFormData({ ...formData, deployUrl: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                    placeholder="https://meu-app.vercel.app"
                  />
                </div>
              </div>

              {/* Cover / Thumbnail Management */}
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-slate-400">
                    Imagem de Capa (opcional — vazio usa capa visual limpa)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleCoverUpload(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#3B82F6] hover:bg-[#3B82F6]/10 rounded-lg transition-colors"
                    >
                      <Upload size={13} />
                      {isUploadingCover ? 'Enviando...' : 'Enviar imagem'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          thumbnailUrl: buildAutoThumbnailUrl(prev.deployUrl),
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <RefreshCw size={13} />
                      Captura auto
                    </button>
                    {formData.thumbnailUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            thumbnailUrl: '',
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                      >
                        Limpar
                      </button>
                    )}
                  </div>
                </div>
                <input
                  value={formData.thumbnailUrl}
                  onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                  className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-xs font-mono text-white outline-none transition-colors"
                  placeholder="https://... ou deixe vazio para capa minimalista do estúdio"
                />
              </div>

              {/* Case Study Fields (PT) */}
              <div className="pt-4 border-t border-white/[0.08] space-y-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Estudo de Caso (PT)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Exibido na página dedicada do projeto (/projetos/nome-do-projeto).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    01. O Desafio
                  </label>
                  <textarea
                    rows={2}
                    value={formData.challenge}
                    onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    02. Decisões Técnicas & Solução
                  </label>
                  <textarea
                    rows={2}
                    value={formData.solution}
                    onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    03. Arquitetura & Stack
                  </label>
                  <textarea
                    rows={2}
                    value={formData.architecture}
                    onChange={(e) => setFormData({ ...formData, architecture: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    04. Resultados & Impacto
                  </label>
                  <textarea
                    rows={2}
                    value={formData.results}
                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                    className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Collapsible English (EN) Translations */}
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
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Short Description (EN)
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                          Category (EN)
                        </label>
                        <input
                          value={formData.categoryEn}
                          onChange={(e) =>
                            setFormData({ ...formData, categoryEn: e.target.value })
                          }
                          placeholder="Ex: Civic & Data"
                          className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                          Role (EN)
                        </label>
                        <input
                          value={formData.roleEn}
                          onChange={(e) =>
                            setFormData({ ...formData, roleEn: e.target.value })
                          }
                          placeholder="Ex: Fullstack Architecture"
                          className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        01. The Challenge (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.challengeEn}
                        onChange={(e) =>
                          setFormData({ ...formData, challengeEn: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        02. Solution & Decisions (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.solutionEn}
                        onChange={(e) =>
                          setFormData({ ...formData, solutionEn: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        03. Architecture (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.architectureEn}
                        onChange={(e) =>
                          setFormData({ ...formData, architectureEn: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        04. Results & Impact (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.resultsEn}
                        onChange={(e) =>
                          setFormData({ ...formData, resultsEn: e.target.value })
                        }
                        className="w-full bg-[#070A12] border border-white/10 focus:border-[#3B82F6] rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070A12] border border-white/[0.08] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#3B82F6] rounded"
                />
                <span className="text-sm text-slate-200">
                  Destacar este projeto no painel principal do Hero
                </span>
              </label>

              {errorMsg && (
                <div className="flex items-center gap-2 text-xs text-red-400">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving || isUploadingCover}
                className="w-full py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Check size={18} />
                {isSaving
                  ? 'Salvando...'
                  : editingProject
                  ? 'Salvar Alterações'
                  : 'Criar Projeto'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProjects;
