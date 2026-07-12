// src/components/shared/ScorePill.tsx
import { cn, getScoreColor, getScoreBg } from '@/lib/utils';

export function ScorePill({ score, size = 'md' }: { score: number | null | undefined; size?: 'sm' | 'md' }) {
  const pct = score != null ? `${(score * 100).toFixed(1)}%` : '—';
  return (
    <span className={cn(
      'inline-flex items-center font-bold rounded-full border',
      getScoreColor(score),
      getScoreBg(score),
      size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1',
    )}>
      {pct}
    </span>
  );
}
