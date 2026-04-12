'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, Flame, ChevronRight } from 'lucide-react';
import ReviewCard from '@/components/feed/ReviewCard';
import { ScoreBadge } from '@/components/ui/Score';
import { priceDisplay } from '@/lib/utils';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';

const FILTERS = [
  { key: 'all',         label: 'All' },
  { key: 'restaurants', label: '🍽️ Restaurants' },
  { key: 'activities',  label: '🎯 Activities' },
  { key: 'trending',    label: '🔥 Trending' },
];

export default function HomePage() {
  const { user } = useAuthStore();
  const [filter, setFilter] = useState('all');

  const typeParam = { restaurants: 'RESTAURANT', activities: 'ACTIVITY' }[filter];

  const { data: feedData, isLoading } = useQuery({
    queryKey: ['feed', filter],
    queryFn: () => api.get('/feed', { params: { ...(typeParam && { type: typeParam }), limit: 12 } }).then((r) => r.data),
  });

  const { data: trending } = useQuery({
    queryKey: ['trending'],
    queryFn: () => api.get('/discover/trending').then((r) => r.data),
  });

  return (
    <div className="page-wrap pt-4">
      {/* Header */}
      <header className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">
            Out<span className="text-brand-700">Score</span>
          </h1>
          <p className="text-xs text-ink-400">
            {user ? `Hey ${user.username} 👋` : 'Discover your perfect outing'}
          </p>
        </div>
        {user && (
          <Link href="/profile">
            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm">
              {user.username?.[0]?.toUpperCase()}
            </div>
          </Link>
        )}
      </header>

      {/* Search */}
      <Link href="/discover" className="flex items-center gap-3 bg-white border border-brand-100 rounded-2xl px-4 py-3 mb-5 shadow-card">
        <Search size={16} className="text-ink-400" />
        <span className="text-sm text-ink-400">Restaurants, parks, events…</span>
      </Link>

      {/* Trending row */}
      {trending?.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-ink-800 flex items-center gap-1.5">
              <Flame size={15} className="text-brand-500" /> Trending nearby
            </h2>
            <Link href="/discover" className="text-xs text-brand-600 flex items-center gap-0.5">
              See all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {trending.slice(0, 6).map((place) => (
              <Link
                key={place.id}
                href={place.type === 'RESTAURANT' ? `/location/${place.id}` : `/activity/${place.id}`}
                className="flex-shrink-0 w-36 bg-white rounded-2xl shadow-card overflow-hidden card-lift"
              >
                <div className="h-24 bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-4xl relative">
                  {place.type === 'RESTAURANT' ? '🍽️' : '🎯'}
                  <div className="absolute bottom-1.5 right-1.5">
                    <ScoreBadge score={place.avgOverall} size="sm" />
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-semibold text-ink-800 truncate">{place.name}</p>
                  <p className="text-[10px] text-ink-400">{priceDisplay(place.priceLevel)} · {place.city}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === f.key
                ? 'bg-brand-700 text-white shadow-brand'
                : 'bg-white text-ink-500 border border-ink-200 hover:border-brand-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Feed */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card">
              <div className="skeleton h-52 w-full" />
              <div className="p-4 space-y-3">
                <div className="flex gap-2"><div className="skeleton w-8 h-8 rounded-full" /><div className="skeleton w-28 h-4 rounded" /></div>
                <div className="skeleton w-40 h-4 rounded" />
                <div className="skeleton w-full h-3 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : feedData?.reviews?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🗺️</p>
          <h2 className="font-display text-xl font-semibold text-ink-800 mb-2">Nothing here yet</h2>
          <p className="text-ink-400 text-sm mb-4">Be the first to rate a spot!</p>
          <Link href="/rate" className="inline-block px-6 py-3 bg-brand-700 text-white rounded-xl font-medium text-sm">
            Add a Review
          </Link>
        </div>
      ) : (
        <div>{feedData?.reviews?.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
      )}

      {!user && (
        <div className="bg-brand-700 rounded-2xl p-5 text-white text-center mt-6">
          <h3 className="font-display text-lg font-bold mb-1">Get personalised picks</h3>
          <p className="text-brand-200 text-sm mb-3">Sign in and rate a few places — our AI learns your taste.</p>
          <Link href="/signup" className="inline-block bg-white text-brand-700 font-semibold px-5 py-2 rounded-xl text-sm">
            Join Free
          </Link>
        </div>
      )}
    </div>
  );
}
