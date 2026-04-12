'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { ScoreBadge } from '@/components/ui/Score';
import { VIBES } from '@/lib/utils';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';

const TYPE_FILTERS = [
  { key: '',           label: 'All' },
  { key: 'RESTAURANT', label: '🍽️ Restaurants' },
  { key: 'ACTIVITY',   label: '🎯 Activities' },
];

export default function DiscoverPage() {
  const { user } = useAuthStore();
  const [typeFilter, setTypeFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['recommendations', typeFilter],
    queryFn: () =>
      user
        ? api.get('/discover/recommendations', { params: { type: typeFilter || undefined, limit: 12 } }).then((r) => r.data)
        : api.get('/discover/trending').then((r) => ({
            recommendations: r.data.map((p) => ({ place: p, matchPct: null, reason: 'Trending near you' })),
            isColdStart: true,
          })),
  });

  return (
    <div className="page-wrap pt-4">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-bold text-ink-900 flex items-center gap-2">
          <Sparkles size={22} className="text-brand-500" /> For You
        </h1>
        <p className="text-sm text-ink-400 mt-0.5">
          {user ? 'Personalised from your ratings' : 'Sign in for personalised picks'}
        </p>
      </header>

      {user && !data?.isColdStart && (
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 mb-5">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={14} className="text-brand-600" />
            <span className="text-sm font-semibold text-brand-800">AI matched to your taste</span>
          </div>
          <p className="text-xs text-brand-600 leading-relaxed">
            Based on your ratings we detected your favourite vibes and categories.
          </p>
        </div>
      )}

      {data?.isColdStart && user && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <p className="text-xs text-amber-700">
            <strong>Rate a few places</strong> to unlock personalised AI recommendations.
          </p>
        </div>
      )}

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide">
        {TYPE_FILTERS.map((f) => (
          <button key={f.key} onClick={() => setTypeFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              typeFilter === f.key ? 'bg-brand-700 text-white shadow-brand' : 'bg-white text-ink-500 border border-ink-200 hover:border-brand-300'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 mb-6">{[1,2,3,4].map((i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-3 mb-6">
          {data?.recommendations?.map(({ place, matchPct, reason }) => (
            <Link
              key={place.id}
              href={place.type === 'RESTAURANT' ? `/location/${place.id}` : `/activity/${place.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-card card-lift"
            >
              <div className="w-14 h-14 rounded-xl bg-brand-100 flex items-center justify-center text-3xl shrink-0">
                {place.type === 'RESTAURANT' ? '🍽️' : '🎯'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <span className="text-sm font-semibold text-ink-900 truncate">{place.name}</span>
                  {matchPct && (
                    <span className="shrink-0 text-[10px] bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full font-medium">
                      {matchPct}% match
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-400 mb-1.5 truncate">{reason}</p>
                {matchPct && (
                  <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full" style={{ width: `${matchPct}%` }} />
                  </div>
                )}
              </div>
              <ScoreBadge score={place.avgOverall} size="sm" />
            </Link>
          ))}
        </div>
      )}

      <div className="mb-6">
        <h2 className="font-semibold text-ink-800 mb-3">Explore by vibe</h2>
        <div className="grid grid-cols-2 gap-3">
          {VIBES.map((v) => (
            <Link key={v.key} href={`/?vibe=${v.key}`} className="rounded-2xl p-4 card-lift" style={{ background: v.bg }}>
              <div className="text-2xl mb-1">{v.emoji}</div>
              <div className="text-sm font-semibold" style={{ color: v.col }}>{v.label}</div>
            </Link>
          ))}
        </div>
      </div>

      {!user && (
        <div className="bg-brand-700 rounded-2xl p-5 text-white text-center mb-4">
          <h3 className="font-display text-lg font-bold mb-1">Unlock personalised picks</h3>
          <p className="text-brand-200 text-sm mb-3">Sign in and rate places — our AI learns your taste.</p>
          <Link href="/signup" className="inline-block bg-white text-brand-700 font-semibold px-5 py-2 rounded-xl text-sm">
            Get Started Free
          </Link>
        </div>
      )}
    </div>
  );
}
