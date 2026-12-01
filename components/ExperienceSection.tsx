import React, { useState, useMemo } from 'react';
import { Briefcase, GraduationCap, Award, FileText, ArrowUpRight } from 'lucide-react';
import { useApp } from '../AppContext';
import { ExperienceType } from '../types';
import { UI_COPY, getLocalizedExperience } from '../utils/i18n';

interface ExperienceSectionProps {
  onOpenResume: () => void;
}

type TimelineFilter = 'all' | 'work' | 'education';

const ExperienceSection: React.FC<ExperienceSectionProps> = ({ onOpenResume }) => {
  const { experiences, resume, language } = useApp();
  const copy = UI_COPY[language].experience;
  const [filter, setFilter] = useState<TimelineFilter>('all');

  const localizedItems = useMemo(
    () => experiences.map((item) => getLocalizedExperience(item, language)),
    [experiences, language]
  );

  const filteredItems = useMemo(() => {
    if (filter === 'work') {
      return localizedItems.filter((item) => item.type === 'work');
    }
    if (filter === 'education') {
      return localizedItems.filter(
        (item) => item.type === 'education' || item.type === 'certification'
      );
    }
    return localizedItems;
  }, [localizedItems, filter]);

  const getTypeMeta = (type: ExperienceType) => {
    if (type === 'education') {
      return { label: copy.typeEducation, icon: <GraduationCap size={14} className="text-[#3B82F6]" /> };
    }
    if (type === 'certification') {
      return { label: copy.typeCertification, icon: <Award size={14} className="text-[#3B82F6]" /> };
    }
    return { label: copy.typeWork, icon: <Briefcase size={14} className="text-[#3B82F6]" /> };
  };

  return (
    <section
      id="experience"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-sm text-slate-400 mb-2">{copy.eyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3 [text-wrap:balance]">
              {copy.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label={copy.heading}
              className="flex items-center gap-1 p-1 bg-[#0D121F] border border-white/[0.08] rounded-xl overflow-x-auto"
            >
              {(
                [
                  { id: 'all', label: copy.filterAll },
                  { id: 'work', label: copy.filterWork },
                  { id: 'education', label: copy.filterEducation },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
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
          </div>
        </div>

        {/* Hairline Editorial Timeline */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0D121F] py-12 px-6 text-center text-sm text-slate-400">
            {copy.empty}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {filteredItems.map((item) => {
              const typeMeta = getTypeMeta(item.type);
              return (
                <article
                  key={item.id}
                  className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10"
                >
                  {/* Left Meta Column */}
                  <div className="lg:col-span-4 space-y-2">
                    <p className="font-mono text-sm font-medium text-[#3B82F6] tabular-nums">
                      {item.period}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      {typeMeta.icon}
                      <span>{typeMeta.label}</span>
                      {item.current && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-emerald-400 font-medium">
                            {copy.currentLabel}
                          </span>
                        </>
                      )}
                    </div>
                    {item.location && (
                      <p className="text-xs text-slate-500">{item.location}</p>
                    )}
                  </div>

                  {/* Right Content Column */}
                  <div className="lg:col-span-8 space-y-4">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                        {item.role}
                      </h3>
                      <p className="text-sm font-medium text-slate-300 mt-1">
                        {item.organization}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl">
                      {item.description}
                    </p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {item.highlights.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-sm text-slate-300/90 leading-relaxed"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 w-1.5 h-1.5 rounded-full bg-[#3B82F6]/80 shrink-0"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Resume Alignment Footer Strip */}
        {resume.showInNav && (
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-mono text-slate-500">
              /{resume.slug}
            </p>
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#3B82F6] hover:text-blue-400 transition-colors self-start sm:self-auto"
            >
              <FileText size={15} />
              {copy.openFullResume}
              <ArrowUpRight size={15} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ExperienceSection;
