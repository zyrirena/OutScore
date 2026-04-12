'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Sparkles, PlusCircle, CalendarDays, User } from 'lucide-react';
import useAuthStore from '@/lib/store';

const NAV = [
  { href: '/',         icon: Home,         label: 'Home' },
  { href: '/discover', icon: Sparkles,     label: 'For You' },
  { href: '/rate',     icon: PlusCircle,   label: 'Rate', primary: true },
  { href: '/plan',     icon: CalendarDays, label: 'Plan' },
  { href: '/profile',  icon: User,         label: 'Profile' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  if (['/login', '/signup'].includes(pathname)) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-brand-100"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-2">
        {NAV.map(({ href, icon: Icon, label, primary }) => {
          const active = pathname === href;
          if (primary) {
            return (
              <Link key={href} href={user ? href : '/login'} className="flex flex-col items-center -mt-5">
                <div className="w-14 h-14 rounded-full bg-brand-700 flex items-center justify-center shadow-brand">
                  <Icon size={26} className="text-white" strokeWidth={2} />
                </div>
                <span className="text-[10px] mt-1 text-ink-500 font-medium">{label}</span>
              </Link>
            );
          }
          return (
            <Link key={href} href={href} className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors">
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} className={active ? 'text-brand-700' : 'text-ink-400'} />
              <span className={`text-[10px] font-medium ${active ? 'text-brand-700' : 'text-ink-400'}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
