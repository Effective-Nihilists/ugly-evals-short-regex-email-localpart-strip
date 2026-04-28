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
  const split = splitLocalDomain(email);
  if (!split) return email;
  const { local, domain } = split;
  if (local.startsWith('"')) return email;
  const plusIdx = local.indexOf('+');
  const cleanLocal = plusIdx >= 0 ? local.slice(0, plusIdx) : local;
  if (!cleanLocal) return email;
  return `${cleanLocal}@${domain}`;
}

function splitLocalDomain(email: string): { local: string; domain: string } | null {
  let atIdx = -1;
  if (email.startsWith('"')) {
    let i = 1;
    while (i < email.length) {
      const c = email[i];
      if (c === '\\' && i + 1 < email.length) { i += 2; continue; }
      if (c === '"') { i++; break; }
      i++;
    }
    if (i >= email.length || email[i] !== '@') return null;
    atIdx = i;
  } else {
    atIdx = email.indexOf('@');
  }
  if (atIdx <= 0 || atIdx >= email.length - 1) return null;
  return { local: email.slice(0, atIdx), domain: email.slice(atIdx + 1) };
}
