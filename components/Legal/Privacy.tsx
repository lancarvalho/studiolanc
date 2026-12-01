import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../AppContext';

interface PrivacyProps {
  onBack?: () => void;
}

const Privacy: React.FC<PrivacyProps> = ({ onBack }) => {
  const { language } = useApp();
  const isEn = language === 'en';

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
            {isEn ? 'Back to Portfolio' : 'Voltar ao Portfólio'}
          </button>
        )}

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
          {isEn ? 'Privacy Policy' : 'Privacidade'}
        </h1>
        <p className="text-sm text-slate-400 mb-12 pb-6 border-b border-white/[0.08]">
          {isEn
            ? 'Lanc Studio · Last updated in 2026'
            : 'Lanc Studio · Última atualização em 2026'}
        </p>

        <div className="space-y-10 text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '1. Information Collection' : '1. Coleta de Informações'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'Your privacy is respected on Lanc Studio. We do not use third-party advertising trackers. Information submitted through the contact form (name, email, and message) is used exclusively to respond to your inquiry.'
                : 'A sua privacidade é respeitada integralmente no Lanc Studio. Este portfólio não utiliza rastreadores publicitários de terceiros. Os dados enviados voluntariamente pelo formulário de contato (nome, e-mail e mensagem) são usados exclusivamente para responder ao seu contato.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '2. Storage & Security' : '2. Autenticação e Armazenamento'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'Portfolio content, contact messages, and PDF resume assets are securely stored via Supabase with strict Row Level Security (RLS), restricting administrative access exclusively to the site owner.'
                : 'Os dados do portfólio, mensagens de contato e o currículo em PDF são armazenados com segurança via Supabase com Row Level Security (RLS), restringindo o acesso administrativo exclusivamente ao proprietário do site.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '3. External Links' : '3. Links Externos'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'This portfolio links to GitHub repositories, live demos on Vercel, WhatsApp, and professional networks. We are not responsible for the content or privacy practices of external services.'
                : 'O portfólio contém links para repositórios no GitHub, demonstrações hospedadas na Vercel, WhatsApp e perfis profissionais. Não temos controle sobre o conteúdo e políticas de privacidade desses serviços externos.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
