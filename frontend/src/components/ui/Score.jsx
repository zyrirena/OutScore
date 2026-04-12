'use client';
import { formatScore, scoreColor, scoreBgClass } from '@/lib/utils';

export function ScoreRing({ score, size = 64, strokeWidth = 6 }) {
  const r = (size - strokeWidth) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - (score || 0) / 10);
  const color = scoreColor(score || 0);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={c} cy={c} r={r} fill="none" stroke="#e4e4e4" strokeWidth={strokeWidth} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset .6s ease' }} />
      </svg>
      <span className="absolute font-display font-bold" style={{ fontSize: size * 0.22, color }}>
        {formatScore(score)}
      </span>
    </div>
  );
}

export function ScoreBadge({ score, size = 'md' }) {
  const cls = scoreBgClass(score || 0);
  const sz = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-display font-bold ${cls} ${sz}`}>
      {formatScore(score)}
    </span>
  );
}

export function CategoryBar({ emoji, label, score }) {
  const pct = ((score || 0) / 10) * 100;
  const color = scoreColor(score || 0);
  return (
    <div className="flex items-center gap-3">
      <span className="text-base w-6 text-center">{emoji}</span>
      <span className="text-sm text-ink-600 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-sm font-semibold text-ink-800 w-6 text-right">{score || 0}</span>
    </div>
  );
}

export function ModeBadge({ mode }) {
  const map = {
    COUPLE: ['💑 Couple', 'mode-couple'],
    FAMILY: ['👨‍👩‍👧 Family', 'mode-family'],
    SINGLE: ['🧑 Solo', 'mode-single'],
  };
  const [label, cls] = map[mode] || ['', ''];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
