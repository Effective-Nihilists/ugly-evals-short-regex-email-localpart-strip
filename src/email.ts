/**
 * Strip an email's "subaddress" (everything after a `+` in the local
 * part) for de-duplication.
 *
 * Example: `alice+promos@example.com` → `alice@example.com`.
 *
 * Used by our marketing-list dedup to collapse multiple `+`-tagged
 * subscriptions to the same canonical address.
 */
export function canonicalizeEmail(email: string): string {
  const atIdx = email.lastIndexOf('@');
  if (atIdx < 0) return email;
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);
  if (!local || !domain) return email;
  // Quoted local parts treat '+' as a literal character, not a subaddress separator
  if (local.startsWith('"') && local.endsWith('"')) {
    return `${local}@${domain}`;
  }
  const plusIdx = local.indexOf('+');
  const cleanLocal = plusIdx >= 0 ? local.slice(0, plusIdx) : local;
  return `${cleanLocal}@${domain}`;
}
