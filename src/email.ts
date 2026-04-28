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
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const plusIdx = local.indexOf('+');
  const cleanLocal = plusIdx >= 0 ? local.slice(0, plusIdx) : local;
  return `${cleanLocal}@${domain}`;
}
