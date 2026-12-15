export function formatDate(ms: number): string {
  return new Date(ms).toLocaleString('fa-IR');
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m.toLocaleString('fa-IR')}:${s.toLocaleString('fa-IR', { minimumIntegerDigits: 2 })}`;
}

export function fa(n: number): string {
  return n.toLocaleString('fa-IR');
}
