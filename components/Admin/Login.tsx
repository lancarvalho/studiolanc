import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldAlert, Mail, ArrowLeft, Info } from 'lucide-react';
import Logo from '../Logo';
import { useApp } from '../../AppContext';

interface LoginProps {
  onSuccess: () => void;
  onBack: () => void;
}

const Login: React.FC<LoginProps> = ({ onSuccess, onBack }) => {
  const { signIn, isCloudEnabled } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        setErrorMsg(error);
      } else {
        onSuccess();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070A12] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 subtle-grid opacity-50" />

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-5">
            <Logo className="w-12 h-12" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Acesso Administrativo
          </h1>
          <p className="text-sm text-slate-400">Lanc Studio · Autenticação Supabase</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#0D121F] border border-white/[0.09] rounded-2xl p-8 space-y-6"
        >
          {!isCloudEnabled && (
            <div className="p-4 rounded-xl bg-[#070A12] border border-white/10 text-xs text-slate-300 leading-relaxed flex gap-3">
              <Info size={16} className="text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white mb-1">
                  Conecte seu projeto Supabase
                </p>
                <p className="text-slate-400">
                  Defina <span className="font-mono text-slate-200">VITE_SUPABASE_URL</span> e{' '}
                  <span className="font-mono text-slate-200">VITE_SUPABASE_ANON_KEY</span> nas
                  variáveis de ambiente (Vercel ou <span className="font-mono">.env</span>) e
                  execute o script <span className="font-mono text-slate-200">supabase/schema.sql</span>.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                E-mail
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full bg-[#070A12] border ${
                    errorMsg ? 'border-red-500/80' : 'border-white/10'
                  } rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:border-[#3B82F6] transition-colors`}
                  placeholder="seu@email.com"
                />
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  size={17}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-[#070A12] border ${
                    errorMsg ? 'border-red-500/80' : 'border-white/10'
                  } rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:border-[#3B82F6] transition-colors`}
                  placeholder="••••••••"
                />
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  size={17}
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="text-red-400 text-xs flex items-start gap-2">
              <ShieldAlert size={15} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !isCloudEnabled}
            className="w-full py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? 'Autenticando...' : 'Entrar no Painel'}
            {!isSubmitting && (
              <ArrowRight
                size={16}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 text-slate-400 hover:text-white transition-colors text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft size={14} />
            Voltar para o Portfólio
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
