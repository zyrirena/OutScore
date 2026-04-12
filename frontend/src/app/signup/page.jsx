'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuthStore from '@/lib/store';
import toast from 'react-hot-toast';

const MODES = [
  { key: 'COUPLE', emoji: '💑', label: 'Couple',  desc: 'Date nights' },
  { key: 'FAMILY', emoji: '👨‍👩‍👧', label: 'Family', desc: 'Kid-friendly' },
  { key: 'SINGLE', emoji: '🧑', label: 'Solo',   desc: 'Me & friends' },
];

export default function SignupPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', username: '', password: '', mode: 'COUPLE' });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be 8+ characters'); return; }
    const r = await register(form.email, form.username, form.password, form.mode);
    if (r.success) { toast.success('Welcome to OutScore! 🎉'); router.push('/'); }
    else toast.error(r.error);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-b from-brand-50 to-white">
      <div className="mb-6 text-center">
        <h1 className="font-display text-4xl font-bold text-ink-900 mb-1">Out<span className="text-brand-700">Score</span></h1>
        <p className="text-ink-400 text-sm">Join and start discovering</p>
      </div>
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-card p-8">
        <h2 className="font-display text-xl font-semibold text-ink-900 mb-5">Create account</h2>

        <p className="text-sm font-medium text-ink-700 mb-2">I'm planning as…</p>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {MODES.map((m) => (
            <button
              key={m.key} type="button" onClick={() => setForm((f) => ({ ...f, mode: m.key }))}
              className={`p-3 rounded-xl border text-center transition-all ${
                form.mode === m.key ? 'border-brand-400 bg-brand-50' : 'border-ink-200 hover:border-brand-200'
              }`}
            >
              <div className="text-xl">{m.emoji}</div>
              <div className="text-[11px] font-medium text-ink-700 mt-0.5">{m.label}</div>
              <div className="text-[10px] text-ink-400">{m.desc}</div>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {[
            { id: 'email',    label: 'Email',    type: 'email',    placeholder: 'you@example.com' },
            { id: 'username', label: 'Username', type: 'text',     placeholder: 'your_username' },
            { id: 'password', label: 'Password', type: 'password', placeholder: '8+ characters' },
          ].map(({ id, label, type, placeholder }) => (
            <div key={id}>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">{label}</label>
              <input
                type={type} required placeholder={placeholder} value={form[id]}
                onChange={(e) => setForm((f) => ({
                  ...f,
                  [id]: id === 'username' ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') : e.target.value,
                }))}
                className="w-full px-4 py-3 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
              />
            </div>
          ))}
          <button
            type="submit" disabled={isLoading}
            className="w-full py-3.5 bg-brand-700 hover:bg-brand-800 text-white font-semibold rounded-xl shadow-brand transition-all disabled:opacity-60 text-sm"
          >
            {isLoading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-ink-400 mt-5">
          Have an account?{' '}
          <Link href="/login" className="text-brand-600 font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
