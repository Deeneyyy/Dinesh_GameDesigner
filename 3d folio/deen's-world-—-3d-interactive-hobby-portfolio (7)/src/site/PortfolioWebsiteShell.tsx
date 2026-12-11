import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { resumeProfile } from '../content/resume';
import {
  PortfolioRoute,
  resolveExternalEscapeUrl,
} from '../routing/portfolioRoutes';
import { ContactPage } from './ContactPage';
import { LandingPage } from './LandingPage';
import { ProjectCaseStudyPage } from './ProjectCaseStudyPage';
import { ResumePage } from './ResumePage';
import { SiteHeader } from './SiteHeader';
import { VisualDesignArchivePage } from './VisualDesignArchivePage';
import { WorkIndexPage } from './WorkIndexPage';
import { getSiteTheme } from './themeTokens';

type PortfolioWebsiteShellProps = {
  isActive: boolean;
  route: PortfolioRoute;
  isNightMode: boolean;
  onToggleNightMode: () => void;
  onNavigate: (route: PortfolioRoute) => void;
  onBack?: () => void;
  cameFromVisuals?: boolean;
  viewMode?: '3d' | '2d';
  onSelectWorkspaceMode?: (mode: '3d' | '2d') => void;
  returnToStudioMode?: boolean;
  onReturnToStudio?: () => void;
};

export const PortfolioWebsiteShell: React.FC<PortfolioWebsiteShellProps> = ({
  isActive,
  route,
  isNightMode,
  onToggleNightMode,
  onNavigate,
  onBack,
  cameFromVisuals = false,
  viewMode = '3d',
  onSelectWorkspaceMode,
  returnToStudioMode,
  onReturnToStudio,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const t = getSiteTheme(isNightMode);

  // Scroll to top cleanly whenever the active route changes
  useEffect(() => {
    if (!isActive) return;
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [isActive, route]);

  // Allow Esc to return seamlessly to the 3D/2D workspace when opened from a workspace station
  useEffect(() => {
    if (!isActive || !returnToStudioMode || !onReturnToStudio) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Only return to studio when no nested lightbox/modal dialog is currently open
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      onReturnToStudio();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isActive, returnToStudioMode, onReturnToStudio]);

  if (!isActive) return null;

  const escapeUrl = resolveExternalEscapeUrl(route);

  return (
    <div
      ref={scrollRef}
      data-testid="native-portfolio-website"
      data-route-page={route.page}
      className={`fixed inset-0 z-30 w-full h-full overflow-y-auto overflow-x-hidden editorial-scroll flex flex-col justify-between transition-colors duration-300 ${t.pageBg}`}
    >
      <SiteHeader
        route={route}
        isNightMode={isNightMode}
        onToggleNightMode={onToggleNightMode}
        onNavigate={onNavigate}
        viewMode={viewMode}
        onSelectWorkspaceMode={onSelectWorkspaceMode}
        returnToStudioMode={returnToStudioMode}
        onReturnToStudio={onReturnToStudio}
      />

      <main className="flex-1 w-full">
        {route.page === 'home' && (
          <LandingPage
            isNightMode={isNightMode}
            onNavigate={onNavigate}
            onEnterStudioMode={
              onSelectWorkspaceMode ? () => onSelectWorkspaceMode('3d') : undefined
            }
          />
        )}
        {route.page === 'work' && (
          <WorkIndexPage
            isNightMode={isNightMode}
            initialCategory={route.category}
            onNavigate={onNavigate}
          />
        )}
        {route.page === 'project' && (
          <ProjectCaseStudyPage
            slug={route.slug}
            isNightMode={isNightMode}
            onNavigate={onNavigate}
            onBack={onBack}
            backLabel={cameFromVisuals ? 'Back to Visuals' : 'Work Index'}
          />
        )}
        {route.page === 'visual-design' && (
          <VisualDesignArchivePage
            isNightMode={isNightMode}
            initialTab={route.tab}
            initialBehanceId={route.behanceId}
            onNavigate={onNavigate}
          />
        )}
        {route.page === 'resume' && (
          <ResumePage isNightMode={isNightMode} onNavigate={onNavigate} />
        )}
        {route.page === 'contact' && <ContactPage isNightMode={isNightMode} />}
      </main>

      <footer
        className={`w-full border-t mt-12 print:hidden ${t.surfaceBg} ${t.border}`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className={`font-mono text-xs tabular-nums ${t.textMuted}`}>
            <span>{resumeProfile.name}</span>
            <span className="mx-2 opacity-45">·</span>
            <span>Game Designer &amp; Visual Artist</span>
            <span className="mx-2 opacity-45">·</span>
            <span>{resumeProfile.contact.location}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {onSelectWorkspaceMode && (
              <button
                type="button"
                onClick={() => onSelectWorkspaceMode(viewMode)}
                className={`hidden md:inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider cursor-pointer ${t.accentText} hover:underline ${t.focusRing}`}
              >
                <span>Back to {viewMode === '3d' ? '3D Spatial Room' : '2D Accessible View'}</span>
              </button>
            )}
            <a
              href={escapeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 font-mono text-xs ${t.textMuted} hover:${t.accentText} ${t.focusRing}`}
            >
              <span>deendesigns.in</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
