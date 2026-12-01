import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface PrivacyProps {
  onBack?: () => void;
}

const Privacy: React.FC<PrivacyProps> = ({ onBack }) => {
  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Voltar ao Portfólio
          </button>
        )}

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
          Privacidade
        </h1>
        <p className="text-sm text-slate-400 mb-12 pb-6 border-b border-white/[0.08]">
          Lanc Studio · Última atualização em 2026
        </p>

        <div className="space-y-10 text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              1. Coleta de Informações
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              A sua privacidade é respeitada integralmente no Lanc Studio. Este portfólio não coleta dados pessoais sensíveis de visitantes e não utiliza rastreadores publicitários de terceiros.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              2. Autenticação e Armazenamento
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              Os dados públicos do portfólio e o currículo em PDF são armazenados em nuvem via Supabase, com autenticação administrativa protegida por sessão segura exclusivamente para o proprietário do site.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              3. Links Externos
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              O portfólio contém links para repositórios no GitHub, demonstrações hospedadas na Vercel e perfis profissionais. Não temos controle sobre o conteúdo e políticas de privacidade desses serviços externos.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
