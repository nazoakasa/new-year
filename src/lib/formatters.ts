export function formatYen(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('ja-JP')}円`;
}

export function formatManYen(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '0円';
  if (Math.abs(amount) >= 10_000) {
    const man = Math.floor(Math.abs(amount) / 10_000);
    const rem = Math.abs(amount) % 10_000;
    const sign = amount < 0 ? '-' : '';
    if (rem === 0) {
      return `${sign}${man.toLocaleString('ja-JP')}万円`;
    }
    return `${sign}${man.toLocaleString('ja-JP')}万${rem.toLocaleString('ja-JP')}円`;
  }
  return formatYen(amount);
}

export function formatPercent(ratio: number, digits = 1): string {
  if (!Number.isFinite(ratio)) return '0.0%';
  return `${(ratio * 100).toFixed(digits)}%`;
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatDateTimeJa(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('ja-JP', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return iso;
  }
}
