/**
 * Context-aware component styling tokens for dark and light camera regions.
 */

export const componentTokens = {
  focusRing:
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89917A]',
  primaryAction:
    'bg-[#626B52] text-[#F7F3EA] border border-[#626B52] hover:bg-[#505A43] hover:border-[#505A43] active:bg-[#454E39] transition-colors duration-200',
  secondaryActionLight:
    'bg-[#E7DDCD] text-[#292B28] border border-[#C8BCA9] hover:bg-[#DDD1BF] hover:border-[#9C907E] transition-colors duration-200',
  secondaryActionDark:
    'bg-[#35332F]/95 text-[#F2EBDD] border border-[#9C907E]/45 hover:bg-[#414039] hover:border-[#89917A] transition-colors duration-200',
  tertiaryActionLight:
    'bg-transparent text-[#292B28] hover:text-[#626B52] transition-colors duration-200',
  tertiaryActionDark:
    'bg-transparent text-[#F2EBDD] hover:text-[#89917A] transition-colors duration-200',
  editorialPanelLight:
    'bg-[#F2EBDD]/96 text-[#292B28] border border-[#C8BCA9] shadow-[0_12px_32px_rgba(41,43,40,0.08)]',
  editorialPanelDark:
    'bg-[#35332F]/96 text-[#F2EBDD] border border-[#9C907E]/40 shadow-[0_12px_32px_rgba(20,20,18,0.32)]',
} as const;
