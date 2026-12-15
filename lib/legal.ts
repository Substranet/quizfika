/**
 * Legal identity for Quizfika.
 *
 * Quizfika is a private project run by a private individual in Sweden.
 * Fill in the placeholders before relying on the pages as final legal text.
 *
 * Shown on the legal pages:
 * - controllerName → [NAMN]
 * - contactEmail → [KONTAKT-E-POST]
 * - city → [ORT], omitted when null
 *
 * Optional, rendered only when set (not null or empty):
 * - orgNumber
 * - address
 */
export const legal = {
  controllerName: "[NAMN]",
  contactEmail: "[KONTAKT-E-POST]",
  city: "[ORT]" as string | null,
  orgNumber: null as string | null,
  address: null as string | null,
  termsVersion: "2026-12-15",
  privacyVersion: "2026-12-15",
  cookiePolicyVersion: "2026-12-15",
  updatedIso: "2026-12-15",
  updatedLabel: {
    sv: "15 december 2026",
    en: "15 December 2026",
  },
};

export function filled(value: string | null | undefined): string | null {
  const text = value?.trim();
  return text ? text : null;
}
