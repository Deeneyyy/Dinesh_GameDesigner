import React from 'react';
import { ArrowUpRight, Printer } from 'lucide-react';
import {
  SOFTWARE_CATEGORIES,
  getSoftwareToolsByCategory,
} from '../components/software-display/softwareData';
import { certificationEntries } from '../content/certifications';
import { educationEntries } from '../content/education';
import { experienceEntries } from '../content/experience';
import { contactDetails, resumeProfile, resumeSkills } from '../content/resume';
import { PortfolioRoute } from '../routing/portfolioRoutes';
import {
  getLatestAnalyticsContext,
  trackStudioInteraction,
} from '../utils/analytics';
import { getSiteTheme } from './themeTokens';

type ResumePageProps = {
  isNightMode: boolean;
  onNavigate: (route: PortfolioRoute) => void;
};

export const ResumePage: React.FC<ResumePageProps> = ({
  isNightMode,
  onNavigate,
}) => {
  const t = getSiteTheme(isNightMode);

  const handlePrint = () => {
    trackStudioInteraction(
      { action: 'resume_print', targetId: 'resume_pdf' },
      getLatestAnalyticsContext(),
    );
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div
      data-testid="native-resume-page"
      className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 print:py-4 print:px-4"
    >
      {/* Editorial Resume Header */}
      <header className={`pb-6 border-b ${t.border} flex flex-col md:flex-row md:items-end justify-between gap-4`}>
        <div>
          <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
            Curriculum Vitae
          </p>
          <h1
            className={`mt-1.5 font-sans text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] ${t.textPrimary}`}
          >
            {resumeProfile.name}
          </h1>
          <p className={`mt-1.5 font-sans text-sm sm:text-base ${t.textSecondary}`}>
            {resumeProfile.title}
            <span className="mx-2 opacity-45">·</span>
            {resumeProfile.subheadline}
          </p>
          <p className={`mt-2 font-mono text-xs tabular-nums ${t.textMuted}`}>
            {contactDetails.location}
            <span className="mx-2 opacity-45">·</span>
            {contactDetails.email}
            <span className="mx-2 opacity-45">·</span>
            {contactDetails.phoneDisplay}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 print:hidden">
          <button
            type="button"
            data-testid="resume-print-btn"
            onClick={handlePrint}
            className={`inline-flex items-center gap-2 min-h-[44px] md:min-h-[40px] px-4 py-2 rounded-lg border font-sans text-xs font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors ${t.primaryBtn} ${t.focusRing}`}
          >
            <Printer className="w-4 h-4" />
            <span>Print / Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'contact' })}
            className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[40px] px-3.5 py-2 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.secondaryBtn} ${t.focusRing}`}
          >
            <span>Contact</span>
          </button>

          <a
            href={resumeProfile.links.resumePage}
            target="_blank"
            rel="noopener noreferrer"
            title="Open legacy deendesigns.in/resume.html"
            aria-label="Open legacy resume page in new tab"
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[40px] md:min-h-[40px] rounded-lg border transition-colors ${t.secondaryBtn} ${t.focusRing}`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Two-Column Editorial Resume Grid */}
      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* LEFT COLUMN: Experience & Achievements */}
        <div className="lg:col-span-7 space-y-10">
          <section aria-label="Experience">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              01 · Experience
            </p>
            <h2 className={`mt-1 font-sans text-2xl font-bold tracking-[-0.02em] ${t.textPrimary}`}>
              Professional &amp; Design Projects
            </h2>

            <div className={`mt-5 divide-y ${t.border} border-y ${t.border}`}>
              {experienceEntries.map((exp) => (
                <div key={exp.id} className="py-5 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className={`font-sans text-lg font-bold ${t.textPrimary}`}>
                      {exp.role}
                      <span className="mx-1.5 opacity-45">·</span>
                      <span className={t.accentText}>{exp.organization}</span>
                    </h3>
                    <span className={`font-mono text-xs tabular-nums ${t.textMuted}`}>
                      {exp.periodLabel}
                    </span>
                  </div>

                  <p className={`font-mono text-[11px] uppercase tracking-wider ${t.textMuted}`}>
                    {exp.engagementType}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </p>

                  <p className={`font-sans text-sm leading-relaxed ${t.textSecondary}`}>
                    {exp.summary}
                  </p>

                  <ul className="pt-1 space-y-1.5">
                    {exp.highlights.map((h) => (
                      <li
                        key={h}
                        className={`font-sans text-[13.5px] leading-relaxed flex items-start gap-2 ${t.textSecondary}`}
                      >
                        <span aria-hidden="true" className={t.accentText}>
                          ·
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="Achievements and recognition">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              02 · Achievements &amp; Highlights
            </p>
            <div className={`mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4`}>
              {[
                {
                  title: 'First Class Distinction · 76.3%',
                  detail:
                    'Bachelor of Fine Arts in Painting at Government College of Fine Arts, Chennai (2016–2020).',
                },
                {
                  title: 'Shipped Multi-Title Internship Impact',
                  detail:
                    'Delivered gameplay systems, AI tuning curves, FTUE, dynamic audio, and VFX supervision on Pro Football & Death Race at Terrabyte Technologies.',
                },
                {
                  title: 'Published Game Prototypes & 21 Behance Works',
                  detail:
                    'Released playable Unity prototypes on Itch.io alongside 21 published case studies and design explorations on Behance.',
                },
                {
                  title: 'Cross-Discipline National Commissions',
                  detail:
                    'Authored visual identity and publication systems for UPSC and Khadi & Village Industries Commission (KVIC).',
                },
              ].map((ach) => (
                <div
                  key={ach.title}
                  className={`p-4 rounded-xl border ${t.surfaceBg} ${t.border}`}
                >
                  <div className={`font-sans text-sm font-bold ${t.textPrimary}`}>
                    {ach.title}
                  </div>
                  <p className={`mt-1.5 font-sans text-xs leading-relaxed ${t.textSecondary}`}>
                    {ach.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Education, Certifications, Software & Tools Matrix */}
        <div className="lg:col-span-5 space-y-10">
          <section aria-label="Education">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              03 · Education
            </p>
            <div className={`mt-4 divide-y ${t.border} border-y ${t.border}`}>
              {educationEntries.map((edu) => (
                <div key={edu.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className={`font-sans text-base font-bold ${t.textPrimary}`}>
                      {edu.qualification}
                    </h3>
                    <span className={`font-mono text-xs tabular-nums ${t.textMuted}`}>
                      {edu.yearLabel}
                    </span>
                  </div>
                  <p className={`mt-1 font-sans text-sm ${t.textSecondary}`}>
                    {edu.institution} · {edu.location}
                  </p>
                  <p className={`mt-1 font-mono text-[11px] ${t.accentText}`}>
                    {[edu.disciplineTag, edu.distinction, edu.result]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="Certifications">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              04 · Certifications
            </p>
            <div className="mt-4 space-y-3">
              {certificationEntries.map((cert) => (
                <div
                  key={cert.id}
                  className={`p-4 rounded-xl border flex items-start gap-3 ${t.surfaceBg} ${t.border}`}
                >
                  {cert.logoUrl && (
                    <img
                      src={cert.logoUrl}
                      alt={cert.brand}
                      className="w-5 h-5 object-contain shrink-0 mt-0.5"
                    />
                  )}
                  <div className="min-w-0">
                    <div className={`font-sans text-sm font-bold ${t.textPrimary}`}>
                      {cert.title}
                    </div>
                    <p className={`mt-0.5 font-mono text-[11px] ${t.textMuted}`}>
                      {cert.issuer}
                    </p>
                    <p className={`mt-1.5 font-sans text-xs leading-relaxed ${t.textSecondary}`}>
                      {cert.sculpturalSummary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="Software and Skills Matrix">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              05 · Software &amp; Skills Matrix
            </p>

            {/* Core Disciplines */}
            <div className="mt-4 space-y-3">
              {resumeSkills.map((group) => (
                <div
                  key={group.category}
                  className={`p-4 rounded-xl border ${t.surfaceBg} ${t.border}`}
                >
                  <div className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.textMuted}`}>
                    {group.category}
                  </div>
                  <p className={`mt-1.5 font-sans text-sm leading-relaxed ${t.textPrimary}`}>
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>

            {/* Verified 6-Category Creative Software Matrix */}
            <div className={`mt-4 divide-y ${t.border} border-y ${t.border}`}>
              {SOFTWARE_CATEGORIES.map((cat, idx) => {
                const tools = getSoftwareToolsByCategory(cat.id);
                return (
                  <div key={cat.id} className="py-3">
                    <div className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${t.accentText}`}>
                      {String(idx + 1).padStart(2, '0')} · {cat.label}
                    </div>
                    <p className={`mt-1 font-sans text-xs sm:text-[13px] ${t.textSecondary}`}>
                      {tools.map((tool) => tool.name).join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
