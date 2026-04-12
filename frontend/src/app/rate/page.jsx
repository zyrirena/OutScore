'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ChevronLeft, Camera, X, Loader2, MapPin } from 'lucide-react';
import RatingSlider from '@/components/ui/RatingSlider';
import { ScoreRing } from '@/components/ui/Score';
import { RESTAURANT_CATS, ACTIVITY_CATS } from '@/lib/utils';
import useAuthStore from '@/lib/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const MODES = [
  { key: 'COUPLE', label: '💑 Couple' },
  { key: 'FAMILY', label: '👨‍👩‍👧 Family' },
  { key: 'SINGLE', label: '🧑 Solo' },
];

export default function RatePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const fileRef = useRef(null);

  const [placeType, setPlaceType] = useState('restaurant');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [locationQuery, setLocationQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [scores, setScores] = useState({ food:7,drinks:7,atmosphere:7,service:7,value:7,fun:7,costValue:7,accessibility:7,crowd:7,family:7 });
  const [userMode, setUserMode] = useState(user?.mode || 'COUPLE');
  const [reviewText, setReviewText] = useState('');
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  if (!user) { router.push('/login'); return null; }

  const cats = placeType === 'restaurant' ? RESTAURANT_CATS : ACTIVITY_CATS;
  const activeKeys = cats.map((c) => c.key);
  const avg = activeKeys.reduce((s, k) => s + (scores[k] || 7), 0) / activeKeys.length;

  const searchPlaces = async (q) => {
    if (q.length < 2) { setSuggestions([]); return; }
    setSearching(true);
    try {
      const { data } = await api.get('/places/search', { params: { query: q, type: placeType.toUpperCase(), limit: 6 } });
      setSuggestions(data.places || []);
    } catch { setSuggestions([]); }
    finally { setSearching(false); }
  };

  const addPhotos = (e) => {
    const files = Array.from(e.target.files).slice(0, 5 - photos.length);
    setPhotos((p) => [...p, ...files.map((f) => ({ file: f, preview: URL.createObjectURL(f) }))]);
  };

  const removePhoto = (i) => {
    setPhotos((p) => { URL.revokeObjectURL(p[i].preview); return p.filter((_, j) => j !== i); });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!selectedPlace) { toast.error('Please select a location'); return; }
    setSubmitting(true);
    try {
      let placeId = selectedPlace.id;
      if (!placeId) {
        const { data: place } = await api.post('/places', { type: placeType.toUpperCase(), name: selectedPlace.name, city: selectedPlace.city || '' });
        placeId = place.id;
      }
      const fd = new FormData();
      fd.append('placeId', placeId);
      fd.append('userMode', userMode);
      if (reviewText) fd.append('reviewText', reviewText);
      activeKeys.forEach((k) => fd.append(k, scores[k]));
      photos.forEach((p) => fd.append('photos', p.file));
      await api.post('/reviews', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Review posted! 🎉');
      router.push('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post review');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page-wrap pt-4 pb-10">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-ink-100 transition">
          <ChevronLeft size={20} className="text-ink-600" />
        </button>
        <h1 className="font-display text-xl font-bold text-ink-900 flex-1">Rate Experience</h1>
        <ScoreRing score={avg} size={50} strokeWidth={5} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[{ key: 'restaurant', label: '🍽️ Restaurant' }, { key: 'activity', label: '🎯 Activity' }].map((t) => (
          <button key={t.key} onClick={() => setPlaceType(t.key)}
            className={`py-3 rounded-2xl font-medium text-sm transition-all ${placeType === t.key ? 'bg-brand-700 text-white shadow-brand' : 'bg-white text-ink-600 border border-ink-200 hover:border-brand-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        {/* Location */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h2 className="font-semibold text-ink-800 mb-3 flex items-center gap-2"><MapPin size={15} className="text-brand-500" /> Location</h2>
          {selectedPlace ? (
            <div className="flex items-center justify-between bg-brand-50 rounded-xl p-3">
              <div><p className="font-semibold text-ink-800 text-sm">{selectedPlace.name}</p><p className="text-xs text-ink-400">{selectedPlace.city}</p></div>
              <button type="button" onClick={() => { setSelectedPlace(null); setLocationQuery(''); }} className="p-1.5 rounded-full hover:bg-brand-100"><X size={14} className="text-brand-600" /></button>
            </div>
          ) : (
            <div className="relative">
              <input type="text" placeholder="Search…" value={locationQuery}
                onChange={(e) => { setLocationQuery(e.target.value); searchPlaces(e.target.value); }}
                className="w-full px-4 py-3 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
              {searching && <Loader2 size={14} className="absolute right-3 top-3.5 text-ink-400 animate-spin" />}
              {suggestions.length > 0 && (
                <div className="absolute top-full mt-1 w-full bg-white rounded-xl shadow-card-hover border border-ink-100 overflow-hidden z-10">
                  {suggestions.map((s) => (
                    <button key={s.id} type="button" onClick={() => { setSelectedPlace(s); setSuggestions([]); setLocationQuery(''); }}
                      className="w-full text-left px-4 py-3 hover:bg-brand-50 border-b border-ink-50 last:border-0 transition">
                      <p className="text-sm font-medium text-ink-800">{s.name}</p>
                      <p className="text-xs text-ink-400">{s.city}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sliders */}
        <div className="bg-white rounded-2xl p-5 shadow-card space-y-5">
          <h2 className="font-semibold text-ink-800">Rate each category</h2>
          {cats.map((cat) => (
            <RatingSlider key={cat.key} emoji={cat.emoji} label={cat.label} description={cat.desc}
              value={scores[cat.key] || 7} onChange={(v) => setScores((s) => ({ ...s, [cat.key]: v }))} />
          ))}
        </div>

        {/* Mode */}
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <p className="text-sm font-semibold text-ink-800 mb-3">I'm reviewing as…</p>
          <div className="flex gap-2">
            {MODES.map((m) => (
              <button key={m.key} type="button" onClick={() => setUserMode(m.key)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${userMode === m.key ? 'bg-brand-700 text-white shadow-brand' : 'bg-ink-50 text-ink-600 hover:bg-brand-50'}`}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Review text */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h2 className="font-semibold text-ink-800 mb-3">Your thoughts (optional)</h2>
          <textarea placeholder="Share what made it special…" value={reviewText} onChange={(e) => setReviewText(e.target.value)}
            rows={4} maxLength={500}
            className="w-full px-4 py-3 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none" />
          <p className="text-xs text-ink-300 text-right mt-1">{reviewText.length}/500</p>
        </div>

        {/* Photos */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h2 className="font-semibold text-ink-800 mb-3 flex items-center gap-2"><Camera size={15} className="text-brand-500" /> Photos (up to 5)</h2>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((p, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-ink-100">
                <Image src={p.preview} alt="" fill className="object-cover" />
                <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"><X size={12} /></button>
              </div>
            ))}
            {photos.length < 5 && (
              <button type="button" onClick={() => fileRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-ink-200 hover:border-brand-400 flex flex-col items-center justify-center gap-1 transition">
                <Camera size={18} className="text-ink-400" /><span className="text-xs text-ink-400">Add</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={addPhotos} />
        </div>

        <button type="submit" disabled={submitting || !selectedPlace}
          className="w-full py-4 bg-brand-700 hover:bg-brand-800 text-white font-semibold rounded-2xl shadow-brand transition-all disabled:opacity-50 text-base">
          {submitting
            ? <span className="flex items-center justify-center gap-2"><Loader2 size={18} className="animate-spin" />Posting…</span>
            : `Post Review · ${avg.toFixed(1)} ⭐`}
        </button>
      </form>
    </div>
  );
}
