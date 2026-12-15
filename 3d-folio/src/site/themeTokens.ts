/**
 * Architectural Editorial Theme Tokens for the Integrated Native Portfolio Website.
 * Synchronized with the 3D/2D Studio Day Mode and Night Mode state.
 * - Day Mode: Warm Architectural Alabaster (#FAF7F2 / #F3EFE7), deep slate-ink (#142024), muted teal (#0C636A).
 * - Night Mode: Deep Studio Slate (#070E1A / #0C1524), crisp ivory (#F1F5F9), luminous teal (#42C2C9).
 */
export function getSiteTheme(isNightMode: boolean) {
  return {
    pageBg: isNightMode
      ? 'bg-[#070E1A] text-[#F1F5F9]'
      : 'bg-[#FAF7F2] text-[#142024]',
    surfaceBg: isNightMode ? 'bg-[#0C1524]' : 'bg-[#F3EFE7]',
    cardBg: isNightMode ? 'bg-[#0C1524]' : 'bg-[#FAF7F2]',
    cardHoverBg: isNightMode ? 'hover:bg-[#111D31]' : 'hover:bg-white',
    matteBg: isNightMode ? 'bg-[#050A14]' : 'bg-[#ECE6DA]',
    headerBg: isNightMode
      ? 'bg-[#070E1A]/90 border-[#F1F5F9]/12'
      : 'bg-[#FAF7F2]/92 border-[#142024]/12',
    border: isNightMode ? 'border-[#F1F5F9]/12' : 'border-[#142024]/12',
    borderStrong: isNightMode ? 'border-[#F1F5F9]/22' : 'border-[#142024]/22',
    textPrimary: isNightMode ? 'text-[#F1F5F9]' : 'text-[#142024]',
    textSecondary: isNightMode ? 'text-[#B2C2D2]' : 'text-[#424E52]',
    textMuted: isNightMode ? 'text-[#889BB0]' : 'text-[#5A6569]',
    accentText: isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]',
    accentBorderHover: isNightMode
      ? 'hover:border-[#42C2C9]/65'
      : 'hover:border-[#0C636A]/65',
    primaryBtn: isNightMode
      ? 'bg-[#42C2C9] hover:bg-[#5EEAD4] text-[#070E1A] border-[#42C2C9]'
      : 'bg-[#0C636A] hover:bg-[#095056] text-[#FAF7F2] border-[#0C636A]',
    secondaryBtn: isNightMode
      ? 'bg-[#0C1524] hover:bg-[#132136] text-[#F1F5F9] border-[#F1F5F9]/18 hover:border-[#42C2C9]/60'
      : 'bg-[#F3EFE7] hover:bg-white text-[#142024] border-[#142024]/18 hover:border-[#0C636A]/60',
    focusRing: isNightMode
      ? 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070E1A]'
      : 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C636A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]',
  };
}
