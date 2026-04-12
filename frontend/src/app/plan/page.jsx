'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronLeft, CalendarDays, MapPin, Loader2, Save, RefreshCw } from 'lucide-react';
import { ScoreBadge } from '@/components/ui/Score';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const STEPS = [
  { title: "What's the mood?", field: 'mood', options: [
    { key: 'romantic', emoji: '💑', label: 'Romantic',    sub: 'Date night vibes' },
    { key: 'family',   emoji: '👨‍👩‍👧', label: 'Family Day', sub: 'Kid-friendly fun' },
    { key: 'social',   emoji: '🎉', label: 'Social',     sub: 'Friends & groups' },
    { key: 'solo',     emoji: '🧘', label: 'Solo Time',  sub: 'Just me' },
  ]},
  { title: "What's your budget?", field: 'budget', options: [
    { key: 'free',   emoji: '💚', label: 'Free',       sub: 'Parks & walks' },
    { key: 'cheap',  emoji: '💵', label: 'Budget',     sub: 'Under $30' },
    { key: 'mid',    emoji: '💳', label: 'Mid-range',  sub: '$30–$80' },
    { key: 'splash', emoji: '✨', label: 'Splash out', sub: 'No limit' },
  ]},
  { title: 'How long do you have?', field: 'duration', options: [
    { key: 'quick',   emoji: '⚡', label: 'Quick',    sub: 'Under 2 hours' },
    { key: 'evening', emoji: '🌙', label: 'Evening',  sub: '2–4 hours' },
    { key: 'full',    emoji: '☀️', label: 'Full Day', sub: '4+ hours' },
  ]},
];

export default function PlanPage() {
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState({ mood: '', budget: '', duration: '' });
  const [plan, setPlan] = useState(null);

  const { data: savedPlans } = useQuery({
    queryKey: ['my-plans'],
    queryFn: () => api.get('/plans/mine').then((r) => r.data),
    enabled: !!user,
  });

  const generateMutation = useMutation({
    mutationFn: (body) => api.post('/plans/generate', body).then((r) => r.data),
    onSuccess: (data) => setPlan(data),
    onError: () => toast.error('Plan generation failed'),
  });

  const saveMutation = useMutation({
    mutationFn: (body) => api.post('/plans', body),
    onSuccess: () => toast.success('Plan saved! 🗓️'),
    onError: () => toast.error('Save failed'),
  });

  const choose = (field, value) => {
    const next = { ...choices, [field]: value };
    setChoices(next);
    if (step < STEPS.length - 1) { setStep((s) => s + 1); }
    else { generateMutation.mutate(next); }
  };

  const reset = () => { setStep(0); setChoices({ mood: '', budget: '', duration: '' }); setPlan(null); };

  if (!user) {
    return (
      <div className="page-wrap pt-20 text-center">
        <CalendarDays size={48} className="mx-auto text-brand-300 mb-4" />
        <h2 className="font-display text-xl font-bold text-ink-800 mb-2">Plan My Night</h2>
        <p className="text-ink-400 text-sm mb-6">Sign in to generate personalised outing plans.</p>
        <Link href="/login" className="inline-block px-6 py-3 bg-brand-700 text-white rounded-xl font-medium">Sign In</Link>
      </div>
    );
  }

  if (generateMutation.isPending) {
    return (
      <div className="page-wrap pt-20 text-center">
        <Loader2 size={40} className="animate-spin text-brand-500 mx-auto mb-4" />
        <h2 className="font-display text-xl font-bold text-ink-800 mb-2">Building your plan…</h2>
        <p className="text-ink-400 text-sm">Picking the best spots for you</p>
      </div>
    );
  }

  if (plan) {
    return (
      <div className="page-wrap pt-4 pb-10">
        <button onClick={reset} className="flex items-center gap-2 text-ink-500 mb-4 text-sm hover:text-ink-800">
          <ChevronLeft size={16} /> Start over
        </button>
        <div className="bg-brand-700 rounded-2xl p-5 text-white mb-5">
          <div className="flex items-center gap-2 mb-1">
            <CalendarDays size={18} />
            <h1 className="font-display text-xl font-bold">{plan.title}</h1>
          </div>
          <p className="text-brand-200 text-sm">Estimated cost: {plan.estimatedCost}</p>
        </div>

        <h2 className="font-semibold text-ink-800 mb-4">Your itinerary</h2>
        {plan.stops?.map((stop, i) => (
          <div key={i} className="flex gap-4 mb-4">
            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-brand-600 whitespace-nowrap mt-1">{stop.time}</span>
              {i < plan.stops.length - 1 && <div className="w-px flex-1 bg-brand-200 mt-1 min-h-8" />}
            </div>
            <Link
              href={stop.place.type === 'RESTAURANT' ? `/location/${stop.place.id}` : `/activity/${stop.place.id}`}
              className="flex-1 bg-white rounded-2xl p-4 shadow-card card-lift"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{stop.place.type === 'RESTAURANT' ? '🍽️' : '🎯'}</span>
                    <span className="text-sm font-semibold text-ink-900">{stop.place.name}</span>
                  </div>
                  <span className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">{stop.type}</span>
                  <div className="flex items-center gap-1 mt-2">
                    <MapPin size={10} className="text-ink-400" />
                    <span className="text-xs text-ink-400">{stop.place.city}</span>
                  </div>
                </div>
                <ScoreBadge score={stop.place.avgOverall} size="sm" />
              </div>
            </Link>
          </div>
        ))}

        <div className="flex gap-3 mt-2">
          <button
            onClick={() => saveMutation.mutate({ title: plan.title, mood: plan.mood, budget: plan.budget, duration: plan.duration, stops: plan.stops })}
            disabled={saveMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-brand-700 text-white rounded-2xl font-semibold text-sm shadow-brand"
          >
            {saveMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Plan
          </button>
          <button onClick={reset} className="px-4 py-3.5 bg-white border border-ink-200 rounded-2xl text-sm text-ink-600 hover:bg-ink-50">
            <RefreshCw size={16} />
          </button>
        </div>

        {savedPlans?.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold text-ink-800 mb-3">Your saved plans</h2>
            <div className="space-y-3">
              {savedPlans.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl p-4 shadow-card flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink-800">{p.title}</p>
                    <p className="text-xs text-ink-400 mt-0.5">{p.mood} · {p.budget} · {p.duration}</p>
                  </div>
                  <CalendarDays size={16} className="text-brand-400" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const current = STEPS[step];
  return (
    <div className="page-wrap pt-4">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 flex items-center gap-2">
          <CalendarDays size={20} className="text-brand-500" /> Plan My Night
        </h1>
        <p className="text-sm text-ink-400 mt-0.5">Step {step + 1} of {STEPS.length}</p>
      </header>
      <div className="h-1.5 bg-ink-100 rounded-full mb-8 overflow-hidden">
        <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${((step) / STEPS.length) * 100}%` }} />
      </div>
      <h2 className="font-display text-xl font-semibold text-ink-900 mb-6">{current.title}</h2>
      <div className="grid grid-cols-2 gap-3">
        {current.options.map((opt) => (
          <button
            key={opt.key} onClick={() => choose(current.field, opt.key)}
            className="bg-white rounded-2xl p-5 text-left shadow-card card-lift border border-brand-50 hover:border-brand-300 transition-all"
          >
            <span className="text-3xl mb-3 block">{opt.emoji}</span>
            <p className="font-semibold text-ink-900 text-sm">{opt.label}</p>
            <p className="text-xs text-ink-400 mt-0.5">{opt.sub}</p>
          </button>
        ))}
      </div>
      {step > 0 && (
        <button onClick={() => setStep((s) => s - 1)} className="flex items-center gap-2 text-sm text-ink-400 mt-6 hover:text-ink-700">
          <ChevronLeft size={14} /> Back
        </button>
      )}
    </div>
  );
}
