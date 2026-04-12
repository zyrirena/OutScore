'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Star, Bookmark, MapPin } from 'lucide-react';
import { ScoreRing, CategoryBar } from '@/components/ui/Score';
import ReviewCard from '@/components/feed/ReviewCard';
import { ACTIVITY_CATS, priceDisplay } from '@/lib/utils';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ActivityPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['activity', id],
    queryFn: () => api.get(`/places/${id}`).then((r) => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: () => api.post(`/places/${id}/save`),
    onSuccess: (res) => { toast(res.data.saved ? 'Saved! ★' : 'Removed'); qc.invalidateQueries(['activity', id]); },
  });

  if (isLoading) return <div className="page-wrap pt-4 space-y-4"><div className="skeleton h-52 rounded-2xl" /><div className="skeleton h-40 rounded-2xl" /></div>;
  if (isError) return <div className="page-wrap pt-20 text-center"><p className="text-4xl mb-3">😕</p><p className="text-ink-500">Activity not found.</p></div>;

  const { place, reviews } = data;

  const avgKey = (key) => {
    const map = { costValue: 'avgCostValue', accessibility: 'avgAccessibility' };
    return map[key] || `avg${key.charAt(0).toUpperCase() + key.slice(1)}`;
  };

  return (
    <div className="page-wrap pt-4 pb-10">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-ink-500 text-sm hover:text-ink-800"><ChevronLeft size={16} />Back</button>
        {user && (
          <button onClick={() => saveMutation.mutate()}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${place.isSaved ? 'bg-brand-100 text-brand-700' : 'bg-white border border-ink-200 text-ink-500'}`}>
            <Bookmark size={14} className={place.isSaved ? 'fill-brand-700' : ''} />
            {place.isSaved ? 'Saved' : 'Save'}
          </button>
        )}
      </div>

      <div className="bg-gradient-to-br from-emerald-100 to-teal-200 rounded-2xl h-48 flex items-center justify-center relative mb-4">
        <span className="text-7xl">🎯</span>
        <div className="absolute top-4 right-4"><ScoreRing score={place.avgOverall} size={70} strokeWidth={6} /></div>
        <div className="absolute bottom-3 left-4"><span className="text-xs bg-emerald-700/90 text-white px-2 py-0.5 rounded-full">🎯 Activity</span></div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card mb-4">
        <h1 className="font-display text-xl font-bold text-ink-900 mb-1">{place.name}</h1>
        <div className="flex items-center gap-2 mb-2"><MapPin size={13} className="text-brand-400" /><span className="text-sm text-ink-400">{place.address || place.city}</span></div>
        <div className="flex items-center gap-2 mb-4">
          {place.category && <span className="text-xs bg-ink-100 text-ink-600 px-2 py-0.5 rounded-full">{place.category}</span>}
          {place.priceLevel && <span className="text-xs text-emerald-600 font-semibold">{priceDisplay(place.priceLevel)}</span>}
          <span className="text-xs text-ink-400">{place.reviewCount} reviews</span>
        </div>
        <div className="border-t border-ink-50 pt-4 space-y-2.5">
          <h3 className="text-sm font-semibold text-ink-700 mb-2">Score Breakdown</h3>
          {ACTIVITY_CATS.map((cat) => <CategoryBar key={cat.key} emoji={cat.emoji} label={cat.label} score={place[avgKey(cat.key)] || 0} />)}
        </div>
      </div>

      {place.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {place.tags.map((t) => <span key={t} className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">{t}</span>)}
        </div>
      )}

      <Link href="/rate" className="flex items-center justify-center gap-2 w-full py-3.5 bg-brand-700 text-white font-semibold rounded-2xl shadow-brand mb-6 hover:bg-brand-800 transition">
        <Star size={16} fill="white" />Rate This Activity
      </Link>

      <h2 className="font-display text-lg font-bold text-ink-900 mb-3">Reviews ({place.reviewCount})</h2>
      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl"><p className="text-3xl mb-2">📝</p><p className="text-ink-400 text-sm">No reviews yet. Be the first!</p></div>
      ) : (
        <div className="space-y-4">{reviews.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
      )}
    </div>
  );
}
