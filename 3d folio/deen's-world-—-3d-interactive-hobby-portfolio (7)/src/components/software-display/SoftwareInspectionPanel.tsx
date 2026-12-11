import React from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  SOFTWARE_CATEGORY_MAP,
  SoftwareToolItem,
  getActiveSoftwareTools,
  getSoftwarePropId,
  getSoftwareToolsByCategory,
} from './softwareData';

type SoftwareInspectionPanelProps = {
  tool: SoftwareToolItem;
  isNightMode?: boolean;
  onSelectToolByPropId: (propId: string) => void;
  onClose: () => void;
};

/**
 * Bespoke museum-placard editorial inspection panel (desktop right flank, mobile bottom sheet)
 * echoing the 3D collector board's warm alabaster, oiled walnut, and satin brass palette in Day Mode
 * and smoked obsidian + luminous turquoise in Night Mode.
 */
export const SoftwareInspectionPanel: React.FC<SoftwareInspectionPanelProps> = ({
  tool,
  isNightMode = false,
  onSelectToolByPropId,
  onClose,
}) => {
  const category = SOFTWARE_CATEGORY_MAP[tool.categoryId];
  const allActiveTools = getActiveSoftwareTools();
  const categorySiblings = getSoftwareToolsByCategory(tool.categoryId);
  const currentGlobalIndex = allActiveTools.findIndex((t) => t.id === tool.id);

  const handleStep = (delta: number) => {
    if (allActiveTools.length <= 1 || currentGlobalIndex < 0) return;
    const nextIdx =
      (currentGlobalIndex + delta + allActiveTools.length) %
      allActiveTools.length;
    onSelectToolByPropId(getSoftwarePropId(allActiveTools[nextIdx].id));
  };

  const rimHex = `#${category.rimColor.toString(16).padStart(6, '0')}`;
  const medallionRadiusClass =
    tool.badgeShape === 'circle' ? 'rounded-full' : 'rounded-2xl';

  return (
    <>
      {/* Bottom-Left Close-Up Section Caption beneath the zoomed-in 3D Software Badge */}
      <div
        data-testid="software-closeup-direct-bar"
        className="pointer-events-none hidden md:flex fixed left-24 lg:left-28 bottom-7 z-30 items-center"
      >
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-[#0F1B26] border border-[#2DD4BF]/35 px-3.5 py-2 shadow-[0_14px_34px_rgba(8,15,24,0.38)] text-[#FAF8F5]">
          <div className="pr-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.09em] text-[#5EEAD4]">
              Close-Up View
            </p>
            <p className="text-xs font-bold text-[#FAF8F5]">{tool.name}</p>
          </div>
          <a
            href={tool.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9494] hover:bg-[#10ABA9] text-white px-3 py-1.5 text-xs font-bold tracking-[0.02em] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
          >
            <span>Official Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          </a>
        </div>
      </div>

      <aside
        data-testid="software-inspection-panel"
        aria-label={`Software details: ${tool.name}`}
        className="pointer-events-none fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 z-30 flex items-end md:items-center justify-center md:justify-end px-3 pb-3 sm:px-6 sm:pb-6 md:px-10 md:py-20"
      >
      <div
        data-touch-scroll="true"
        className={`pointer-events-auto relative w-full max-w-lg md:w-[400px] lg:w-[428px] max-h-[46vh] md:max-h-[80vh] overflow-y-auto editorial-scroll rounded-2xl backdrop-blur-xl transition-colors ${
          isNightMode
            ? 'bg-[#0C1524]/95 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_54px_rgba(0,0,0,0.62)] text-[#F1F5F9]'
            : 'bg-[#F6F1E9]/97 border border-[#D4C7B4] ring-1 ring-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_22px_52px_rgba(24,20,16,0.18)] text-[#142024]'
        }`}
      >
        {/* Hairline Architectural Top Accent Bar */}
        <div
          aria-hidden="true"
          className={`h-[3px] w-full rounded-t-2xl ${
            isNightMode
              ? 'bg-gradient-to-r from-[#0F7E7B] via-[#42C2C9] to-[#D8B67A]'
              : 'bg-gradient-to-r from-[#B88C4A] via-[#DFC08A] to-[#B88C4A]'
          }`}
        />

        <div className="p-5 sm:p-6">
          {/* Header Row: Editorial Discipline Breadcrumb + Index + Close Control */}
          <div className="flex items-center justify-between gap-3">
            <div
              className={`flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.08em] ${
                isNightMode ? 'text-[#9FB2C6]' : 'text-[#6B5A46]'
              }`}
            >
              <span
                className={`font-semibold ${
                  isNightMode ? 'text-[#42C2C9]' : 'text-[#8C6432]'
                }`}
              >
                {String(currentGlobalIndex + 1).padStart(2, '0')} /{' '}
                {String(allActiveTools.length).padStart(2, '0')}
              </span>
              <span
                aria-hidden="true"
                className={isNightMode ? 'text-white/25' : 'text-[#C3B39C]'}
              >
                ·
              </span>
              <span className="truncate">{category.label}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close software inspection panel"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 ${
                isNightMode
                  ? 'bg-white/[0.08] hover:bg-white/[0.15] text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                  : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] text-[#142024] focus-visible:ring-[#095C63]'
              }`}
            >
              <X className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </div>

          {/* Museum-Mounted Logo Medallion (Shape & Rim Echoing the Physical 3D Plaque) + Title */}
          <div className="mt-4 flex items-center gap-4">
            <div
              className={`w-[72px] h-[72px] ${medallionRadiusClass} flex items-center justify-center p-3.5 shrink-0 shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_8px_20px_rgba(0,0,0,0.22)]`}
              style={{
                backgroundColor: category.faceBackdropHex,
                border: `2.5px solid ${rimHex}`,
              }}
            >
              {tool.svgPath ? (
                <img
                  src={tool.svgPath}
                  alt={`${tool.name} official logo`}
                  className="w-full h-full object-contain"
                  style={
                    tool.useLightMonochromeVariant
                      ? {
                          filter:
                            'invert(96%) sepia(8%) saturate(240%) hue-rotate(340deg)',
                        }
                      : undefined
                  }
                />
              ) : (
                <span className="font-sans text-xs font-bold uppercase text-[#5B5246]">
                  {tool.shortLabel}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <h2
                className={`font-sans text-2xl sm:text-[26px] font-bold tracking-[-0.02em] leading-tight ${
                  isNightMode ? 'text-[#F8FAFC]' : 'text-[#162024]'
                }`}
              >
                {tool.name}
              </h2>
              <p
                className={`mt-1 text-xs font-medium ${
                  isNightMode ? 'text-[#A8BACB]' : 'text-[#5A4F43]'
                }`}
              >
                {tool.categoryLabel}
              </p>
              <div
                className={`mt-2 flex items-center gap-2 text-[11px] ${
                  isNightMode ? 'text-[#8FA4B8]' : 'text-[#6F6253]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                  style={{ backgroundColor: rimHex }}
                />
                <span>{category.finishLabel}</span>
              </div>
            </div>
          </div>

          {/* Hairline Editorial Divider */}
          <div
            className={`my-4 h-px w-full ${
              isNightMode
                ? 'bg-gradient-to-r from-white/15 via-white/10 to-transparent'
                : 'bg-gradient-to-r from-[#D9CEBC] via-[#C8B9A2] to-transparent'
            }`}
          />

          {/* Grounded Creative Workflow Description */}
          <div>
            <p
              className={`text-[11px] font-mono uppercase tracking-[0.09em] ${
                isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
              }`}
            >
              Creative Workflow
            </p>
            <p
              className={`mt-1.5 text-sm sm:text-[15px] leading-relaxed ${
                isNightMode ? 'text-[#D5E1EC]' : 'text-[#253035]'
              }`}
            >
              {tool.workflowSummary}
            </p>
          </div>

          {/* Sibling Category Quick-Switch Strip with Authentic Mini-SVG Marks */}
          {categorySiblings.length > 1 && (
            <div
              className={`mt-5 pt-4 border-t ${
                isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
              }`}
            >
              <p
                className={`text-[11px] font-mono uppercase tracking-[0.09em] mb-2.5 ${
                  isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                }`}
              >
                In {category.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {categorySiblings.map((sibling) => {
                  const isActive = sibling.id === tool.id;
                  return (
                    <button
                      key={sibling.id}
                      type="button"
                      onClick={() =>
                        onSelectToolByPropId(getSoftwarePropId(sibling.id))
                      }
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? isActive
                            ? 'bg-[#0F7E7B] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_3px_12px_rgba(15,126,123,0.38)] focus-visible:ring-[#42C2C9]'
                            : 'bg-white/[0.07] hover:bg-white/[0.14] text-[#DCE7F2] border border-white/14 focus-visible:ring-[#42C2C9]'
                          : isActive
                            ? 'bg-[#095C63] text-[#FAF8F5] shadow-[0_3px_10px_rgba(9,92,99,0.24)] focus-visible:ring-[#095C63]'
                            : 'bg-[#ECE4D7] hover:bg-[#E2D8C7] text-[#1D272B] border border-[#DDD2C0] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      {sibling.svgPath && (
                        <img
                          src={sibling.svgPath}
                          alt=""
                          aria-hidden="true"
                          className="w-3.5 h-3.5 object-contain shrink-0"
                          style={
                            sibling.useLightMonochromeVariant &&
                            (isActive || isNightMode)
                              ? { filter: 'invert(100%)' }
                              : undefined
                          }
                        />
                      )}
                      <span>{sibling.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Bar: Official Website Link + Prev/Next + Return to Room */}
          <div
            className={`mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-2.5 ${
              isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
            }`}
          >
            <a
              href={tool.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 ${
                isNightMode
                  ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)] focus-visible:ring-[#42C2C9]'
                  : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.22)] focus-visible:ring-[#095C63]'
              }`}
            >
              <span>Official Website</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.8} />
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous software badge"
                title="Previous badge"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next software badge"
                title="Next badge"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={onClose}
                data-testid="exit-software-inspection-btn"
                className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Room (Esc)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      </aside>
    </>
  );
};
