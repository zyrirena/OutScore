'use client';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Settings, Award, Flame, Bookmark } from 'lucide-react';
import { ScoreBadge, ModeBadge } from '@/components/ui/Score';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';

export default function ProfilePage() {
  const routeParams = useParams();
  const router = useRouter();
  const { user: currentUser, logout } = useAuthStore();
  const username = routeParams?.username || currentUser?.username;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => api.get(`/users/${username}`).then((r) => r.data),
    enabled: !!username,
  });

  const { data: taste } = useQuery({
    queryKey: ['taste'],
    queryFn: () => api.get('/users/me/taste').then((r) => r.data),
    enabled: !!currentUser && !routeParams?.username,
  });

  const { data: saved } = useQuery({
    queryKey: ['saved'],
    queryFn: () => api.get('/users/me/saved').then((r) => r.data),
    enabled: !!currentUser && !routeParams?.username,
  });

  if (!currentUser && !routeParams?.username) {
    return (
      <div className="page-wrap pt-20 text-center">
        <p className="text-5xl mb-4">👤</p>
        <h2 className="font-display text-xl font-bold text-ink-800 mb-4">Sign in to see your profile</h2>
        <Link href="/login" className="inline-block px-6 py-3 bg-brand-700 text-white rounded-xl font-medium">Sign In</Link>
      </div>
    );
  }

  const isOwn = !routeParams?.username || profile?.id === currentUser?.id;

  if (isLoading) return <div className="page-wrap pt-4 space-y-4"><div className="skeleton h-44 rounded-2xl" /><div className="skeleton h-32 rounded-2xl" /></div>;

  return (
    <div className="page-wrap pt-4 pb-10">
      {routeParams?.username && (
        <button onClick={() => router.back()} className="flex items-center gap-2 text-ink-500 mb-4 text-sm"><ChevronLeft size={16} />Back</button>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-card mb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-brand-100 overflow-hidden flex items-center justify-center">
              {profile?.avatarUrl
                ? <Image src={profile.avatarUrl} alt="" width={64} height={64} className="object-cover" />
                : <span className="text-brand-700 font-bold text-2xl">{profile?.username?.[0]?.toUpperCase()}</span>}
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-ink-900">@{profile?.username}</h1>
              {profile?.bio && <p className="text-sm text-ink-500 mt-0.5">{profile.bio}</p>}
              {profile?.city && <p className="text-xs text-ink-400 mt-0.5">📍 {profile.city}</p>}
            </div>
          </div>
          {isOwn && <Link href="/profile/edit" className="p-2 rounded-xl hover:bg-ink-100"><Settings size={18} className="text-ink-500" /></Link>}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <ModeBadge mode={profile?.mode} />
          {(profile?.streak || 0) > 0 && (
            <span className="flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
              <Flame size={11} />{profile.streak}-day streak
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {[[profile?._count?.reviews || 0, 'Reviews'], [profile?._count?.saves || 0, 'Saved'], [0, 'Following']].map(([v, l]) => (
            <div key={l} className="bg-brand-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-brand-700">{v}</div>
              <div className="text-xs text-ink-500">{l}</div>
            </div>
          ))}
        </div>

        {isOwn && (
          <div className="flex gap-2 pt-3 border-t border-ink-50">
            <Link href="/couple" className="flex-1 text-center py-2 text-sm font-medium text-brand-600 border border-brand-200 rounded-xl hover:bg-brand-50 transition">💑 Couple Mode</Link>
            <button onClick={() => { logout(); router.push('/login'); }} className="flex-1 py-2 text-sm font-medium text-ink-500 border border-ink-200 rounded-xl hover:bg-ink-50 transition">Sign Out</button>
          </div>
        )}
      </div>

      {profile?.badges?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-card mb-4">
          <h2 className="font-semibold text-ink-800 mb-3 flex items-center gap-2"><Award size={15} className="text-amber-500" />Badges</h2>
          <div className="flex flex-wrap gap-2">
            {profile.badges.map(({ badge }) => (
              <span key={badge.id} className="flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full">
                {badge.emoji} {badge.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {isOwn && taste?.traits?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-card mb-4">
          <h2 className="font-semibold text-ink-800 mb-1 flex items-center gap-2">
            ✨ Your Taste Profile
            <span className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">AI learned</span>
          </h2>
          <p className="text-xs text-ink-400 mb-3">Updated as you rate more places</p>
          <div className="space-y-3">
            {taste.traits.map((t) => (
              <div key={t.key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-ink-700">{t.emoji} {t.label}</span>
                  <span className="text-xs font-semibold text-brand-600">{t.pct}%</span>
                </div>
                <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${t.pct}%` }} />
                </div>
                <p className="text-xs text-ink-400 mt-0.5">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {isOwn && saved?.length > 0 && (
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold text-ink-900 mb-3 flex items-center gap-2"><Bookmark size={16} className="text-brand-500" />Saved</h2>
          <div className="space-y-2">
            {saved.map((place) => (
              <Link key={place.id} href={place.type === 'RESTAURANT' ? `/location/${place.id}` : `/activity/${place.id}`}
                className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-card card-lift">
                <div><p className="text-sm font-semibold text-ink-800">{place.name}</p><p className="text-xs text-ink-400">{place.type === 'RESTAURANT' ? '🍽️' : '🎯'} {place.city}</p></div>
                <ScoreBadge score={place.avgOverall} size="sm" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-display text-lg font-bold text-ink-900 mb-3">{isOwn ? 'Your Reviews' : `${profile?.username}'s Reviews`}</h2>
      {profile?.reviews?.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl">
          <p className="text-3xl mb-2">📝</p>
          <p className="text-ink-400 text-sm">{isOwn ? "You haven't posted any reviews yet." : 'No public reviews yet.'}</p>
          {isOwn && <Link href="/rate" className="inline-block mt-3 px-5 py-2 bg-brand-700 text-white rounded-xl text-sm font-medium">Post Your First Review</Link>}
        </div>
      ) : (
        <div className="space-y-3">
          {profile?.reviews?.map((r) => (
            <Link key={r.id} href={r.place?.type === 'RESTAURANT' ? `/location/${r.place.id}` : `/activity/${r.place.id}`}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-card card-lift">
              <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center text-lg shrink-0">
                {r.place?.type === 'RESTAURANT' ? '🍽️' : '🎯'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink-800 truncate">{r.place?.name}</p>
                <p className="text-xs text-ink-400">{r.place?.city}</p>
              </div>
              <ScoreBadge score={r.avgScore} size="sm" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
