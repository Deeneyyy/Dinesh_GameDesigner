import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Globe, Mail, Phone } from 'lucide-react';
import { contactDetails, resumeProfile } from '../content/resume';
import {
  getLatestAnalyticsContext,
  trackStudioInteraction,
} from '../utils/analytics';
import {
  openProtectedMail,
  openProtectedTel,
} from '../utils/contactProtection';
import { getSiteTheme } from './themeTokens';

type ContactPageProps = {
  isNightMode: boolean;
};

export const ContactPage: React.FC<ContactPageProps> = ({ isNightMode }) => {
  const t = getSiteTheme(isNightMode);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    trackStudioInteraction(
      { action: 'contact_copy', targetId: key },
      getLatestAnalyticsContext(),
    );
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  return (
    <div
      data-testid="native-contact-page"
      className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12"
    >
      <div className="sr-only" role="status" aria-live="polite">
        {copiedKey ? `Copied ${copiedKey} to clipboard` : ''}
      </div>

      <header className={`pb-6 border-b ${t.border}`}>
        <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
          Direct Studio Contact
        </p>
        <h1
          className={`mt-1.5 font-sans text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] ${t.textPrimary}`}
        >
          Get in touch
        </h1>
        <p className={`mt-2 font-sans text-sm sm:text-base max-w-[60ch] ${t.textSecondary}`}>
          Open for game design, level design, systems architecture, and visual
          development roles or collaborations.
        </p>
      </header>

      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Direct Phone & Email Cards */}
        <div className="lg:col-span-7 space-y-4">
          {/* Primary Email */}
          <div className={`p-5 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${
                    isNightMode
                      ? 'bg-[#42C2C9]/15 text-[#42C2C9]'
                      : 'bg-[#0C636A]/12 text-[#0C636A]'
                  }`}
                >
                  <Mail className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className={`font-mono text-[11px] uppercase tracking-wider ${t.textMuted}`}>
                    Primary Email
                  </div>
                  <button
                    type="button"
                    onClick={() => openProtectedMail(contactDetails.email)}
                    className={`block break-all text-left font-sans text-sm sm:text-lg font-bold hover:underline cursor-pointer ${t.textPrimary} ${t.focusRing}`}
                  >
                    {contactDetails.email}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="contact-copy-email-btn"
                  onClick={() => handleCopy('email', contactDetails.email)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.secondaryBtn} ${t.focusRing}`}
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className={`w-3.5 h-3.5 ${t.accentText}`} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className={`w-3.5 h-3.5 ${t.accentText}`} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openProtectedMail(contactDetails.email)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.primaryBtn} ${t.focusRing}`}
                >
                  <span>Mail</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className={`mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 ${t.border}`}>
              <div className="min-w-0">
                <span className={`font-mono text-[11px] uppercase mr-2 ${t.textMuted}`}>
                  NID Academic Mail ·
                </span>
                <button
                  type="button"
                  onClick={() => openProtectedMail(contactDetails.academicEmail)}
                  className={`font-sans text-sm font-semibold hover:underline break-all cursor-pointer text-left ${t.textPrimary} ${t.focusRing}`}
                >
                  {contactDetails.academicEmail}
                </button>
              </div>
              <button
                type="button"
                data-testid="contact-copy-nid-email-btn"
                onClick={() =>
                  handleCopy('academic email', contactDetails.academicEmail)
                }
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${t.secondaryBtn} ${t.focusRing}`}
              >
                {copiedKey === 'academic email' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Phone */}
          <div className={`p-5 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${
                    isNightMode
                      ? 'bg-[#42C2C9]/15 text-[#42C2C9]'
                      : 'bg-[#0C636A]/12 text-[#0C636A]'
                  }`}
                >
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <div className={`font-mono text-[11px] uppercase tracking-wider ${t.textMuted}`}>
                    Phone · {contactDetails.location}
                  </div>
                  <button
                    type="button"
                    onClick={() => openProtectedTel(contactDetails.phoneDial)}
                    className={`font-sans text-base sm:text-lg font-bold tabular-nums hover:underline cursor-pointer text-left ${t.textPrimary} ${t.focusRing}`}
                  >
                    {contactDetails.phoneDisplay}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="contact-copy-phone-btn"
                  onClick={() => handleCopy('phone', contactDetails.phone)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.secondaryBtn} ${t.focusRing}`}
                >
                  {copiedKey === 'phone' ? (
                    <>
                      <Check className={`w-3.5 h-3.5 ${t.accentText}`} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className={`w-3.5 h-3.5 ${t.accentText}`} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openProtectedTel(contactDetails.phoneDial)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.primaryBtn} ${t.focusRing}`}
                >
                  <span>Call</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Social Profiles */}
        <div className="lg:col-span-5">
          <div className={`p-5 sm:p-6 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              Verified Profiles &amp; Channels
            </p>
            <h2 className={`mt-1 font-sans text-xl font-bold ${t.textPrimary}`}>
              {resumeProfile.name}
            </h2>
            <p className={`mt-1 font-sans text-sm ${t.textSecondary}`}>
              {resumeProfile.subheadline}
            </p>

            <div className={`mt-5 divide-y ${t.border} border-y ${t.border}`}>
              {contactDetails.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group min-h-[48px] py-3 flex items-center justify-between gap-3 transition-colors ${t.focusRing}`}
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Globe className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                    <span className={`font-sans text-sm font-bold group-hover:${t.accentText} ${t.textPrimary}`}>
                      {social.label}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className={`font-mono text-xs truncate ${t.textMuted}`}>
                      {social.handle}
                    </span>
                    <ArrowUpRight
                      className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${t.accentText}`}
                    />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
