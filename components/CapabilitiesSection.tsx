import React from 'react';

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
    stack: 'Node.js · PostgreSQL · Supabase · APIs REST · RLS',
  },
  {
    index: '03.',
    title: 'Produto, UX & Deploy',
    description:
      'Do protótipo à produção contínua na nuvem, unindo performance web, SEO técnico e entregas enxutas orientadas a resultado.',
    stack: 'Design Systems · Vercel · SEO Técnico · Performance Web',
  },
];

const CapabilitiesSection: React.FC = () => {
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
              className={`${
                idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
              } flex flex-col justify-between gap-6`}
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
      </div>
    </section>
  );
};

export default CapabilitiesSection;
