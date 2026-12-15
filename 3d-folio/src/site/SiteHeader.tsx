import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import {
  PortfolioRoute,
  resolveExternalEscapeUrl,
} from '../routing/portfolioRoutes';
import { getSiteTheme } from './themeTokens';

type SiteHeaderProps = {
  route: PortfolioRoute;
  isNightMode: boolean;
  onToggleNightMode: () => void;
  onNavigate: (route: PortfolioRoute) => void;
  viewMode?: '3d' | '2d';
  onSelectWorkspaceMode?: (mode: '3d' | '2d') => void;
  returnToStudioMode?: boolean;
  onReturnToStudio?: () => void;
};

const NAV_ITEMS: { label: string; page: PortfolioRoute['page']; route: PortfolioRoute }[] = [
  { label: 'Home', page: 'home', route: { page: 'home' } },
  { label: 'Work', page: 'work', route: { page: 'work' } },
  {
    label: 'Visuals',
    page: 'visual-design',
    route: { page: 'visual-design', tab: 'behance' },
  },
  { label: 'Resume', page: 'resume', route: { page: 'resume' } },
  { label: 'Contact', page: 'contact', route: { page: 'contact' } },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  route,
  isNightMode,
  onToggleNightMode,
  onNavigate,
  viewMode = '3d',
  onSelectWorkspaceMode,
  returnToStudioMode,
  onReturnToStudio,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getSiteTheme(isNightMode);
  const escapeUrl = resolveExternalEscapeUrl(route);

  const isNavActive = (itemPage: PortfolioRoute['page']) => {
    if (itemPage === 'work' && route.page === 'project') return false;
    return route.page === itemPage;
  };

  const handleNavClick = (target: PortfolioRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-300 print:hidden ${t.headerBg}`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          {returnToStudioMode && onReturnToStudio && (
            <button
              type="button"
              data-testid="return-to-studio-btn"
              onClick={onReturnToStudio}
              className={`hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border font-mono text-[11px] uppercase tracking-wider font-medium transition-colors cursor-pointer whitespace-nowrap ${t.secondaryBtn} ${t.focusRing}`}
              title="Return to exact workspace station (Esc)"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{viewMode === '3d' ? '3D' : '2D'}</span>
            </button>
          )}
          {(onReturnToStudio || onSelectWorkspaceMode) && (
            <button
              type="button"
              data-testid="mobile-return-workspace-btn"
              onClick={() => {
                if (returnToStudioMode && onReturnToStudio) {
                  onReturnToStudio();
                } else {
                  onSelectWorkspaceMode?.('2d');
                }
              }}
              className={`md:hidden inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border font-mono text-[11px] uppercase tracking-wider font-medium transition-colors cursor-pointer whitespace-nowrap ${t.secondaryBtn} ${t.focusRing}`}
              title="Return to 2D Accessible View"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Workspace</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick({ page: 'home' })}
            className={`group text-left min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer rounded-md px-1 -ml-1 ${t.focusRing}`}
          >
            <span
              className={`font-sans text-sm sm:text-[15px] font-extrabold tracking-[-0.02em] uppercase transition-colors ${t.textPrimary} group-hover:${t.accentText}`}
            >
              DEEN DESIGNS
            </span>
            <span
              aria-hidden="true"
              className={`hidden sm:inline font-mono text-[11px] ${t.textMuted}`}
            >
              ·
            </span>
            <span
              className={`hidden sm:inline font-mono text-[11px] uppercase tracking-[0.06em] ${t.textMuted}`}
            >
              Dinesh A
            </span>
          </button>
        </div>

        {/* Center: Desktop Primary Navigation */}
        <nav
          aria-label="Primary portfolio navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.page);
            return (
              <button
                key={item.page}
                type="button"
                data-testid={`site-nav-${item.page}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.route)}
                className={`relative px-3.5 py-2 min-h-[40px] font-sans text-[13px] font-semibold tracking-[0.01em] transition-colors cursor-pointer rounded-md ${
                  active
                    ? t.accentText
                    : `${t.textSecondary} hover:${t.textPrimary}`
                } ${t.focusRing}`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 bottom-1 h-[2px] rounded-full ${
                      isNightMode ? 'bg-[#42C2C9]' : 'bg-[#0C636A]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Workspace [ 3D | 2D ] Switcher (Desktop), Day/Night Toggle, Quiet External Escape Hatch, Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {onSelectWorkspaceMode && (
            <div
              role="group"
              aria-label="Return to 3D Spatial Room or 2D Accessible View"
              className={`hidden md:inline-flex items-center h-10 p-1 rounded-full border transition-colors ${t.secondaryBtn}`}
            >
              <button
                type="button"
                onClick={() => onSelectWorkspaceMode('3d')}
                title="3D Spatial Room"
                className={`inline-flex items-center justify-center h-7 px-3 rounded-full font-sans text-xs font-extrabold uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                  viewMode === '3d' ? t.primaryBtn : `${t.textSecondary} hover:${t.textPrimary}`
                } ${t.focusRing}`}
              >
                3D
              </button>
              <button
                type="button"
                onClick={() => onSelectWorkspaceMode('2d')}
                title="Switch to 2D Accessible View"
                className={`inline-flex items-center justify-center h-7 px-3 rounded-full font-sans text-xs font-extrabold uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                  viewMode === '2d' ? t.primaryBtn : `${t.textSecondary} hover:${t.textPrimary}`
                } ${t.focusRing}`}
              >
                2D
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="site-theme-toggle-btn"
            onClick={onToggleNightMode}
            aria-label={isNightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            title={isNightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[40px] md:min-h-[40px] md:w-10 md:h-10 rounded-lg border transition-colors cursor-pointer ${t.secondaryBtn} ${t.focusRing}`}
          >
            {isNightMode ? (
              <Sun className="w-4 h-4 text-[#42C2C9]" strokeWidth={1.85} />
            ) : (
              <Moon className="w-4 h-4 text-[#0C636A]" strokeWidth={1.85} />
            )}
          </button>

          <a
            href={escapeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="external-deendesigns-link"
            aria-label="Open legacy deendesigns.in page in new tab"
            title="Open legacy deendesigns.in page in new tab"
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[40px] md:min-h-[40px] md:w-10 md:h-10 rounded-lg border transition-colors ${t.secondaryBtn} ${t.focusRing}`}
          >
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.85} />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border transition-colors cursor-pointer ${t.secondaryBtn} ${t.focusRing}`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Tablet / Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile portfolio navigation"
          className={`lg:hidden border-t px-4 py-3 space-y-1 ${t.surfaceBg} ${t.border}`}
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.page);
            return (
              <button
                key={item.page}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.route)}
                className={`w-full flex items-center justify-between min-h-[44px] px-3 rounded-lg font-sans text-sm font-semibold text-left transition-colors cursor-pointer ${
                  active
                    ? `${t.accentText} ${isNightMode ? 'bg-white/[0.06]' : 'bg-white/80'}`
                    : `${t.textPrimary} ${isNightMode ? 'hover:bg-white/[0.04]' : 'hover:bg-white/60'}`
                } ${t.focusRing}`}
              >
                <span>{item.label}</span>
                <span className={`font-mono text-[11px] ${t.textMuted}`}>
                  0{NAV_ITEMS.indexOf(item) + 1}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
