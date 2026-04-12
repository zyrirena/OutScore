'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, MessageCircle, MapPin, ChevronDown, Share2 } from 'lucide-react';
import { ScoreRing, CategoryBar, ModeBadge } from '@/components/ui/Score';
import { timeAgo, RESTAURANT_CATS, ACTIVITY_CATS } from '@/lib/utils';
import api from '@/lib/api';
import useAuthStore from '@/lib/store';
import toast from 'react-hot-toast';

export default function ReviewCard({ review }) {
  const { user } = useAuthStore();
  const [liked, setLiked]       = useState(review.isLiked || false);
  const [likeCount, setLikeCount] = useState(review.likeCount || 0);
  const [expanded, setExpanded] = useState(false);

  const isRest    = review.place?.type === 'RESTAURANT';
  const cats      = isRest ? RESTAURANT_CATS : ACTIVITY_CATS;
  const placeHref = isRest ? `/location/${review.placeId}` : `/activity/${review.placeId}`;

  const handleLike = async () => {
    if (!user) { toast('Sign in to like reviews'); return; }
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => (next ? c + 1 : c - 1));
    try { await api.post(`/reviews/${review.id}/like`); }
    catch { setLiked(!next); setLikeCount((c) => (next ? c - 1 : c + 1)); }
  };

  return (
    <article className="bg-white rounded-2xl shadow-card overflow-hidden mb-4 card-lift">
      {review.photos?.length > 0 ? (
        <div className="relative h-56">
          <Image src={review.photos[0].url} alt={review.place?.name || ''} fill className="object-cover" sizes="480px" />
          <div className="absolute top-3 right-3"><ScoreRing score={review.avgScore} size={54} strokeWidth={5} /></div>
          <span className="absolute top-3 left-3 bg-brand-700/90 text-white text-xs px-2 py-0.5 rounded-full">
            {isRest ? '🍽️ Restaurant' : '🎯 Activity'}
          </span>
        </div>
      ) : (
        <div className="h-20 bg-gradient-to-br from-brand-100 to-brand-200 relative flex items-center justify-center">
          <span className="text-4xl">{isRest ? '🍽️' : '🎯'}</span>
          <div className="absolute top-3 right-3"><ScoreRing score={review.avgScore} size={48} strokeWidth={5} /></div>
        </div>
      )}

      <div className="p-4 space-y-3">
        {/* User row */}
        <div className="flex items-center gap-2">
          <Link href={`/profile/${review.user?.username}`}>
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs overflow-hidden">
              {review.user?.avatarUrl
                ? <Image src={review.user.avatarUrl} alt="" width={32} height={32} className="object-cover" />
                : review.user?.username?.[0]?.toUpperCase()}
            </div>
          </Link>
          <div className="flex-1 min-w-0">
            <Link href={`/profile/${review.user?.username}`} className="text-sm font-semibold text-ink-900 hover:text-brand-700">
              @{review.user?.username}
            </Link>
            <div className="flex items-center gap-1.5 mt-0.5">
              <ModeBadge mode={review.userMode} />
              <span className="text-xs text-ink-400">{timeAgo(review.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Location */}
        <Link href={placeHref} className="flex items-center gap-1.5 group">
          <MapPin size={13} className="text-brand-400 shrink-0" />
          <span className="text-sm font-semibold text-ink-800 group-hover:text-brand-700 transition-colors truncate">
            {review.place?.name}
          </span>
          <span className="text-xs text-ink-400 shrink-0">{review.place?.city}</span>
        </Link>

        {review.reviewText && (
          <p className="text-sm text-ink-600 leading-relaxed">{review.reviewText}</p>
        )}

        {/* Score toggle */}
        <button onClick={() => setExpanded((e) => !e)} className="flex items-center gap-1 text-xs text-brand-600 font-medium">
          <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          {expanded ? 'Hide' : 'Show'} score breakdown
        </button>

        {expanded && (
          <div className="space-y-2 pt-2 border-t border-ink-50">
            {cats.map((cat) => (
              <CategoryBar key={cat.key} emoji={cat.emoji} label={cat.label} score={review[cat.key] || 0} />
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-1 border-t border-ink-50">
          <button onClick={handleLike} className="flex items-center gap-1.5">
            <Heart size={18} className={`transition-all ${liked ? 'fill-brand-600 text-brand-600' : 'text-ink-400 hover:text-brand-400'}`} />
            <span className={`text-sm ${liked ? 'text-brand-600' : 'text-ink-400'}`}>{likeCount || ''}</span>
          </button>
          <Link href={`/review/${review.id}`} className="flex items-center gap-1.5">
            <MessageCircle size={18} className="text-ink-400 hover:text-brand-400" />
            <span className="text-sm text-ink-400">{review._count?.comments || 0}</span>
          </Link>
          <button onClick={() => toast('Link copied!')} className="ml-auto">
            <Share2 size={16} className="text-ink-400 hover:text-brand-400" />
          </button>
        </div>
      </div>
    </article>
  );
}
