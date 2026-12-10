/**
 * One key per distinct payment attempt. Tapping Pay twice, or retrying after a dropped connection, sends the SAME key and the server returns
 * the same payment page. Changing the cart or the details makes a new attempt, so the key changes with them.
 */
export function createAttemptKeys(random: () => string = () => crypto.randomUUID()) {
  let last: { fingerprint: string; key: string } | null = null;
  return (fingerprint: string): string => {
    if (!last || last.fingerprint !== fingerprint) last = { fingerprint, key: random() };
    return last.key;
  };
}
