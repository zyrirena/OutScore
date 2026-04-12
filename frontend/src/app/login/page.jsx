'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuthStore from '@/lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = async (e) => {
    e.preventDefault();
    const r = await login(form.email, form.password);
    if (r.success) { toast.success('Welcome back! 🎉'); router.push('/'); }
    else toast.error(r.error);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-b from-brand-50 to-white">
      <div className="mb-8 text-center">
        <h1 className="font-display text-4xl font-bold text-ink-900 mb-1">Out<span className="text-brand-700">Score</span></h1>
        <p className="text-ink-400 text-sm">Your personalised outing planner</p>
      </div>
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-card p-8">
        <h2 className="font-display text-xl font-semibold text-ink-900 mb-6">Sign in</h2>
        <form onSubmit={submit} className="space-y-4">
          {[
            { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { id: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
          ].map(({ id, label, type, placeholder }) => (
            <div key={id}>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">{label}</label>
              <input
                type={type} required placeholder={placeholder} value={form[id]}
                onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
              />
            </div>
          ))}
          <button
            type="submit" disabled={isLoading}
            className="w-full py-3.5 bg-brand-700 hover:bg-brand-800 text-white font-semibold rounded-xl shadow-brand transition-all disabled:opacity-60 text-sm"
          >
            {isLoading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-sm text-ink-400 mt-6">
          No account?{' '}
          <Link href="/signup" className="text-brand-600 font-semibold hover:text-brand-700">Sign up free</Link>
        </p>
      </div>
    </div>
  );
}
