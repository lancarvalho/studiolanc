import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldAlert, Mail, ArrowLeft } from 'lucide-react';
import Logo from '../Logo';

interface LoginProps {
  onLogin: (success: boolean) => void;
  onBack: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'luizaugustobhz@gmail.com' && password === 'LStudio2@25/*') {
      onLogin(true);
    } else {
      setError(true);
      setTimeout(() => setError(false), 3000);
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
          <p className="text-sm text-slate-400">Lanc Studio · Painel de Controle</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#0D121F] border border-white/[0.09] rounded-2xl p-8 space-y-6"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                E-mail
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full bg-[#070A12] border ${
                    error ? 'border-red-500' : 'border-white/10'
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-[#070A12] border ${
                    error ? 'border-red-500' : 'border-white/10'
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

          {error && (
            <p className="text-red-400 text-xs flex items-center gap-2">
              <ShieldAlert size={14} className="shrink-0" />
              E-mail ou senha incorretos. Verifique suas credenciais.
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 group"
          >
            Entrar no Painel
            <ArrowRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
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
