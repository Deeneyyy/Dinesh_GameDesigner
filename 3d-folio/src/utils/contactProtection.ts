import {
  getLatestAnalyticsContext,
  trackAnalyticsEvent,
} from './analytics';

const XOR_MASK = 0x5a;

// XOR-encoded UTF-16 codepoints so raw phone numbers, emails, and protocol schemes
// never appear as plaintext literals in HTML or bundled JavaScript files.
const PHONE_COMPACT_CODES = [
  113, 99, 107, 119, 109, 110, 110, 98, 111, 106, 98, 108, 98, 99,
] as const; // masked phone compact

const PHONE_DISPLAY_CODES = [
  113, 99, 107, 122, 109, 110, 110, 98, 111, 122, 106, 98, 108, 98, 99,
] as const; // masked phone display

const PHONE_DIAL_CODES = [
  113, 99, 107, 109, 110, 110, 98, 111, 106, 98, 108, 98, 99,
] as const; // masked phone dial

const EMAIL_PRIMARY_CODES = [
  62, 63, 63, 52, 116, 62, 51, 52, 63, 41, 50, 116, 55, 59, 51, 54, 26, 61, 55,
  59, 51, 54, 116, 57, 53, 55,
] as const; // masked primary mail

const EMAIL_ACADEMIC_CODES = [
  62, 51, 52, 63, 41, 50, 5, 59, 26, 52, 51, 62, 116, 63, 62, 47,
] as const; // masked academic mail

export function decodeProtectedSegment(
  codes: readonly number[],
  mask = XOR_MASK,
): string {
  let out = '';
  for (let i = 0; i < codes.length; i++) {
    out += String.fromCharCode(codes[i] ^ mask);
  }
  return out;
}

export function getProtectedPhoneCompact(): string {
  return decodeProtectedSegment(PHONE_COMPACT_CODES);
}

export function getProtectedPhoneDisplay(): string {
  return decodeProtectedSegment(PHONE_DISPLAY_CODES);
}

export function getProtectedPhoneDial(): string {
  return decodeProtectedSegment(PHONE_DIAL_CODES);
}

export function getProtectedPrimaryEmail(): string {
  return decodeProtectedSegment(EMAIL_PRIMARY_CODES);
}

export function getProtectedAcademicEmail(): string {
  return decodeProtectedSegment(EMAIL_ACADEMIC_CODES);
}

const MAILTO_SCHEME_CODES = [55, 59, 51, 54, 46, 53, 96] as const;
const TEL_SCHEME_CODES = [46, 63, 54, 96] as const;

export function getMailtoScheme(): string {
  return decodeProtectedSegment(MAILTO_SCHEME_CODES);
}

export function getTelScheme(): string {
  return decodeProtectedSegment(TEL_SCHEME_CODES);
}

export function buildMailtoUri(email: string): string {
  return `${getMailtoScheme()}${email}`;
}

export function buildTelUri(dial: string): string {
  return `${getTelScheme()}${dial}`;
}

export function openProtectedMail(email: string): void {
  trackAnalyticsEvent(
    'contact_action',
    {
      action: 'mail_click',
      target_id: email,
    },
    getLatestAnalyticsContext(),
  );
  if (typeof window !== 'undefined') {
    window.location.href = buildMailtoUri(email);
  }
}

export function openProtectedTel(dial: string): void {
  trackAnalyticsEvent(
    'contact_action',
    {
      action: 'call_click',
      target_id: dial,
    },
    getLatestAnalyticsContext(),
  );
  if (typeof window !== 'undefined') {
    window.location.href = buildTelUri(dial);
  }
}
