import React, { useState, useMemo } from 'react';
import {
  Mail,
  MailOpen,
  Archive,
  Trash2,
  RefreshCw,
  Reply,
  Inbox,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { ContactMessage, ContactMessageStatus } from '../../types';

type FilterTab = 'all' | ContactMessageStatus;

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const AdminMessages: React.FC = () => {
  const {
    messages,
    unreadMessagesCount,
    isLoadingMessages,
    refreshMessages,
    updateMessageStatus,
    deleteMessage,
  } = useApp();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredMessages = useMemo(() => {
    if (filter === 'all') {
      return messages.filter((m) => m.status !== 'archived');
    }
    return messages.filter((m) => m.status === filter);
  }, [messages, filter]);

  const selectedMessage: ContactMessage | null = useMemo(() => {
    if (!selectedId) return filteredMessages[0] ?? null;
    return (
      filteredMessages.find((m) => m.id === selectedId) ??
      filteredMessages[0] ??
      null
    );
  }, [filteredMessages, selectedId]);

  const handleSelectMessage = async (msg: ContactMessage) => {
    setSelectedId(msg.id);
    setConfirmDeleteId(null);
    if (msg.status === 'unread') {
      try {
        await updateMessageStatus(msg.id, 'read');
      } catch {
        // Ignore silent read update failure
      }
    }
  };

  const handleStatusChange = async (id: string, status: ContactMessageStatus) => {
    setErrorMsg('');
    try {
      setBusyId(id);
      await updateMessageStatus(id, status);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível atualizar a mensagem.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      setBusyId(id);
      await deleteMessage(id);
      setConfirmDeleteId(null);
      if (selectedId === id) setSelectedId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível excluir a mensagem.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'Entrada' },
    { id: 'unread', label: `Não lidas (${unreadMessagesCount})` },
    { id: 'read', label: 'Lidas' },
    { id: 'archived', label: 'Arquivadas' },
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-1.5">
            Caixa de Entrada · <span className="tabular-nums">{unreadMessagesCount}</span> não{' '}
            {unreadMessagesCount === 1 ? 'lida' : 'lidas'}
          </p>
          <h1 className="font-display text-3xl font-bold text-white">Mensagens</h1>
        </div>
        <button
          type="button"
          disabled={isLoadingMessages}
          onClick={() => void refreshMessages()}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0D121F] hover:bg-[#141C2E] border border-white/10 text-slate-200 text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw size={15} className={isLoadingMessages ? 'animate-spin' : ''} />
          Atualizar
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#0D121F] border border-white/[0.08] rounded-xl w-fit overflow-x-auto max-w-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
              setSelectedId(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === tab.id
                ? 'bg-[#3B82F6] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300">
          <AlertCircle size={15} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {filteredMessages.length === 0 ? (
        <div className="rounded-2xl bg-[#0D121F] border border-white/[0.08] py-16 px-6 text-center">
          <Inbox size={26} className="text-slate-600 mx-auto mb-3" />
          <p className="font-display text-lg font-semibold text-white mb-1">
            Nenhuma mensagem nesta visualização
          </p>
          <p className="text-xs text-slate-400">
            Quando visitantes enviarem o formulário de contato no site, as mensagens aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Messages List */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0D121F] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
            {filteredMessages.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              const isUnread = msg.status === 'unread';
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => void handleSelectMessage(msg)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-[#3B82F6]/10 border-l-2 border-l-[#3B82F6]'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-sm truncate ${
                        isUnread ? 'font-bold text-white' : 'font-medium text-slate-200'
                      }`}
                    >
                      {msg.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      {msg.projectType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mb-1.5">{msg.email}</p>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {msg.message}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Message Detail */}
          <div className="lg:col-span-7">
            {selectedMessage && (
              <div className="rounded-2xl bg-[#0D121F] border border-white/[0.08] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
                  <div>
                    <p className="text-xs font-mono text-[#3B82F6] mb-1">
                      {selectedMessage.projectType} · {formatDate(selectedMessage.createdAt)}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-white">
                      {selectedMessage.name}
                    </h2>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>

                  <a
                    href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                      `Re: ${selectedMessage.projectType} — Lanc Studio`
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <Reply size={14} />
                    Responder
                  </a>
                </div>

                <div className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-wrap min-h-[120px]">
                  {selectedMessage.message}
                </div>

                <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === selectedMessage.id}
                      onClick={() =>
                        void handleStatusChange(
                          selectedMessage.id,
                          selectedMessage.status === 'unread' ? 'read' : 'unread'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      {selectedMessage.status === 'unread' ? (
                        <>
                          <MailOpen size={14} />
                          Marcar como lida
                        </>
                      ) : (
                        <>
                          <Mail size={14} />
                          Marcar como não lida
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === selectedMessage.id}
                      onClick={() =>
                        void handleStatusChange(
                          selectedMessage.id,
                          selectedMessage.status === 'archived' ? 'read' : 'archived'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Archive size={14} />
                      {selectedMessage.status === 'archived' ? 'Restaurar' : 'Arquivar'}
                    </button>
                  </div>

                  {confirmDeleteId === selectedMessage.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === selectedMessage.id}
                        onClick={() => void handleDelete(selectedMessage.id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg"
                      >
                        Confirmar exclusão
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-white"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedMessage.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                      Excluir
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
