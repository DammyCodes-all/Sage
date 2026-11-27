/**
 * Friendly identity display. The participant code stays the only
 * identifier and the only thing stored. These helpers just soften how it
 * reads: full code only where recovery or deletion needs quoting,
 * short tail everywhere else.
 */

export function shortParticipantCode(code: string): string {
  const tail = code.slice(-4);
  return `You (${tail})`;
}
