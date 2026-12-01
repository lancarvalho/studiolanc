import React, { useState } from 'react';
import { FileText, Copy, Check, ArrowUpRight } from 'lucide-react';
import { useApp } from '../AppContext';

interface CapabilitiesSectionProps {
  onOpenResume: () => void;
}

const DISCIPLINES = [
  {
    index: '01.',
    title: 'Arquitetura Front-end',
    description:
      'Interfaces rápidas, responsivas e com alto rigor tipográfico, construídas com componentes modulares e foco em usabilidade real.',
    stack: 'React · TypeScript · Next.js · Vite · Tailwind CSS',
  },
  {
    index: '02.',
    title: 'Engenharia Back-end & APIs',
    description:
      'Integrações confiáveis, modelagem de dados clara e arquiteturas preparadas para escalar com segurança e baixa latência.',
    stack: 'Node.js · APIs REST · Bancos de Dados · Autenticação',
  },
  {
    index: '03.',
    title: 'Produto, UX & Deploy',
    description:
      'Do protótipo à produção contínua na nuvem, unindo performance web, SEO técnico e entregas enxutas orientadas a resultado.',
    stack: 'Design Systems · Vercel · Open Graph · Performance Web',
  },
];

const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({ onOpenResume }) => {
  const { profile, resume } = useApp();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section
      id="capabilities"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-sm text-slate-400 mb-2">Especialidades</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Engenharia de software com atenção ao detalhe visual
          </h2>
        </div>

        {/* 3-Column Hairline Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x md:divide-white/[0.08]">
          {DISCIPLINES.map((item, idx) => (
            <div
              key={item.index}
              className={`${idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'} flex flex-col justify-between gap-6`}
            >
              <div>
                <p className="font-mono text-xs text-[#3B82F6] mb-3">{item.index}</p>
                <h3 className="font-display text-xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <p className="text-xs font-mono text-slate-500 pt-4 border-t border-white/[0.06]">
                {item.stack}
              </p>
            </div>
          ))}
        </div>

        {/* Contextual Resume & Direct Contact Band */}
        <div className="mt-20 rounded-2xl bg-[#0D121F] border border-white/[0.08] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-mono text-slate-400 mb-2">
              /{resume.slug} · {profile.email}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2 [text-wrap:balance]">
              Quer conhecer minha trajetória completa ou iniciar um projeto?
            </h3>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Consulte o currículo em PDF diretamente no site com link limpo ou entre em contato por e-mail.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <FileText size={16} />
              Ver Currículo
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 text-slate-100 text-sm font-medium rounded-xl border border-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedEmail ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
              {copiedEmail ? 'E-mail copiado' : 'Copiar e-mail'}
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Enviar mensagem
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CapabilitiesSection;
