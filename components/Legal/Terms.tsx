import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../AppContext';

interface TermsProps {
  onBack?: () => void;
}

const Terms: React.FC<TermsProps> = ({ onBack }) => {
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
          {isEn ? 'Terms of Use' : 'Termos de Uso'}
        </h1>
        <p className="text-sm text-slate-400 mb-12 pb-6 border-b border-white/[0.08]">
          {isEn
            ? 'Lanc Studio · Last updated in 2026'
            : 'Lanc Studio · Última atualização em 2026'}
        </p>

        <div className="space-y-10 text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '1. Acceptance of Terms' : '1. Aceitação dos Termos'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'By accessing Lanc Studio, you agree to comply with these terms of use and all applicable laws and regulations.'
                : 'Ao acessar o site Lanc Studio, você concorda em cumprir estes termos de serviço, todas as leis e regulamentos aplicáveis e concorda que é responsável pelo cumprimento de todas as leis locais aplicáveis.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '2. License & Permitted Use' : '2. Uso de Licença'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'Permission is granted to view and download public documents available on Lanc Studio (such as the professional PDF resume) solely for recruiting, professional evaluation, and personal reference. Under this license you may not:'
                : 'É concedida permissão para visualizar e baixar documentos públicos disponibilizados no site Lanc Studio (como o currículo profissional em PDF) apenas para fins de avaliação profissional e visualização pessoal transitória. Sob esta licença, você não pode:'}
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-sm sm:text-base text-slate-400">
              <li>
                {isEn
                  ? 'Modify or redistribute portfolio materials as your own;'
                  : 'Modificar ou redistribuir os materiais como próprios;'}
              </li>
              <li>
                {isEn
                  ? 'Use the materials for commercial purposes without prior written consent;'
                  : 'Usar os materiais para finalidade comercial sem autorização prévia;'}
              </li>
              <li>
                {isEn
                  ? 'Remove copyright notices or project attribution;'
                  : 'Remover direitos autorais ou créditos originais dos projetos apresentados;'}
              </li>
              <li>
                {isEn
                  ? 'Mirror the platform on another server without permission.'
                  : 'Espelhar integralmente a plataforma em outro servidor sem consentimento.'}
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '3. Disclaimer' : '3. Isenção de Responsabilidade'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'Materials and live demos showcased on Lanc Studio are provided as portfolio demonstrations. External links point to independent environments hosted on third-party platforms.'
                : 'Os materiais e demonstrações no site da Lanc Studio são fornecidos como demonstração de portfólio. Links externos levam a ambientes independentes mantidos em plataformas de terceiros.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              {isEn ? '4. Limitations' : '4. Limitações'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {isEn
                ? 'In no event shall Lanc Studio be liable for indirect damages resulting from the use or temporary unavailability of portfolio demonstrations.'
                : 'Em nenhum caso o Lanc Studio será responsável por danos indiretos decorrentes do uso ou da indisponibilidade temporária das demonstrações exibidas neste portfólio.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
