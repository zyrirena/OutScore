'use client';
import { scoreColor } from '@/lib/utils';

export default function RatingSlider({ emoji, label, description, value, onChange }) {
  const color = scoreColor(value);
  const pct = ((value - 1) / 9) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{emoji}</span>
          <div>
            <p className="text-sm font-semibold text-ink-800">{label}</p>
            <p className="text-xs text-ink-400">{description}</p>
          </div>
        </div>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-white text-sm transition-colors duration-300"
          style={{ background: color }}
        >
          {value}
        </div>
      </div>
      <input
        type="range" min={1} max={10} step={1} value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full"
        style={{ background: `linear-gradient(to right, ${color} ${pct}%, #e4e4e4 ${pct}%)` }}
      />
      <div className="flex justify-between px-0.5">
        {[1,2,3,4,5,6,7,8,9,10].map(n => (
          <span key={n} className={`text-[9px] transition-colors ${n === value ? 'text-ink-700 font-bold' : 'text-ink-300'}`}>
            {n === 1 || n === 5 || n === 10 ? n : '·'}
          </span>
        ))}
      </div>
    </div>
  );
}
