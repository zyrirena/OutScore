'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, UserPlus, Unlink, Loader2 } from 'lucide-react';
import { ScoreRing } from '@/components/ui/Score';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CouplePage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [inviteUsername, setInviteUsername] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['couple'],
    queryFn: () => api.get('/couples/me').then((r) => r.data),
    enabled: !!user,
  });

  const inviteMutation = useMutation({
    mutationFn: (u) => api.post('/couples/invite', { partnerUsername: u }),
    onSuccess: () => { toast.success('Invite sent! 💌'); setInviteUsername(''); qc.invalidateQueries(['couple']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to send invite'),
  });

  const unlinkMutation = useMutation({
    mutationFn: () => api.delete('/couples/me'),
    onSuccess: () => { toast.success('Couple unlinked'); qc.invalidateQueries(['couple']); },
    onError: () => toast.error('Failed to unlink'),
  });

  if (!user) {
    return (
      <div className="page-wrap pt-20 text-center">
        <p className="text-5xl mb-4">💑</p>
        <h2 className="font-display text-xl font-bold text-ink-800 mb-3">Couple Mode</h2>
        <p className="text-ink-400 text-sm mb-6">Sign in to link with your partner</p>
        <Link href="/login" className="inline-block px-6 py-3 bg-brand-700 text-white rounded-xl font-medium">
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="page-wrap pt-4 space-y-4"><div className="skeleton h-56 rounded-2xl" /></div>;
  }

  const { couple, compatibilityScore, sharedReviewCount } = data || {};

  // ── No couple yet — show invite UI ──────────────────────────
  if (!couple) {
    return (
      <div className="page-wrap pt-6">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">💑</div>
          <h1 className="font-display text-2xl font-bold text-ink-900 mb-2">Couple Mode</h1>
          <p className="text-ink-400 text-sm">
            Link with your partner to get a Compatibility Score and shared plans!
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card mb-5">
          <h2 className="font-semibold text-ink-800 mb-4 flex items-center gap-2">
            <UserPlus size={15} className="text-brand-500" /> Invite your partner
          </h2>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 text-sm">@</span>
              <input
                type="text"
                placeholder="their_username"
                value={inviteUsername}
                onChange={(e) =>
                  setInviteUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                }
                className="w-full pl-7 pr-4 py-3 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <button
              onClick={() => inviteMutation.mutate(inviteUsername)}
              disabled={!inviteUsername || inviteMutation.isPending}
              className="px-4 py-3 bg-brand-700 text-white rounded-xl font-medium text-sm disabled:opacity-50 hover:bg-brand-800 transition"
            >
              {inviteMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : 'Invite'}
            </button>
          </div>
          <p className="text-xs text-ink-400 mt-3">
            They'll need to accept in their Couple dashboard.
          </p>
        </div>

        <div className="bg-brand-50 rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-brand-700">How Couple Mode works</h3>
          {[
            ['🔗', 'Link your account with your partner'],
            ['⭐', 'Both of you rate the same spots'],
            ['💯', 'Get a Compatibility Score based on how closely you agree'],
            ['🗓️', 'Build shared date night plans together'],
          ].map(([e, t]) => (
            <div key={t} className="flex items-center gap-3 text-sm text-brand-700">
              <span className="text-lg">{e}</span>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Active couple ────────────────────────────────────────────
  const partner = couple.user1Id === user.id ? couple.user2 : couple.user1;
  const compatColor =
    compatibilityScore >= 80 ? '#10b981' : compatibilityScore >= 60 ? '#f59e0b' : '#e11d48';

  return (
    <div className="page-wrap pt-6 pb-10">
      <h1 className="font-display text-2xl font-bold text-ink-900 mb-5 text-center">
        Your <span className="text-brand-700">Couple</span>
      </h1>

      {/* Couple card */}
      <div className="bg-white rounded-2xl p-6 shadow-card mb-5">
        {/* Avatars */}
        <div className="flex items-center justify-center gap-5 mb-6">
          {[
            { u: user, label: 'You' },
            null,
            { u: partner, label: 'Partner' },
          ].map((item, i) => {
            if (!item)
              return <Heart key="heart" size={24} className="text-brand-600 fill-brand-600" />;
            return (
              <div key={item.label} className="text-center">
                <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center overflow-hidden mx-auto mb-1.5">
                  {item.u?.avatarUrl ? (
                    <Image
                      src={item.u.avatarUrl}
                      alt=""
                      width={56}
                      height={56}
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-brand-700 font-bold text-xl">
                      {item.u?.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-ink-700">@{item.u?.username}</p>
                <p className="text-xs text-ink-400">{item.label}</p>
              </div>
            );
          })}
        </div>

        {/* Compatibility score */}
        {compatibilityScore !== null ? (
          <div className="text-center border-t border-ink-50 pt-5">
            <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide mb-3">
              Compatibility Score
            </p>
            <div className="flex justify-center mb-2">
              <ScoreRing score={compatibilityScore / 10} size={80} strokeWidth={7} />
            </div>
            <p className="text-lg font-display font-bold" style={{ color: compatColor }}>
              {compatibilityScore >= 80
                ? '❤️ Perfect Match!'
                : compatibilityScore >= 60
                ? '💛 Good Taste!'
                : '🌶️ Differing Tastes'}
            </p>
            <p className="text-xs text-ink-400 mt-1">
              Based on {sharedReviewCount} shared{' '}
              {sharedReviewCount === 1 ? 'place' : 'places'}
            </p>
          </div>
        ) : (
          <div className="text-center border-t border-ink-50 pt-5">
            <p className="text-sm text-ink-400">
              Rate the same places to get your compatibility score!
            </p>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <Link
          href="/plan"
          className="bg-brand-700 text-white rounded-2xl p-4 text-center shadow-brand card-lift"
        >
          <div className="text-2xl mb-1">🗓️</div>
          <div className="text-sm font-semibold">Plan a night together</div>
        </Link>
        <Link
          href="/discover"
          className="bg-white border border-brand-200 rounded-2xl p-4 text-center shadow-card card-lift"
        >
          <div className="text-2xl mb-1">✨</div>
          <div className="text-sm font-semibold text-brand-700">Get picks for you two</div>
        </Link>
      </div>

      {/* Stats */}
      <div className="bg-brand-50 rounded-2xl p-4 mb-5">
        <h3 className="text-sm font-semibold text-brand-800 mb-3">Couple stats</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            [sharedReviewCount || 0, 'Shared spots'],
            [compatibilityScore != null ? `${compatibilityScore}%` : '—', 'Match score'],
            [couple.status === 'ACTIVE' ? '✓ Active' : 'Pending', 'Status'],
          ].map(([v, l]) => (
            <div
              key={l}
              className="bg-white rounded-xl p-3 text-center"
            >
              <div className="text-base font-bold text-brand-700">{v}</div>
              <div className="text-[10px] text-ink-500 mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Unlink */}
      <button
        onClick={() => {
          if (window.confirm('Are you sure you want to unlink your couple?')) {
            unlinkMutation.mutate();
          }
        }}
        disabled={unlinkMutation.isPending}
        className="w-full py-3 border border-ink-200 text-ink-500 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:border-brand-300 hover:text-brand-600 transition"
      >
        {unlinkMutation.isPending ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Unlink size={14} />
        )}
        Unlink Couple
      </button>
    </div>
  );
}
