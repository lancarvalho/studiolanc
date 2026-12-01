import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface TermsProps {
  onBack?: () => void;
}

const Terms: React.FC<TermsProps> = ({ onBack }) => {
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
          Termos de Uso
        </h1>
        <p className="text-sm text-slate-400 mb-12 pb-6 border-b border-white/[0.08]">
          Lanc Studio · Última atualização em 2026
        </p>

        <div className="space-y-10 text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              1. Aceitação dos Termos
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              Ao acessar o site Lanc Studio, você concorda em cumprir estes termos de serviço, todas as leis e regulamentos aplicáveis e concorda que é responsável pelo cumprimento de todas as leis locais aplicáveis.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              2. Uso de Licença
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              É concedida permissão para visualizar e baixar documentos públicos disponibilizados no site Lanc Studio (como o currículo profissional em PDF) apenas para fins de avaliação profissional e visualização pessoal transitória. Sob esta licença, você não pode:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-sm sm:text-base text-slate-400">
              <li>Modificar ou redistribuir os materiais como próprios;</li>
              <li>Usar os materiais para finalidade comercial sem autorização prévia;</li>
              <li>Remover direitos autorais ou créditos originais dos projetos apresentados;</li>
              <li>Espelhar integralmente a plataforma em outro servidor sem consentimento.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              3. Isenção de Responsabilidade
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              Os materiais e demonstrações no site da Lanc Studio são fornecidos como demonstração de portfólio. Links externos levam a ambientes independentes mantidos em plataformas de terceiros.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-white mb-3">
              4. Limitações
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              Em nenhum caso o Lanc Studio será responsável por danos indiretos decorrentes do uso ou da indisponibilidade temporária das demonstrações exibidas neste portfólio.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
